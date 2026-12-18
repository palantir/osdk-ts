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

import type { GeneratorError } from "@osdk/generator-converters";
import {
  authHandlerMiddleware,
  LegacyFauxFoundry,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import { http, HttpResponse } from "msw";
import type { SetupServerApi } from "msw/node";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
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

  describe("ontology version", () => {
    const ontologyRid =
      "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361";
    const defaultBranchOntologyVersion = "00000000-0000-0000-0000-00000000002a";
    const pinnedOntologyVersion = "00000000-0000-0000-0000-000000000007";
    const branch =
      "ri.ontology.main.branch.00000000-0000-0000-0000-000000000001";
    const employeeRid = "ri.ontology.main.object-type.employee";
    const officeRid = "ri.ontology.main.object-type.office";
    const buildingRid = "ri.ontology.main.object-type.building";
    const employeeOfficeRid = "ri.ontology.main.relation.employee-office";
    const officeBuildingRid = "ri.ontology.main.relation.office-building";
    const promoteEmployeeRid = "ri.actions.main.action-type.promote-employee";
    const locatedRid = "ri.ontology.main.interface.located";

    const linkTypeSide = (
      apiName: string,
      objectTypeApiName: string,
      linkTypeRid: string,
    ) => ({
      apiName,
      displayName: apiName,
      status: "ACTIVE",
      objectTypeApiName,
      cardinality: "MANY",
      linkTypeRid,
    });

    const objectType = (
      apiName: string,
      rid: string,
      linkTypes: ReturnType<typeof linkTypeSide>[],
    ) => ({
      objectType: {
        apiName,
        displayName: apiName,
        pluralDisplayName: apiName,
        status: "ACTIVE",
        icon: { type: "blueprint", name: "person", color: "blue" },
        primaryKey: "id",
        titleProperty: "id",
        properties: { id: { dataType: { type: "string" }, rid: "property" } },
        rid,
      },
      linkTypes,
      implementsInterfaces: [],
      implementsInterfaces2: {},
      sharedPropertyTypeMapping: {},
    });

    const pinnedEntities = {
      objectTypes: {
        Employee: objectType("Employee", employeeRid, [
          linkTypeSide("office", "Office", employeeOfficeRid),
        ]),
        Office: objectType("Office", officeRid, [
          linkTypeSide("employees", "Employee", employeeOfficeRid),
          linkTypeSide("building", "Building", officeBuildingRid),
        ]),
        Building: objectType("Building", buildingRid, [
          linkTypeSide("offices", "Office", officeBuildingRid),
        ]),
      },
      actionTypes: {
        "promote-employee": {
          apiName: "promote-employee",
          status: "ACTIVE",
          parameters: {},
          rid: promoteEmployeeRid,
          operations: [],
        },
      },
      interfaceTypes: {
        Located: {
          rid: locatedRid,
          apiName: "Located",
          displayName: "Located",
          properties: {},
          allProperties: {},
          propertiesV2: {},
          allPropertiesV2: {},
          extendsInterfaces: [],
          allExtendsInterfaces: [],
          implementedByObjectTypes: [],
          links: {},
          allLinks: {},
        },
      },
    };

    const pinnedRids = {
      objectTypeRids: [employeeRid, officeRid],
      linkTypeRids: [employeeOfficeRid],
      actionTypeRids: [promoteEmployeeRid],
      interfaceTypeRids: [locatedRid],
    };

    let requestedUrls: URL[];
    let requestBodies: unknown[];
    let respondedEntities: Record<string, unknown>;

    const metadataResponse = () =>
      HttpResponse.json({
        ontology: {
          apiName: "default-ontology",
          displayName: "Ontology",
          description: "The default ontology",
          rid: ontologyRid,
          defaultBranchOntologyVersion,
        },
        objectTypes: {},
        actionTypes: {},
        actionTypesFullMetadata: {},
        queryTypes: {},
        interfaceTypes: {},
        sharedPropertyTypes: {},
        valueTypes: {},
        ...respondedEntities,
      });

    const externalPackageInfo = new Map([
      ["ri.third-party-applications.main.sdk-package.external", {
        sdkPackage: {},
        sdk: {
          npm: { npmPackageName: "@external/osdk" },
          inputs: {
            dataScope: { ontologyV2: { objectTypes: [], interfaceTypes: [] } },
          },
        },
        packageVersion: "1.0.0",
      }],
    ]) as unknown as Parameters<
      OntologyMetadataResolver["getWireOntologyDefinition"]
    >[2];

    beforeEach(() => {
      requestedUrls = [];
      requestBodies = [];
      respondedEntities = {};
      apiServer.use(
        http.post(
          "https://stack.palantir.com/api/v2/ontologies/:ontology/metadata",
          async ({ request }) => {
            requestedUrls.push(new URL(request.url));
            requestBodies.push(await request.json());
            return metadataResponse();
          },
        ),
        http.get(
          "https://stack.palantir.com/api/v2/ontologies/:ontology/fullMetadata",
          ({ request }) => {
            requestedUrls.push(new URL(request.url));
            return metadataResponse();
          },
        ),
      );
    });

    afterEach(() => {
      apiServer.resetHandlers();
    });

    it("loads the latest ontology version when not pinned", async () => {
      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(ontologyRid, {});

      if (ontologyDefinitions.isErr()) {
        throw new Error(ontologyDefinitions.error.join("\n"));
      }

      expect(
        requestedUrls.map(url => url.searchParams.has("ontologyVersion")),
      ).toEqual([false]);
    });

    it.each([
      ["loadMetadata", new Map()],
      ["getFullMetadata", externalPackageInfo],
    ])(
      "loads through %s at a pinned ontology version",
      async (_, extPackageInfo) => {
        const ontologyDefinitions = await ontologyMetadataResolver
          .getWireOntologyDefinition(
            ontologyRid,
            {},
            extPackageInfo,
            undefined,
            pinnedOntologyVersion,
          );

        if (ontologyDefinitions.isErr()) {
          throw new Error(ontologyDefinitions.error.join("\n"));
        }

        expect(
          requestedUrls.map(url => url.searchParams.get("ontologyVersion")),
        ).toEqual([pinnedOntologyVersion]);
      },
    );

    it("requests pinned entities by rid from loadMetadata", async () => {
      respondedEntities = {
        objectTypes: {
          Employee: pinnedEntities.objectTypes.Employee,
          Office: {
            ...pinnedEntities.objectTypes.Office,
            linkTypes: [
              linkTypeSide("employees", "Employee", employeeOfficeRid),
            ],
          },
        },
        actionTypes: pinnedEntities.actionTypes,
        interfaceTypes: pinnedEntities.interfaceTypes,
      };

      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(
          ontologyRid,
          { ...pinnedRids, queryTypesApiNamesToLoad: [] },
          new Map(),
          undefined,
          pinnedOntologyVersion,
        );

      if (ontologyDefinitions.isErr()) {
        throw new Error(ontologyDefinitions.error.join("\n"));
      }

      expect(requestBodies).toEqual([{
        objectTypes: [],
        linkTypes: [],
        actionTypes: [],
        queryTypes: [],
        interfaceTypes: [],
        ...pinnedRids,
      }]);
      expect(
        requestedUrls.map(url => url.searchParams.get("ontologyVersion")),
      ).toEqual([pinnedOntologyVersion]);
    });

    it("selects pinned entities by rid from getFullMetadata", async () => {
      respondedEntities = pinnedEntities;

      const ontologyDefinitions = await ontologyMetadataResolver
        .getWireOntologyDefinition(
          ontologyRid,
          pinnedRids,
          externalPackageInfo,
          undefined,
          pinnedOntologyVersion,
        );

      if (ontologyDefinitions.isErr()) {
        throw new Error(ontologyDefinitions.error.join("\n"));
      }

      const { requestedMetadata } = ontologyDefinitions.value;
      expect({
        objectTypes: Object.fromEntries(
          Object.entries(requestedMetadata.objectTypes).map((
            [objectTypeApiName, { linkTypes }],
          ) => [objectTypeApiName, linkTypes.map(({ apiName }) => apiName)]),
        ),
        actionTypes: Object.keys(requestedMetadata.actionTypes),
        interfaceTypes: Object.keys(requestedMetadata.interfaceTypes),
        requestedUrls: requestedUrls.map(url =>
          url.searchParams.get("ontologyVersion")
        ),
        requestBodies,
      }).toEqual({
        objectTypes: { Employee: ["office"], Office: ["employees"] },
        actionTypes: ["promote-employee"],
        interfaceTypes: ["Located"],
        requestedUrls: [pinnedOntologyVersion],
        requestBodies: [],
      });
    });

    it.each([
      ["loadMetadata", new Map()],
      ["getFullMetadata", externalPackageInfo],
    ])(
      "fails when rids requested from %s are missing at the pinned ontology version",
      async (_, extPackageInfo) => {
        respondedEntities = { objectTypes: pinnedEntities.objectTypes };

        const result = await ontologyMetadataResolver.getWireOntologyDefinition(
          ontologyRid,
          {
            objectTypeRids: [employeeRid, "ri.ontology.main.object-type.gone"],
            linkTypeRids: [employeeOfficeRid, officeBuildingRid],
            actionTypeRids: [promoteEmployeeRid],
            interfaceTypeRids: [locatedRid],
          },
          extPackageInfo,
          undefined,
          pinnedOntologyVersion,
        );

        if (result.isOk()) {
          throw new Error("Expected missing rid errors");
        }
        expect(errorDetails(result.error)).toEqual([
          {
            message: "Unable to find the following object type rids",
            params: {
              objectTypeRids: ["ri.ontology.main.object-type.gone"],
              ontologyVersion: pinnedOntologyVersion,
            },
            unsafeParams: undefined,
          },
          {
            message:
              "Unable to find the following link type rids on the selected object types",
            params: {
              linkTypeRids: [officeBuildingRid],
              ontologyVersion: pinnedOntologyVersion,
            },
            unsafeParams: undefined,
          },
          {
            message: "Unable to find the following action type rids",
            params: {
              actionTypeRids: [promoteEmployeeRid],
              ontologyVersion: pinnedOntologyVersion,
            },
            unsafeParams: undefined,
          },
          {
            message: "Unable to find the following interface type rids",
            params: {
              interfaceTypeRids: [locatedRid],
              ontologyVersion: pinnedOntologyVersion,
            },
            unsafeParams: undefined,
          },
        ]);
      },
    );

    it("rejects selecting entities by api name when pinning an ontology version", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        { objectTypesApiNamesToLoad: ["Employee"] },
        new Map(),
        undefined,
        pinnedOntologyVersion,
      );

      if (result.isOk()) {
        throw new Error("Expected an api name selection error");
      }
      expect(errorDetails(result.error)).toEqual([
        {
          message:
            "Object, link, action and interface types must be selected by rid when pinning an ontology version",
          params: { ontologyVersion: pinnedOntologyVersion },
          unsafeParams: undefined,
        },
      ]);
      expect(requestedUrls).toEqual([]);
    });

    it("rejects selecting entities by rid without pinning an ontology version", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        { linkTypeRids: [employeeOfficeRid] },
      );

      if (result.isOk()) {
        throw new Error("Expected a rid selection error");
      }
      expect(errorDetails(result.error)).toEqual([
        {
          message:
            "Object, link, action and interface types can only be selected by rid when pinning an ontology version",
          params: undefined,
          unsafeParams: undefined,
        },
      ]);
      expect(requestedUrls).toEqual([]);
    });

    it("rejects pinning an ontology version on a branch", async () => {
      const result = await ontologyMetadataResolver.getWireOntologyDefinition(
        ontologyRid,
        {},
        new Map(),
        branch,
        pinnedOntologyVersion,
      );

      if (result.isOk()) {
        throw new Error("Expected a branch and ontology version error");
      }
      expect(errorDetails(result.error)).toEqual([
        {
          message:
            "An ontology version can only be pinned on the default branch",
          params: undefined,
          unsafeParams: { branch, ontologyVersion: pinnedOntologyVersion },
        },
      ]);
      expect(requestedUrls).toEqual([]);
    });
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
});

function errorDetails(errors: GeneratorError[]) {
  return errors.map(({ message, params, unsafeParams }) => ({
    message,
    params,
    unsafeParams,
  }));
}
