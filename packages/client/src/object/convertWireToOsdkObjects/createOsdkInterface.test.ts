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

import type { ObjectMetadata, PropertySecurity } from "@osdk/api";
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
    type Securities = Record<string, PropertySecurity[] | PropertySecurity[][]>;
    type Implementations = Record<
      string,
      ObjectMetadata.InterfacePropertyImplementation
    >;
    const markings: PropertySecurity[] = [
      {
        type: "propertyMarkings",
        conjunctive: ["synthetic-marking"],
        disjunctive: [["synthetic-alternative"]],
        containerConjunctive: ["synthetic-container"],
      },
    ];

    function createView(
      values: Record<string, unknown>,
      securities: Securities | undefined,
      implementations: Implementations | undefined,
      interfaceMap: Record<string, string> = {},
      multiplicity = false,
    ) {
      const properties = Object.fromEntries(
        Object.keys({ ...interfaceMap, ...implementations }).map((name) => [
          name,
          { type: "string" as const, multiplicity },
        ]),
      );
      return createOsdkInterface(
        {
          ...values,
          ...(securities === undefined
            ? {}
            : { $propertySecurities: securities }),
          [ObjectDefRef]: {
            interfaceMap: { "a.IObservation": interfaceMap },
            inverseInterfaceMap: {
              "a.IObservation": Object.fromEntries(
                Object.entries(interfaceMap).map(([key, value]) => [
                  value,
                  key,
                ]),
              ),
            },
            interfaceImplementations: implementations && {
              "a.IObservation": implementations,
            },
          },
        } as unknown as ObjectHolder,
        {
          apiName: "a.IObservation",
          type: "interface",
          displayName: "Observation",
          description: undefined,
          rid: "",
          links: {},
          properties,
        },
      ) as unknown as Record<string, unknown> & {
        $propertySecurities: Securities | undefined;
      };
    }

    it("projects a reduced struct's security onto every exposed field", () => {
      const liveProperties = {
        position: "synthetic-position",
        timestamp: "2026-01-01T00:00:00Z",
        heading: 42,
      };
      const implementations: Implementations = Object.fromEntries(
        Object.keys(liveProperties).map((field) => [
          `a.${field}`,
          {
            type: "reduced" as const,
            implementation: {
              type: "structField" as const,
              propertyApiName: "liveProperties",
              structFieldApiName: field,
            },
          },
        ]),
      );
      const view = createView(
        { liveProperties },
        {
          liveProperties: markings,
          $primaryKey: markings,
          $title: markings,
          unrelated: [{ type: "unsupportedPolicy" }],
        },
        implementations,
      );

      expect(view).toMatchObject(liveProperties);
      expect(view.$propertySecurities).toEqual({
        position: markings,
        timestamp: markings,
        heading: markings,
        $primaryKey: markings,
        $title: markings,
      });
    });

    it.each([
      {
        type: "structField",
        propertyApiName: "source",
        structFieldApiName: "value",
      },
      {
        type: "reduced",
        implementation: { type: "localProperty", propertyApiName: "source" },
      },
    ] satisfies ObjectMetadata.InterfacePropertyImplementation[])(
      "maps securities for $type implementations",
      (implementation) => {
        const source =
          implementation.type === "structField" ? { value: 42 } : 42;
        const view = createView(
          { source },
          { source: markings },
          {
            "a.value": implementation,
          },
        );
        expect(view.value).toBe(42);
        expect(view.$propertySecurities?.value).toBe(markings);
      },
    );

    it.each(
      (
        [
          markings,
          [{ type: "unsupportedPolicy" }, { type: "errorComputingSecurity" }],
          [markings, [{ type: "unsupportedPolicy" }]],
          [],
        ] satisfies Array<PropertySecurity[] | PropertySecurity[][]>
      ).map((outcomes) => ({ outcomes })),
    )(
      "preserves security outcomes when one source implements multiple properties (%#)",
      ({ outcomes }) => {
        const implementation = {
          type: "localProperty" as const,
          propertyApiName: "source",
        };
        const view = createView(
          { source: "value" },
          { source: outcomes },
          {
            "a.first": implementation,
            "b.second": implementation,
          },
          { "a.first": "source", "b.second": "source" },
        );
        expect(view.first).toBe("value");
        expect(view["b.second"]).toBe("value");
        expect(view.$propertySecurities?.first).toBe(outcomes);
        expect(view.$propertySecurities?.["b.second"]).toBe(outcomes);
      },
    );

    const structImplementation = {
      type: "struct",
      mapping: {
        label: {
          type: "structFieldOfProperty",
          propertyApiName: "source",
          structFieldApiName: "name",
        },
        count: {
          type: "structFieldOfProperty",
          propertyApiName: "source",
          structFieldApiName: "units",
        },
      },
    } satisfies ObjectMetadata.InterfacePropertyStructImplementation;

    it.each([
      structImplementation,
      { type: "reduced", implementation: structImplementation },
    ] satisfies ObjectMetadata.InterfacePropertyImplementation[])(
      "preserves scalar struct security for $type implementations with renamed and selected fields",
      (implementation) => {
        const view = createView(
          { source: { name: "latest", units: 3, ignored: "unselected" } },
          { source: markings },
          { "a.value": implementation },
        );
        expect(view.value).toEqual({ label: "latest", count: 3 });
        expect(view.$propertySecurities?.value).toBe(markings);
      },
    );

    it("preserves the order and identity of array struct security outcomes", () => {
      const outcomes: PropertySecurity[][] = [
        markings,
        [{ type: "unsupportedPolicy" }],
        [{ type: "errorComputingSecurity" }],
      ];
      const view = createView(
        {
          source: [
            { name: "first", units: 1 },
            { name: "second", units: 2 },
            { name: "third", units: 3 },
          ],
        },
        { source: outcomes },
        { "a.value": structImplementation },
        {},
        true,
      );
      expect(view.value).toEqual([
        { label: "first", count: 1 },
        { label: "second", count: 2 },
        { label: "third", count: 3 },
      ]);
      expect(view.$propertySecurities?.value).toBe(outcomes);
    });

    it("does not invent security for a struct whose backing property has none", () => {
      const view = createView(
        { source: { name: "sample", units: 1 } },
        {},
        { "a.value": structImplementation },
      );
      expect(view.value).toEqual({ label: "sample", count: 1 });
      expect(view.$propertySecurities).toEqual({});
    });

    it("rejects a scalar struct mapping that mixes backing properties", () => {
      expect(() =>
        createView(
          { first: "first", second: "second" },
          { first: markings, second: [{ type: "unsupportedPolicy" }] },
          {
            "a.value": {
              type: "struct",
              mapping: {
                first: { type: "property", propertyApiName: "first" },
                second: { type: "property", propertyApiName: "second" },
              },
            },
          },
        ),
      ).toThrow(/same backing property/u);
    });

    it("falls back to legacy mappings and preserves special properties", () => {
      const view = createView(
        { source: "value" },
        {
          source: markings,
          $primaryKey: markings,
          $title: markings,
        },
        undefined,
        { "a.value": "source" },
      );
      expect(view.$propertySecurities).toEqual({
        value: markings,
        $primaryKey: markings,
        $title: markings,
      });
    });

    it("does not attach legacy security when the explicit implementation has none", () => {
      const view = createView(
        { oldSource: "old", newSource: "new" },
        { oldSource: markings },
        {
          "a.value": { type: "localProperty", propertyApiName: "newSource" },
        },
        { "a.value": "oldSource" },
      );
      expect(view.value).toBe("new");
      expect(view.$propertySecurities).toEqual({});
    });

    it("leaves security metadata absent when it was not loaded", () => {
      const view = createView({ source: "value" }, undefined, {
        "a.value": { type: "localProperty", propertyApiName: "source" },
      });
      expect(view.value).toBe("value");
      expect(view.$propertySecurities).toBeUndefined();
    });
  });
});
