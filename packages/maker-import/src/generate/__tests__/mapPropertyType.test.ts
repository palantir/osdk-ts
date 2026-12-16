/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import type * as Ontologies from "@osdk/foundry.ontologies";
import { describe, expect, it } from "vitest";

import {
  type MappedPropertyType,
  mapPropertyType,
} from "../mapPropertyType.js";

const decimalCases = [
  {
    name: "both bounds",
    input: { type: "decimal", precision: 3, scale: 2 },
    expected: { type: { type: "decimal", precision: 3, scale: 2 } },
  },
  {
    name: "precision only",
    input: { type: "decimal", precision: 12 },
    expected: { type: { type: "decimal", precision: 12 } },
  },
  {
    name: "scale only",
    input: { type: "decimal", scale: 3 },
    expected: { type: { type: "decimal", scale: 3 } },
  },
  {
    name: "zero scale",
    input: { type: "decimal", scale: 0 },
    expected: { type: { type: "decimal", scale: 0 } },
  },
  {
    name: "no bounds",
    input: { type: "decimal" },
    expected: { type: { type: "decimal" } },
  },
] satisfies Array<{
  name: string;
  input: Extract<Ontologies.ObjectPropertyType, { type: "decimal" }>;
  expected: MappedPropertyType;
}>;

describe("mapPropertyType", () => {
  it("maps simple types 1:1", () => {
    expect(mapPropertyType({ type: "string" })).toEqual({ type: "string" });
    expect(mapPropertyType({ type: "integer" })).toEqual({ type: "integer" });
    expect(mapPropertyType({ type: "boolean" })).toEqual({ type: "boolean" });
    expect(mapPropertyType({ type: "double" })).toEqual({ type: "double" });
    expect(mapPropertyType({ type: "date" })).toEqual({ type: "date" });
    expect(mapPropertyType({ type: "timestamp" })).toEqual({
      type: "timestamp",
    });
    expect(mapPropertyType({ type: "attachment" })).toEqual({
      type: "attachment",
    });
    expect(mapPropertyType({ type: "geopoint" })).toEqual({ type: "geopoint" });
    expect(mapPropertyType({ type: "geoshape" })).toEqual({ type: "geoshape" });
    expect(mapPropertyType({ type: "mediaReference" })).toEqual({
      type: "mediaReference",
    });
  });

  describe.each(decimalCases)(
    "decimal properties with $name",
    ({ input, expected }) => {
      it("preserves the supplied bounds on scalars", () => {
        expect(mapPropertyType(input)).toEqual(expected);
      });

      it("preserves the supplied bounds on arrays", () => {
        expect(
          mapPropertyType({ type: "array", subType: input, reducers: [] }),
        ).toEqual({ ...expected, array: true });
      });
    },
  );

  it("maps geotimeSeriesReference to geotimeSeries", () => {
    expect(mapPropertyType({ type: "geotimeSeriesReference" })).toEqual({
      type: "geotimeSeries",
    });
  });

  it("maps array types", () => {
    expect(
      mapPropertyType({
        type: "array",
        subType: { type: "string" },
        reducers: [],
      }),
    ).toEqual({ type: "string", array: true });
  });

  it.each(["CBAC", "MANDATORY"] as const)(
    "maps %s marking types when the subtype is known",
    (markingType) => {
      expect(mapPropertyType({ type: "marking", markingType })).toEqual({
        type: {
          type: "marking",
          markingType,
          markingInputGroupName: "not-applicable",
        },
      });
    },
  );

  it("throws for marking types with an unknown subtype", () => {
    expect(() => mapPropertyType({ type: "marking" })).toThrowError(
      'Cannot import marking property because markingType is missing. Expected "CBAC" or "MANDATORY" in the source ontology metadata.',
    );
  });

  it("maps struct fields and main values", () => {
    expect(
      mapPropertyType({
        type: "struct",
        structFieldTypes: [
          {
            apiName: "name",
            rid: "ri.ontology.main.struct-field.name",
            dataType: { type: "string" },
            typeClasses: [],
          },
          {
            apiName: "score",
            rid: "ri.ontology.main.struct-field.score",
            dataType: { type: "double" },
            typeClasses: [],
          },
        ],
        mainValue: { fields: ["name"], mainValueType: { type: "string" } },
      }),
    ).toEqual({
      type: {
        type: "struct",
        structDefinition: {
          name: {
            fieldType: "string",
            displayMetadata: { displayName: "name", description: undefined },
            typeClasses: [],
          },
          score: {
            fieldType: "double",
            displayMetadata: { displayName: "score", description: undefined },
            typeClasses: [],
          },
        },
        mainValue: { fields: ["name"], type: "string" },
      },
    });
  });

  it("throws when a struct field is unsupported", () => {
    expect(() =>
      mapPropertyType({
        type: "struct",
        structFieldTypes: [
          {
            apiName: "history",
            rid: "ri.ontology.main.struct-field.history",
            dataType: { type: "timeseries", itemType: { type: "string" } },
            typeClasses: [],
          },
        ],
      }),
    ).toThrowError('Unsupported property type "timeseries"');
  });

  it("throws for unsupported types", () => {
    expect(() =>
      mapPropertyType({ type: "timeseries", itemType: { type: "string" } }),
    ).toThrowError('Unsupported property type "timeseries"');
    expect(() => mapPropertyType({ type: "cipherText" })).toThrowError(
      'Unsupported property type "cipherText"',
    );
  });

  it("names property types unknown to the installed SDK", () => {
    const dataType = { type: "futureType" };
    expect(() =>
      mapPropertyType(dataType as Ontologies.ObjectPropertyType),
    ).toThrowError('Unsupported property type "futureType"');
  });

  it("throws for vectors without a search configuration", () => {
    expect(() =>
      mapPropertyType({ type: "vector", dimension: 1, supportsSearchWith: [] }),
    ).toThrowError(
      'Can only map vectors with exactly one "supportsSearchWith", found 0',
    );
  });
});
