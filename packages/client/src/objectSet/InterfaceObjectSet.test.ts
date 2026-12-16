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

import type { ObjectSet } from "@osdk/api";
import {
  BarInterface,
  ComplexImplementationInterface,
  ComplexImplementationObject,
  Employee,
  FooInterface,
  StructImplementationInterface,
} from "@osdk/client.test.ontology";
import type { SetupServer } from "@osdk/shared.test";
import {
  LegacyFauxFoundry,
  MockOntologiesV2,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import { beforeAll, describe, expect, expectTypeOf, it } from "vitest";

import type { Client } from "../Client.js";
import { createClient } from "../createClient.js";

describe("ObjectSet", () => {
  let client: Client;
  let apiServer: SetupServer;

  beforeAll(() => {
    const testSetup = startNodeApiServer(new LegacyFauxFoundry(), createClient);
    ({ client, apiServer } = testSetup);
    return () => {
      testSetup.apiServer.close();
    };
  });

  it("does not allow intersect/union/subtract with implementing interface types, for now", () => {
    const employeeObjectSet = client(Employee);
    const fooInterfaceSet = client(FooInterface);

    // @ts-expect-error
    employeeObjectSet.union(fooInterfaceSet);

    // @ts-expect-error
    employeeObjectSet.subtract(fooInterfaceSet);

    // @ts-expect-error
    employeeObjectSet.intersect(fooInterfaceSet);
  });

  it("interface objects set loading", async () => {
    const objectSet = client(FooInterface);
    const { data: interfacers } = await objectSet.fetchPage();
    const santa = interfacers.find((obj) => obj.$primaryKey === 50050);
    expect(santa).toBeDefined();
    expect(santa?.fooSpt).toEqual("Santa Claus");

    for (const foo of interfacers) {
      if (foo.$objectType === "Employee") {
        expect(foo.fooSpt).toEqual(foo.$as(Employee).fullName);
      }
    }
  });

  it("allows fetching by field from a interface object set - where clause", async () => {
    const whereClausedInterface = await client(FooInterface)
      .where({
        fooSpt: "Santa Claus",
      })
      .fetchPage({ $includeAllBaseObjectProperties: true });

    const interfaceObj = whereClausedInterface.data[0];
    expect(interfaceObj.fooSpt).toEqual("Santa Claus");

    const asEmployee = interfaceObj.$as(Employee);
    expect(asEmployee.fullName).toEqual("Santa Claus");
    expect(asEmployee.office).toEqual("NYC");

    const whereClausedInterface2 = await client(FooInterface)
      .where({
        fooSpt: "Santa Claus",
      })
      .fetchPage({
        $includeAllBaseObjectProperties: false,
      });

    const interfaceObj2 = whereClausedInterface2.data[0];
    expect(interfaceObj2.fooSpt).toEqual("Santa Claus");
    const asEmployee2 = interfaceObj2.$as(Employee);
    expect(asEmployee2.fullName).toEqual("Santa Claus");
  });

  it("interface links", () => {
    const objectSet = client(BarInterface).pivotTo("toFoo");
    expectTypeOf<typeof objectSet>().toEqualTypeOf<
      ObjectSet<FooInterface, never>
    >;
  });

  describe("ComplexImplementationInterface (one prop per impl kind)", () => {
    const baseUrl = "https://stack.palantir.com/";

    const complexImplementations = Object.entries(
      stubData.complexImplementationObjectTypeWithLinkTypes
        .implementsInterfaces2!,
    );

    const wireMappings = {
      interfaceToObjectTypeMappings: Object.fromEntries(
        complexImplementations.map(([interfaceApiName, { propertiesV2 }]) => [
          interfaceApiName,
          {
            ComplexImplementationObject: Object.fromEntries(
              Object.entries(propertiesV2!)
                .filter(
                  ([, impl]) => impl.type === "localPropertyImplementation",
                )
                .map(([k, impl]) => [
                  k,
                  (impl as { propertyApiName: string }).propertyApiName,
                ]),
            ),
          },
        ]),
      ),
      interfaceToObjectTypeMappingsV2: Object.fromEntries(
        complexImplementations.map(([interfaceApiName, { propertiesV2 }]) => [
          interfaceApiName,
          { ComplexImplementationObject: propertiesV2 },
        ]),
      ),
    };

    it("derives interface property values from non-local implementations and rejects $as back to the OT", async () => {
      await apiServer.boundary(async () => {
        apiServer.use(
          MockOntologiesV2.OntologyObjectSets.loadMultipleObjectTypes(
            baseUrl,
            () => ({
              data: [
                {
                  __rid: "ri.phonograph2-objects.main.object.complex-impl-1",
                  __primaryKey: "k1",
                  __apiName: "ComplexImplementationObject",
                  id: "k1",
                  localValue: "hello",
                  nestedStruct: { label: "nested-label", count: 7 },
                  multiStruct: {
                    alpha: "a-val",
                    beta: 42,
                    gamma: "ignored",
                  },
                  multiStructArray: [
                    { alpha: "first", beta: 1, gamma: "ignored" },
                    { alpha: "second", beta: 2, gamma: "ignored" },
                  ],
                  arrayValue: [1, 2, 3],
                },
              ],
              ...wireMappings,
              totalCount: "1",
              propertySecurities: [],
            }),
          ),
        );

        const result = await client(ComplexImplementationInterface).fetchPage();
        expect(result.data).toHaveLength(1);

        const ifaceObj = result.data[0];
        expect(ifaceObj.iLocal).toEqual("hello");
        expect(ifaceObj.iStructField).toEqual("nested-label");
        expect(ifaceObj.iStruct).toEqual({ theAlpha: "a-val", theBeta: 42 });
        expect(ifaceObj.iStructArray).toEqual([
          { theAlpha: "first", theBeta: 1 },
          { theAlpha: "second", theBeta: 2 },
        ]);
        expect(ifaceObj.iReduced).toEqual([1, 2, 3]);

        // @ts-expect-error
        expect(() => ifaceObj.$as(ComplexImplementationObject)).toThrowError(
          "properties 'nestedStruct', 'multiStruct', 'multiStructArray', 'arrayValue' were not fully loaded",
        );
      })();
    });

    it("loads security metadata for interface property implementations", async () => {
      await apiServer.boundary(async () => {
        apiServer.use(
          MockOntologiesV2.OntologyObjectSets.loadMultipleObjectTypes(
            baseUrl,
            async ({ request }) => {
              expect(await request.json()).toMatchObject({
                loadPropertySecurities: true,
              });
              return {
                data: [
                  {
                    $primaryKey: { value: "k1", propertySecurityIndex: 0 },
                    $apiName: "ComplexImplementationObject",
                    localValue: { value: "hello", propertySecurityIndex: 0 },
                    nestedStruct: {
                      value: { label: "nested-label", count: 7 },
                      propertySecurityIndex: 0,
                    },
                    multiStruct: {
                      value: { alpha: "a-val", beta: 42 },
                      propertySecurityIndex: 0,
                    },
                    multiStructArray: [
                      {
                        value: { alpha: "first", beta: 1 },
                        propertySecurityIndex: 0,
                      },
                      {
                        value: { alpha: "second", beta: 2 },
                        propertySecurityIndex: 1,
                      },
                    ],
                    arrayValue: { value: 6, propertySecurityIndex: 1 },
                  },
                ],
                ...wireMappings,
                totalCount: "1",
                propertySecurities: [
                  {
                    disjunction: [
                      {
                        type: "propertyMarkingSummary",
                        conjunctive: ["marking"],
                      },
                    ],
                  },
                  { disjunction: [{ type: "unsupportedPolicy" }] },
                ],
              };
            },
          ),
        );

        const result = await client(ComplexImplementationInterface).fetchPage({
          $loadPropertySecurityMetadata: true,
        });
        const object = result.data[0];
        expect(object).toMatchObject({
          iLocal: "hello",
          iStructField: "nested-label",
          iStruct: { theAlpha: "a-val", theBeta: 42 },
          iStructArray: [
            { theAlpha: "first", theBeta: 1 },
            { theAlpha: "second", theBeta: 2 },
          ],
          iReduced: 6,
        });
        const markings = [
          { type: "propertyMarkings", conjunctive: ["marking"] },
        ];
        const unsupported = [{ type: "unsupportedPolicy" }];
        expect(object.$propertySecurities).toEqual({
          $primaryKey: markings,
          iLocal: markings,
          iStructField: markings,
          iStruct: markings,
          iStructArray: [markings, unsupported],
          iReduced: unsupported,
        });
      })();
    });

    it("allows $as back to the OT after $select only when no selected property has a non-local implementation", async () => {
      await apiServer.boundary(async () => {
        apiServer.use(
          MockOntologiesV2.OntologyObjectSets.loadMultipleObjectTypes(
            baseUrl,
            () => ({
              data: [
                {
                  __primaryKey: "k1",
                  __apiName: "ComplexImplementationObject",
                  id: "k1",
                  localValue: "hello",
                  nestedStruct: { label: "nested-label", count: 7 },
                  arrayValue: 6,
                },
              ],
              ...wireMappings,
              totalCount: "1",
              propertySecurities: [],
            }),
          ),
        );

        const structSelection: ComplexImplementationInterface.PropertyKeys[] = [
          "iStructField",
        ];
        const structWithAllBaseProperties = (
          await client(ComplexImplementationInterface).fetchPage({
            $select: structSelection,
            $includeAllBaseObjectProperties: true,
          })
        ).data[0];
        expect(() =>
          // @ts-expect-error
          structWithAllBaseProperties.$as(ComplexImplementationObject),
        ).toThrowError("properties 'nestedStruct' were not fully loaded");

        const structWithoutAllBaseProperties = (
          await client(ComplexImplementationInterface).fetchPage({
            $select: ["iStructField"],
          })
        ).data[0];
        expect(() =>
          // @ts-expect-error
          structWithoutAllBaseProperties.$as(ComplexImplementationObject),
        ).toThrowError("properties 'nestedStruct' were not fully loaded");

        const reducedSelection: ComplexImplementationInterface.PropertyKeys[] =
          ["iReduced"];
        const reducedWithAllBaseProperties = (
          await client(ComplexImplementationInterface).fetchPage({
            $select: reducedSelection,
            $includeAllBaseObjectProperties: true,
          })
        ).data[0];
        expect(() =>
          // @ts-expect-error
          reducedWithAllBaseProperties.$as(ComplexImplementationObject),
        ).toThrowError("properties 'arrayValue' were not fully loaded");

        const localOnly = (
          await client(ComplexImplementationInterface).fetchPage({
            $select: ["iLocal"],
          })
        ).data[0];
        expect(
          // @ts-expect-error
          localOnly.$as(ComplexImplementationObject).localValue,
        ).toEqual("hello");
      })();
    });

    it("allows $as back to the OT for an interface without reduced properties only with all base properties, then to any interface", async () => {
      await apiServer.boundary(async () => {
        apiServer.use(
          MockOntologiesV2.OntologyObjectSets.loadMultipleObjectTypes(
            baseUrl,
            () => ({
              data: [
                {
                  __primaryKey: "k1",
                  __apiName: "ComplexImplementationObject",
                  id: "k1",
                  localValue: "hello",
                  nestedStruct: { label: "nested-label", count: 7 },
                },
              ],
              ...wireMappings,
              totalCount: "1",
              propertySecurities: [],
            }),
          ),
        );

        const withoutAllBaseProperties = (
          await client(StructImplementationInterface).fetchPage()
        ).data[0];
        expect(() =>
          // @ts-expect-error
          withoutAllBaseProperties.$as(ComplexImplementationObject),
        ).toThrowError("properties 'nestedStruct' were not fully loaded");

        const withAllBaseProperties = (
          await client(StructImplementationInterface).fetchPage({
            $includeAllBaseObjectProperties: true,
          })
        ).data[0];
        // @ts-expect-error
        const asObject = withAllBaseProperties.$as(ComplexImplementationObject);
        expect(asObject.nestedStruct).toEqual({
          label: "nested-label",
          count: 7,
        });

        expect(asObject.$as(StructImplementationInterface)).toMatchObject({
          sLocal: "hello",
          sStructField: "nested-label",
        });
        expect(asObject.$as(ComplexImplementationInterface)).toMatchObject({
          iLocal: "hello",
          iStructField: "nested-label",
        });
      })();
    });

    it("rejects a scalar backing property for an array struct implementation", async () => {
      await apiServer.boundary(async () => {
        apiServer.use(
          MockOntologiesV2.OntologyObjectSets.loadMultipleObjectTypes(
            baseUrl,
            () => ({
              data: [
                {
                  __primaryKey: "k1",
                  __apiName: "ComplexImplementationObject",
                  id: "k1",
                  multiStructArray: { alpha: "first", beta: 1 },
                },
              ],
              ...wireMappings,
              totalCount: "1",
              propertySecurities: [],
            }),
          ),
        );

        await expect(
          client(ComplexImplementationInterface).fetchPage(),
        ).rejects.toThrowError("Expected 'multiStructArray' to be an array");
      })();
    });
  });
});
