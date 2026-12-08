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
  ActionMetadata,
  InterfaceMetadata,
  ObjectMetadata,
  QueryMetadata,
} from "@osdk/api";
import type { AgentMetadata } from "@osdk/api/unstable";
import {
  $Actions,
  $Agents,
  $Interfaces,
  $Objects,
  $Queries,
} from "@osdk/client.test.ontology";
import {
  LegacyFauxFoundry,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from "vitest";

import type { Client } from "./Client.js";
import { createClient } from "./createClient.js";

describe("FetchMetadata", () => {
  let client: Client;
  let fauxFoundry: LegacyFauxFoundry;

  beforeAll(() => {
    fauxFoundry = new LegacyFauxFoundry();
    const testSetup = startNodeApiServer(fauxFoundry, createClient);
    ({ client } = testSetup);
    return () => {
      testSetup.apiServer.close();
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches object metadata correctly", async () => {
    const objectMetadata = await client.fetchMetadata($Objects.Employee);

    expectTypeOf(objectMetadata).toEqualTypeOf<ObjectMetadata>();

    expect(objectMetadata).toMatchInlineSnapshot(`
      {
        "apiName": "Employee",
        "description": "A full-time or part-time 

       employee of our firm",
        "displayName": "Employee",
        "icon": {
          "color": "blue",
          "name": "person",
          "type": "blueprint",
        },
        "implements": [
          "FooInterface",
        ],
        "interfaceImplementations": {
          "FooInterface": {
            "fooIdp": {
              "propertyApiName": "office",
              "type": "localProperty",
            },
            "fooSpt": {
              "propertyApiName": "fullName",
              "type": "localProperty",
            },
          },
        },
        "interfaceMap": {
          "FooInterface": {
            "fooIdp": "office",
            "fooSpt": "fullName",
          },
        },
        "inverseInterfaceMap": {
          "FooInterface": {
            "fullName": "fooSpt",
            "office": "fooIdp",
          },
        },
        "links": {
          "lead": {
            "multiplicity": false,
            "targetType": "Employee",
          },
          "officeLink": {
            "multiplicity": false,
            "targetType": "Office",
          },
          "peeps": {
            "multiplicity": true,
            "targetType": "Employee",
          },
          "visitedOffices": {
            "multiplicity": true,
            "targetType": "Office",
          },
        },
        "pluralDisplayName": "Employees",
        "primaryKeyApiName": "employeeId",
        "primaryKeyType": "integer",
        "properties": {
          "bonusHistory": {
            "description": "Bonus history with the latest amount as its main value",
            "displayName": undefined,
            "hasReducers": true,
            "mainValue": {
              "fields": [
                "amount",
              ],
            },
            "multiplicity": true,
            "nullable": true,
            "type": {
              "amount": "integer",
              "year": "integer",
            },
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "class": {
            "description": "",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "employeeId": {
            "description": undefined,
            "displayName": undefined,
            "multiplicity": false,
            "nullable": false,
            "type": "integer",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "employeeLocation": {
            "description": "Geotime series reference of the location of the employee",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "geotimeSeriesReference",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "employeeProfile": {
            "description": "Employee profile with main value being the bio",
            "displayName": undefined,
            "mainValue": {
              "fields": [
                "bio",
              ],
            },
            "multiplicity": false,
            "nullable": true,
            "type": {
              "bio": "string",
              "yearsExperience": "integer",
            },
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "employeeSensor": {
            "description": "TimeSeries sensor of the status of the employee",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "stringTimeseries",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "employeeStatus": {
            "description": "TimeSeries of the status of the employee",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "stringTimeseries",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "favoriteRestaurants": {
            "description": undefined,
            "displayName": undefined,
            "hasReducers": false,
            "mainValue": undefined,
            "multiplicity": true,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "fullName": {
            "description": undefined,
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "office": {
            "description": "The unique "ID" of the employee's \\"primary\\" assigned office.
       This is some more text.",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "performanceScores": {
            "description": "Array of performance scores with reducers",
            "displayName": undefined,
            "hasReducers": true,
            "mainValue": undefined,
            "multiplicity": true,
            "nullable": true,
            "type": "double",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "skillSet": {
            "description": "The skills of the employee",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "skillSetEmbedding": {
            "description": "Vectorized skill set",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "vector",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "startDate": {
            "description": "The date the employee was hired (most recently, if they were re-hired)",
            "displayName": undefined,
            "multiplicity": false,
            "nullable": true,
            "type": "datetime",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
        },
        "rid": "ri.ontology.main.object-type.401ac022-89eb-4591-8b7e-0a912b9efb44",
        "status": "ACTIVE",
        "titleProperty": "fullName",
        "type": "object",
        "visibility": "NORMAL",
      }
    `);
  });

  it("fetches interface metadata correctly", async () => {
    const interfaceMetadata = await client.fetchMetadata(
      $Interfaces.FooInterface,
    );

    expectTypeOf(interfaceMetadata).toEqualTypeOf<InterfaceMetadata>();

    expect(interfaceMetadata).toMatchInlineSnapshot(`
      {
        "apiName": "FooInterface",
        "description": "Interface for Foo",
        "displayName": "Foo Interface",
        "implementedBy": [
          "Employee",
          "Person",
        ],
        "implements": [],
        "links": {
          "toBar": {
            "multiplicity": true,
            "targetType": "interface",
            "targetTypeApiName": "BarInterface",
          },
        },
        "properties": {
          "fooArray": {
            "description": "An array-valued Foo property",
            "displayName": "Foo Array",
            "hasReducers": false,
            "mainValue": undefined,
            "multiplicity": true,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "fooIdp": {
            "description": "A Foo IDP",
            "displayName": "Foo IDP",
            "multiplicity": false,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
          "fooSpt": {
            "description": "A foo",
            "displayName": "Foo",
            "multiplicity": false,
            "nullable": true,
            "type": "string",
            "valueFormatting": undefined,
            "valueTypeApiName": undefined,
          },
        },
        "rid": "ri.interface.main.interface.1",
        "type": "interface",
      }
    `);
  });

  it("fetches action metadata correctly", async () => {
    const actionMetadata = await client.fetchMetadata($Actions.moveOffice);

    expectTypeOf(actionMetadata).toEqualTypeOf<ActionMetadata>();

    expect(actionMetadata).toMatchInlineSnapshot(`
      {
        "apiName": "moveOffice",
        "description": "Update an office's physical location",
        "displayName": "move-office",
        "modifiedEntities": {
          "Office": {
            "created": false,
            "modified": true,
          },
        },
        "parameters": {
          "newAddress": {
            "description": "The office's new physical address (not necessarily shipping address)",
            "displayName": "New Address",
            "multiplicity": false,
            "nullable": true,
            "type": "string",
          },
          "newCapacity": {
            "description": "The maximum seated-at-desk capacity of the new office (maximum fire-safe capacity may be higher)",
            "displayName": "New Capacity",
            "multiplicity": false,
            "nullable": true,
            "type": "integer",
          },
          "officeId": {
            "description": undefined,
            "displayName": "Office ID",
            "multiplicity": false,
            "nullable": false,
            "type": "string",
          },
          "officeNames": {
            "description": "A list of all office names",
            "displayName": "Office Names",
            "multiplicity": true,
            "nullable": true,
            "type": "integer",
          },
        },
        "rid": "ri.ontology.main.action-type.9f84017d-cf17-4fa8-84c3-8e01e5d594f2",
        "status": "ACTIVE",
        "type": "action",
        "unsanitizedApiName": "moveOffice",
      }
    `);
  });

  it("fetches query metadata correctly", async () => {
    const queryMetadata = await client.fetchMetadata(
      $Queries.queryAcceptsObject,
    );

    expectTypeOf(queryMetadata).toEqualTypeOf<QueryMetadata>();

    expect(queryMetadata).toMatchInlineSnapshot(`
      {
        "apiName": "queryAcceptsObject",
        "description": "description of the query that takes object types",
        "displayName": "QueryAcceptsObject",
        "output": {
          "nullable": false,
          "object": "Employee",
          "type": "object",
        },
        "parameters": {
          "object": {
            "description": undefined,
            "nullable": false,
            "object": "Employee",
            "type": "object",
          },
        },
        "rid": "ri.function-registry.main.function.9b55870a-63c7-4d48-8f06-9627c0805968",
        "type": "query",
        "typeReferences": undefined,
        "version": "0.11.0",
      }
    `);
  });

  it("fetches agent metadata correctly", async () => {
    const ontology = fauxFoundry.getOntology(fauxFoundry.defaultOntologyRid);
    const definition = {
      ...stubData.weatherAgentVersion,
      agentRid: stubData.weatherAgentResponse.agentRid,
    };
    vi.spyOn(ontology, "getAgentDef").mockReturnValueOnce(definition);

    const agentMetadata = await client.fetchMetadata($Agents.weatherAgent);

    expectTypeOf(agentMetadata).toEqualTypeOf<AgentMetadata>();
    expect(agentMetadata).toMatchInlineSnapshot(`
      {
        "agentState": {
          "nullable": false,
          "struct": {
            "temperature": {
              "nullable": false,
              "optional": false,
              "type": "integer",
            },
          },
          "type": "struct",
        },
        "apiName": "weatherAgent",
        "arguments": {
          "city": {
            "nullable": false,
            "optional": false,
            "type": "string",
          },
        },
        "contextItems": {
          "temperature": {
            "nullable": true,
            "type": "integer",
          },
          "weather-result": {
            "nullable": false,
            "type": "string",
          },
        },
        "createdBy": "user",
        "createdTime": "2026-01-01T00:00:00Z",
        "events": {
          "LookupWeather": {
            "nullable": false,
            "struct": {
              "city": {
                "nullable": false,
                "optional": false,
                "type": "string",
              },
            },
            "type": "struct",
          },
          "SetTemperature": {
            "nullable": true,
            "type": "double",
          },
        },
        "rid": "ri.aip-agents.main.agent.weather",
        "type": "agent",
        "version": "1.2.3",
      }
    `);
  });

  it("fetches agent metadata for the requested version", async () => {
    const agent = { ...$Agents.noArgumentsAgent, version: "2.0.0" };

    const agentMetadata = await client.fetchMetadata(agent);

    expect(agentMetadata.version).toBe("2.0.0");
  });
});
