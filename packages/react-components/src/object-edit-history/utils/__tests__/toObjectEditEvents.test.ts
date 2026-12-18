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

import type { ObjectMetadata } from "@osdk/api";
import type { EditHistoryEdit, EditHistoryEntry } from "@osdk/api/unstable";
import { describe, expect, it } from "vitest";

import {
  toObjectEditEvents,
  toObjectTypeIcon,
  toPropertyValue,
} from "../toObjectEditEvents.js";

const PROPERTIES = {
  fullName: { displayName: "Full name", type: "string" },
  office: { displayName: "Office", type: "string" },
} as unknown as ObjectMetadata["properties"];

function entry(edit: EditHistoryEdit): EditHistoryEntry {
  return {
    operationId: "ri.actions.main.action.1",
    actionTypeRid: "ri.actions.main.action-type.edit",
    userId: "user-1",
    timestamp: "2026-12-14T15:42:00Z",
    edit,
  };
}

describe("toObjectEditEvents", () => {
  it("keeps the entry's identity, time, and user", () => {
    const [event] = toObjectEditEvents(
      [entry({ type: "deleteEdit", previousProperties: {} })],
      PROPERTIES,
    );

    expect(event).toEqual({
      id: "ri.actions.main.action.1",
      timestamp: "2026-12-14T15:42:00Z",
      actor: { id: "user-1" },
      edit: { type: "delete" },
    });
  });

  it("lists a create's properties under their display names", () => {
    const [event] = toObjectEditEvents(
      [
        entry({
          type: "createEdit",
          properties: { fullName: "Jon Bell", office: null, startYear: 2024 },
        }),
      ],
      PROPERTIES,
    );

    expect(event.edit).toEqual({
      type: "create",
      properties: [
        { propertyName: "Full name", value: "Jon Bell" },
        { propertyName: "Office", value: null },
        { propertyName: "startYear", value: 2024 },
      ],
    });
  });

  it("treats a previous value that wasn't recorded as unknown, not empty", () => {
    const [event] = toObjectEditEvents(
      [
        entry({
          type: "modifyEdit",
          previousProperties: { fullName: "Jon", office: null },
          properties: { fullName: "Jon Bell", office: "NYC", title: "Lead" },
        }),
      ],
      PROPERTIES,
    );

    expect(event.edit).toEqual({
      type: "modify",
      changes: [
        {
          propertyName: "Full name",
          previousValue: "Jon",
          newValue: "Jon Bell",
        },
        { propertyName: "Office", previousValue: null, newValue: "NYC" },
        { propertyName: "title", previousValue: undefined, newValue: "Lead" },
      ],
    });
  });

  it("uses API names before metadata has loaded", () => {
    const [event] = toObjectEditEvents(
      [entry({ type: "createEdit", properties: { fullName: "Jon" } })],
      undefined,
    );

    expect(event.edit).toEqual({
      type: "create",
      properties: [{ propertyName: "fullName", value: "Jon" }],
    });
  });
});

describe("toPropertyValue", () => {
  it.each<[string, unknown, string | number | boolean | null]>([
    ["null", null, null],
    ["undefined", undefined, null],
    ["false", false, false],
    ["zero", 0, 0],
    ["empty text", "", ""],
    ["a long", 9007199254740993n, "9007199254740993"],
    ["a list", ["a", 1, true], "a, 1, true"],
    ["a list of structs", [{ a: 1 }], '[{"a":1}]'],
    ["a struct", { lat: 1, lon: 2 }, '{"lat":1,"lon":2}'],
  ])("converts %s", (_, value, expected) => {
    expect(toPropertyValue(value)).toEqual(expected);
  });
});

describe("toObjectTypeIcon", () => {
  it("uses a Blueprint icon and its color", () => {
    expect(
      toObjectTypeIcon({ type: "blueprint", name: "person", color: "#2D72D2" }),
    ).toEqual({ name: "person", color: "#2D72D2" });
  });

  it("has no icon when the type has none", () => {
    expect(toObjectTypeIcon(undefined)).toBeUndefined();
  });
});
