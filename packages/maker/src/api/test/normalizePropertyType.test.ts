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

import type { NormalizedPropertyType } from "../properties/normalizePropertyType.js";
import {
  describePropertyType,
  normalizePropertyType,
} from "../properties/normalizePropertyType.js";
import {
  isExotic,
  isPropertyTypeType,
  type PropertyTypeType,
} from "../properties/PropertyTypeType.js";

// @ts-expect-error not a property type at all
const _rejectsNonsense: NormalizedPropertyType = "not-a-property-type";

const _acceptsTheStrippedForm: NormalizedPropertyType = {
  type: "struct",
  structDefinition: { zip: { fieldType: "string" } },
};

const _acceptsAnArray: NormalizedPropertyType = {
  type: "array",
  subtype: "string",
};

const _rejectsNestedArrays: NormalizedPropertyType = {
  type: "array",
  // @ts-expect-error maker's DSL has a single `array` boolean, so arrays are never nested
  subtype: { type: "array", subtype: "string" },
};

const _rejectsPresentation: NormalizedPropertyType = {
  type: "struct",
  structDefinition: {
    // @ts-expect-error the recorded form has no display metadata
    zip: { fieldType: "string", displayMetadata: { displayName: "ZIP" } },
  },
};

/** A struct with one field whose display metadata the caller controls. */
function structWithZip(displayMetadata: {
  displayName: string;
  description?: string;
}): PropertyTypeType {
  return {
    type: "struct",
    structDefinition: { zip: { fieldType: "string", displayMetadata } },
  };
}

/** {@link structWithZip} as the lockfile records it. */
const STRIPPED_ZIP = {
  type: "struct",
  structDefinition: { zip: { fieldType: "string" } },
};

describe("isPropertyTypeType", () => {
  it.each([
    "boolean",
    "byte",
    "date",
    "decimal",
    "double",
    "float",
    "integer",
    "long",
    "short",
    "string",
    "timestamp",
    "attachment",
    "geopoint",
    "geoshape",
    "mediaReference",
    "geotimeSeries",
    { type: "decimal", precision: 12, scale: 0 },
    { type: "string", isLongText: true },
    { type: "marking", markingType: "CBAC", markingInputGroupName: "group" },
    { type: "struct", structDefinition: { name: "string" } },
    { type: "vector", dimension: 3, supportsSearchWith: "COSINE_SIMILARITY" },
  ] satisfies PropertyTypeType[])("recognizes %j", (type) => {
    expect(isPropertyTypeType(type)).toBe(true);
  });

  it.each([
    undefined,
    null,
    false,
    0,
    "unsupported",
    "marking",
    "toString",
    {},
    { type: null },
    { type: "unsupported" },
    { type: "constructor" },
    { type: "boolean" },
  ])("rejects %j", (type) => {
    expect(isPropertyTypeType(type)).toBe(false);
  });
});

describe("Property type classification", () => {
  it.each([
    "string",
    { type: "string" },
    { type: "string", isLongText: true, supportsExactMatching: false },
    "decimal",
    { type: "decimal" },
    { type: "decimal", precision: 12, scale: 0 },
  ] satisfies PropertyTypeType[])(
    "classifies %j as a valid non-exotic type",
    (type) => {
      expect(isExotic(type)).toBe(false);
    },
  );

  it("classifies geopoint as exotic", () => {
    expect(isExotic("geopoint")).toBe(true);
  });

  it("does not classify a missing property type as exotic", () => {
    expect(isExotic(undefined)).toBe(false);
  });
});

describe("normalizePropertyType", () => {
  it.each<PropertyTypeType>([
    "string",
    "integer",
    { type: "string", isLongText: true },
    { type: "decimal", precision: 10, scale: 2 },
    { type: "marking", markingType: "CBAC", markingInputGroupName: "g" },
  ])("leaves %j alone", (type) => {
    expect(normalizePropertyType(type, false)).toEqual(type);
  });

  it("drops struct field display metadata", () => {
    expect(
      normalizePropertyType(structWithZip({ displayName: "ZIP" }), false),
    ).toEqual(STRIPPED_ZIP);
  });

  it("makes renaming a struct field's display name a no-op", () => {
    expect(
      normalizePropertyType(
        structWithZip({ displayName: "ZIP", description: "The postal code" }),
        false,
      ),
    ).toEqual(
      normalizePropertyType(
        structWithZip({ displayName: "Postal code" }),
        false,
      ),
    );
  });

  it("keeps the rest of a struct field intact", () => {
    const normalized = normalizePropertyType(
      {
        type: "struct",
        structDefinition: {
          zip: {
            fieldType: "string",
            displayMetadata: { displayName: "ZIP" },
            typeClasses: [{ kind: "render_hint", name: "SORTABLE" }],
            requireImplementation: true,
          },
        },
      },
      false,
    );

    expect(normalized).toEqual({
      type: "struct",
      structDefinition: {
        zip: {
          fieldType: "string",
          typeClasses: [{ kind: "render_hint", name: "SORTABLE" }],
          requireImplementation: true,
        },
      },
    });
  });

  it("leaves a field declared by its type alone untouched", () => {
    const type: PropertyTypeType = {
      type: "struct",
      structDefinition: { street: "string" },
    };
    expect(normalizePropertyType(type, false)).toEqual(type);
  });

  it("strips at every depth, not just the fields of the outermost struct", () => {
    const normalized = normalizePropertyType(
      {
        type: "struct",
        structDefinition: { street: "string" },
        mainValue: {
          fields: "street",
          type: structWithZip({ displayName: "ZIP" }),
        },
      },
      false,
    );

    expect(normalized).toEqual({
      type: "struct",
      structDefinition: { street: "string" },
      mainValue: { fields: "street", type: STRIPPED_ZIP },
    });
  });

  it("drops keys whose value is `undefined`", () => {
    const normalized = normalizePropertyType(
      {
        type: "struct",
        structDefinition: { street: "string" },
        mainValue: undefined,
      },
      false,
    );

    expect(Object.keys(normalized)).toEqual(["type", "structDefinition"]);
  });

  it("does not mutate its argument", () => {
    const type = structWithZip({ displayName: "ZIP" });
    normalizePropertyType(type, false);
    expect(type).toEqual(structWithZip({ displayName: "ZIP" }));
  });

  describe("arrayedness", () => {
    it("records an arrayed property as an array of its declared type", () => {
      expect(normalizePropertyType("string", true)).toEqual({
        type: "array",
        subtype: "string",
      });
    });

    it("tells an arrayed property apart from the scalar it wraps", () => {
      expect(normalizePropertyType("string", true)).not.toEqual(
        normalizePropertyType("string", false),
      );
    });

    it("strips the subtype the same way it strips a scalar", () => {
      expect(
        normalizePropertyType(structWithZip({ displayName: "ZIP" }), true),
      ).toEqual({ type: "array", subtype: STRIPPED_ZIP });
    });
  });
});

describe("describePropertyType", () => {
  it.each<{ type: NormalizedPropertyType; expected: string }>([
    { type: "string", expected: '"string"' },
    { type: { type: "array", subtype: "string" }, expected: '"string"[]' },
    {
      type: { type: "decimal", precision: 10, scale: 2 },
      expected: '{"type":"decimal","precision":10,"scale":2}',
    },
    {
      type: { type: "array", subtype: { type: "string", isLongText: true } },
      expected: '{"type":"string","isLongText":true}[]',
    },
  ])("renders $expected", ({ type, expected }) => {
    expect(describePropertyType(type)).toBe(expected);
  });
});
