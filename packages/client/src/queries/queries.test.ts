/*
 * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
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
  Media,
  MediaReference,
  MediaUpload,
  ObjectSet,
  ObjectSpecifier,
  Osdk,
  OsdkBase,
  QueryDefinition,
} from "@osdk/api";
import { __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction } from "@osdk/api/unstable";
import {
  $Queries,
  acceptsThreeDimensionalAggregationFunction,
  acceptsTwoDimensionalAggregationFunction,
  addOne,
  Employee,
  FooInterface,
  incrementPersonAge,
  incrementPersonAgeComplex,
  queryAcceptsInterface,
  queryAcceptsInterfaceObjectSet,
  queryAcceptsMediaReference,
  queryAcceptsObject,
  queryAcceptsObjectSets,
  queryReturnsMediaReference,
  queryTypeReturnsArrayOfObjects,
  queryTypeReturnsMap,
  returnsDate,
  returnsTimestamp,
  threeDimensionalAggregationFunction,
  twoDimensionalAggregationFunction,
} from "@osdk/client.test.ontology";
import type {
  DataValue,
  QueryDataType,
  QueryTypeV2,
} from "@osdk/foundry.ontologies";
import {
  LegacyFauxFoundry,
  msw,
  type SetupServer,
  startNodeApiServer,
} from "@osdk/shared.test";
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  expectTypeOf,
  it,
} from "vitest";

import type { Client } from "../Client.js";
import { createClient } from "../createClient.js";

describe("queries", () => {
  let client: Client;
  let apiServer: SetupServer;
  let fauxFoundry: LegacyFauxFoundry;

  beforeAll(() => {
    fauxFoundry = new LegacyFauxFoundry();
    const testSetup = startNodeApiServer(fauxFoundry, createClient);
    ({ client, apiServer } = testSetup);
    return () => {
      testSetup.apiServer.close();
    };
  });

  it("simple query works", async () => {
    const result = await client(addOne).executeFunction({ n: 2 });
    expect(result).toBe(3);
  });

  describe("Queries that accept objects work do not break", () => {
    it("Works when using $apiName, $primaryKey", async () => {
      const fn = client(queryAcceptsObject).executeFunction;
      type InferredParamType = Parameters<typeof fn>[0];
      expectTypeOf<{
        object: {
          $apiName: "Employee";
          $primaryKey: number;
        };
      }>().toMatchTypeOf<InferredParamType>();

      const result = await client(queryAcceptsObject).executeFunction({
        object: {
          $apiName: "Employee",
          $primaryKey: 50030,
        },
      });
      expect(result).toEqual({
        $apiName: "Employee",
        $objectType: "Employee",
        $primaryKey: 50031,
        $objectSpecifier: "Employee:50031",
      });
    });

    it("Works when using an existing object", async () => {
      const employee = await client(Employee).fetchOne(50030);
      const result = await client(queryAcceptsObject).executeFunction({
        object: employee,
      });
      expect(result).toEqual({
        $apiName: "Employee",
        $objectType: "Employee",
        $primaryKey: 50031,
        $objectSpecifier: "Employee:50031",
      });
    });

    it("Works when using a primary key", async () => {
      const result = await client(queryAcceptsObject).executeFunction({
        object: 50030,
      });
      expect(result).toEqual({
        $apiName: "Employee",
        $objectType: "Employee",
        $primaryKey: 50031,
        $objectSpecifier: "Employee:50031",
      });
    });

    it("Works when explicitly typing object with OsdkBase", async () => {
      /**
       * We do this test because we used to type object parameters with OsdkBase
       */
      const objectQueryParameter = {
        $apiName: "Employee",
        $objectType: "Employee",
        $primaryKey: 50030,
        $title: "Test",
        $objectSpecifier: "Employee:50031" as ObjectSpecifier<Employee>,
      } satisfies OsdkBase<Employee>;
      const result = await client(queryAcceptsObject).executeFunction({
        object: objectQueryParameter,
      });
      expect(result).toEqual({
        $apiName: "Employee",
        $objectType: "Employee",
        $primaryKey: 50031,
        $objectSpecifier: "Employee:50031",
      });
    });
    it("Works when passing in interfaces", async () => {
      const clientBoundQueryFunction = client(
        queryAcceptsInterface,
      ).executeFunction;
      type InferredParamType = Parameters<typeof clientBoundQueryFunction>[0];

      expectTypeOf<{
        interfaceObject: {
          $objectType: "Employee" | "Person";
          $primaryKey: string | number;
        };
      }>().toMatchTypeOf<InferredParamType>();

      expectTypeOf<{
        interfaceObject: Osdk.Instance<FooInterface>;
      }>().toMatchTypeOf<InferredParamType>();

      const result = await client(queryAcceptsInterface).executeFunction({
        interfaceObject: { $objectType: "Employee", $primaryKey: 50030 },
      });

      expect(result).toEqual({
        $apiName: "FooInterface",
        $objectType: "Employee",
        $primaryKey: 50031,
        $objectSpecifier: "Employee:50031",
        $title: undefined,
      });
    });

    it("Works when passing in interface object sets", async () => {
      const os = client(FooInterface);
      const result = await client(
        queryAcceptsInterfaceObjectSet,
      ).executeFunction({
        interfaceObjectSet: os,
      });

      expect(result).toEqual(50030);
    });
  });

  it("accepts objectSets", async () => {
    const employeeObjectSet = client(Employee);
    const result = await client(queryAcceptsObjectSets).executeFunction({
      objectSet: employeeObjectSet,
    });

    expectTypeOf<ObjectSet<Employee>>().toMatchTypeOf<typeof result>();
  });

  it("returns array of objects", async () => {
    const result = await client(queryTypeReturnsArrayOfObjects).executeFunction(
      {
        people: ["Brad", "George", "Ryan"],
      },
    );

    expect(result).toEqual([
      {
        $apiName: "Employee",
        $objectSpecifier: "Employee:50030",
        $objectType: "Employee",
        $primaryKey: 50030,
        $title: undefined,
      },
    ]);
  });

  describe("interfaces and interface object sets in responses", () => {
    const interfaceObjectSetRid = "ri.object-set.main.versioned-object-set.foo";

    const returnsInterfaceObjectSetByRid: QueryDefinition = {
      type: "query",
      apiName: "returnsInterfaceObjectSetByRid",
    };
    const returnsStructWithInterfaces: QueryDefinition = {
      type: "query",
      apiName: "returnsStructWithInterfaces",
    };

    beforeAll(() => {
      const ontology = fauxFoundry.getDefaultOntology();

      const interfaceObjectSetQuery: QueryTypeV2 = {
        apiName: returnsInterfaceObjectSetByRid.apiName,
        displayName: "returnsInterfaceObjectSetByRid",
        parameters: {},
        output: {
          type: "interfaceObjectSet",
          interfaceTypeApiName: "FooInterface",
        },
        rid: "ri.function-registry.main.function.returnsInterfaceObjectSetByRid",
        version: "0.0.1",
        typeReferences: {},
      };
      ontology.registerQueryType(interfaceObjectSetQuery, (_req, ds) => {
        ds.registerObjectSet(interfaceObjectSetRid, {
          type: "interfaceBase",
          interfaceType: "FooInterface",
        });
        return { value: interfaceObjectSetRid };
      });

      const structQuery: QueryTypeV2 = {
        apiName: returnsStructWithInterfaces.apiName,
        displayName: "returnsStructWithInterfaces",
        parameters: {},
        output: {
          type: "array",
          subType: {
            type: "struct",
            fields: [
              { name: "label", fieldType: { type: "string" } },
              {
                name: "lists",
                fieldType: {
                  type: "interfaceObjectSet",
                  interfaceTypeApiName: "FooInterface",
                },
              },
              {
                name: "interfaces",
                fieldType: {
                  type: "array",
                  subType: {
                    type: "interfaceObject",
                    interfaceTypeApiName: "FooInterface",
                  },
                },
              },
              {
                name: "objects",
                fieldType: {
                  type: "array",
                  subType: {
                    type: "object",
                    objectApiName: "Employee",
                    objectTypeApiName: "Employee",
                  },
                },
              },
            ],
          },
        },
        rid: "ri.function-registry.main.function.returnsStructWithInterfaces",
        version: "0.0.1",
        typeReferences: {},
      };
      ontology.registerQueryType(structQuery, () => ({
        value: [
          {
            label: "first",
            lists: { type: "interfaceBase", interfaceType: "FooInterface" },
            interfaces: [
              { objectTypeApiName: "Employee", primaryKeyValue: 50030 },
            ],
            objects: [50030, 50031],
          },
        ],
      }));
    });

    it("hydrates a top-level interfaceObjectSet returned by rid", async () => {
      const result = (await client(
        returnsInterfaceObjectSetByRid,
      ).executeFunction()) as ObjectSet<FooInterface>;

      const page = await result.fetchPage();
      expect(page.data.length).toBeGreaterThan(0);
      expect(page.data.map((o) => o.$apiName)).toEqual(
        page.data.map(() => "FooInterface"),
      );
    });

    it("hydrates interfaceObjectSet, array<interface>, and array<object> struct fields", async () => {
      const [result] = (await client(
        returnsStructWithInterfaces,
      ).executeFunction()) as Array<{
        label: string;
        lists: ObjectSet<FooInterface>;
        interfaces: OsdkBase<FooInterface>[];
        objects: OsdkBase<Employee>[];
      }>;

      expect(result.label).toBe("first");

      const page = await result.lists.fetchPage();
      expect(page.data.length).toBeGreaterThan(0);
      expect(page.data.every((o) => o.$apiName === "FooInterface")).toBe(true);

      expect(result.interfaces).toEqual([
        {
          $apiName: "FooInterface",
          $objectType: "Employee",
          $primaryKey: 50030,
          $objectSpecifier: "Employee:50030",
          $title: undefined,
        },
      ]);
      expect(result.objects).toEqual([
        {
          $apiName: "Employee",
          $objectType: "Employee",
          $primaryKey: 50030,
          $objectSpecifier: "Employee:50030",
          $title: undefined,
        },
        {
          $apiName: "Employee",
          $objectType: "Employee",
          $primaryKey: 50031,
          $objectSpecifier: "Employee:50031",
          $title: undefined,
        },
      ]);
    });
  });

  describe("type references in responses", () => {
    interface Node {
      owner: OsdkBase<FooInterface>;
      lists: ObjectSet<FooInterface>;
      children: Node[];
      next?: Node;
    }
    interface Team {
      members: OsdkBase<Employee>[];
      department?: Department;
    }
    interface Department {
      teams: Record<string, Team>;
    }

    const nodeReference: QueryDataType = {
      type: "typeReference",
      typeId: "node",
    };
    const nodeDefinition: QueryDataType = {
      type: "struct",
      fields: [
        {
          name: "owner",
          fieldType: {
            type: "interfaceObject",
            interfaceTypeApiName: "FooInterface",
          },
        },
        {
          name: "lists",
          fieldType: {
            type: "interfaceObjectSet",
            interfaceTypeApiName: "FooInterface",
          },
        },
        {
          name: "children",
          fieldType: { type: "array", subType: nodeReference },
        },
        {
          name: "next",
          fieldType: {
            type: "union",
            unionTypes: [nodeReference, { type: "null" }],
          },
        },
      ],
    };

    const nodeWireValue = (
      primaryKeyValue: number,
      links: { children?: DataValue[]; next?: DataValue } = {},
    ): DataValue => ({
      owner: { objectTypeApiName: "Employee", primaryKeyValue },
      lists: { type: "interfaceBase", interfaceType: "FooInterface" },
      children: [],
      next: null,
      ...links,
    });

    const hydratedOwner = ($primaryKey: number) => ({
      $apiName: "FooInterface",
      $objectType: "Employee",
      $primaryKey,
      $objectSpecifier: `Employee:${$primaryKey}`,
      $title: undefined,
    });

    const registerQuery = (
      apiName: string,
      queryType: Pick<QueryTypeV2, "output" | "typeReferences"> &
        Partial<Pick<QueryTypeV2, "parameters">>,
      value: DataValue,
    ): QueryDefinition => {
      fauxFoundry.getDefaultOntology().registerQueryType(
        {
          apiName,
          displayName: apiName,
          parameters: {},
          rid: `ri.function-registry.main.function.${apiName}`,
          version: "0.0.1",
          ...queryType,
        },
        () => ({ value }),
      );
      return { type: "query", apiName };
    };

    it("hydrates every populated level of a recursive struct", async () => {
      const query = registerQuery(
        "returnsRecursiveNode",
        { output: nodeReference, typeReferences: { node: nodeDefinition } },
        nodeWireValue(50030, {
          children: [
            nodeWireValue(50031, { children: [nodeWireValue(50032)] }),
          ],
          next: nodeWireValue(50033),
        }),
      );

      const root = (await client(query).executeFunction()) as Node;

      expect(root.owner).toEqual(hydratedOwner(50030));
      expect(root.children[0].owner).toEqual(hydratedOwner(50031));
      expect(root.children[0].children[0].owner).toEqual(hydratedOwner(50032));
      expect(root.next?.owner).toEqual(hydratedOwner(50033));

      const page = await root.children[0].children[0].lists.fetchPage();
      expect(page.data.length).toBeGreaterThan(0);
      expect(page.data.every((o) => o.$apiName === "FooInterface")).toBe(true);
    });

    it("leaves a null nullable reference unset", async () => {
      const query = registerQuery(
        "returnsNodeWithNullNext",
        { output: nodeReference, typeReferences: { node: nodeDefinition } },
        nodeWireValue(50030, { next: null }),
      );

      const root = (await client(query).executeFunction()) as Node;

      expect(root.owner).toEqual(hydratedOwner(50030));
      expect(root.next).toBeUndefined();
    });

    it("handles a long linked list", async () => {
      interface ListNode {
        data: string;
        next?: ListNode;
      }
      const listReference: QueryDataType = {
        type: "typeReference",
        typeId: "list",
      };
      let list: DataValue = { data: "last", next: null };
      for (let i = 1; i < 2000; i++) {
        list = { data: "node", next: list };
      }
      const query = registerQuery(
        "returnsLongLinkedList",
        {
          output: listReference,
          typeReferences: {
            list: {
              type: "struct",
              fields: [
                { name: "data", fieldType: { type: "string" } },
                {
                  name: "next",
                  fieldType: {
                    type: "union",
                    unionTypes: [listReference, { type: "null" }],
                  },
                },
              ],
            },
          },
        },
        list,
      );

      let node = (await client(query).executeFunction()) as ListNode;
      let length = 1;
      while (node.next != null) {
        node = node.next;
        length++;
      }

      expect(length).toBe(2000);
      expect(node).toEqual({ data: "last", next: undefined });
    });

    it("hydrates structs that reference each other through maps and nullable fields", async () => {
      const query = registerQuery(
        "returnsMutuallyRecursiveStructs",
        {
          output: { type: "typeReference", typeId: "department" },
          typeReferences: {
            department: {
              type: "struct",
              fields: [
                {
                  name: "teams",
                  fieldType: {
                    type: "entrySet",
                    keyType: { type: "string" },
                    valueType: { type: "typeReference", typeId: "team" },
                  },
                },
              ],
            },
            team: {
              type: "struct",
              fields: [
                {
                  name: "members",
                  fieldType: {
                    type: "set",
                    subType: {
                      type: "object",
                      objectApiName: "Employee",
                      objectTypeApiName: "Employee",
                    },
                  },
                },
                {
                  name: "department",
                  fieldType: {
                    type: "union",
                    unionTypes: [
                      { type: "typeReference", typeId: "department" },
                      { type: "null" },
                    ],
                  },
                },
              ],
            },
          },
        },
        {
          teams: [
            {
              key: "outer",
              value: {
                members: [50030],
                department: {
                  teams: [
                    {
                      key: "inner",
                      value: { members: [50031], department: null },
                    },
                  ],
                },
              },
            },
          ],
        },
      );

      const result = (await client(query).executeFunction()) as Department;

      expect(result).toEqual({
        teams: {
          outer: {
            members: [
              {
                $apiName: "Employee",
                $objectType: "Employee",
                $primaryKey: 50030,
                $objectSpecifier: "Employee:50030",
                $title: undefined,
              },
            ],
            department: {
              teams: {
                inner: {
                  members: [
                    {
                      $apiName: "Employee",
                      $objectType: "Employee",
                      $primaryKey: 50031,
                      $objectSpecifier: "Employee:50031",
                      $title: undefined,
                    },
                  ],
                  department: undefined,
                },
              },
            },
          },
        },
      });
    });

    it("rejects when the referenced definition is missing", async () => {
      const query = registerQuery(
        "returnsMissingReference",
        { output: nodeReference, typeReferences: {} },
        nodeWireValue(50030),
      );

      await expect(client(query).executeFunction()).rejects.toThrow(
        "Missing definition for type reference node",
      );
    });

    it("rejects when the reference does not point to a struct", async () => {
      const query = registerQuery(
        "returnsReferenceToItself",
        { output: nodeReference, typeReferences: { node: nodeReference } },
        nodeWireValue(50030),
      );

      await expect(client(query).executeFunction()).rejects.toThrow(
        'Unsupported type "typeReference" for type reference node',
      );
    });

    it("does not load definitions used only by parameters", async () => {
      const query = registerQuery(
        "returnsNodeWithUnrelatedParameter",
        {
          parameters: {
            filter: {
              dataType: { type: "typeReference", typeId: "filter" },
              required: false,
            },
          },
          output: nodeReference,
          typeReferences: {
            node: nodeDefinition,
            filter: {
              type: "struct",
              fields: [
                {
                  name: "target",
                  fieldType: {
                    type: "object",
                    objectApiName: "NotInOntology",
                    objectTypeApiName: "NotInOntology",
                  },
                },
              ],
            },
          },
        },
        nodeWireValue(50030),
      );

      const root = (await client(query).executeFunction()) as Node;

      expect(root.owner).toEqual(hydratedOwner(50030));
    });

    it("hydrates referenced structs in streamed batches", async () => {
      const query = registerQuery(
        "streamsRecursiveNodes",
        {
          output: { type: "array", subType: nodeReference },
          typeReferences: { node: nodeDefinition },
        },
        [],
      );
      const events = [
        {
          type: "data",
          value: [nodeWireValue(50030, { next: nodeWireValue(50031) })],
        },
        { type: "data", value: [nodeWireValue(50032)] },
      ];
      apiServer.use(
        msw.http.post(
          `https://stack.palantir.com/api/v2/functions/queries/${query.apiName}/streamingExecute`,
          () =>
            new Response(
              events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""),
              { headers: { "Content-Type": "text/event-stream" } },
            ),
          { once: true },
        ),
      );

      const nodes: Node[] = [];
      for await (const node of client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
      ).executeStreamingFunction(query)) {
        nodes.push(node as Node);
      }

      expect(nodes.map((node) => node.owner)).toEqual([
        hydratedOwner(50030),
        hydratedOwner(50032),
      ]);
      expect(nodes[0].next?.owner).toEqual(hydratedOwner(50031));
      expect(nodes[1].next).toBeUndefined();
      const page = await nodes[0].lists.fetchPage();
      expect(page.data.length).toBeGreaterThan(0);
    });
  });

  it("no params work", async () => {
    const resultWithTimestamp =
      await client(returnsTimestamp).executeFunction();
    expect(resultWithTimestamp).toBe("2019-01-01T00:00:00.000Z");

    const resultWithDate = await client(returnsDate).executeFunction();
    expect(resultWithDate).toBe("2019-01-01");
  });

  it("returns and accepts structs property", async () => {
    const result = await client(incrementPersonAge).executeFunction({
      person: { firstName: "John", lastName: "Doe", age: 42 },
    });
    expect(result).toEqual({
      firstName: "John",
      lastName: "Doe",
      age: 43,
    });
  });

  it("returns and accepts structs property with nulls in response", async () => {
    const result = await client(incrementPersonAge).executeFunction({
      person: { firstName: "Joe", lastName: "Joseph", age: 54 },
    });
    expect(result).toEqual({
      firstName: "Joe",
      lastName: "Joseph",
      age: undefined,
    });
  });

  it("returns and accepts complex structs property", async () => {
    const employee = await client(Employee).fetchOne(50030);
    const result = await client(incrementPersonAgeComplex).executeFunction({
      person: { firstName: "John", lastName: "Doe", age: 42, object: employee },
    });
    expect(result).toEqual({
      firstName: "John",
      lastName: "Doe",
      age: 43,
      object: {
        $apiName: "Employee",
        $objectType: "Employee",
        $primaryKey: 50031,
        $objectSpecifier: "Employee:50031",
      },
    });
  });

  it("two dimensional aggregation response works", async () => {
    const result = await client(
      twoDimensionalAggregationFunction,
    ).executeFunction();
    expectTypeOf<typeof result>().toEqualTypeOf<
      { key: string; value: number }[]
    >;
    expect(result).toEqual([
      { key: "Q-AFN", value: 1 },
      {
        key: "Q-AFO",
        value: 2,
      },
    ]);
  });

  it("two dimensional aggregation request/response works", async () => {
    const clientBoundQueryFunction = client(
      acceptsTwoDimensionalAggregationFunction,
    ).executeFunction;
    type InferredParamType = Parameters<typeof clientBoundQueryFunction>[0];

    expectTypeOf<{
      aggFunction: { key: string; value: number }[];
    }>().toMatchTypeOf<InferredParamType>();

    const result = await client(
      acceptsTwoDimensionalAggregationFunction,
    ).executeFunction({
      aggFunction: [
        {
          key: "testKey1",
          value: 1,
        },
        {
          key: "testKey2",
          value: 2,
        },
      ],
    });
    expectTypeOf<typeof result>().toEqualTypeOf<
      { key: string; value: number }[]
    >;

    expect(result).toEqual([
      { key: "responseKey1", value: 3 },
      {
        key: "responseKey2",
        value: 4,
      },
    ]);
  });

  it("three dimensional aggregation response works", async () => {
    const result = await client(
      threeDimensionalAggregationFunction,
    ).executeFunction();

    expectTypeOf<typeof result>().toEqualTypeOf<
      {
        key: string;
        groups: {
          key: { startValue: string | undefined; endValue: string | undefined };
          value: number;
        }[];
      }[]
    >;
    expect(result).toEqual([
      {
        key: "Q-AFN",
        groups: [
          {
            key: {
              startValue: "2010-10-01T00:00:00Z",
              endValue: "2010-10-02T00:00:00Z",
            },
            value: 65.0,
          },
        ],
      },
      { key: "Q-AFO", groups: [] },
    ]);
  });

  it("throws when response is null and response is non-nullable", async () => {
    try {
      const result = await client(addOne).executeFunction({ n: 3 });
      expect.fail("Should not reach here");
    } catch (e) {
      expect((e as Error).message).toMatch(
        `Got null response when nullable was not allowed`,
      );
    }
  });

  it("three dimensional aggregation request/response works", async () => {
    const clientBoundQueryFunction = client(
      acceptsThreeDimensionalAggregationFunction,
    ).executeFunction;
    type InferredParamType = Parameters<typeof clientBoundQueryFunction>[0];

    expectTypeOf<{
      aggFunction: {
        key: string;
        groups: {
          key: { startValue: string | undefined; endValue: string };
          value: number;
        }[];
      }[];
    }>().toMatchTypeOf<InferredParamType>();

    const result = await client(
      acceptsThreeDimensionalAggregationFunction,
    ).executeFunction({
      aggFunction: [
        {
          key: "testKey1",
          groups: [
            {
              key: {
                startValue: "2010-10-01T00:00:00Z",
                endValue: "2010-10-02T00:00:00Z",
              },
              value: 65.0,
            },
          ],
        },
        {
          key: "testKey2",
          groups: [],
        },
      ],
    });

    expect(result).toEqual([
      {
        key: "Q-AFN",
        groups: [
          {
            key: {
              startValue: "2010-10-01T00:00:00Z",
              endValue: "2010-10-02T00:00:00Z",
            },
            value: 65.0,
          },
        ],
      },
      {
        key: "Q-AFO",
        groups: [],
      },
    ]);
  });

  it("map type request and response works", async () => {
    const clientBoundQueryFunction =
      client(queryTypeReturnsMap).executeFunction;
    type InferredParamType = Parameters<typeof clientBoundQueryFunction>[0];

    expectTypeOf<InferredParamType>().toMatchTypeOf<{
      peopleMap: Partial<Record<ObjectSpecifier<Employee>, string>>;
    }>();

    const myMap: Record<ObjectSpecifier<Employee>, string> = {
      ["Employee:person1" as any]: "hi",
    };
    const result = await client(queryTypeReturnsMap).executeFunction({
      peopleMap: myMap,
    });

    expect(result).toMatchInlineSnapshot(`
      {
        "Employee:50030": "bye",
      }
    `);

    expectTypeOf<typeof result>().toMatchTypeOf<
      Partial<Record<ObjectSpecifier<Employee>, number>>
    >();

    const object = await client(Employee).fetchOne(50030);

    const value = result[object.$objectSpecifier];

    expect(value).toBe("bye");
  });

  it("accepts and returns objects", async () => {
    const employeeObjectSet = client(Employee);
    const result = await client(queryAcceptsObjectSets).executeFunction({
      objectSet: employeeObjectSet,
    });

    expectTypeOf<ObjectSet<Employee>>().toMatchTypeOf<typeof result>();
  });
  it("queries are enumerable", () => {
    const queries = Object.keys($Queries);
    expect(queries).toStrictEqual([
      "acceptsThreeDimensionalAggregationFunction",
      "acceptsTwoDimensionalAggregationFunction",
      "addOne",
      "incrementPersonAge",
      "incrementPersonAgeComplex",
      "queryAcceptsInterface",
      "queryAcceptsInterfaceObjectSet",
      "queryAcceptsMediaReference",
      "queryAcceptsObject",
      "queryAcceptsObjectSets",
      "queryOutputsInterface",
      "queryReturnsMediaReference",
      "queryTypeReturnsArray",
      "queryTypeReturnsArrayOfObjects",
      "queryTypeReturnsMap",
      "returnsDate",
      "returnsObject",
      "returnsTimestamp",
      "threeDimensionalAggregationFunction",
      "twoDimensionalAggregationFunction",
    ]);
  });

  it("queries work with arrays", async () => {
    const result = await client($Queries.queryTypeReturnsArray).executeFunction(
      { people: ["Brad", "George", "Ryan"] },
    );
    expect(result).toEqual(["Pitt", "Clooney", "Reynolds"]);
  });

  it("pinned queries call execute with the right version", async () => {
    const result = await client($Queries.addOne).executeFunction({
      n: 2,
    });
    expect(result).toEqual(3);

    const result2 = await client({
      ...$Queries.addOne,
      version: "0.0.1",
    }).executeFunction({
      n: 6,
    });
    expect(result2).toEqual(7);
  });

  it("non-pinned queries call execute with the right version", async () => {
    // The stubbed data for version 0.0.5 does not exist. This test passes
    // because executeQuery is called without a version and our stubs resolve to latest.
    const result2 = await client({
      ...$Queries.addOne,
      version: "0.0.5",
      isFixedVersion: false,
    }).executeFunction({
      n: 2,
    });
    expect(result2).toEqual(3);
  });

  describe("media reference queries", () => {
    it("returns a hydrated Media object from query", async () => {
      const result = await client(queryReturnsMediaReference).executeFunction();

      expectTypeOf<typeof result>().toEqualTypeOf<Media>();

      expect(typeof result.fetchContents).toBe("function");
      expect(typeof result.fetchMetadata).toBe("function");
      expect(typeof result.getMediaReference).toBe("function");

      const mediaRef = result.getMediaReference();
      expect(mediaRef.mimeType).toBe("image/png");
      expect(mediaRef.reference.type).toBe("mediaSetViewItem");
      expect(mediaRef.reference.mediaSetViewItem.mediaItemRid).toBe(
        "ri.mio.main.media-item.test-item-rid",
      );
    });

    it("accepts MediaReference as input", async () => {
      const mediaRef: MediaReference = {
        mimeType: "image/png",
        reference: {
          type: "mediaSetViewItem",
          mediaSetViewItem: {
            mediaItemRid: "ri.mio.main.media-item.test-item-rid",
            mediaSetRid: "ri.mio.main.media-set.test-set-rid",
            mediaSetViewRid: "ri.mio.main.media-set-view.test-view-rid",
            token: "test-token",
          },
        },
      };

      const result = await client(queryAcceptsMediaReference).executeFunction({
        media: mediaRef,
      });

      expectTypeOf<typeof result>().toEqualTypeOf<Media>();
      expect(result.getMediaReference().mimeType).toBe("image/png");
    });

    it("accepts Media object as input (extracts MediaReference)", async () => {
      const mediaRef: MediaReference = {
        mimeType: "image/png",
        reference: {
          type: "mediaSetViewItem",
          mediaSetViewItem: {
            mediaItemRid: "ri.mio.main.media-item.test-item-rid",
            mediaSetRid: "ri.mio.main.media-set.test-set-rid",
            mediaSetViewRid: "ri.mio.main.media-set-view.test-view-rid",
            token: "test-token",
          },
        },
      };

      const mockMedia: Media = {
        fetchContents: () => new Response(),
        fetchMetadata: () => ({
          path: "/test.png",
          sizeBytes: 1000,
          mediaType: "image/png",
        }),
        getMediaReference: () => mediaRef,
      };

      const result = await client(queryAcceptsMediaReference).executeFunction({
        media: mockMedia,
      });

      expectTypeOf<typeof result>().toEqualTypeOf<Media>();
      expect(result.getMediaReference().mimeType).toBe("image/png");
    });

    it("query parameter type accepts Media, MediaReference, or MediaUpload", () => {
      const clientBoundQueryFunction = client(
        queryAcceptsMediaReference,
      ).executeFunction;
      type InferredParamType = Parameters<typeof clientBoundQueryFunction>[0];

      expectTypeOf<{
        media: MediaReference;
      }>().toMatchTypeOf<InferredParamType>();

      expectTypeOf<{ media: Media }>().toMatchTypeOf<InferredParamType>();

      expectTypeOf<{ media: MediaUpload }>().toMatchTypeOf<InferredParamType>();
    });
  });

  describe("executeStreamingFunction", () => {
    const STREAMING_URL_BASE =
      "https://stack.palantir.com/api/v2/functions/queries";

    function sseResponse(events: unknown[]): Response {
      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          for (const event of events) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
            );
          }
          controller.close();
        },
      });
      return new Response(stream, {
        headers: { "Content-Type": "text/event-stream" },
      });
    }

    afterEach(() => {
      apiServer.resetHandlers();
    });

    it("yields the value of a single-event non-streaming response", async () => {
      apiServer.use(
        msw.http.post(
          `${STREAMING_URL_BASE}/${addOne.apiName}/streamingExecute`,
          () => sseResponse([{ type: "data", value: 3 }]),
        ),
      );

      const items: number[] = [];
      for await (const item of client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
      ).executeStreamingFunction(addOne, { n: 2 })) {
        items.push(item);
      }
      expect(items).toEqual([3]);
    });

    it("flattens batched array results across multiple events", async () => {
      apiServer.use(
        msw.http.post(
          `${STREAMING_URL_BASE}/${queryTypeReturnsArrayOfObjects.apiName}/streamingExecute`,
          () =>
            sseResponse([
              { type: "data", value: [50030, 50031] },
              { type: "data", value: [50032] },
            ]),
        ),
      );

      const items: Array<OsdkBase<Employee>> = [];
      for await (const item of client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
      ).executeStreamingFunction(queryTypeReturnsArrayOfObjects, {
        people: ["Brad", "George", "Ryan"],
      })) {
        items.push(item);
      }
      expect(items).toEqual([
        {
          $apiName: "Employee",
          $objectType: "Employee",
          $primaryKey: 50030,
          $objectSpecifier: "Employee:50030",
          $title: undefined,
        },
        {
          $apiName: "Employee",
          $objectType: "Employee",
          $primaryKey: 50031,
          $objectSpecifier: "Employee:50031",
          $title: undefined,
        },
        {
          $apiName: "Employee",
          $objectType: "Employee",
          $primaryKey: 50032,
          $objectSpecifier: "Employee:50032",
          $title: undefined,
        },
      ]);
    });

    it("stops consuming when the caller breaks out of the loop", async () => {
      apiServer.use(
        msw.http.post(
          `${STREAMING_URL_BASE}/${queryTypeReturnsArrayOfObjects.apiName}/streamingExecute`,
          () =>
            sseResponse([
              { type: "data", value: [50030, 50031] },
              { type: "data", value: [50032] },
            ]),
        ),
      );

      const items: Array<OsdkBase<Employee>> = [];
      for await (const item of client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
      ).executeStreamingFunction(queryTypeReturnsArrayOfObjects, {
        people: ["Brad", "George", "Ryan"],
      })) {
        items.push(item);
        break;
      }
      expect(items).toHaveLength(1);
      expect(items[0].$primaryKey).toBe(50030);
    });

    it("throws on error events, attaching error fields", async () => {
      apiServer.use(
        msw.http.post(
          `${STREAMING_URL_BASE}/${addOne.apiName}/streamingExecute`,
          () =>
            sseResponse([
              {
                type: "error",
                errorCode: "INVALID_ARGUMENT",
                errorName: "QueryRuntimeError",
                errorInstanceId: "abc-123",
                errorDescription: "Division by zero",
                parameters: {},
              },
            ]),
        ),
      );

      let caught: any;
      try {
        for await (const _ of client(
          __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
        ).executeStreamingFunction(addOne, { n: 2 })) {
          // unreachable
        }
        expect.fail("expected stream to throw");
      } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(Error);
      expect((caught as Error).message).toContain("Division by zero");
      expect(caught.errorName).toBe("QueryRuntimeError");
      expect(caught.errorCode).toBe("INVALID_ARGUMENT");
      expect(caught.errorInstanceId).toBe("abc-123");
    });

    it("yields elements of an array-returning query as the element type", () => {
      const stream = client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
      ).executeStreamingFunction(queryTypeReturnsArrayOfObjects, {
        people: [],
      });
      expectTypeOf<typeof stream>().toMatchTypeOf<
        AsyncIterable<OsdkBase<Employee>>
      >();
    });

    it("yields the scalar value for a non-array query", () => {
      const stream = client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
      ).executeStreamingFunction(addOne, { n: 1 });
      expectTypeOf<typeof stream>().toMatchTypeOf<AsyncIterable<number>>();
    });
  });
});
