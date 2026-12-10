/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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
  InterfaceMetadata,
  ObjectMetadata,
  PropertySecurity,
} from "@osdk/api";
import { describe, expect, it } from "vitest";

import {
  type FetchedObjectTypeDefinition,
  InterfaceDefinitions,
} from "../../ontology/OntologyProvider.js";
import { createOsdkInterface } from "./createOsdkInterface.js";
import { ObjectDefRef } from "./InternalSymbols.js";
import type { ObjectHolder } from "./ObjectHolder.js";

describe(createOsdkInterface, () => {
  it("works in the normal case", () => {
    const underlying = {
      foo: "hi mom",

      [ObjectDefRef]: {
        [InterfaceDefinitions]: {},
        apiName: "Obj",
        displayName: "",
        interfaceMap: {
          IFoo: {
            asdf: "foo",
          },
        },
        inverseInterfaceMap: {},
        links: {},
        pluralDisplayName: "",
        primaryKeyApiName: "",
        primaryKeyType: "string",
        properties: {
          foo: {
            type: "string",
          },
        },
        type: "object",
        titleProperty: "foo",
        rid: "",
        status: "ACTIVE",
        icon: undefined,
        visibility: undefined,
        description: undefined,
      } satisfies FetchedObjectTypeDefinition,
    };

    const iface = createOsdkInterface(underlying as any, {
      apiName: "IFoo",
      displayName: "",
      links: {},
      properties: {
        asdf: {
          type: "string",
        },
      },
      rid: "",
      type: "interface",
      implements: [],
      description: undefined,
    });

    expect(Object.keys(iface)).toMatchInlineSnapshot(`
      [
        "$apiName",
        "asdf",
      ]
    `);

    expect((iface as any).asdf).toBe("hi mom");
    expect(iface.$propertySecurities).toBeUndefined();

    expect(JSON.stringify(iface, undefined, 2)).toMatchInlineSnapshot(`
      "{
        "$apiName": "IFoo",
        "asdf": "hi mom"
      }"
    `);
  });

  it("properly maps apiNamespace", () => {
    const underlying = {
      foo: "hi mom",

      [ObjectDefRef]: {
        [InterfaceDefinitions]: {},
        apiName: "Obj",
        displayName: "",
        interfaceMap: {
          "a.IFoo": {
            "a.asdf": "foo",
          },
        },
        inverseInterfaceMap: {},
        links: {},
        pluralDisplayName: "",
        primaryKeyApiName: "",
        primaryKeyType: "string",
        properties: {
          foo: {
            type: "string",
          },
        },
        type: "object",
        titleProperty: "foo",
        rid: "",
        status: "ACTIVE",
        icon: undefined,
        visibility: undefined,
        description: undefined,
      } satisfies FetchedObjectTypeDefinition,
    };

    const iface = createOsdkInterface(underlying as any, {
      apiName: "a.IFoo",
      displayName: "",
      links: {},
      properties: {
        "a.asdf": {
          type: "string",
        },
      },
      rid: "",
      type: "interface",
      implements: [],
      description: undefined,
    });

    expect(Object.keys(iface)).toMatchInlineSnapshot(`
      [
        "$apiName",
        "asdf",
      ]
    `);

    expect((iface as any).asdf).toBe("hi mom");

    expect(JSON.stringify(iface, undefined, 2)).toMatchInlineSnapshot(`
      "{
        "$apiName": "a.IFoo",
        "asdf": "hi mom"
      }"
    `);
  });

  it("works with mixed namespaces", () => {
    const underlying = {
      foo: "hi mom",

      [ObjectDefRef]: {
        [InterfaceDefinitions]: {},
        apiName: "Obj",
        displayName: "",
        interfaceMap: {
          "a.IFoo": {
            "b.asdf": "foo",
          },
        },
        inverseInterfaceMap: {},
        links: {},
        pluralDisplayName: "",
        primaryKeyApiName: "",
        primaryKeyType: "string",
        properties: {
          foo: {
            type: "string",
          },
        },
        type: "object",
        titleProperty: "foo",
        rid: "",
        status: "ACTIVE",
        icon: undefined,
        visibility: undefined,
        description: undefined,
      } satisfies FetchedObjectTypeDefinition,
    };

    const iface = createOsdkInterface(underlying as any, {
      apiName: "a.IFoo",
      displayName: "",
      links: {},
      properties: {
        "b.asdf": {
          type: "string",
        },
      },
      rid: "",
      type: "interface",
      implements: [],
      description: undefined,
    });

    expect(Object.keys(iface)).toMatchInlineSnapshot(`
      [
        "$apiName",
        "b.asdf",
      ]
    `);

    expect((iface as any)["b.asdf"]).toBe("hi mom");

    expect(JSON.stringify(iface, undefined, 2)).toMatchInlineSnapshot(`
      "{
        "$apiName": "a.IFoo",
        "b.asdf": "hi mom"
      }"
    `);
  });

  describe("property securities", () => {
    const markings: PropertySecurity[] = [
      { type: "propertyMarkings", conjunctive: ["marking"] },
    ];
    const structField = {
      type: "structField",
      propertyApiName: "source",
      structFieldApiName: "name",
    } satisfies ObjectMetadata.InterfacePropertyStructFieldImplementation;
    const struct = {
      type: "struct",
      mapping: {
        label: {
          type: "structFieldOfProperty",
          propertyApiName: "source",
          structFieldApiName: "name",
        },
      },
    } satisfies ObjectMetadata.InterfacePropertyStructImplementation;
    const underlying = {
      source: { name: "value", ignored: "unselected" },
      $propertySecurities: {
        source: markings,
        $primaryKey: markings,
        $title: markings,
        unrelated: markings,
      },
      [ObjectDefRef]: {
        interfaceMap: { "a.IFoo": {} },
        inverseInterfaceMap: { "a.IFoo": {} },
      },
    };
    const interfaceDef: InterfaceMetadata = {
      apiName: "a.IFoo",
      displayName: "",
      description: undefined,
      links: {},
      properties: {
        "a.first": { type: "string" },
        "b.second": { type: "string" },
      },
      rid: "",
      type: "interface",
    };

    it("maps reduced struct security to each field across namespaces", () => {
      const iface = createOsdkInterface(
        {
          ...underlying,
          [ObjectDefRef]: {
            ...underlying[ObjectDefRef],
            interfaceImplementations: {
              "a.IFoo": {
                "a.first": { type: "reduced", implementation: structField },
                "b.second": { type: "reduced", implementation: structField },
              },
            },
          },
        } as unknown as ObjectHolder,
        interfaceDef,
      );

      expect(iface).toMatchObject({ first: "value", "b.second": "value" });
      expect(iface.$propertySecurities).toEqual({
        first: markings,
        "b.second": markings,
        $primaryKey: markings,
        $title: markings,
      });
    });

    it("preserves security for a reduced struct", () => {
      const iface = createOsdkInterface(
        {
          ...underlying,
          $propertySecurities: { source: markings },
          [ObjectDefRef]: {
            ...underlying[ObjectDefRef],
            interfaceImplementations: {
              "a.IFoo": {
                "a.first": { type: "reduced", implementation: struct },
              },
            },
          },
        } as unknown as ObjectHolder,
        {
          ...interfaceDef,
          properties: { "a.first": { type: { label: "string" } } },
        },
      );

      expect(iface.first).toEqual({ label: "value" });
      expect(iface.$propertySecurities).toEqual({ first: markings });
    });

    it("omits security when a reduced struct's source has none", () => {
      const iface = createOsdkInterface(
        {
          ...underlying,
          $propertySecurities: {},
          [ObjectDefRef]: {
            ...underlying[ObjectDefRef],
            interfaceImplementations: {
              "a.IFoo": {
                "a.first": { type: "reduced", implementation: struct },
              },
            },
          },
        } as unknown as ObjectHolder,
        {
          ...interfaceDef,
          properties: { "a.first": { type: { label: "string" } } },
        },
      );

      expect(iface.first).toEqual({ label: "value" });
      expect(iface.$propertySecurities).toEqual({});
    });

    it("falls back to legacy property mappings", () => {
      const iface = createOsdkInterface(
        {
          source: "old",
          $propertySecurities: { source: markings },
          [ObjectDefRef]: {
            interfaceMap: { "a.IFoo": { "a.first": "source" } },
            inverseInterfaceMap: { "a.IFoo": { source: "a.first" } },
          },
        } as unknown as ObjectHolder,
        interfaceDef,
      );

      expect(iface.first).toBe("old");
      expect(iface.$propertySecurities).toEqual({ first: markings });
    });

    it("does not use legacy security for an explicit implementation", () => {
      const iface = createOsdkInterface(
        {
          source: "old",
          newSource: "new",
          $propertySecurities: { source: markings },
          [ObjectDefRef]: {
            interfaceMap: { "a.IFoo": { "a.first": "source" } },
            inverseInterfaceMap: { "a.IFoo": { source: "a.first" } },
            interfaceImplementations: {
              "a.IFoo": {
                "a.first": {
                  type: "localProperty",
                  propertyApiName: "newSource",
                },
              },
            },
          },
        } as unknown as ObjectHolder,
        interfaceDef,
      );

      expect(iface.first).toBe("new");
      expect(iface.$propertySecurities).toEqual({});
    });

    it("rejects struct fields from different backing properties", () => {
      expect(() =>
        createOsdkInterface(
          {
            ...underlying,
            [ObjectDefRef]: {
              ...underlying[ObjectDefRef],
              interfaceImplementations: {
                "a.IFoo": {
                  "a.first": {
                    ...struct,
                    mapping: {
                      ...struct.mapping,
                      other: { type: "property", propertyApiName: "other" },
                    },
                  },
                },
              },
            },
          } as unknown as ObjectHolder,
          interfaceDef,
        ),
      ).toThrow(/same backing property/u);
    });
  });
});
