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

import { PalantirApiError } from "@osdk/client";
import type { Sdk, SdkPackage } from "@osdk/client.unstable.tpsa";
import type { InterfaceType } from "@osdk/foundry.ontologies";
import type { GeneratorError } from "@osdk/generator-converters";
import {
  authHandlerMiddleware,
  LegacyFauxFoundry,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import { http, HttpResponse } from "msw";
import type { SetupServerApi } from "msw/node";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { OntologyMetadataResolver } from "./ontologyMetadataResolver.js";

describe("Load Ontologies Metadata", () => {
  let ontologyMetadataResolver: OntologyMetadataResolver;
  let apiServer: SetupServerApi;
  let fauxFoundry: LegacyFauxFoundry;

  beforeAll(async () => {
    const testSetup = startNodeApiServer(new LegacyFauxFoundry());

    ({ apiServer, fauxFoundry } = testSetup);
    ontologyMetadataResolver = new OntologyMetadataResolver(
      await testSetup.auth(),
      testSetup.fauxFoundry.baseUrl,
    );

    return () => {
      testSetup.apiServer.close();
    };
  });

  describe("request trace propagation", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it.each(["0123456789abcdef", "", undefined])(
      "uses the configured trace ID on ontology and metadata requests: %s",
      async (traceId) => {
        vi.stubEnv("TRACE_ID", traceId);
        const requests: Request[] = [];
        const onRequest = ({ request }: { request: Request }) => {
          requests.push(request.clone());
        };
        apiServer.events.on("request:start", onRequest);
        try {
          const result = await ontologyMetadataResolver
            .getWireOntologyDefinition(
              "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
              { objectTypesApiNamesToLoad: ["Employee"] },
            );
          expect(result.isOk()).toBe(true);
          expect(requests.map(request => request.method)).toEqual([
            "GET",
            "POST",
          ]);
          expect(new URL(requests[1].url).pathname).toMatch(/\/metadata$/);
          const spanIds = requests.map(request =>
            request.headers.get("X-B3-SpanId")
          );
          for (const request of requests) {
            expect(request.headers.get("X-B3-TraceId")).toBe(traceId || null);
            const spanId = request.headers.get("X-B3-SpanId");
            if (traceId) {
              expect(spanId).toMatch(/^[0-9a-f]{16}$/);
            } else {
              expect(spanId).toBeNull();
            }
            expect(request.headers.get("Authorization")).toBe(
              "Bearer myAccessToken",
            );
            expect(request.headers.get("Fetch-User-Agent")).toContain(
              "foundry-typescript-osdk-generator/",
            );
            expect(request.headers.has("X-B3-Sampled")).toBe(false);
          }
          if (traceId) {
            expect(new Set(spanIds).size).toBe(requests.length);
          }
          expect(await requests[1].clone().json()).toMatchObject({
            objectTypes: ["Employee"],
          });
        } finally {
          apiServer.events.removeListener("request:start", onRequest);
        }
      },
    );
  });

  it("Loads no object types and action types", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: [],
          actionTypesApiNamesToLoad: [],
          queryTypesApiNamesToLoad: [],
        },
      );

    if (ontologyDefinitions.isErr()) {
      throw new Error();
    }

    expect(ontologyDefinitions.value).toMatchInlineSnapshot(`
      {
        "agentVersionReferences": Map {},
        "externalInterfaces": Map {},
        "externalObjects": Map {},
        "queryVersionReferences": Map {},
        "requestedMetadata": {
          "actionTypes": {},
          "actionTypesFullMetadata": {},
          "agents": {},
          "interfaceTypes": {},
          "objectTypes": {},
          "ontology": {
            "apiName": "default-ontology",
            "defaultBranchOntologyVersion": "00000000-0000-0000-0000-000000000001",
            "description": "The default ontology",
            "displayName": "Ontology",
            "rid": "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
          },
          "queryTypes": {},
          "sharedPropertyTypes": {},
          "valueTypes": {},
        },
      }
    `);
  });

  it("Fails on missing entities for wire ontology", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: ["objectDoesNotExist", "Employee"],
          actionTypesApiNamesToLoad: ["action-does-not-exit"],
          linkTypesApiNamesToLoad: ["employee.doesNotExist"],
          queryTypesApiNamesToLoad: ["queryDoesNotExist"],
        },
      );

    if (ontologyDefinitions.isOk()) {
      throw new Error();
    }

    expect(errorDetails(ontologyDefinitions.error)).toEqual([
      {
        message: "Unable to find the following object types",
        params: undefined,
        unsafeParams: { objectTypeApiNames: ["objectDoesNotExist"] },
      },
      {
        message:
          "Link types were specified for object type, but it was not included in --objectTypes. Please add --objectTypes <objectTypeApiName>",
        params: undefined,
        unsafeParams: {
          linkTypeApiNames: ["doesNotExist"],
          objectTypeApiName: "employee",
        },
      },
      {
        message: "Unable to find requested query types",
        params: undefined,
        unsafeParams: { queryTypeApiNames: ["queryDoesNotExist"] },
      },
      {
        message: "Unable to find the following action types",
        params: undefined,
        unsafeParams: { actionTypeApiNames: ["action-does-not-exit"] },
      },
    ]);
  });

  it("Fails when link types reference object types not in --objectTypes", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: ["Employee"],
          actionTypesApiNamesToLoad: [],
          linkTypesApiNamesToLoad: [
            "Employee.peeps",
            "invalid.invalid",
          ],
        },
      );

    if (ontologyDefinitions.isOk()) {
      throw new Error();
    }

    expect(errorDetails(ontologyDefinitions.error)).toEqual([
      {
        message:
          "Link types were specified for object type, but it was not included in --objectTypes. Please add --objectTypes <objectTypeApiName>",
        params: undefined,
        unsafeParams: {
          linkTypeApiNames: ["invalid"],
          objectTypeApiName: "invalid",
        },
      },
    ]);
  });

  it("Captures errors while loading wire ontology definition", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyRid =
      "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361";
    apiServer.use(
      /**
       * List ActionTypes
       */
      http.get(
        "https://stack.palantir.com/api/v2/ontologies/:ontologyApiName/actionTypes",
        authHandlerMiddleware(async (req) => {
          return HttpResponse.json({
            data: [stubData.ActionTypeWithUnsupportedTypes],
          });
        }),
      ),
      http.get(
        "https://stack.palantir.com/api/v1/ontologies/:ontologyRid/objectTypes",
        authHandlerMiddleware(async ({ params }) => {
          if (params.ontologyRid !== ontologyRid) {
            return HttpResponse.json(
              { message: "Ontology not found" },
              { status: 404 },
            );
          }

          return HttpResponse.json({ error: "Internal Service Error" }, {
            status: 500,
          });
        }),
      ),
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        ontologyRid,
        {
          objectTypesApiNamesToLoad: undefined,
          actionTypesApiNamesToLoad: ["unsupportedAction"],
          queryTypesApiNamesToLoad: ["returnsObject"],
        },
      );

    if (ontologyDefinitions.isOk()) {
      throw new Error();
    }

    expect(errorDetails(ontologyDefinitions.error)).toEqual([
      {
        message:
          "Unable to load query because it takes an unloaded object type as a parameter. Make sure to specify it as an argument with --objectTypes <objectTypeApiName>.",
        params: undefined,
        unsafeParams: {
          objectTypeApiName: "Employee",
          propertyName: "output",
          queryApiName: "returnsObject",
        },
      },
      {
        message:
          "Unable to load action because it takes an unsupported parameter. Specify only the actions you want to load with the --actionTypes argument.",
        params: undefined,
        unsafeParams: {
          actionApiName: "unsupportedAction",
          actionParameterType: "{\"type\":\"unsupportedType\"}",
        },
      },
      {
        message:
          "Unable to load action because it takes an unloaded object type as a parameter. Make sure to specify it as an argument with --objectTypes <objectTypeApiName>.",
        params: undefined,
        unsafeParams: {
          actionApiName: "unsupportedAction",
          objectTypeApiName: "unsupported",
        },
      },
    ]);
  });

  it("Does not load any entity type using generatePackageV2", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: undefined,
          actionTypesApiNamesToLoad: undefined,
          linkTypesApiNamesToLoad: undefined,
        },
      );

    if (ontologyDefinitions.isErr()) {
      throw new Error();
    }

    const fullMetadata = ontologyDefinitions.value.requestedMetadata;
    expect(Object.keys(fullMetadata.objectTypes)).toHaveLength(0);
    expect(Object.keys(fullMetadata.actionTypes)).toHaveLength(0);
    expect(Object.keys(fullMetadata.queryTypes)).toHaveLength(0);
  });

  it("Fails on actions with unsupported return types", async () => {
    fauxFoundry.getDefaultOntology().registerActionType({
      apiName: "returnsAttachment",
      parameters: {},
      rid: "ri.actions.main.action-type.returnsAttachment",
      status: "ACTIVE",
      operations: [],
      returnType: { type: "attachment" },
    });

    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: [],
          actionTypesApiNamesToLoad: ["returnsAttachment"],
        },
      );

    if (ontologyDefinitions.isOk()) {
      throw new Error();
    }
    expect(errorDetails(ontologyDefinitions.error)).toEqual([
      {
        message:
          "Unable to load action because it returns an unsupported type. Specify only the actions you want to load with the --actionTypes argument.",
        params: undefined,
        unsafeParams: {
          actionApiName: "returnsAttachment",
          actionReturnType: "{\"type\":\"attachment\"}",
        },
      },
    ]);
  });

  it("Loads actions without a return type", async () => {
    fauxFoundry.getDefaultOntology().registerActionType({
      apiName: "returnsNothing",
      parameters: {},
      rid: "ri.actions.main.action-type.returnsNothing",
      status: "ACTIVE",
      operations: [],
    });

    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: [],
          actionTypesApiNamesToLoad: ["returnsNothing"],
        },
      );

    if (ontologyDefinitions.isErr()) {
      console.error(ontologyDefinitions.error);
      throw new Error();
    }
    const { actionTypes } = ontologyDefinitions.value.requestedMetadata;
    expect(Object.keys(actionTypes)).toEqual(["returnsNothing"]);
    expect(actionTypes.returnsNothing).not.toHaveProperty("returnType");
  });

  it("Loads object, action, interface types without link types", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: ["Employee"],
          actionTypesApiNamesToLoad: ["promoteEmployee"],
          interfaceTypesApiNamesToLoad: ["FooInterface"],
        },
      );

    if (ontologyDefinitions.isErr()) {
      console.error(ontologyDefinitions.error);
      throw new Error();
    }

    const fullMetadata = ontologyDefinitions.value.requestedMetadata;

    expect(Object.keys(fullMetadata.objectTypes)).toHaveLength(1);
    expect(fullMetadata.objectTypes.Employee.linkTypes)
      .toHaveLength(0);
    expect(Object.keys(fullMetadata.actionTypes)).toHaveLength(1);
    expect(Object.keys(fullMetadata.interfaceTypes)).toHaveLength(1);
    expect(ontologyDefinitions.value).toMatchSnapshot();
  });

  it("Requests action type full metadata when requested", async () => {
    let requestBody: Record<string, unknown> | undefined;
    apiServer.use(
      http.post(
        "https://stack.palantir.com/api/v2/ontologies/:ontology/metadata",
        async ({ request }) => {
          requestBody = await request.clone().json();
        },
      ),
    );

    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          actionTypesApiNamesToLoad: ["promoteEmployee"],
          includeActionTypeFullMetadata: true,
        },
      );

    if (ontologyDefinitions.isErr()) {
      throw new Error(ontologyDefinitions.error.join("\n"));
    }

    expect(requestBody).toMatchObject({ includeActionTypeFullMetadata: true });
  });

  it("Loads object and action types using only specified link types", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: ["Employee", "Office"],
          actionTypesApiNamesToLoad: ["promoteEmployee"],
          linkTypesApiNamesToLoad: ["Employee.peeps", "Employee.officeLink"],
        },
      );

    if (ontologyDefinitions.isErr()) {
      throw new Error(ontologyDefinitions.error.join("\n"));
    }

    const fullMetadata = ontologyDefinitions.value.requestedMetadata;

    expect(Object.keys(fullMetadata.objectTypes)).toHaveLength(2);
    expect(fullMetadata.objectTypes.Employee.linkTypes).toHaveLength(2);
    expect(fullMetadata.objectTypes.Office.linkTypes).toHaveLength(0);
    expect(Object.keys(fullMetadata.actionTypes)).toHaveLength(1);
    expect(ontologyDefinitions.value).toMatchSnapshot();
  });
  it("Loads action types with media refs, interface props, and structs", async () => {
    const ontologyMetadataResolver = new OntologyMetadataResolver(
      "myAccessToken",
      "https://stack.palantir.com",
    );
    const ontologyDefinitions = await ontologyMetadataResolver
      .getWireOntologyDefinition(
        "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        {
          objectTypesApiNamesToLoad: ["Employee", "Office"],
          actionTypesApiNamesToLoad: [
            "promoteEmployee",
            "deleteFooInterface",
            "createStructPerson",
            "actionTakesMedia",
          ],
          interfaceTypesApiNamesToLoad: ["FooInterface"],
        },
      );

    if (ontologyDefinitions.isErr()) {
      throw new Error(ontologyDefinitions.error.join("\n"));
    }

    const fullMetadata = ontologyDefinitions.value.requestedMetadata;

    expect(Object.keys(fullMetadata.objectTypes)).toHaveLength(2);
    expect(Object.keys(fullMetadata.actionTypes)).toHaveLength(4);
    expect(ontologyDefinitions.value).toMatchSnapshot();
  });
  it.each(["interfaceObject", "interfaceObjectSet"] as const)(
    "Throws error if loading action with missing %s interface type",
    async (parameterType) => {
      const actionApiName = `requires${parameterType}`;
      fauxFoundry.getDefaultOntology().registerActionType({
        ...stubData.ActionTakesInterface,
        apiName: actionApiName,
        rid: `ri.actions.main.action-type.${actionApiName}`,
        parameters: {
          deletedInterface: {
            ...stubData.ActionTakesInterface.parameters.deletedInterface,
            dataType: {
              type: parameterType,
              interfaceTypeApiName: "FooInterface",
            },
          },
        },
      });
      const ontologyMetadataResolver = new OntologyMetadataResolver(
        "myAccessToken",
        "https://stack.palantir.com",
      );
      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(
          "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
          {
            objectTypesApiNamesToLoad: ["Employee", "Office"],
            actionTypesApiNamesToLoad: [
              "promoteEmployee",
              actionApiName,
              "createStructPerson",
              "actionTakesMedia",
            ],
          },
        );

      if (ontologyDefinitions.isOk()) {
        throw new Error();
      }

      expect(errorDetails(ontologyDefinitions.error)).toEqual([
        {
          message:
            "Unable to load action because it takes an unloaded interface type as a parameter. Make sure to specify it as an argument with --interfaceTypes <interfaceTypeApiName>.",
          params: undefined,
          unsafeParams: {
            actionApiName,
            interfaceTypeApiName: "FooInterface",
          },
        },
      ]);
    },
  );

  describe("Load ontology metadata with agents", () => {
    const {
      weatherAgentApiName,
      weatherAgentVersion,
      weatherAgentOtherVersion,
      noArgumentsAgentApiName,
      noArgumentsAgentVersion,
    } = stubData;
    const ontologyRid =
      "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361";

    it("loads the selected agent versions and preserves their metadata", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {
          agentApiNamesToLoad: [
            `${weatherAgentApiName}:${weatherAgentOtherVersion.version}`,
            `${noArgumentsAgentApiName}:${noArgumentsAgentVersion.version}`,
          ],
        },
      );
      if (result.isErr()) {
        throw new Error(result.error.join("\n"));
      }
      expect(result.value.requestedMetadata.agents).toMatchInlineSnapshot(`
        {
          "noArgumentsAgent": {
            "agentStateType": {
              "fields": [],
              "type": "struct",
            },
            "apiName": "noArgumentsAgent",
            "argumentDefinitions": [],
            "contextItemDefinitions": [],
            "createdBy": "user",
            "createdTime": "2026-01-01T00:00:00Z",
            "eventDefinitions": [],
            "version": "1.2.3",
          },
          "weatherAgent": {
            "agentStateType": {
              "fields": [
                {
                  "dataType": {
                    "type": "integer",
                  },
                  "name": "temperature",
                },
              ],
              "type": "struct",
            },
            "apiName": "weatherAgent",
            "argumentDefinitions": [
              {
                "dataType": {
                  "type": "string",
                },
                "name": "city",
                "requirement": {
                  "type": "required",
                },
              },
            ],
            "contextItemDefinitions": [
              {
                "contextItemType": "weather-result",
                "dataType": {
                  "type": "string",
                },
              },
              {
                "contextItemType": "temperature",
                "dataType": {
                  "type": "nullable",
                  "wrappedType": {
                    "type": "integer",
                  },
                },
              },
            ],
            "createdBy": "user",
            "createdTime": "2026-01-01T00:00:00Z",
            "eventDefinitions": [
              {
                "eventType": "LookupWeather",
                "payloadType": {
                  "fields": [
                    {
                      "dataType": {
                        "type": "string",
                      },
                      "name": "city",
                    },
                  ],
                  "type": "struct",
                },
              },
              {
                "eventType": "SetTemperature",
                "payloadType": {
                  "type": "nullable",
                  "wrappedType": {
                    "type": "double",
                  },
                },
              },
            ],
            "version": "2.0.0",
          },
        }
      `);
      expect(result.value.agentVersionReferences).toEqual(
        new Map([
          [weatherAgentApiName, weatherAgentOtherVersion.version],
          [noArgumentsAgentApiName, noArgumentsAgentVersion.version],
        ]),
      );
      expect(result.value.requestedMetadata.objectTypes).toEqual({});
    });

    it.each([
      weatherAgentApiName,
      `${weatherAgentApiName}:`,
      `:${weatherAgentVersion.version}`,
    ])(
      "rejects an incomplete selection: %s",
      async selection => {
        const result = await ontologyMetadataResolver.getWireOntologyDefinition(
          ontologyRid,
          {
            agentApiNamesToLoad: [selection],
          },
        );
        if (result.isOk()) {
          throw new Error("Expected an invalid selection error");
        }
        expect(errorDetails(result.error)).toEqual([
          {
            message:
              "Agents require an API name and version in apiName:version format",
            params: undefined,
            unsafeParams: { agent: selection },
          },
        ]);
      },
    );

    it("rejects multiple versions of the same agent", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {
          agentApiNamesToLoad: [
            `${weatherAgentApiName}:${weatherAgentVersion.version}`,
            `${weatherAgentApiName}:${weatherAgentOtherVersion.version}`,
          ],
        },
      );
      if (result.isOk()) {
        throw new Error("Expected a duplicate agent error");
      }
      expect(errorDetails(result.error)).toEqual([
        {
          message: "Agent was specified multiple times",
          params: undefined,
          unsafeParams: { agentApiName: weatherAgentApiName },
        },
      ]);
    });

    it("reports metadata loading failures", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {
          agentApiNamesToLoad: [`${weatherAgentApiName}:99.0.0`],
        },
      );
      if (result.isOk()) {
        throw new Error("Expected a metadata loading error");
      }
      expect(errorDetails(result.error)).toMatchObject([
        {
          message: "Unable to load agent metadata",
          params: undefined,
          unsafeParams: {
            apiName: weatherAgentApiName,
            version: "99.0.0",
          },
        },
      ]);
    });
  });

  describe("Load ontology metadata with query types with versions", () => {
    it("Loads query types with versions", async () => {
      const ontologyMetadataResolver = new OntologyMetadataResolver(
        "myAccessToken",
        "https://stack.palantir.com",
      );
      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(
          "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
          {
            queryTypesApiNamesToLoad: ["addOne:0.0.9"],
          },
        );
      if (ontologyDefinitions.isErr()) {
        throw new Error(ontologyDefinitions.error.join("\n"));
      }

      expect(ontologyDefinitions.value.queryVersionReferences).toEqual(
        new Map([["addOne", "0.0.9"]]),
      );
      expect(
        ontologyDefinitions.value.requestedMetadata.queryTypes,
      ).toMatchInlineSnapshot(`
        {
          "addOne:0.0.9": {
            "apiName": "addOne",
            "displayName": "myFunction",
            "output": {
              "type": "integer",
            },
            "parameters": {
              "n": {
                "dataType": {
                  "type": "integer",
                },
                "required": true,
              },
            },
            "rid": "ri.function-registry.main.function.abd64ff3-276e-48c5-afee-5a6ef0b2ea47",
            "typeReferences": {},
            "version": "0.0.9",
          },
        }
      `);
    });

    it("Loads query types with no versions", async () => {
      const ontologyMetadataResolver = new OntologyMetadataResolver(
        "myAccessToken",
        "https://stack.palantir.com",
      );
      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(
          "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
          {
            queryTypesApiNamesToLoad: ["addOne"],
          },
        );
      if (ontologyDefinitions.isErr()) {
        throw new Error(ontologyDefinitions.error.join("\n"));
      }

      expect(ontologyDefinitions.value.queryVersionReferences).toEqual(
        new Map(),
      );
      expect(
        ontologyDefinitions.value.requestedMetadata.queryTypes,
      ).toMatchInlineSnapshot(`
        {
          "addOne": {
            "apiName": "addOne",
            "displayName": "myFunction",
            "output": {
              "type": "integer",
            },
            "parameters": {
              "n": {
                "dataType": {
                  "type": "integer",
                },
                "required": true,
              },
            },
            "rid": "ri.function-registry.main.function.abd64ff3-276e-48c5-afee-5a6ef0b2ea47",
            "typeReferences": {},
            "version": "0.0.9",
          },
        }
      `);
    });

    it("rejects multiple version references for the same query", async () => {
      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(
          "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
          {
            queryTypesApiNamesToLoad: ["addOne", "addOne:2.x"],
          },
        );

      if (ontologyDefinitions.isOk()) {
        throw new Error("Expected duplicate query references to be rejected");
      }
      expect(errorDetails(ontologyDefinitions.error)).toEqual([
        {
          message: "Query type was specified multiple times",
          params: undefined,
          unsafeParams: { queryTypeApiName: "addOne" },
        },
      ]);
    });
  });

  describe("extended interface validation", () => {
    const ontologyRid =
      "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361";

    const grandparentInterface: InterfaceType = {
      apiName: "GrandparentInterface",
      description: "Grandparent interface",
      displayName: "Grandparent Interface",
      rid: "ri.interface.main.interface.grandparent",
      extendsInterfaces: [],
      allExtendsInterfaces: [],
      properties: {},
      allProperties: {},
      propertiesV2: {},
      allPropertiesV2: {},
      links: {},
      allLinks: {},
      implementedByObjectTypes: [],
    };

    const parentInterface: InterfaceType = {
      apiName: "ParentInterface",
      description: "Parent interface",
      displayName: "Parent Interface",
      rid: "ri.interface.main.interface.parent",
      extendsInterfaces: ["GrandparentInterface"],
      allExtendsInterfaces: ["GrandparentInterface"],
      properties: {},
      allProperties: {},
      propertiesV2: {},
      allPropertiesV2: {},
      links: {},
      allLinks: {},
      implementedByObjectTypes: [],
    };

    const childInterface: InterfaceType = {
      apiName: "ChildInterface",
      description: "Child interface",
      displayName: "Child Interface",
      rid: "ri.interface.main.interface.child",
      extendsInterfaces: ["ParentInterface"],
      allExtendsInterfaces: ["ParentInterface", "GrandparentInterface"],
      properties: {},
      allProperties: {},
      propertiesV2: {},
      allPropertiesV2: {},
      links: {},
      allLinks: {},
      implementedByObjectTypes: [],
    };

    const directOnlyChildInterface: InterfaceType = {
      apiName: "DirectOnlyChildInterface",
      description: "Interface with only extendsInterfaces populated",
      displayName: "Direct Only Child Interface",
      rid: "ri.interface.main.interface.direct-only-child",
      extendsInterfaces: ["ParentInterface"],
      allExtendsInterfaces: [],
      properties: {},
      allProperties: {},
      propertiesV2: {},
      allPropertiesV2: {},
      links: {},
      allLinks: {},
      implementedByObjectTypes: [],
    };

    function createExternalPackageInfo(
      interfaceTypeRids: string[],
    ): Map<
      string,
      { sdkPackage: SdkPackage; sdk: Sdk; packageVersion: string }
    > {
      const sdkPackageRid = "ri.third-party-applications.main.sdk-package.123";
      const repositoryRid = "ri.artifacts.main.repository.123";
      const packageName = "@external/sdk";
      const version = "1.0.0";
      return new Map([
        [
          sdkPackageRid,
          {
            packageVersion: version,
            sdkPackage: {
              rid: sdkPackageRid,
              repositoryRid,
              packageName,
            },
            sdk: {
              sdkPackageRid,
              repositoryRid,
              packageName,
              version,
              inputs: {
                dataScope: {
                  type: "ontologyV2",
                  ontologyV2: {
                    ontologyRid,
                    objectTypes: [],
                    linkTypes: [],
                    actionTypes: [],
                    functions: [],
                    sdkPackages: {},
                    interfaceTypes: interfaceTypeRids,
                  },
                },
              },
              npm: {
                npmPackageName: packageName,
                npmGeneratorVersion: "2.0.0",
                status: {
                  type: "success",
                  success: { timestamp: "2026-01-01T00:00:00Z" },
                },
                telemetryContext: undefined,
                enableBetaFeatures: false,
              },
              pypi: undefined,
              conda: undefined,
              maven: undefined,
              ontologyPackageRid: undefined,
            },
          },
        ],
      ]);
    }

    beforeAll(() => {
      const ontology = fauxFoundry.getDefaultOntology();
      ontology.registerInterfaceType(grandparentInterface);
      ontology.registerInterfaceType(parentInterface);
      ontology.registerInterfaceType(childInterface);
      ontology.registerInterfaceType(directOnlyChildInterface);
    });

    it("fails when direct and transitive extended parent interfaces are missing", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {
          interfaceTypesApiNamesToLoad: ["ChildInterface"],
        },
      );

      if (result.isOk()) {
        throw new Error("Expected missing extended interface errors");
      }

      expect(errorDetails(result.error)).toEqual([
        {
          message:
            "Unable to load interface type because an extended parent interface is not loaded. Please specify the parent interface type with --interfaceTypes <parentInterfaceApiName>",
          params: undefined,
          unsafeParams: {
            interfaceTypeApiName: "ChildInterface",
            parentInterfaceApiName: "ParentInterface",
          },
        },
        {
          message:
            "Unable to load interface type because an extended parent interface is not loaded. Please specify the parent interface type with --interfaceTypes <parentInterfaceApiName>",
          params: undefined,
          unsafeParams: {
            interfaceTypeApiName: "ChildInterface",
            parentInterfaceApiName: "GrandparentInterface",
          },
        },
      ]);
    });

    it("fails when parent interface is listed only in extendsInterfaces", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {
          interfaceTypesApiNamesToLoad: ["DirectOnlyChildInterface"],
        },
      );

      if (result.isOk()) {
        throw new Error("Expected missing extended interface error");
      }

      expect(errorDetails(result.error)).toEqual([
        {
          message:
            "Unable to load interface type because an extended parent interface is not loaded. Please specify the parent interface type with --interfaceTypes <parentInterfaceApiName>",
          params: undefined,
          unsafeParams: {
            interfaceTypeApiName: "DirectOnlyChildInterface",
            parentInterfaceApiName: "ParentInterface",
          },
        },
      ]);
    });

    it("succeeds when all extended parent interfaces are included", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {
          interfaceTypesApiNamesToLoad: [
            "ChildInterface",
            "ParentInterface",
            "GrandparentInterface",
          ],
        },
      );

      if (result.isErr()) {
        throw new Error(result.error.join("\n"));
      }

      expect(
        Object.keys(result.value.requestedMetadata.interfaceTypes),
      ).toEqual(
        expect.arrayContaining([
          "ChildInterface",
          "ParentInterface",
          "GrandparentInterface",
        ]),
      );
    });

    it(
      "succeeds when missing extended parent interfaces come from an external package",
      async () => {
        const result = await ontologyMetadataResolver.getWireOntologyDefinition(
          ontologyRid,
          {
            interfaceTypesApiNamesToLoad: ["ChildInterface"],
          },
          createExternalPackageInfo([
            parentInterface.rid,
            grandparentInterface.rid,
          ]),
        );

        if (result.isErr()) {
          throw new Error(result.error.join("\n"));
        }

        expect(result.value.externalInterfaces).toEqual(
          new Map([
            ["ParentInterface", "@external/sdk"],
            ["GrandparentInterface", "@external/sdk"],
          ]),
        );
      },
    );

    it(
      "fails when an extended parent interface is missing from both --interfaceTypes and external packages",
      async () => {
        const result = await ontologyMetadataResolver.getWireOntologyDefinition(
          ontologyRid,
          {
            interfaceTypesApiNamesToLoad: ["ChildInterface"],
          },
          createExternalPackageInfo([parentInterface.rid]),
        );

        if (result.isOk()) {
          throw new Error("Expected missing extended interface error");
        }

        expect(errorDetails(result.error)).toEqual([
          {
            message:
              "Unable to load interface type because an extended parent interface is not loaded. Please specify the parent interface type with --interfaceTypes <parentInterfaceApiName>",
            params: undefined,
            unsafeParams: {
              interfaceTypeApiName: "ChildInterface",
              parentInterfaceApiName: "GrandparentInterface",
            },
          },
        ]);
      },
    );
  });

  describe("loadMetadata permission and not-found errors", () => {
    const ontologyRid =
      "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361";

    afterEach(() => {
      apiServer.resetHandlers();
    });

    it.each([
      {
        status: 403,
        errorCode: "PERMISSION_DENIED",
        errorName: "PermissionDenied",
        apiMessage: "Permission denied for requested interface",
        apiDescription: "Missing access to interface type",
      },
      {
        status: 404,
        errorCode: "NOT_FOUND",
        errorName: "InterfaceTypeNotFound",
        apiMessage: "Requested interface was not found",
        apiDescription: "Interface type not found in ontology",
      },
    ])(
      "returns a clear GeneratorError when loadMetadata fails with $status and interfaces were requested",
      async ({
        status,
        errorCode,
        errorName,
        apiMessage,
        apiDescription,
      }) => {
        apiServer.use(
          http.post(
            `${fauxFoundry.baseUrl}/api/v2/ontologies/:ontology/metadata`,
            () =>
              HttpResponse.json(
                {
                  message: apiMessage,
                  errorCode,
                  errorName,
                  errorDescription: apiDescription,
                  errorInstanceId: "error-instance-123",
                  parameters: { interfaceType: "ParentInterface" },
                },
                { status },
              ),
          ),
        );

        const result = await ontologyMetadataResolver.getWireOntologyDefinition(
          ontologyRid,
          {
            interfaceTypesApiNamesToLoad: ["ChildInterface"],
          },
        );

        if (result.isOk()) {
          throw new Error("Expected a GeneratorError");
        }

        expect(errorDetails(result.error)).toEqual([
          {
            message:
              "Unable to load ontology metadata. A requested entity or an extended parent interface may be missing from the application data scope or inaccessible with the current token.",
            params: {
              statusCode: status,
              errorCode,
              errorName,
              errorInstanceId: "error-instance-123",
            },
            unsafeParams: {
              interfaceTypeApiNames: ["ChildInterface"],
              errorMessage: apiMessage,
              errorDescription: apiDescription,
              errorParameters: { interfaceType: "ParentInterface" },
            },
          },
        ]);
      },
    );

    it("rethrows permission errors when no interfaces were requested", async () => {
      apiServer.use(
        http.post(
          `${fauxFoundry.baseUrl}/api/v2/ontologies/:ontology/metadata`,
          () =>
            HttpResponse.json(
              {
                message: "Permission denied",
                errorCode: "PERMISSION_DENIED",
                errorName: "PermissionDenied",
              },
              { status: 403 },
            ),
        ),
      );

      await expect(
        ontologyMetadataResolver.getWireOntologyDefinition(ontologyRid, {
          objectTypesApiNamesToLoad: ["Employee"],
        }),
      ).rejects.toThrow(PalantirApiError);
    });

    it(
      "rethrows non-permission/not-found errors even when interfaces were requested",
      async () => {
        apiServer.use(
          http.post(
            `${fauxFoundry.baseUrl}/api/v2/ontologies/:ontology/metadata`,
            () =>
              HttpResponse.json(
                {
                  message: "Internal server error",
                  errorCode: "INTERNAL",
                  errorName: "InternalError",
                },
                { status: 500 },
              ),
          ),
        );

        await expect(
          ontologyMetadataResolver.getWireOntologyDefinition(ontologyRid, {
            interfaceTypesApiNamesToLoad: ["ChildInterface"],
          }),
        ).rejects.toThrow(PalantirApiError);
      },
    );
  });
});

function errorDetails(errors: GeneratorError[]) {
  return errors.map(({ message, params, unsafeParams }) => ({
    message,
    params,
    unsafeParams,
  }));
}
