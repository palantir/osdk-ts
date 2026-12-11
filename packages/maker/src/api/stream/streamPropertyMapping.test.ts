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

import type { ObjectPropertyType } from "../object/ObjectPropertyType.js";
import {
  convertStreamPropertyMappings,
  getStreamPropertyMapping,
} from "./streamPropertyMapping.js";

const properties: ObjectPropertyType[] = [
  { apiName: "name", displayName: "Name", type: "string" },
  {
    apiName: "address",
    displayName: "Address",
    type: { type: "struct", structDefinition: { cityName: "string" } },
  },
  { apiName: "note", displayName: "Note", type: "string", editOnly: true },
];

describe("streamPropertyMapping", () => {
  it("defaults to same-name columns and struct fields, with no column for edit-only properties", () => {
    expect(
      properties.map((property) =>
        getStreamPropertyMapping(property, undefined),
      ),
    ).toEqual([
      { type: "column", column: "name" },
      {
        type: "struct",
        column: "address",
        fields: { cityName: { apiName: "cityName" } },
      },
      { type: "editOnly" },
    ]);
  });

  it("translates public overrides into internal mappings while retaining automatic edit-only associations", () => {
    expect(
      convertStreamPropertyMappings(properties, {
        type: "stream",
        propertyMapping: {
          name: { type: "column", column: "source_name" },
          address: {
            type: "struct",
            column: "source_address",
            fields: { city_name: { apiName: "cityName" } },
          },
        },
      }),
    ).toEqual({
      name: { type: "column", column: "source_name" },
      address: {
        type: "struct",
        struct: {
          column: "source_address",
          mapping: { city_name: { apiName: "cityName", mappings: {} } },
        },
      },
      note: { type: "editOnly", editOnly: {} },
    });
  });
});
