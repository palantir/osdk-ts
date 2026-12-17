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
  ActionDefinition,
  ActionEditResponse,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ActionReturnValue,
  ActionValidationResponse,
  ApplyActionOptions,
  ApplyBatchActionOptions,
  AttachmentUpload,
  GeotimeSeriesProperty,
  GeotimeSeriesReference,
  MediaReference,
} from "@osdk/api";
import {
  $Actions,
  actionTakesAttachment,
  actionTakesDecimal,
  actionTakesMedia,
  addGeoshape,
  BarInterface,
  createFooInterface,
  createOffice,
  createStructPerson,
  deleteBarInterface,
  deleteFooInterface,
  Employee,
  type FooInterface,
  moveOffice,
  promoteEmployee,
} from "@osdk/client.test.ontology";
import type {
  ActionTypeV2,
  BatchApplyActionResponseV2,
  QueryDataType,
  SyncApplyActionResponseV2,
} from "@osdk/foundry.ontologies";
import type { SetupServer } from "@osdk/shared.test";
import {
  FauxFoundry,
  LegacyFauxFoundry,
  MockOntologiesV2,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import { beforeAll, describe, expect, expectTypeOf, it, vi } from "vitest";

import type { Client } from "../Client.js";
import { createClient } from "../createClient.js";
import { createAttachmentUpload } from "../object/AttachmentUpload.js";
import { ActionValidationError } from "./ActionValidationError.js";
import { remapActionResponse } from "./applyAction.js";

describe.each([
  "https://stack.palantir.com",
  "https://stack.palantirCustom.com/foo/first/someStuff",
])("actions for %s", (baseUrl) => {
  let client: Client;
  let apiServer: SetupServer;
  let fauxFoundry: LegacyFauxFoundry;

  beforeAll(() => {
    const testSetup = startNodeApiServer(
      new LegacyFauxFoundry(baseUrl),
      createClient,
    );
    ({ client, apiServer, fauxFoundry } = testSetup);

    return () => {
      apiServer.close();
    };
  });

  it("conditionally returns the edits", async () => {
    const result = await client(createOffice).applyAction(
      {
        officeId: "NYC",
        address: "123 Main Street",
        capacity: 100,
      },
      { $returnEdits: true },
    );

    expectTypeOf<typeof result>().toEqualTypeOf<ActionEditResponse>();
    expect(result).toMatchObject({
      addedLinks: [],
      addedObjects: [
        {
          objectType: "Office",
          primaryKey: "NYC",
        },
      ],
      deletedLinks: [],
      deletedLinksCount: 0,
      deletedObjects: [],
      deletedObjectsCount: 0,
      editedObjectTypes: ["Office"],
      modifiedObjects: [],
      type: "edits",
    });

    const undefinedResult = await client(createOffice).applyAction({
      officeId: "NYC",
      address: "123 Main Street",
      capacity: 100,
    });

    expectTypeOf<typeof undefinedResult>().toEqualTypeOf<undefined>();
    expect(undefinedResult).toBeUndefined();

    const clientCreateOffice = client(createOffice).batchApplyAction;
    const clientCreateOfficeMock: typeof clientCreateOffice = vi.fn();
    void clientCreateOfficeMock(
      [
        {
          officeId: "NYC",
          address: "123 Main Street",
          capacity: 100,
        },
      ],
      { $returnEdits: true },
    );
  });

  it("returns validation directly on validateOnly mode", async () => {
    const result = await client(moveOffice).applyAction(
      {
        officeId: "SEA",
        newAddress: "456 Pike Place",
        // intentionally using a string to trigger validation errors
        newCapacity: "40" as unknown as number,
      },
      {
        $validateOnly: true,
      },
    );
    expectTypeOf<typeof result>().toEqualTypeOf<ActionValidationResponse>();

    expect(result).toMatchObject({
      parameters: {
        newCapacity: {
          evaluatedConstraints: [],
          required: false,
          result: "INVALID",
        },
      },
      result: "INVALID",
      submissionCriteria: [],
    });
  });

  it("returns validation directly on validateOnly mode, with custom entry point in URL", async () => {
    const result = await client(moveOffice).applyAction(
      {
        officeId: "SEA",
        newAddress: "456 Pike Place",
        // intentionally using a string to trigger validation failure
        newCapacity: "40" as unknown as number,
      },
      {
        $validateOnly: true,
      },
    );
    expectTypeOf<typeof result>().toEqualTypeOf<ActionValidationResponse>();

    expect(result).toMatchObject({
      parameters: {
        newCapacity: {
          evaluatedConstraints: [],
          required: false,
          result: "INVALID",
        },
      },
      result: "INVALID",
      submissionCriteria: [],
    });
  });

  it("throws on validation errors", async () => {
    try {
      const result = await client(moveOffice).applyAction(
        {
          officeId: "SEA",
          newAddress: "456 Pike Place",
          // intentionally using a string to trigger validation failure
          newCapacity: "40" as unknown as number,
        },
        {
          $returnEdits: true,
        },
      );
      expect.fail("Should not reach here");
    } catch (e) {
      expect(e).toBeInstanceOf(ActionValidationError);
      expect((e as ActionValidationError).validation).toMatchObject({
        parameters: {
          newCapacity: {
            evaluatedConstraints: [],
            required: false,
            result: "INVALID",
          },
        },
        result: "INVALID",
        submissionCriteria: [],
      });
    }
  });

  it("Accepts structs", async () => {
    const clientBoundActionTakesStruct = client(createStructPerson).applyAction;
    type InferredParamType = Parameters<typeof clientBoundActionTakesStruct>[0];
    expectTypeOf<{
      name: string;
      address: { city: string; state: string; zipcode?: number | null };
    }>().toMatchTypeOf<InferredParamType>();

    const result = void (await client(createStructPerson).applyAction({
      name: "testMan",
      address: { city: "NYC", state: "NY", zipcode: 12345 },
    }));
    expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
    expect(result).toBeUndefined();

    // Nullable struct fields accept null (to clear the value), undefined, or omission.
    const nullFieldResult = await client(createStructPerson).applyAction({
      name: "testMan",
      address: { city: "NYC", state: "NY", zipcode: null },
    });
    expect(nullFieldResult).toBeUndefined();

    const omittedFieldResult = await client(createStructPerson).applyAction({
      name: "testMan",
      address: { city: "NYC", state: "NY" },
    });
    expect(omittedFieldResult).toBeUndefined();
  });

  it("Accepts attachments", async () => {
    const clientBoundActionTakesAttachment = client(
      actionTakesAttachment,
    ).applyAction;

    type InferredParamType = Parameters<
      typeof clientBoundActionTakesAttachment
    >[0];

    expectTypeOf<{
      attachment: string | AttachmentUpload;
    }>().toMatchTypeOf<InferredParamType>();

    const clientBoundBatchActionTakesAttachment = client(
      actionTakesAttachment,
    ).batchApplyAction;
    type InferredBatchParamType = Parameters<
      typeof clientBoundBatchActionTakesAttachment
    >[0];

    expectTypeOf<
      {
        attachment: string | AttachmentUpload;
      }[]
    >().toMatchTypeOf<InferredBatchParamType>();

    await apiServer.boundary(async () => {
      apiServer.use(
        MockOntologiesV2.Actions.apply(baseUrl, (info) => {
          return {
            validation: {
              result: "VALID",
              submissionCriteria: [],
              parameters: {},
            },
          };
        }),
      );

      const result = await client(actionTakesAttachment).applyAction({
        attachment: "ri.some.rid",
      });

      expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
      expect(result).toBeUndefined();
    })();
  });

  it("Accepts attachment uploads", async () => {
    const clientBoundActionTakesAttachment = client(
      actionTakesAttachment,
    ).applyAction;
    type InferredParamType = Parameters<
      typeof clientBoundActionTakesAttachment
    >[0];
    const clientBoundBatchActionTakesAttachment = client(
      actionTakesAttachment,
    ).batchApplyAction;
    type InferredBatchParamType = Parameters<
      typeof clientBoundBatchActionTakesAttachment
    >[0];

    expectTypeOf<{
      attachment:
        | string
        | AttachmentUpload
        | (Blob & { readonly name: string });
    }>().toMatchTypeOf<InferredParamType>();
    expectTypeOf<
      {
        attachment:
          | string
          | AttachmentUpload
          | (Blob & { readonly name: string });
      }[]
    >().toMatchTypeOf<InferredBatchParamType>();

    const blob = new Blob([JSON.stringify({ name: "Hello World" }, null, 2)]);

    const attachment = createAttachmentUpload(blob, "file1.txt");

    // Mimics the Web file API (https://developer.mozilla.org/en-US/docs/Web/API/File). The File constructor is only available in Node 19.2.0 and above
    const fileAttachment = Object.assign(blob, { name: "file1.txt" });

    const result = await client(actionTakesAttachment).applyAction({
      attachment,
    });

    const result2 = await client(actionTakesAttachment).applyAction({
      attachment: fileAttachment,
    });

    expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
    expect(result).toBeUndefined();

    expectTypeOf<typeof result2>().toEqualTypeOf<undefined>();
    expect(result2).toBeUndefined();
  });

  it.each([
    {
      amount: "12345678901234567890.123456789012345678",
      expectedAmount: "12345678901234567890.123456789012345678",
    },
    { amount: 123.45, expectedAmount: "123.45" },
  ])(
    "serializes decimal scalar $amount and list parameters as strings",
    async ({ amount, expectedAmount }) => {
      const action = client(actionTakesDecimal);
      type InferredParamType = Parameters<typeof action.applyAction>[0];
      expectTypeOf<InferredParamType>().toEqualTypeOf<{
        readonly amount: string | number;
        readonly amounts: ReadonlyArray<string | number>;
        readonly optionalAmount?: string | number | null;
      }>();

      await apiServer.boundary(async () => {
        let requestBody: unknown;
        apiServer.use(
          MockOntologiesV2.Actions.apply(baseUrl, async ({ request }) => {
            requestBody = await request.json();
            return {
              validation: {
                result: "VALID",
                submissionCriteria: [],
                parameters: {},
              },
            };
          }),
        );

        const result = await action.applyAction({
          amount,
          amounts: ["12345678901234567890.123456789012345678", 123.45],
          optionalAmount: null,
        });

        expect(result).toBeUndefined();
        expect(requestBody).toEqual({
          parameters: {
            amount: expectedAmount,
            amounts: ["12345678901234567890.123456789012345678", "123.45"],
            optionalAmount: null,
          },
          options: { mode: "VALIDATE_AND_EXECUTE", returnEdits: "NONE" },
        });
      })();
    },
  );

  it("serializes decimal scalar and list parameters as strings in batch actions", async () => {
    const action = client(actionTakesDecimal);
    type InferredBatchParamType = Parameters<typeof action.batchApplyAction>[0];
    expectTypeOf<InferredBatchParamType>().toEqualTypeOf<
      ReadonlyArray<{
        readonly amount: string | number;
        readonly amounts: ReadonlyArray<string | number>;
        readonly optionalAmount?: string | number | null;
      }>
    >();

    await apiServer.boundary(async () => {
      let requestBody: unknown;
      apiServer.use(
        MockOntologiesV2.Actions.applyBatch(baseUrl, async ({ request }) => {
          requestBody = await request.json();
          return {};
        }),
      );

      const result = await action.batchApplyAction([
        {
          amount: "12345678901234567890.123456789012345678",
          amounts: ["0.123456789012345678", 123.45],
        },
        {
          amount: 123.45,
          amounts: [-123.45, "0.123456789012345678"],
        },
        {
          amount: 0,
          amounts: [],
          optionalAmount: undefined,
        },
      ]);

      expect(result).toBeUndefined();
      expect(requestBody).toEqual({
        requests: [
          {
            parameters: {
              amount: "12345678901234567890.123456789012345678",
              amounts: ["0.123456789012345678", "123.45"],
            },
          },
          {
            parameters: {
              amount: "123.45",
              amounts: ["-123.45", "0.123456789012345678"],
            },
          },
          {
            parameters: {
              amount: "0",
              amounts: [],
            },
          },
        ],
        options: { returnEdits: "NONE" },
      });
    })();
  });

  it("keeps integer and double action parameters as numbers", async () => {
    await apiServer.boundary(async () => {
      let requestBody: unknown;
      apiServer.use(
        MockOntologiesV2.Actions.apply(baseUrl, async ({ request }) => {
          requestBody = await request.json();
          return {};
        }),
      );

      await client(promoteEmployee).applyAction({
        employeeId: 50030,
        newTitle: "Engineer",
        newCompensation: 123.45,
      });

      expect(requestBody).toMatchObject({
        parameters: {
          employeeId: 50030,
          newTitle: "Engineer",
          newCompensation: 123.45,
        },
      });
    })();
  });

  it("Accepts media reference", async () => {
    const clientBoundActionTakesMedia = client(actionTakesMedia).applyAction;
    type InferredParamType = Parameters<typeof clientBoundActionTakesMedia>[0];

    expectTypeOf<{
      media_reference: MediaReference;
    }>().toMatchTypeOf<InferredParamType>();

    const result = await client(actionTakesMedia).applyAction({
      media_reference:
        stubData.actionRequestMediaUpload.parameters.media_reference,
    });

    expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
    expect(result).toBeUndefined();
  });

  it("serializes geotime inputs and pivoted interface object sets", async () => {
    interface RecordTrack extends ActionDefinition {
      __DefinitionMetadata?: Omit<ActionMetadata, "parameters"> & {
        parameters: {
          reference: { type: "geotimeSeriesReference" };
          targets: {
            type: ActionMetadata.DataType.InterfaceObjectSet<FooInterface>;
          };
        };
        signatures: never;
      };
    }
    const definition: RecordTrack = {
      type: "action",
      apiName: "recordTrack",
    };
    const action = client(definition);
    expectTypeOf<Parameters<typeof action.applyAction>[0]>().toEqualTypeOf<{
      reference: GeotimeSeriesReference | GeotimeSeriesProperty<GeoJSON.Point>;
      targets: ActionParam.ObjectSetType<FooInterface>;
    }>();

    fauxFoundry.getDefaultOntology().registerActionType({
      ...stubData.ActionTakesObjectSet,
      apiName: definition.apiName,
      parameters: {
        reference: {
          displayName: "Reference",
          required: true,
          typeClasses: [],
          dataType: { type: "geotimeSeriesReference" },
        },
        targets: {
          displayName: "Targets",
          required: true,
          typeClasses: [],
          dataType: {
            type: "interfaceObjectSet",
            interfaceTypeApiName: "FooInterface",
          },
        },
      },
    });

    await apiServer.boundary(async () => {
      let requestBody: unknown;
      apiServer.use(
        MockOntologiesV2.Actions.apply(baseUrl, async ({ request }) => {
          requestBody = await request.json();
          return {};
        }),
      );
      const reference = stubData.employee1.employeeLocation;
      const property = (await client(Employee).fetchOne(50030))
        .employeeLocation!;
      for (const input of [reference, property]) {
        await action.applyAction({
          reference: input,
          targets: client(BarInterface).pivotTo("toFoo"),
        });
        expect(requestBody).toMatchObject({
          parameters: {
            reference,
            targets: {
              type: "interfaceLinkSearchAround",
              objectSet: {
                type: "interfaceBase",
                interfaceType: "BarInterface",
              },
              interfaceLink: "toFoo",
            },
          },
        });
      }
    })();
  });

  it("Accepts geoshapes", async () => {
    const clientBoundActionTakesMedia = client(addGeoshape).applyAction;
    type InferredParamType = Parameters<typeof clientBoundActionTakesMedia>[0];

    expectTypeOf<{
      geoshapeParam: GeoJSON.GeoJSON;
      geohashParam: GeoJSON.Point;
    }>().toMatchTypeOf<InferredParamType>();

    const result = await client(addGeoshape).applyAction({
      geoshapeParam: {
        type: "Polygon",
        coordinates: [
          [
            [-97.86567863752134, 38.418052586871624],
            [-97.86567863752134, 35.410223767370525],
            [-91.98573135442845, 35.410223767370525],
            [-91.98573135442845, 38.418052586871624],
            [-97.86567863752134, 38.418052586871624],
          ],
        ],
      },
      geohashParam: {
        type: "Point",
        coordinates: [-79.4382042508868, 40.917859676842255],
      },
    });

    expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
    expect(result).toBeUndefined();
  });

  it("Accepts interfaces", async () => {
    const clientBoundTakesInterface = client(deleteFooInterface).applyAction;

    type InferredParamType = Parameters<typeof clientBoundTakesInterface>[0];

    expectTypeOf<{
      deletedInterface: {
        $objectType: "Employee" | "Person";
        $primaryKey: string | number;
      };
    }>().toMatchTypeOf<InferredParamType>();

    const clientBoundBatchActionTakesInterface =
      client(deleteFooInterface).batchApplyAction;
    type InferredBatchParamType = Parameters<
      typeof clientBoundBatchActionTakesInterface
    >[0];

    expectTypeOf<
      {
        deletedInterface: {
          $objectType: "Employee" | "Person";
          $primaryKey: string | number;
        };
      }[]
    >().toMatchTypeOf<InferredBatchParamType>();

    const result = await client(deleteFooInterface).applyAction({
      deletedInterface: {
        $objectType: "Employee",
        $primaryKey: 50030,
      },
    });

    expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
    expect(result).toBeUndefined();
  });
  it("Accepts interfaces if implementing object types unknown", () => {
    const clientBoundTakesInterface = client(deleteBarInterface).applyAction;

    type InferredParamType = Parameters<typeof clientBoundTakesInterface>[0];

    expectTypeOf<{
      deletedInterface: {
        $objectType: string;
        $primaryKey: string | number;
      };
    }>().toMatchTypeOf<InferredParamType>();

    const clientBoundBatchActionTakesInterface =
      client(deleteBarInterface).batchApplyAction;
    type InferredBatchParamType = Parameters<
      typeof clientBoundBatchActionTakesInterface
    >[0];

    expectTypeOf<
      {
        deletedInterface: {
          $objectType: string;
          $primaryKey: string | number;
        };
      }[]
    >().toMatchTypeOf<InferredBatchParamType>();
  });
  it("Accepts object type refs", async () => {
    const clientBoundTakesObjectType = client(createFooInterface).applyAction;

    type InferredParamType = Parameters<typeof clientBoundTakesObjectType>[0];

    expectTypeOf<{
      createdInterface: string;
    }>().toMatchTypeOf<InferredParamType>();

    const clientBoundBatchActionTakesObjectType =
      client(createFooInterface).batchApplyAction;
    type InferredBatchParamType = Parameters<
      typeof clientBoundBatchActionTakesObjectType
    >[0];

    expectTypeOf<
      {
        createdInterface: string;
      }[]
    >().toMatchTypeOf<InferredBatchParamType>();

    const result = await client(createFooInterface).applyAction({
      createdInterface: Employee.apiName,
    });

    expectTypeOf<typeof result>().toEqualTypeOf<undefined>();
    expect(result).toBeUndefined();
  });
  it("conditionally returns edits in batch mode", async () => {
    const result = await client(moveOffice).batchApplyAction(
      [
        {
          officeId: "SEA",
          newAddress: "456 Good Place",
          newCapacity: 40,
        },
        {
          officeId: "NYC",
          newAddress: "123 Main Street",
          newCapacity: 80,
        },
      ],
      { $returnEdits: true },
    );

    expect(result).toMatchObject({
      addedLinks: [],
      addedObjects: [],
      deletedLinks: [],
      deletedLinksCount: 0,
      deletedObjects: [],
      deletedObjectsCount: 0,
      editedObjectTypes: ["Office"],
      modifiedObjects: [
        {
          objectType: "Office",
          primaryKey: "SEA",
        },
        {
          objectType: "Office",
          primaryKey: "NYC",
        },
      ],
      type: "edits",
    });
  });

  it("nullable parameters work with nullish coalescing", () => {
    const clientBoundAction = client(createOffice).applyAction;

    type InferredParamType = Parameters<typeof clientBoundAction>[0];

    expectTypeOf<{
      officeId: string;
      address: string | null;
      capacity: number | null;
    }>().toMatchTypeOf<InferredParamType>();

    const params: InferredParamType = { officeId: "HQ", address: null };

    const address: string = params.address ?? "address";
    expect(address).toBe("address");
  });
});

describe("ActionResponse remapping", () => {
  const actionResponse: SyncApplyActionResponseV2 = {
    edits: {
      type: "edits",
      edits: [
        {
          objectType: "Developer",
          primaryKey: "PalantirDev",
          type: "addObject",
        },
        {
          objectType: "Contractor",
          primaryKey: "Contractor1",
          type: "modifyObject",
        },
        {
          aSideObject: { primaryKey: "key1", objectType: "Office" },
          linkTypeApiNameAtoB: "test",
          linkTypeApiNameBtoA: "test",
          bSideObject: { primaryKey: "key2", objectType: "Employee" },
          type: "addLink",
        },
        {
          objectType: "Developer",
          primaryKey: "PalantirDev",
          type: "deleteObject",
        },
        {
          aSideObject: { primaryKey: "key1", objectType: "Office" },
          linkTypeApiNameAtoB: "test",
          linkTypeApiNameBtoA: "test",
          bSideObject: { primaryKey: "key2", objectType: "Employee" },
          type: "deleteLink",
        },
      ],
      deletedLinksCount: 0,
      deletedObjectsCount: 1,
      addedObjectCount: 1,
      modifiedObjectsCount: 1,
      addedLinksCount: 1,
    },
  };

  const batchActionResponse: BatchApplyActionResponseV2 = {
    edits: {
      type: "edits",
      edits: [
        {
          objectType: "Developer",
          primaryKey: "PalantirDev",
          type: "addObject",
        },
        {
          objectType: "Contractor",
          primaryKey: "Contractor1",
          type: "modifyObject",
        },
        {
          aSideObject: { primaryKey: "key1", objectType: "Office" },
          linkTypeApiNameAtoB: "test",
          linkTypeApiNameBtoA: "test",
          bSideObject: { primaryKey: "key2", objectType: "Employee" },
          type: "addLink",
        },
      ],
      deletedLinksCount: 0,
      deletedObjectsCount: 0,
      addedObjectCount: 1,
      modifiedObjectsCount: 1,
      addedLinksCount: 1,
    },
  };

  it("Correctly unpacks edits and editedObjectTypes", () => {
    const remappedActionResponse = remapActionResponse(actionResponse);
    const remappedBatchActionResponse =
      remapActionResponse(batchActionResponse);
    expect(remappedActionResponse).toMatchInlineSnapshot(`
      {
        "addedLinks": [
          {
            "aSideObject": {
              "objectType": "Office",
              "primaryKey": "key1",
            },
            "bSideObject": {
              "objectType": "Employee",
              "primaryKey": "key2",
            },
            "linkTypeApiNameAtoB": "test",
            "linkTypeApiNameBtoA": "test",
          },
        ],
        "addedObjects": [
          {
            "objectType": "Developer",
            "primaryKey": "PalantirDev",
          },
        ],
        "deletedLinks": [
          {
            "aSideObject": {
              "objectType": "Office",
              "primaryKey": "key1",
            },
            "bSideObject": {
              "objectType": "Employee",
              "primaryKey": "key2",
            },
            "linkTypeApiNameAtoB": "test",
            "linkTypeApiNameBtoA": "test",
          },
        ],
        "deletedLinksCount": 0,
        "deletedObjects": [
          {
            "objectType": "Developer",
            "primaryKey": "PalantirDev",
          },
        ],
        "deletedObjectsCount": 1,
        "editedObjectTypes": [
          "Developer",
          "Contractor",
          "Office",
          "Employee",
        ],
        "modifiedObjects": [
          {
            "objectType": "Contractor",
            "primaryKey": "Contractor1",
          },
        ],
        "type": "edits",
      }
    `);
    expect(remappedBatchActionResponse).toMatchInlineSnapshot(`
      {
        "addedLinks": [
          {
            "aSideObject": {
              "objectType": "Office",
              "primaryKey": "key1",
            },
            "bSideObject": {
              "objectType": "Employee",
              "primaryKey": "key2",
            },
            "linkTypeApiNameAtoB": "test",
            "linkTypeApiNameBtoA": "test",
          },
        ],
        "addedObjects": [
          {
            "objectType": "Developer",
            "primaryKey": "PalantirDev",
          },
        ],
        "deletedLinks": [],
        "deletedLinksCount": 0,
        "deletedObjects": [],
        "deletedObjectsCount": 0,
        "editedObjectTypes": [
          "Developer",
          "Contractor",
          "Office",
          "Employee",
        ],
        "modifiedObjects": [
          {
            "objectType": "Contractor",
            "primaryKey": "Contractor1",
          },
        ],
        "type": "edits",
      }
    `);
  });
  it("actions are enumerable", () => {
    const actions = Object.keys($Actions);
    expect(actions).toStrictEqual([
      "actionTakesAttachment",
      "actionTakesDecimal",
      "actionTakesMedia",
      "actionTakesObjectSet",
      "addGeoshape",
      "createFooInterface",
      "createOffice",
      "createOfficeAndEmployee",
      "createStructPerson",
      "deleteBarInterface",
      "deleteFooInterface",
      "editTodo",
      "moveOffice",
      "promoteEmployee",
      "promoteEmployeeObject",
    ]);
  });
});

function wrapper<R>(fn: () => R): typeof fn {
  return () => fn();
}

async function example() {
  await wrapper(() => Promise.resolve("hi"))();
}

describe("action return values", () => {
  interface ReturnsValueSignatures<R> {
    applyAction<OP extends ApplyActionOptions>(
      args: Record<string, never>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP, R>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<Record<string, never>>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }

  function actionDefinition<R>(
    apiName: string,
  ): ActionDefinition<ReturnsValueSignatures<R>> {
    return { type: "action", apiName };
  }

  type StructWithMap = { name: string; scores: Record<string, number> };

  const returnsName = actionDefinition<string>("returnsName");
  const returnsMap = actionDefinition<Record<string, number>>("returnsMap");
  const returnsStructWithMap = actionDefinition<StructWithMap>(
    "returnsStructWithMap",
  );
  const returnsOptional = actionDefinition<number | undefined>(
    "returnsOptional",
  );
  const returnsOptionalOmitted = actionDefinition<number | undefined>(
    "returnsOptionalOmitted",
  );
  const returnsOmitted = actionDefinition<string>("returnsOmitted");
  const returnsNullForRequired = actionDefinition<string>(
    "returnsNullForRequired",
  );

  let client: Client;
  let apiServer: SetupServer;
  let fauxFoundry: FauxFoundry;

  function registerAction(
    apiName: string,
    returnType: QueryDataType | undefined,
    returnValue: SyncApplyActionResponseV2["returnValue"],
  ) {
    const def: ActionTypeV2 = {
      apiName,
      parameters: {},
      rid: `ri.actions.main.action-type.${apiName}`,
      status: "ACTIVE",
      operations: [],
      ...(returnType != null ? { returnType } : {}),
    };
    fauxFoundry.getDefaultOntology().registerActionType(
      def,
      (_batch, payload): SyncApplyActionResponseV2 => ({
        validation: { parameters: {}, result: "VALID", submissionCriteria: [] },
        edits:
          payload.options?.returnEdits === "NONE"
            ? undefined
            : {
                type: "edits",
                edits: [
                  { type: "addObject", objectType: "Employee", primaryKey: 1 },
                ],
                addedObjectCount: 1,
                modifiedObjectsCount: 0,
                deletedObjectsCount: 0,
                addedLinksCount: 0,
                deletedLinksCount: 0,
              },
        ...(returnValue !== undefined ? { returnValue } : {}),
      }),
    );
  }

  beforeAll(() => {
    const testSetup = startNodeApiServer(
      new FauxFoundry("https://stack.palantir.com/"),
      createClient,
    );
    ({ client, apiServer, fauxFoundry } = testSetup);

    registerAction("returnsName", { type: "string" }, "Anna Smith-Doe");
    registerAction(
      "returnsMap",
      {
        type: "entrySet",
        keyType: { type: "string" },
        valueType: { type: "integer" },
      },
      [
        { key: "a", value: 1 },
        { key: "b", value: 2 },
      ],
    );
    registerAction(
      "returnsStructWithMap",
      {
        type: "struct",
        fields: [
          { name: "name", fieldType: { type: "string" } },
          {
            name: "scores",
            fieldType: {
              type: "entrySet",
              keyType: { type: "string" },
              valueType: { type: "integer" },
            },
          },
        ],
      },
      {
        name: "Anna Smith-Doe",
        scores: [
          { key: "a", value: 1 },
          { key: "b", value: 2 },
        ],
      },
    );
    registerAction(
      "returnsOptional",
      { type: "union", unionTypes: [{ type: "integer" }, { type: "null" }] },
      null,
    );
    registerAction(
      "returnsOptionalOmitted",
      { type: "union", unionTypes: [{ type: "integer" }, { type: "null" }] },
      undefined,
    );
    registerAction("returnsOmitted", { type: "string" }, undefined);
    registerAction("returnsNullForRequired", { type: "string" }, null);

    return () => {
      apiServer.close();
    };
  });

  it("does not return a value when only validating", async () => {
    const result = await client(returnsName).applyAction(
      {},
      {
        $validateOnly: true,
      },
    );

    expectTypeOf(result).toEqualTypeOf<ActionValidationResponse>();
    expect(result).not.toHaveProperty("returnValue");
  });

  it("returns the value without edits", async () => {
    const result = await client(returnsName).applyAction({});

    expectTypeOf(result).toEqualTypeOf<ActionReturnValue<string>>();
    expect(result).toEqual({ returnValue: "Anna Smith-Doe" });
  });

  it("returns the value alongside edits", async () => {
    const result = await client(returnsName).applyAction(
      {},
      {
        $returnEdits: true,
      },
    );

    expectTypeOf(result).toEqualTypeOf<ActionEditResponse<string>>();
    expect(result).toMatchObject({
      type: "edits",
      addedObjects: [{ objectType: "Employee", primaryKey: 1 }],
      returnValue: "Anna Smith-Doe",
    });
  });

  it("remaps return values the same way as query results", async () => {
    const result = await client(returnsMap).applyAction({});

    expectTypeOf(result).toEqualTypeOf<
      ActionReturnValue<Record<string, number>>
    >();
    expect(result).toEqual({ returnValue: { a: 1, b: 2 } });
  });

  it("remaps a map nested in a struct", async () => {
    const result = await client(returnsStructWithMap).applyAction({});

    expectTypeOf(result).toEqualTypeOf<ActionReturnValue<StructWithMap>>();
    expect(result).toEqual({
      returnValue: { name: "Anna Smith-Doe", scores: { a: 1, b: 2 } },
    });
  });

  it("returns undefined for an empty optional return value", async () => {
    const result = await client(returnsOptional).applyAction({});

    expectTypeOf(result).toEqualTypeOf<ActionReturnValue<number | undefined>>();
    expect(result).toEqual({ returnValue: undefined });
  });

  it("returns undefined when the server omits an optional return value", async () => {
    const result = await client(returnsOptionalOmitted).applyAction({});

    expectTypeOf(result).toEqualTypeOf<ActionReturnValue<number | undefined>>();
    expect(result).toEqual({ returnValue: undefined });
  });

  it("throws when the server omits a required return value", async () => {
    await expect(client(returnsOmitted).applyAction({})).rejects.toThrow(
      "Got null response when nullable was not allowed",
    );
  });

  it("throws when the server returns null for a required return value", async () => {
    await expect(
      client(returnsNullForRequired).applyAction({}),
    ).rejects.toThrow("Got null response when nullable was not allowed");
  });
});
