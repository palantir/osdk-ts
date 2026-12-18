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

import { describe, expect, it } from "vitest";

import type { ObjectEditEvent } from "../../ObjectEditHistoryApi.js";
import {
  describePropertyValue,
  getPropertyChangeType,
  groupEventsByDay,
  truncateText,
} from "../editHistoryUtils.js";

// Tests run with TZ=UTC (vitest.config.mts), so local days are UTC days.
const NOW = new Date("2026-12-14T18:00:00Z");

function deleteEvent(id: string, timestamp: string): ObjectEditEvent {
  return { id, timestamp, actor: { id: "user" }, edit: { type: "delete" } };
}

describe("groupEventsByDay", () => {
  it("orders events newest first and groups them under day labels", () => {
    const groups = groupEventsByDay(
      [
        deleteEvent("dec-12", "2026-12-12T08:00:00Z"),
        deleteEvent("dec-14-early", "2026-12-14T09:00:00Z"),
        deleteEvent("last-year", "2025-12-20T08:00:00Z"),
        deleteEvent("dec-14-late", "2026-12-14T15:00:00Z"),
      ],
      NOW,
    );

    expect(
      groups.map((group) => ({
        label: group.label,
        ids: group.events.map((event) => event.id),
      })),
    ).toEqual([
      { label: "Today", ids: ["dec-14-late", "dec-14-early"] },
      { label: "Dec 12", ids: ["dec-12"] },
      { label: "Dec 20, 2025", ids: ["last-year"] },
    ]);
  });

  it("places events with invalid timestamps in a trailing group", () => {
    const groups = groupEventsByDay(
      [
        deleteEvent("invalid", "not a date"),
        deleteEvent("valid", "2026-12-14T09:00:00Z"),
      ],
      NOW,
    );

    expect(groups.map((group) => group.label)).toEqual([
      "Today",
      "Unknown date",
    ]);
  });
});

describe("describePropertyValue", () => {
  it("keeps unavailable, unset, empty, false, and zero distinct", () => {
    expect([undefined, null, "", false, 0].map(describePropertyValue)).toEqual([
      { text: "Unavailable", isPlaceholder: true },
      { text: "Not set", isPlaceholder: true },
      { text: "Empty text", isPlaceholder: true },
      { text: "false", isPlaceholder: false },
      { text: "0", isPlaceholder: false },
    ]);
  });
});

describe("getPropertyChangeType", () => {
  it.each([
    [{ previousValue: null, newValue: "Jon" }, "added"],
    [{ previousValue: "Jon", newValue: null }, "deleted"],
    [{ previousValue: "Jon", newValue: "Maya" }, "modified"],
    [{ previousValue: "Jon", newValue: "Jon" }, "unchanged"],
    [{ previousValue: null, newValue: null }, "unchanged"],
    [{ previousValue: false, newValue: true }, "modified"],
    [{ previousValue: 0, newValue: 0 }, "unchanged"],
    [{ previousValue: "", newValue: "CR-1" }, "modified"],
    // An unavailable previous value is never assumed to match or be empty.
    [{ previousValue: undefined, newValue: "Jon" }, "modified"],
    [{ previousValue: undefined, newValue: null }, "modified"],
  ] as const)("classifies %o as %s", (values, expected) => {
    expect(getPropertyChangeType({ propertyName: "Prop", ...values })).toBe(
      expected,
    );
  });
});

describe("truncateText", () => {
  it("cuts text longer than the limit and appends an ellipsis", () => {
    expect(truncateText("abcdef", 3)).toBe("abc…");
    expect(truncateText("abc", 3)).toBe("abc");
  });
});
