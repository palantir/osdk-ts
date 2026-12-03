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

import type {
  ActionDefinition,
  ActionMetadata,
  GeotimeSeriesReference,
  ObjectSet,
} from "@osdk/api";
import { FooInterface } from "@osdk/client.test.ontology";
import type { ActionTypeV2 } from "@osdk/foundry.ontologies";
import {
  LegacyFauxFoundry,
  MockOntologiesV2,
  type SetupServer,
  startNodeApiServer,
} from "@osdk/shared.test";
import { beforeAll, describe, expect, expectTypeOf, it } from "vitest";

import type { Client } from "../Client.js";
import { createClient } from "../createClient.js";
import type { OsdkActionParameters } from "./applyAction.js";

type ParameterDefinitions = {
  reference: { type: "geotimeSeriesReference" };
  references: { type: "geotimeSeriesReference"; multiplicity: true };
  interfaceSet: {
    type: ActionMetadata.DataType.InterfaceObjectSet<FooInterface>;
  };
  location: {
    type: ActionMetadata.DataType.Struct<{
      requiredPoint: { type: "geohash"; nullable: false };
      optionalPoint: { type: "geohash"; nullable: true };
    }>;
  };
};

interface ActionWithNewParameters extends ActionDefinition {
  __DefinitionMetadata?: Omit<ActionMetadata, "parameters"> & {
    parameters: ParameterDefinitions;
    signatures: never;
  };
}

const actionDefinition: ActionWithNewParameters = {
  type: "action",
  apiName: "actionWithNewParameters",
};

const actionMetadata: ActionTypeV2 = {
  apiName: actionDefinition.apiName,
  displayName: "Action with new parameters",
  rid: "ri.actions.main.action-type.new-parameters",
  status: "ACTIVE",
  operations: [],
  parameters: {
    reference: {
      displayName: "Reference",
      typeClasses: [],
      required: true,
      dataType: { type: "geotimeSeriesReference" },
    },
    references: {
      displayName: "References",
      typeClasses: [],
      required: true,
      dataType: {
        type: "array",
        subType: { type: "geotimeSeriesReference" },
      },
    },
    interfaceSet: {
      displayName: "Interface set",
      typeClasses: [],
      required: true,
      dataType: {
        type: "interfaceObjectSet",
        interfaceTypeApiName: "FooInterface",
      },
    },
    location: {
      displayName: "Location",
      typeClasses: [],
      required: true,
      dataType: {
        type: "struct",
        fields: [
          {
            name: "requiredPoint",
            required: true,
            fieldType: { type: "geohash" },
          },
          {
            name: "optionalPoint",
            required: false,
            fieldType: { type: "geohash" },
          },
        ],
      },
    },
  },
};

describe("new action parameter types", () => {
  let client: Client;
  let apiServer: SetupServer;
  const baseUrl = "https://stack.palantir.com";
  const reference: GeotimeSeriesReference = {
    geotimeSeriesId: "flight-123",
    geotimeSeriesIntegrationRid: "ri.geotime-series.main.integration.flight",
  };
  const point: GeoJSON.Point = { type: "Point", coordinates: [-74, 40.7] };

  beforeAll(() => {
    const foundry = new LegacyFauxFoundry(baseUrl);
    foundry.getDefaultOntology().registerActionType(actionMetadata);
    ({ client, apiServer } = startNodeApiServer(foundry, createClient));
    return () => apiServer.close();
  });

  it("infers geotime references and interface object sets from action metadata", () => {
    type Params = OsdkActionParameters<ParameterDefinitions>;
    expectTypeOf<Params["reference"]>().toEqualTypeOf<GeotimeSeriesReference>();
    expectTypeOf<Params["references"]>().toEqualTypeOf<
      GeotimeSeriesReference[]
    >();
    expectTypeOf<Params["interfaceSet"]>().toEqualTypeOf<
      ObjectSet<FooInterface>
    >();
    expectTypeOf<Params["location"]["optionalPoint"]>().toEqualTypeOf<
      GeoJSON.Point | null | undefined
    >();
  });

  it.each([false, true])(
    "serializes action parameters (batch: %s)",
    async (batch) => {
      await apiServer.boundary(async () => {
        let requestBody: unknown;
        apiServer.use(
          MockOntologiesV2.Actions.apply(baseUrl, async ({ request }) => {
            requestBody = await request.json();
            return {};
          }),
          MockOntologiesV2.Actions.applyBatch(baseUrl, async ({ request }) => {
            requestBody = await request.json();
            return {};
          }),
        );

        const parameters = {
          reference,
          references: [reference],
          interfaceSet: client(FooInterface).where({ fooSpt: "Steve" }),
          location: { requiredPoint: point, optionalPoint: null },
        } satisfies OsdkActionParameters<ParameterDefinitions>;
        const action = client(actionDefinition);
        if (batch) {
          await action.batchApplyAction([parameters]);
        } else {
          await action.applyAction(parameters);
        }

        const expectedParameters = {
          reference,
          references: [reference],
          interfaceSet: {
            type: "filter",
            objectSet: { type: "interfaceBase", interfaceType: "FooInterface" },
            where: { type: "eq", field: "fooSpt", value: "Steve" },
          },
          location: { requiredPoint: point, optionalPoint: null },
        };
        expect(requestBody).toEqual(
          batch
            ? {
                requests: [{ parameters: expectedParameters }],
                options: { returnEdits: "NONE" },
              }
            : {
                parameters: expectedParameters,
                options: { mode: "VALIDATE_AND_EXECUTE", returnEdits: "NONE" },
              },
        );
      })();
    },
  );
});
