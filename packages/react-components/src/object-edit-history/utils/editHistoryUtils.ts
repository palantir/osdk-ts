/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import type {
  ObjectEditEvent,
  ObjectEditEventData,
  PropertyChange,
  PropertyValue,
} from "../ObjectEditHistoryApi.js";

export interface EditHistoryDayGroup {
  /** Local calendar day key (`YYYY-MM-DD`), or `"unknown"` for invalid timestamps. */
  readonly key: string;
  readonly label: string;
  readonly events: readonly ObjectEditEvent[];
}

const UNKNOWN_DAY_KEY = "unknown";

const SAME_YEAR_DAY_FORMAT = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});

const OTHER_YEAR_DAY_FORMAT = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const FULL_TIMESTAMP_FORMAT = new Intl.DateTimeFormat(undefined, {
  dateStyle: "full",
  timeStyle: "long",
});

const NUMBER_FORMAT = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 20,
});

/**
 * Sorts events newest first and groups them by local calendar day.
 * Events with invalid timestamps are placed in a trailing group.
 */
export function groupEventsByDay(
  events: readonly ObjectEditEvent[],
  now: Date,
): EditHistoryDayGroup[] {
  const sorted = events
    .map((event, index) => ({
      event,
      index,
      time: Date.parse(event.timestamp),
    }))
    .sort((a, b) => {
      const aValid = !Number.isNaN(a.time);
      const bValid = !Number.isNaN(b.time);
      if (aValid !== bValid) {
        return aValid ? -1 : 1;
      }
      if (aValid && bValid && a.time !== b.time) {
        return b.time - a.time;
      }
      // Keep the caller's order for equal or invalid timestamps.
      return a.index - b.index;
    });

  const groups: Array<{
    key: string;
    label: string;
    events: ObjectEditEvent[];
  }> = [];
  for (const { event, time } of sorted) {
    const date = Number.isNaN(time) ? undefined : new Date(time);
    const key = date != null ? toLocalDayKey(date) : UNKNOWN_DAY_KEY;
    const lastGroup = groups[groups.length - 1];
    if (lastGroup != null && lastGroup.key === key) {
      lastGroup.events.push(event);
    } else {
      groups.push({
        key,
        label: date != null ? formatDayLabel(date, now) : "Unknown date",
        events: [event],
      });
    }
  }
  return groups;
}

/** "Today", "Dec 12" within the current year, otherwise "Dec 12, 2025". */
export function formatDayLabel(date: Date, now: Date): string {
  if (toLocalDayKey(date) === toLocalDayKey(now)) {
    return "Today";
  }
  return date.getFullYear() === now.getFullYear()
    ? SAME_YEAR_DAY_FORMAT.format(date)
    : OTHER_YEAR_DAY_FORMAT.format(date);
}

export function formatFullTimestamp(timestamp: string): string | undefined {
  const time = Date.parse(timestamp);
  return Number.isNaN(time) ? undefined : FULL_TIMESTAMP_FORMAT.format(time);
}

/**
 * Plain-text form of a property value. Values without visible text
 * (unavailable, null, empty string) get a descriptive placeholder so they
 * remain distinguishable from each other and from `false` and `0`.
 */
export function describePropertyValue(value: PropertyValue | undefined): {
  text: string;
  isPlaceholder: boolean;
} {
  if (value === undefined) {
    return { text: "Unavailable", isPlaceholder: true };
  }
  // `undefined` is handled above, so this only matches `null`.
  if (value == null) {
    return { text: "Not set", isPlaceholder: true };
  }
  if (value === "") {
    return { text: "Empty text", isPlaceholder: true };
  }
  if (typeof value === "number") {
    return { text: NUMBER_FORMAT.format(value), isPlaceholder: false };
  }
  return { text: String(value), isPlaceholder: false };
}

/**
 * How a property changed, matching the change types of Foundry's activity
 * panel:
 * - `added`: the property previously had no value (`null`)
 * - `deleted`: the property no longer has a value
 * - `unchanged`: the edit wrote the value the property already had
 * - `modified`: one value replaced another, or the previous value is
 *   unavailable
 */
export type PropertyChangeType = "added" | "deleted" | "modified" | "unchanged";

export function getPropertyChangeType(
  change: PropertyChange,
): PropertyChangeType {
  const { previousValue, newValue } = change;
  // An unavailable previous value is shown as such rather than guessed at.
  if (previousValue === undefined) {
    return "modified";
  }
  if (previousValue === newValue) {
    return "unchanged";
  }
  // `undefined` is handled above, so these only match `null`.
  if (previousValue == null) {
    return "added";
  }
  if (newValue == null) {
    return "deleted";
  }
  return "modified";
}

/** Shortens text to `maxCharacters`, appending an ellipsis when cut. */
export function truncateText(text: string, maxCharacters: number): string {
  return text.length <= maxCharacters
    ? text
    : `${text.substring(0, maxCharacters)}…`;
}

/** Number of property rows an edit can show in its expanded details. */
export function getPropertyRowCount(edit: ObjectEditEventData): number {
  switch (edit.type) {
    case "create":
      return edit.properties.length;
    case "modify":
      return edit.changes.length;
    case "delete":
      return 0;
  }
}

function toLocalDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
