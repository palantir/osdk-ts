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
import type { ActionParameterType } from "@osdk/maker";
import { describe, expect, it } from "vitest";

import { mapActionParameterType } from "../mapActionParameterType.js";

const decimalCases = [
  {
    name: "both bounds",
    input: { type: "decimal", precision: 3, scale: 2 },
    scalar: { type: "decimal", decimal: { precision: 3, scale: 2 } },
    list: { type: "decimalList", decimalList: { precision: 3, scale: 2 } },
  },
  {
    name: "precision only",
    input: { type: "decimal", precision: 12 },
    scalar: { type: "decimal", decimal: { precision: 12 } },
    list: { type: "decimalList", decimalList: { precision: 12 } },
  },
  {
    name: "scale only",
    input: { type: "decimal", scale: 3 },
    scalar: { type: "decimal", decimal: { scale: 3 } },
    list: { type: "decimalList", decimalList: { scale: 3 } },
  },
  {
    name: "zero scale",
    input: { type: "decimal", scale: 0 },
    scalar: { type: "decimal", decimal: { scale: 0 } },
    list: { type: "decimalList", decimalList: { scale: 0 } },
  },
  {
    name: "no bounds",
    input: { type: "decimal" },
    scalar: { type: "decimal", decimal: {} },
    list: { type: "decimalList", decimalList: {} },
  },
] satisfies Array<{
  name: string;
  input: Extract<Ontologies.ActionParameterType, { type: "decimal" }>;
  scalar: ActionParameterType;
  list: ActionParameterType;
}>;

describe("mapActionParameterType", () => {
  it("maps simple types", () => {
    expect(mapActionParameterType({ type: "string" })).toBe("string");
    expect(mapActionParameterType({ type: "integer" })).toBe("integer");
    expect(mapActionParameterType({ type: "boolean" })).toBe("boolean");
    expect(mapActionParameterType({ type: "double" })).toBe("double");
  });

  describe.each(decimalCases)(
    "decimal parameters with $name",
    ({ input, scalar, list }) => {
      it("preserves the supplied bounds on scalars", () => {
        expect(mapActionParameterType(input)).toEqual(scalar);
      });

      it("preserves the supplied bounds on lists", () => {
        expect(
          mapActionParameterType({ type: "array", subType: input }),
        ).toEqual(list);
      });
    },
  );

  it("maps object references", () => {
    expect(
      mapActionParameterType({
        type: "object",
        objectApiName: "employee",
        objectTypeApiName: "Employee",
      }),
    ).toEqual({
      type: "objectReference",
      objectReference: { objectTypeId: "Employee" },
    });
  });

  it("maps objectSet references", () => {
    expect(
      mapActionParameterType({
        type: "objectSet",
        objectTypeApiName: "Employee",
      }),
    ).toEqual({
      type: "objectSetRid",
      objectSetRid: { objectTypeId: "Employee" },
    });
  });

  it.each([
    ["string", "stringList"],
    ["integer", "integerList"],
    ["boolean", "booleanList"],
    ["double", "doubleList"],
    ["long", "longList"],
    ["date", "dateList"],
    ["timestamp", "timestampList"],
    ["attachment", "attachmentList"],
    ["marking", "markingList"],
    ["geohash", "geohashList"],
    ["geoshape", "geoshapeList"],
    ["mediaReference", "mediaReferenceList"],
  ] as const)("maps %s arrays to %s", (type, expected) => {
    expect(mapActionParameterType({ type: "array", subType: { type } })).toBe(
      expected,
    );
  });

  it("maps array of objects to objectReferenceList", () => {
    expect(
      mapActionParameterType({
        type: "array",
        subType: {
          type: "object",
          objectTypeApiName: "Employee",
          objectApiName: "employee",
        },
      }),
    ).toEqual({
      type: "objectReferenceList",
      objectReferenceList: { objectTypeId: "Employee" },
    });
  });

  it("maps struct parameters", () => {
    expect(
      mapActionParameterType({
        type: "struct",
        fields: [
          { name: "name", fieldType: { type: "string" }, required: true },
          { name: "count", fieldType: { type: "integer" }, required: true },
        ],
      }),
    ).toEqual({
      type: "struct",
      struct: {
        structFieldTypes: {
          name: { type: "string", string: {} },
          count: { type: "integer", integer: {} },
        },
      },
    });
  });

  it("maps array of structs to structList", () => {
    expect(
      mapActionParameterType({
        type: "array",
        subType: {
          type: "struct",
          fields: [
            { name: "key", fieldType: { type: "string" }, required: true },
          ],
        },
      }),
    ).toEqual({
      type: "structList",
      structList: { structFieldTypes: { key: { type: "string", string: {} } } },
    });
  });

  it("maps objectType parameters", () => {
    expect(mapActionParameterType({ type: "objectType" })).toBe(
      "objectTypeReference",
    );
  });

  it("names parameter types unknown to the installed SDK", () => {
    const dataType = { type: "futureType" };
    expect(() =>
      mapActionParameterType(dataType as Ontologies.ActionParameterType),
    ).toThrowError('Unsupported action parameter type "futureType"');
  });

  it("names array subtypes unknown to the installed SDK", () => {
    const subType = { type: "futureType" };
    expect(() =>
      mapActionParameterType({
        type: "array",
        subType: subType as Ontologies.ActionParameterType,
      }),
    ).toThrowError(
      "Cannot map array parameter with unsupported subType: futureType",
    );
  });

  it("names struct field types unknown to the installed SDK", () => {
    const fieldType = { type: "futureType" };
    expect(() =>
      mapActionParameterType({
        type: "struct",
        fields: [
          {
            name: "value",
            fieldType: fieldType as Ontologies.OntologyDataType,
            required: true,
          },
        ],
      }),
    ).toThrowError('Unsupported struct parameter field type "futureType"');
  });

  it("throws for unsupported types", () => {
    expect(() =>
      mapActionParameterType({
        type: "vector",
        dimension: 1,
        supportsSearchWith: [],
      }),
    ).toThrowError("Cannot map vector parameter type: no maker equivalent");
  });
});
