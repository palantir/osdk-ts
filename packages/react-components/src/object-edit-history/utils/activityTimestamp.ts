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

// Ported from Foundry's activity panel timestamp formatting.

const SECOND_MS = 1_000;
const FIVE_SECONDS_MS = 5 * SECOND_MS;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// Edits are historical, so once an edit is older than this, an absolute date
// is more useful than a relative label.
const RELATIVE_LABEL_MAX_AGE_MS = 30 * DAY_MS;

const RELATIVE_FORMAT = new Intl.RelativeTimeFormat(undefined, {
  numeric: "auto",
});

const ABSOLUTE_DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

/**
 * Label for when an edit happened:
 * - a future timestamp is an anomaly for history, so it has no label
 * - within the last 30 days, a relative label ("5 minutes ago", "3 days ago")
 * - anything older, an absolute date
 */
export function formatActivityTimestamp(
  date: Date,
  now: number,
): string | undefined {
  const age = now - date.getTime();
  if (Number.isNaN(age) || age < 0) {
    return undefined;
  }
  if (age > RELATIVE_LABEL_MAX_AGE_MS) {
    return ABSOLUTE_DATE_FORMAT.format(date);
  }
  if (age < MINUTE_MS) {
    return RELATIVE_FORMAT.format(-Math.floor(age / SECOND_MS), "second");
  }
  if (age < HOUR_MS) {
    return RELATIVE_FORMAT.format(-Math.floor(age / MINUTE_MS), "minute");
  }
  if (age < DAY_MS) {
    return RELATIVE_FORMAT.format(-Math.floor(age / HOUR_MS), "hour");
  }
  return RELATIVE_FORMAT.format(-Math.floor(age / DAY_MS), "day");
}

/**
 * Delay until the label should be reformatted, or `undefined` when it never
 * changes. Refreshes every five seconds in the first minute, every minute in
 * the first hour, at the sooner of the next hour or local midnight in the
 * first day, and at local midnight until the label becomes absolute.
 */
export function getActivityTimestampRefreshMs(
  date: Date,
  now: number,
): number | undefined {
  const age = now - date.getTime();
  if (Number.isNaN(age) || age <= 0) {
    return undefined;
  }
  if (age < MINUTE_MS) {
    return FIVE_SECONDS_MS - (age % FIVE_SECONDS_MS);
  }
  if (age < HOUR_MS) {
    return MINUTE_MS - (age % MINUTE_MS);
  }
  if (age < DAY_MS) {
    return Math.min(HOUR_MS - (age % HOUR_MS), getMsUntilLocalMidnight(now));
  }
  if (age < RELATIVE_LABEL_MAX_AGE_MS) {
    return getMsUntilLocalMidnight(now);
  }
  return undefined;
}

function getMsUntilLocalMidnight(now: number): number {
  return new Date(now).setHours(24, 0, 0, 0) - now;
}
