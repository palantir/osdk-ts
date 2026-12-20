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

import {
  formatActivityTimestamp,
  getActivityTimestampRefreshMs,
} from "../activityTimestamp.js";

// Tests run with TZ=UTC (vitest.config.mts), so local midnight is UTC midnight.
const NOW = Date.parse("2026-12-14T18:00:00Z");
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function ago(ms: number): Date {
  return new Date(NOW - ms);
}

describe("formatActivityTimestamp", () => {
  it.each([
    [0, "now"],
    [42 * SECOND, "42 seconds ago"],
    [5 * MINUTE, "5 minutes ago"],
    [2 * HOUR + 18 * MINUTE, "2 hours ago"],
    [1 * DAY + HOUR, "yesterday"],
    [3 * DAY, "3 days ago"],
  ])("labels an edit %i ms old as %s", (age, expected) => {
    expect(formatActivityTimestamp(ago(age), NOW)).toBe(expected);
  });

  it("uses an absolute date once an edit is over 30 days old", () => {
    expect(formatActivityTimestamp(ago(31 * DAY), NOW)).toBe("Nov 13, 2026");
  });

  it("has no label for future or invalid timestamps", () => {
    expect(formatActivityTimestamp(ago(-MINUTE), NOW)).toBeUndefined();
    expect(formatActivityTimestamp(new Date("nope"), NOW)).toBeUndefined();
  });
});

describe("getActivityTimestampRefreshMs", () => {
  it.each([
    ["every five seconds in the first minute", 12 * SECOND, 3 * SECOND],
    ["every minute in the first hour", 5 * MINUTE + 20 * SECOND, 40 * SECOND],
    ["on the hour in the first day", 2 * HOUR + 18 * MINUTE, 42 * MINUTE],
    // 18:00 UTC is six hours before midnight.
    ["at midnight until the label is absolute", 3 * DAY, 6 * HOUR],
  ])("refreshes %s", (_, age, expected) => {
    expect(getActivityTimestampRefreshMs(ago(age), NOW)).toBe(expected);
  });

  it("stops refreshing absolute and future labels", () => {
    expect(getActivityTimestampRefreshMs(ago(31 * DAY), NOW)).toBeUndefined();
    expect(getActivityTimestampRefreshMs(ago(-MINUTE), NOW)).toBeUndefined();
  });
});
