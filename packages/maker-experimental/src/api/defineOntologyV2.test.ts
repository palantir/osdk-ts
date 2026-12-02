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

import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import type {
  Field,
  ObjectTypeDatasourceDefinition_stream,
  ObjectTypeDefinition,
} from "@osdk/maker";
import { defineLink, defineObject, defineStream } from "@osdk/maker";
import invariant from "tiny-invariant";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { generateDirectDatasourceBlockResult } from "../cli/generateDirectDatasource.js";
import { toBlockShapeId } from "../cli/marketplaceSerialization/CodeBlockSpec.js";
import { ReadableIdGenerator } from "../util/generateRid.js";
import { defineOntologyV2 } from "./defineOntologyV2.js";

const definition: ObjectTypeDefinition = {
  apiName: "Plan",
  displayName: "Plan",
  pluralDisplayName: "Plans",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: { type: "string" },
    updatedAt: { type: "timestamp" },
    note: { type: "string", editOnly: true },
  },
};

const propertyMapping: ObjectTypeDatasourceDefinition_stream["propertyMapping"] =
  {
    id: { type: "column", column: "record_id" },
    myColumn: { type: "column", column: "my_column" },
    address: {
      type: "struct",
      column: "address_data",
      fields: { city_name: { apiName: "cityName" } },
    },
    actionNote: { type: "editOnly" },
  };
const fields: Field[] = [
  {
    name: "record_id",
    schema: { nullable: true, dataType: { type: "string" } },
  },
  {
    name: "my_column",
    schema: { nullable: true, dataType: { type: "string" } },
  },
  {
    name: "address_data",
    schema: {
      nullable: true,
      dataType: {
        type: "struct",
        subFields: [
          {
            name: "city_name",
            schema: { nullable: true, dataType: { type: "string" } },
          },
        ],
      },
    },
  },
];

describe("defineOntologyV2 stream inputs", () => {
  let buildDir: string;
  beforeEach(async () => {
    buildDir = await fs.mkdtemp(path.join(os.tmpdir(), "maker-stream-inputs-"));
  });
  afterEach(async () => {
    await fs.rm(buildDir, { recursive: true, force: true });
  });

  it("excludes derived and edit-only properties from the resolved schema", async () => {
    const result = await defineOntologyV2("com.example.", () => {
      defineObject({ ...definition, apiName: "Parent" });
      const link = defineLink({
        apiName: "parentToPlan",
        one: { object: "com.example.Parent", metadata: { apiName: "plans" } },
        toMany: { object: "com.example.Plan", metadata: { apiName: "parent" } },
        manyForeignKeyProperty: "parentId",
      });
      defineObject({
        ...definition,
        properties: {
          ...definition.properties,
          parentId: { type: "string" },
          result: { type: "timestamp" },
        },
        datasources: [
          { type: "stream", stream: defineStream({ id: "updates" }) },
          {
            type: "derived",
            linkDefinition: [{ linkType: link }],
            propertyMapping: { result: "updatedAt" },
          },
        ],
      });
    });
    expect(result.streams[0].schema.fields.map((field) => field.name)).toEqual([
      "id",
      "updatedAt",
      "parentId",
    ]);
  });

  it.each(["snapshot", "id"] as const)(
    "preserves all shapes and RIDs across API-name changes (%s)",
    async (reference) => {
      let previous: Awaited<ReturnType<typeof defineOntologyV2>> | undefined;
      for (const apiName of ["original", "renamed"]) {
        const result = await defineOntologyV2(
          "com.example.",
          () => {
            const stream =
              reference === "snapshot"
                ? defineStream({ id: "stable-id", apiName })
                : { type: "id" as const, id: "stable-id" };
            defineObject({
              ...definition,
              datasources: [{ type: "stream", stream }],
            });
            if (reference === "id") defineStream({ id: "stable-id", apiName });
          },
          undefined,
          undefined,
          undefined,
          "stable-key",
        );
        const mappings = result.shapes.inputMappings;
        expect(mappings).toEqual([
          {
            input: "stream-datasource-stable-id",
            output: "produced-stream-stable-id",
          },
          ...["id", "updatedAt"].map((column) => ({
            input: `stream-datasource-column-stable-id-${column}`,
            output: `produced-stream-column-stable-id-${column}`,
          })),
        ]);
        for (const { input } of mappings) {
          expect(result.shapes.inputShapes.has(input)).toBe(true);
        }
        if (previous) {
          expect(result.shapes).toEqual(previous.shapes);
          expect(result.ontologyIr).toEqual(previous.ontologyIr);
          expect(result.blockDataAddOn).toEqual(previous.blockDataAddOn);
        }
        previous = result;
      }
    },
  );

  it("rejects ambiguous readable IDs before packaging stream shapes", async () => {
    await expect(
      defineOntologyV2("com.example.", () => {
        defineObject({
          ...definition,
          datasources: [
            { type: "stream", stream: defineStream({ id: "orders" }) },
          ],
        });
        defineObject({
          ...definition,
          apiName: "Other",
          datasources: [
            {
              type: "stream",
              stream: defineStream({ id: "column-orders-id" }),
            },
          ],
        });
      }),
    ).rejects.toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({
          code: "duplicate_stream_readable_id",
        }),
      ]),
    });
  });

  it.each(["CLOUD", "EDGE"] as const)(
    "preserves implicit installation inputs on %s without declaring a stream",
    async (targetEnvironment) => {
      const result = await defineOntologyV2(
        "com.example.",
        () => {
          defineObject({ ...definition, datasources: [{ type: "stream" }] });
        },
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { targetEnvironment },
      );
      expect(result.streams).toEqual([]);
      const reference = "com.example.Plan";
      for (const input of [
        ReadableIdGenerator.getForStream(reference),
        ReadableIdGenerator.getForStreamColumn(reference, "id"),
      ]) {
        expect(result.shapes.inputShapes.has(input)).toBe(true);
        expect(
          result.shapes.inputMappings.some(
            (mapping) => mapping.input === input,
          ),
        ).toBe(false);
        expect(result.importedInputPresets.has(input)).toBe(false);
      }
    },
  );

  it.each([
    ["CLOUD", false, false],
    ["CLOUD", true, false],
    ["EDGE", false, false],
    ["EDGE", true, false],
    ["CLOUD", false, true],
    ["EDGE", true, true],
  ] as const)(
    "binds renamed inputs to native outputs on %s (explicit schema: %s, array of structs: %s)",
    async (targetEnvironment, explicit, arrayOfStructs) => {
      const expectedFields = fields.map<Field>((field) =>
        !arrayOfStructs || field.name !== "address_data"
          ? field
          : {
              name: field.name,
              schema: {
                nullable: true,
                dataType: { type: "array", itemsSchema: field.schema },
              },
            },
      );
      const result = await defineOntologyV2(
        "com.example.",
        () => {
          const stream = defineStream({
            id: "updates",
            apiName: "eventUpdates",
            schema: explicit ? { fields: expectedFields } : undefined,
          });
          defineObject({
            ...definition,
            properties: {
              id: { type: "string" },
              myColumn: { type: "string" },
              address: {
                array: arrayOfStructs,
                type: {
                  type: "struct",
                  structDefinition: { cityName: "string" },
                },
              },
              note: { type: "string", editOnly: true },
              actionNote: { type: "string" },
            },
            datasources: [
              {
                type: "stream",
                stream: explicit ? stream.locator : stream,
                propertyMapping,
              },
            ],
          });
        },
        undefined,
        undefined,
        undefined,
        "stable-key",
        undefined,
        undefined,
        { targetEnvironment },
      );
      const [object] = Object.values(result.ontologyIr.ontology.objectTypes);
      const [datasource] = object.datasources;
      invariant(datasource.datasource.type === "streamV3");
      const cloud = datasource.datasource.streamV3;
      const propertyRids = Object.fromEntries(
        Object.entries(object.objectType.propertyTypes).map(
          ([rid, property]) => [property.apiName, rid],
        ),
      );
      expect(cloud.propertyMapping[propertyRids.myColumn]).toEqual({
        type: "column",
        column: "my_column",
      });
      expect(cloud.propertyMapping[propertyRids.address]).toEqual({
        type: "struct",
        struct: {
          column: "address_data",
          mapping: { city_name: { apiName: "cityName", mappings: {} } },
        },
      });
      for (const name of ["note", "actionNote"]) {
        expect(cloud.propertyMapping[propertyRids[name]]).toEqual({
          type: "editOnly",
          editOnly: {},
        });
      }
      expect(result.streams[0].schema.fields).toEqual(expectedFields);
      expect(result.backingDatasourceApiNames).toEqual([]);
      expect(
        await generateDirectDatasourceBlockResult(object, buildDir),
      ).toBeUndefined();
      const reference = result.streams[0].id;
      const resourceInput = ReadableIdGenerator.getForStream(reference);
      expect(resourceInput).toBe("stream-datasource-updates");
      expect(result.shapes.inputShapes.get(resourceInput)?.type).toBe(
        "tabularDatasource",
      );
      expect(result.shapes.inputMappings).toContainEqual({
        input: resourceInput,
        output: "produced-stream-updates",
      });
      expect(result.shapes.inputMappings).toHaveLength(
        1 + expectedFields.length,
      );
      for (const field of expectedFields) {
        const input = ReadableIdGenerator.getForStreamColumn(
          reference,
          field.name,
        );
        expect(input).toBe(`stream-datasource-column-updates-${field.name}`);
        expect(result.shapes.inputMappings).toContainEqual({
          input,
          output: `produced-stream-column-updates-${field.name}`,
        });
        const inputShape = result.shapes.inputShapes.get(input);
        invariant(inputShape?.type === "datasourceColumn");
        if (field.name === "address_data") {
          const struct = {
            type: "struct",
            struct: {
              fields: [
                {
                  name: "city_name",
                  type: {
                    type: "primitive",
                    primitive: { type: "string", string: {} },
                  },
                },
              ],
            },
          };
          expect(inputShape.datasourceColumn.type).toEqual({
            type: "concrete",
            concrete: arrayOfStructs
              ? { type: "array", array: { elementType: struct } }
              : struct,
          });
        }
        const shapeId = toBlockShapeId(input, "stable-key");
        expect(
          result.ontologyIr.ontology.knownIdentifiers.datasourceColumns[
            shapeId
          ],
        ).toMatchObject({
          name: field.name,
          datasource: {
            type: "stream",
            stream: {
              rid: cloud.streamLocator.streamLocatorRid,
              branch: cloud.streamLocator.branchId,
            },
          },
        });
        expect(result.blockDataAddOn.idToBlockShapeId[input]).toBe(shapeId);
      }
      for (const name of ["id", "myColumn", "address", "note", "actionNote"]) {
        expect(
          result.shapes.inputShapes.has(
            ReadableIdGenerator.getForStreamColumn(reference, name),
          ),
        ).toBe(false);
      }
      if (targetEnvironment === "EDGE") {
        const [edge] = object.mappedEdgeOnlyDatasources ?? [];
        invariant(edge.datasource.type === "direct");
        expect(edge.datasource.direct.directSourceRid).toBe(
          cloud.streamLocator.streamLocatorRid,
        );
        expect(edge.datasource.direct.propertyMapping).toEqual(
          cloud.propertyMapping,
        );
      } else {
        expect(object.mappedEdgeOnlyDatasources).toBeUndefined();
      }
    },
  );
});
