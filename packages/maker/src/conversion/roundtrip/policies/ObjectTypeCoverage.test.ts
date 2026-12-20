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

import type { ObjectType, ObjectTypeBlockDataV2 } from "@osdk/client.unstable";
import { describe, expect, it } from "vitest";

import { compareRoundtrip } from "../compareRoundtrip.js";
import { ObjectTypeCoverage } from "./ObjectTypeCoverage.js";

const employee: ObjectType = {
  rid: "ri.ontology.main.object-type.employee",
  id: "employee",
  apiName: "Employee",
  displayMetadata: {
    displayName: "Employee",
    pluralDisplayName: "Employees",
    icon: {
      type: "blueprint",
      blueprint: { color: "#2D72D2", locator: "person" },
    },
    visibility: "NORMAL",
  },
  primaryKeys: ["ri.ontology.main.property.employee-id"],
  titlePropertyTypeRid: "ri.ontology.main.property.employee-id",
  status: { type: "active", active: {} },
  propertyTypes: {
    "ri.ontology.main.property.employee-id": {
      rid: "ri.ontology.main.property.employee-id",
      id: "employee-id",
      apiName: "employeeId",
      displayMetadata: { displayName: "Employee ID", visibility: "NORMAL" },
      indexedForSearch: true,
      status: { type: "active", active: {} },
      type: {
        type: "string",
        string: {
          isLongText: false,
          supportsExactMatching: true,
        },
      },
      typeClasses: [],
    },
  },
  traits: { workflowObjectTypeTraits: {} },
  typeGroups: [],
  implementsInterfaces: [],
  implementsInterfaces2: [],
  allImplementsInterfaces: {},
};

describe("ObjectTypeCoverage", () => {
  it("rejects properties until property conversion has coverage, even when preserved", () => {
    const block: ObjectTypeBlockDataV2["objectType"] =
      structuredClone(employee);
    expect(compareRoundtrip(employee, block, ObjectTypeCoverage)).toEqual([
      {
        path: ["propertyTypes", "ri.ontology.main.property.employee-id"],
        reason: "unsupported",
      },
    ]);
  });

  it("compares object identity and nested display metadata while ignoring read-only metadata", () => {
    const read: ObjectType = {
      ...employee,
      redacted: true,
      implementsInterfaces: ["ri.ontology.main.interface.person"],
    };
    const block: ObjectType = {
      ...employee,
      rid: "ri.ontology.main.object-type.different",
      displayMetadata: {
        ...employee.displayMetadata,
        icon: {
          type: "blueprint",
          blueprint: { color: "#FFFFFF", locator: "person" },
        },
      },
      redacted: false,
    };
    expect(compareRoundtrip(read, block, ObjectTypeCoverage)).toEqual([
      { path: ["rid"], reason: "valueMismatch" },
      {
        path: ["displayMetadata", "icon", "blueprint", "color"],
        reason: "valueMismatch",
      },
      {
        path: ["propertyTypes", "ri.ontology.main.property.employee-id"],
        reason: "unsupported",
      },
    ]);
  });

  it("rejects unsupported type groups even when the roundtrip preserves them", () => {
    const read: ObjectType = {
      ...employee,
      typeGroups: ["ri.ontology.main.type-group.people"],
    };
    expect(
      compareRoundtrip(read, structuredClone(read), ObjectTypeCoverage),
    ).toEqual([
      {
        path: ["propertyTypes", "ri.ontology.main.property.employee-id"],
        reason: "unsupported",
      },
      { path: ["typeGroups", 0], reason: "unsupported" },
    ]);
  });
});
