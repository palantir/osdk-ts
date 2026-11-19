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
import { fileURLToPath } from "node:url";

import type {
  Field,
  ObjectTypeDatasourceDefinition_stream,
  ObjectTypeDefinition,
  StreamDefinition,
} from "@osdk/maker";
import { defineLink, defineObject, defineStream } from "@osdk/maker";
import invariant from "tiny-invariant";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defineOntologyV2 } from "../../api/defineOntologyV2.js";
import { generateDirectDatasourceBlockResult } from "../../cli/generateDirectDatasource.js";
import main from "../../cli/main.js";
import type { BlockGeneratorResult } from "../../cli/marketplaceSerialization/BlockGeneratorResult.js";
import { toBlockShapeId } from "../../cli/marketplaceSerialization/CodeBlockSpec.js";
import { ReadableIdGenerator } from "../../util/generateRid.js";
import { generateStreamBlockResult } from "./generateStream.js";

const definition: ObjectTypeDefinition = {
  apiName: "Plan",
  displayName: "Plan",
  pluralDisplayName: "Plans",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: {
      type: "string",
      nullability: { noNulls: true, noEmptyCollections: false },
    },
    updatedAt: { type: "timestamp" },
    deleted: { type: "boolean" },
    note: { type: "string", editOnly: true },
  },
};

const configuration: StreamDefinition = {
  id: "plan-updates",
  streamType: "HIGH_THROUGHPUT",
  partitionsCount: 4,
  compressed: true,
  schema: {
    fields: [
      {
        name: "id",
        schema: {
          nullable: false,
          dataType: { type: "string" },
          customMetadata: {
            description: "Record key",
            includeInPartitioning: false,
          },
        },
      },
      {
        name: "updatedAt",
        schema: {
          nullable: true,
          dataType: { type: "timestamp" },
          customMetadata: { description: "Updated time" },
        },
      },
      {
        name: "deleted",
        schema: { nullable: true, dataType: { type: "boolean" } },
      },
    ],
    keyFieldNames: ["id"],
    changeDataCapture: {
      type: "fullRow",
      deletionFieldName: "deleted",
      orderingFieldName: "updatedAt",
    },
  },
};

describe("stream packaging", () => {
  let buildDir: string;
  beforeEach(async () => {
    buildDir = await fs.mkdtemp(path.join(os.tmpdir(), "maker-stream-"));
  });
  afterEach(async () => {
    await fs.rm(buildDir, { recursive: true, force: true });
  });

  it.each(["CLOUD", "EDGE"] as const)(
    "wires a stream block into the %s ontology without creating a second direct resource",
    async (targetEnvironment) => {
      const result = await defineOntologyV2(
        "com.example.",
        () => {
          const stream = defineStream(configuration);
          defineObject({
            ...definition,
            datasources: [
              {
                type: "stream",
                stream,
                propertyMapping: {
                  id: { type: "column", column: "id" },
                  updatedAt: { type: "column", column: "updatedAt" },
                  deleted: { type: "column", column: "deleted" },
                },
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
      const datasource = object.datasources.find(
        (ds) => ds.datasource.type === "streamV3",
      );
      invariant(datasource?.datasource.type === "streamV3");
      const cloud = datasource.datasource.streamV3;
      expect(Object.keys(cloud.propertyMapping)).toHaveLength(4);
      expect(Object.values(cloud.propertyMapping)).toContainEqual({
        type: "editOnly",
        editOnly: {},
      });
      if (targetEnvironment === "EDGE") {
        const [edge] = object.mappedEdgeOnlyDatasources ?? [];
        invariant(edge.datasource.type === "direct");
        expect(edge.datasource.direct.directSourceRid).toBe(
          cloud.streamLocator.streamLocatorRid,
        );
        expect(Object.keys(edge.datasource.direct.propertyMapping)).toEqual(
          Object.keys(cloud.propertyMapping),
        );
      } else {
        expect(object.mappedEdgeOnlyDatasources).toBeUndefined();
      }
      expect(
        await generateDirectDatasourceBlockResult(object, buildDir),
      ).toBeUndefined();
      expect(result.backingDatasourceApiNames).toEqual([]);
      const block = await generateStreamBlockResult(
        result.streams[0],
        buildDir,
        "stable-key",
      );
      expect(block.block_type).toBe("STREAM_DATASET");
      const input = ReadableIdGenerator.getForStream(result.streams[0].locator);
      const output = ReadableIdGenerator.getProducedReadableId(input);
      expect(result.shapes.inputMappings).toContainEqual({ input, output });
      expect(block.outputs[output]).toMatchObject({
        type: "tabularDatasource",
        tabularDatasource: { type: "STREAM" },
      });
      for (const field of result.streams[0].schema.fields) {
        const columnInput = ReadableIdGenerator.getForStreamColumn(
          result.streams[0].locator,
          field.name,
        );
        const columnOutput =
          ReadableIdGenerator.getProducedReadableId(columnInput);
        expect(result.shapes.inputMappings).toContainEqual({
          input: columnInput,
          output: columnOutput,
        });
        expect(block.outputs[columnOutput]).toBeDefined();
      }
      expect(block.add_on_override).toMatchObject({
        idToBlockShapeId: {
          "stream-internal-shape-id": toBlockShapeId(output, "stable-key"),
        },
      });
      const data: unknown = JSON.parse(
        await fs.readFile(
          path.join(block.block_data_directory, "block-data.json"),
          "utf8",
        ),
      );
      expect(data).toMatchObject({
        type: "v1",
        v1: {
          "stream-settings": {
            partitions: 4,
            streamTypes: ["HIGH_THROUGHPUT", "COMPRESSED"],
          },
        },
      });
      const schema: unknown = JSON.parse(
        await fs.readFile(
          path.join(block.block_data_directory, "schema.json"),
          "utf8",
        ),
      );
      expect(schema).toEqual({
        fieldSchemaList: [
          {
            name: "id",
            type: "STRING",
            nullable: false,
            customMetadata: {
              description: "Record key",
              includeInPartitioning: true,
            },
          },
          {
            name: "updatedAt",
            type: "TIMESTAMP",
            nullable: true,
            customMetadata: { description: "Updated time" },
          },
          {
            name: "deleted",
            type: "BOOLEAN",
            nullable: true,
            customMetadata: {},
          },
        ],
        dataFrameReaderClass:
          "com.palantir.foundry.spark.input.DataSourceDataFrameReader",
        customMetadata: { format: "avro", streaming: { type: "avro" } },
        primaryKey: {
          columns: ["id"],
          resolution: {
            type: "duplicate",
            duplicate: {
              deletionColumn: "deleted",
              resolutionStrategy: {
                type: "latestWins",
                latestWins: { orderingColumn: "updatedAt" },
              },
            },
          },
        },
      });
      expect(
        await fs.readFile(
          path.join(block.block_data_directory, "VERSION"),
          "utf8",
        ),
      ).toBe('"1"');
    },
  );

  it("emits the stream block and internal mappings through the CLI", async () => {
    const inputDir = await fs.mkdtemp(
      path.join(path.dirname(fileURLToPath(import.meta.url)), ".tmp-stream-"),
    );
    try {
      const input = path.join(inputDir, "ontology.ts");
      await fs.writeFile(
        input,
        `import { defineObject, defineStream } from "@osdk/maker";\nconst stream = defineStream(${JSON.stringify(configuration)});\ndefineObject({ ...${JSON.stringify(definition)}, datasources: [{ type: "stream", stream, propertyMapping: { id: { type: "column", column: "id" }, updatedAt: { type: "column", column: "updatedAt" }, deleted: { type: "column", column: "deleted" } } }] });\n`,
      );
      const output = path.join(buildDir, "blocks.json");
      await main([
        "node",
        "maker-experimental",
        "-i",
        input,
        "-o",
        output,
        "-b",
        buildDir,
        "-c",
        path.join(buildDir, "codegen"),
        "--valueTypesOutput",
        path.join(buildDir, "values.json"),
        "--targetEnvironment",
        "EDGE",
      ]);
      const blocks: BlockGeneratorResult[] = JSON.parse(
        await fs.readFile(output, "utf8"),
      );
      expect(blocks.map((block) => block.block_type)).toEqual([
        "ONTOLOGY",
        "STREAM_DATASET",
      ]);
      const [ontology, stream] = blocks;
      const inputId = ReadableIdGenerator.getForStream({
        type: "id",
        id: "plan-updates",
      });
      const outputId = ReadableIdGenerator.getProducedReadableId(inputId);
      expect(ontology.input_mapping_entries).toContainEqual({
        input: inputId,
        output: outputId,
      });
      expect(stream.outputs[outputId]).toBeDefined();
      expect(
        await fs.readFile(
          path.join(stream.block_data_directory, "schema.json"),
          "utf8",
        ),
      ).toContain("includeInPartitioning");
    } finally {
      await fs.rm(inputDir, { recursive: true, force: true });
    }
  });

  it("excludes derived properties from generated columns", async () => {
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
      "deleted",
      "parentId",
    ]);
  });

  it.each(["CLOUD", "EDGE"] as const)(
    "preserves an implicit stream input on %s without declaring a resource or preset",
    async (targetEnvironment) => {
      const result = await defineOntologyV2(
        "com.example.",
        () => {
          defineObject({
            ...definition,
            datasources: [{ type: "stream" }],
          });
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
      const reference = { type: "id", id: "com.example.Plan" } as const;
      const input = ReadableIdGenerator.getForStream(reference);
      const columnInput = ReadableIdGenerator.getForStreamColumn(
        reference,
        "id",
      );
      expect(result.shapes.inputShapes.get(input)?.type).toBe(
        "tabularDatasource",
      );
      expect(result.shapes.inputShapes.get(columnInput)?.type).toBe(
        "datasourceColumn",
      );
      expect(
        result.shapes.inputMappings.some((mapping) => mapping.input === input),
      ).toBe(false);
      expect(result.importedInputPresets.has(input)).toBe(false);
      expect(result.importedInputPresets.has(columnInput)).toBe(false);
      if (targetEnvironment === "EDGE") {
        const [object] = Object.values(result.ontologyIr.ontology.objectTypes);
        const ds = object.datasources.find(
          (candidate) => candidate.datasource.type === "streamV3",
        );
        invariant(ds?.datasource.type === "streamV3");
        const [edge] = object.mappedEdgeOnlyDatasources ?? [];
        invariant(edge.datasource.type === "direct");
        expect(edge.datasource.direct.directSourceRid).toBe(
          ds.datasource.streamV3.streamLocator.streamLocatorRid,
        );
      }
    },
  );

  it("keeps resource identity stable when the bound object's schema changes", async () => {
    async function build(addColumn: boolean) {
      const result = await defineOntologyV2("com.example.", () => {
        const stream = defineStream({ id: "updates" });
        defineObject({
          ...definition,
          properties: {
            ...definition.properties,
            ...(addColumn ? { status: { type: "string" as const } } : {}),
          },
          datasources: [{ type: "stream", stream }],
        });
      });
      return generateStreamBlockResult(
        result.streams[0],
        buildDir,
        "stable-key",
      );
    }
    const before = await build(false);
    const after = await build(true);
    const resourceOutput = ReadableIdGenerator.getProducedReadableId(
      ReadableIdGenerator.getForStream({ type: "id", id: "updates" }),
    );
    expect(after.block_identifier).toBe(before.block_identifier);
    expect(after.block_data_directory).toBe(before.block_data_directory);
    expect(after.add_on_override).toMatchObject({
      idToBlockShapeId: {
        "stream-internal-shape-id": toBlockShapeId(
          resourceOutput,
          "stable-key",
        ),
      },
    });
    expect(Object.keys(after.outputs)).toHaveLength(
      Object.keys(before.outputs).length + 1,
    );
    expect(
      await fs.readFile(
        path.join(after.block_data_directory, "schema.json"),
        "utf8",
      ),
    ).toContain('"status"');
  });

  it("serializes nested explicit schemas and preserves extra columns", async () => {
    const result = await defineOntologyV2("com.example.", () => {
      defineStream({
        id: "independent",
        schema: {
          fields: [
            {
              name: "amount",
              schema: {
                nullable: false,
                customMetadata: { description: "Amount", unit: "USD" },
                dataType: { type: "decimal", precision: 18, scale: 2 },
              },
            },
            {
              name: "rows",
              schema: {
                nullable: true,
                dataType: {
                  type: "array",
                  itemsSchema: {
                    nullable: false,
                    customMetadata: { description: "Row" },
                    dataType: {
                      type: "struct",
                      subFields: [
                        {
                          name: "value",
                          schema: {
                            nullable: false,
                            customMetadata: { encoding: "raw" },
                            dataType: { type: "binary" },
                          },
                        },
                      ],
                    },
                  },
                },
              },
            },
            {
              name: "metadata",
              schema: {
                nullable: true,
                dataType: {
                  type: "map",
                  keySchema: {
                    nullable: false,
                    dataType: { type: "string" },
                    customMetadata: { description: "Key" },
                  },
                  valueSchema: {
                    nullable: true,
                    dataType: { type: "long" },
                    customMetadata: { description: "Value" },
                  },
                },
              },
            },
            {
              name: "wholeAmount",
              schema: {
                nullable: true,
                dataType: { type: "decimal", precision: 38, scale: 0 },
              },
            },
          ],
        },
      });
    });
    const block = await generateStreamBlockResult(result.streams[0], buildDir);
    const schema: unknown = JSON.parse(
      await fs.readFile(
        path.join(block.block_data_directory, "schema.json"),
        "utf8",
      ),
    );
    expect(schema).toMatchObject({
      fieldSchemaList: [
        {
          type: "DECIMAL",
          precision: 18,
          scale: 2,
          nullable: false,
          customMetadata: { description: "Amount", unit: "USD" },
        },
        {
          type: "ARRAY",
          arraySubtype: {
            type: "STRUCT",
            nullable: false,
            customMetadata: { description: "Row" },
            subSchemas: [
              {
                name: "value",
                type: "BINARY",
                nullable: false,
                customMetadata: { encoding: "raw" },
              },
            ],
          },
        },
        {
          type: "MAP",
          mapKeyType: {
            type: "STRING",
            nullable: false,
            customMetadata: { description: "Key" },
          },
          mapValueType: {
            type: "LONG",
            nullable: true,
            customMetadata: { description: "Value" },
          },
        },
        {
          type: "DECIMAL",
          name: "wholeAmount",
          precision: 38,
          scale: 0,
          nullable: true,
          customMetadata: {},
        },
      ],
    });
    expect(Object.keys(block.outputs)).toHaveLength(5);
    const wholeAmountOutput = ReadableIdGenerator.getProducedReadableId(
      ReadableIdGenerator.getForStreamColumn(
        { type: "id", id: "independent" },
        "wholeAmount",
      ),
    );
    expect(block.outputs[wholeAmountOutput]).toMatchObject({
      datasourceColumn: {
        type: {
          concrete: { primitive: { decimal: { precision: 38, scale: 0 } } },
        },
      },
    });
  });
});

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

describe("stream column-to-property wiring", () => {
  let buildDir: string;
  beforeEach(async () => {
    buildDir = await fs.mkdtemp(
      path.join(os.tmpdir(), "maker-stream-mappings-"),
    );
  });
  afterEach(async () => {
    await fs.rm(buildDir, { recursive: true, force: true });
  });

  it.each([
    ["CLOUD", false, false],
    ["CLOUD", true, false],
    ["EDGE", false, false],
    ["EDGE", true, false],
    ["CLOUD", false, true],
    ["EDGE", true, true],
  ] as const)(
    "wires renamed columns and struct fields for %s (explicit schema: %s, array of structs: %s)",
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
            schema: explicit ? { fields: expectedFields } : undefined,
          });
          defineObject({
            apiName: "Plan",
            displayName: "Plan",
            pluralDisplayName: "Plans",
            primaryKeyPropertyApiName: "id",
            titlePropertyApiName: "id",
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
            datasources: [{ type: "stream", stream, propertyMapping }],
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
      const block = await generateStreamBlockResult(
        result.streams[0],
        buildDir,
        "stable-key",
      );
      const schema: unknown = JSON.parse(
        await fs.readFile(
          path.join(block.block_data_directory, "schema.json"),
          "utf8",
        ),
      );
      expect(schema).toMatchObject({
        fieldSchemaList: [
          { name: "record_id" },
          { name: "my_column" },
          {
            name: "address_data",
            ...(arrayOfStructs
              ? { arraySubtype: { subSchemas: [{ name: "city_name" }] } }
              : { subSchemas: [{ name: "city_name" }] }),
          },
        ],
      });
      for (const field of fields) {
        const input = ReadableIdGenerator.getForStreamColumn(
          result.streams[0].locator,
          field.name,
        );
        const output = ReadableIdGenerator.getProducedReadableId(input);
        const inputShape = result.shapes.inputShapes.get(input);
        const outputShape = block.outputs[output];
        invariant(
          inputShape?.type === "datasourceColumn" &&
            outputShape.type === "datasourceColumn",
        );
        expect(inputShape.datasourceColumn.type).toEqual(
          outputShape.datasourceColumn.type,
        );
        expect(result.shapes.inputMappings).toContainEqual({ input, output });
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
            ReadableIdGenerator.getForStreamColumn(
              result.streams[0].locator,
              name,
            ),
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
