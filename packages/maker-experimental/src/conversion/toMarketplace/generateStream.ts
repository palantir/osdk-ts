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
import * as path from "node:path";

import type {
  ConcreteDataType,
  InputShape,
  InputShapeMetadata,
  OutputShape,
} from "@osdk/client.unstable/api";
import type {
  FieldDataType,
  FieldSchema,
  ResolvedStreamSnapshot,
} from "@osdk/maker";
import invariant from "tiny-invariant";

import type { BlockGeneratorResult } from "../../cli/marketplaceSerialization/BlockGeneratorResult.js";
import { toBlockShapeId } from "../../cli/marketplaceSerialization/CodeBlockSpec.js";
import {
  type ReadableId,
  ReadableIdGenerator,
} from "../../util/generateRid.js";

interface FoundryFieldSchema {
  name: string | null;
  type: string;
  nullable: boolean;
  customMetadata: Record<string, unknown>;
  arraySubtype?: FoundryFieldSchema;
  subSchemas?: FoundryFieldSchema[];
  mapKeyType?: FoundryFieldSchema;
  mapValueType?: FoundryFieldSchema;
  precision?: number;
  scale?: number;
}

function toFoundryField(
  schema: FieldSchema,
  name: string | null = null,
): FoundryFieldSchema {
  const { dataType, nullable, customMetadata } = schema;
  const field: FoundryFieldSchema = {
    name,
    type: dataType.type.toUpperCase(),
    nullable,
    customMetadata: { ...customMetadata },
  };
  switch (dataType.type) {
    case "decimal":
      return { ...field, precision: dataType.precision, scale: dataType.scale };
    case "array":
      return {
        ...field,
        arraySubtype: toFoundryField(dataType.itemsSchema),
      };
    case "map":
      return {
        ...field,
        mapKeyType: toFoundryField(dataType.keySchema),
        mapValueType: toFoundryField(dataType.valueSchema),
      };
    case "struct":
      return {
        ...field,
        subSchemas: dataType.subFields.map((child) =>
          toFoundryField(child.schema, child.name),
        ),
      };
    case "binary":
    case "boolean":
    case "byte":
    case "date":
    case "double":
    case "float":
    case "integer":
    case "long":
    case "short":
    case "string":
    case "timestamp":
      return field;
    default: {
      const unhandled: never = dataType;
      throw new Error(
        `Unhandled stream field type: ${JSON.stringify(unhandled)}`,
      );
    }
  }
}

function toConcreteType(type: FieldDataType): ConcreteDataType {
  switch (type.type) {
    case "array":
      return {
        type: "array",
        array: { elementType: toConcreteType(type.itemsSchema.dataType) },
      };
    case "map":
      return {
        type: "map",
        map: {
          keyType: toConcreteType(type.keySchema.dataType),
          valueType: toConcreteType(type.valueSchema.dataType),
        },
      };
    case "struct":
      return {
        type: "struct",
        struct: {
          fields: type.subFields.map((field) => ({
            name: field.name,
            type: toConcreteType(field.schema.dataType),
          })),
        },
      };
    case "decimal":
      invariant(
        type.precision !== undefined && type.scale !== undefined,
        "Resolved decimal stream fields require precision and scale",
      );
      return {
        type: "primitive",
        primitive: {
          type: "decimal",
          decimal: { precision: type.precision, scale: type.scale },
        },
      };
    case "string":
      return { type: "primitive", primitive: { type: "string", string: {} } };
    case "boolean":
      return { type: "primitive", primitive: { type: "boolean", boolean: {} } };
    case "binary":
      return { type: "primitive", primitive: { type: "binary", binary: {} } };
    case "byte":
      return { type: "primitive", primitive: { type: "byte", byte: {} } };
    case "short":
      return { type: "primitive", primitive: { type: "short", short: {} } };
    case "integer":
      return { type: "primitive", primitive: { type: "integer", integer: {} } };
    case "long":
      return { type: "primitive", primitive: { type: "long", long: {} } };
    case "float":
      return { type: "primitive", primitive: { type: "float", float: {} } };
    case "double":
      return { type: "primitive", primitive: { type: "double", double: {} } };
    case "date":
      return { type: "primitive", primitive: { type: "date", date: {} } };
    case "timestamp":
      return {
        type: "primitive",
        primitive: { type: "timestamp", timestamp: {} },
      };
    default: {
      const unhandled: never = type;
      throw new Error(
        `Unhandled stream field type: ${JSON.stringify(unhandled)}`,
      );
    }
  }
}

/** Emits a STREAM_DATASET block; its installer reconciles schemas without resetting stream data. */
export async function generateStreamBlockResult(
  stream: ResolvedStreamSnapshot,
  buildDir: string,
  randomnessKey?: string,
): Promise<BlockGeneratorResult> {
  const id = stream.locator.id;
  const outputId = ReadableIdGenerator.getProducedReadableId(
    ReadableIdGenerator.getForStream(stream.locator),
  );
  const outputShapeId = toBlockShapeId(outputId, randomnessKey);
  const columns = stream.schema.fields.map((field) => ({
    field,
    output: ReadableIdGenerator.getProducedReadableId(
      ReadableIdGenerator.getForStreamColumn(stream.locator, field.name),
    ),
    internal: toBlockShapeId(
      `stream-column-${id}-${field.name}`,
      randomnessKey,
    ),
  }));
  const about = (title: string) => ({
    fallbackTitle: title,
    fallbackDescription: "",
    localizedTitle: {},
    localizedDescription: {},
  });
  const outputs: Record<ReadableId, OutputShape> = {
    [outputId]: {
      type: "tabularDatasource",
      tabularDatasource: {
        about: about(id),
        type: "STREAM",
        schema: columns.map(({ output }) =>
          toBlockShapeId(output, randomnessKey),
        ),
      },
    },
  };
  for (const { field, output } of columns) {
    outputs[output] = {
      type: "datasourceColumn",
      datasourceColumn: {
        about: about(field.name),
        type: {
          type: "concrete",
          concrete: toConcreteType(field.schema.dataType),
        },
        datasource: outputShapeId,
        typeclasses: [],
      },
    };
  }
  const locationId = `stream-${id}-install-location` as ReadableId;
  const locationShapeId = toBlockShapeId(locationId, randomnessKey);
  const keys = stream.schema.keyFieldNames ?? [];
  const cdc = stream.schema.changeDataCapture;
  const fieldSchemaList = stream.schema.fields.map((field) => ({
    ...toFoundryField(field.schema, field.name),
    customMetadata: {
      ...field.schema.customMetadata,
      ...(keys.includes(field.name) ? { includeInPartitioning: true } : {}),
    },
  }));
  // Match the stream schema adapter: partitioning metadata and CDC are separate concepts.
  const schema = {
    fieldSchemaList,
    dataFrameReaderClass:
      "com.palantir.foundry.spark.input.DataSourceDataFrameReader",
    customMetadata: { format: "avro", streaming: { type: "avro" } },
    primaryKey:
      cdc === undefined
        ? undefined
        : {
            columns: keys,
            resolution: {
              type: "duplicate",
              duplicate: {
                deletionColumn: cdc.deletionFieldName,
                resolutionStrategy: {
                  type: "latestWins",
                  latestWins: { orderingColumn: cdc.orderingFieldName },
                },
              },
            },
          },
  };
  // Use a shape ID for the directory so authored resource IDs cannot escape buildDir.
  const directory = path.join(buildDir, `temp_stream_${outputShapeId}`);
  await fs.mkdir(directory, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(directory, "VERSION"), JSON.stringify("1")),
    fs.writeFile(
      path.join(directory, "schema.json"),
      JSON.stringify(schema, null, 2),
    ),
    fs.writeFile(
      path.join(directory, "block-data.json"),
      JSON.stringify(
        {
          type: "v1",
          v1: {
            columns: Object.fromEntries(
              columns.map(({ internal, field }) => [internal, field.name]),
            ),
            "stream-settings": {
              partitions: stream.partitionsCount ?? 1,
              streamTypes: [
                stream.streamType ?? "LOW_LATENCY",
                ...(stream.compressed ? ["COMPRESSED"] : []),
              ],
            },
          },
        },
        null,
        2,
      ),
    ),
  ]);
  const inputs: Record<ReadableId, InputShape> = {};
  inputs[locationId] = {
    type: "compassResource",
    compassResource: {
      about: about(id),
      allowedTypes: [],
      typeConstraints: [
        {
          type: "compassFolderTypeConstraints",
          compassFolderTypeConstraints: { constraints: ["INSTALL_LOCATION"] },
        },
      ],
    },
  };
  const inputShapeMetadata: Record<ReadableId, InputShapeMetadata> = {};
  inputShapeMetadata[locationId] = {
    isOptional: true,
    isAccessedInReconcile: true,
    reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
  };
  return {
    block_identifier: `stream-${id}`,
    block_type: "STREAM_DATASET",
    block_data_directory: directory,
    inputs,
    outputs,
    input_mapping_entries: [],
    external_recommendations: [],
    input_shape_metadata: inputShapeMetadata,
    add_on_override: {
      idToBlockShapeId: {
        "stream-internal-shape-id": outputShapeId,
        ...Object.fromEntries(
          columns.map(({ internal, output }) => [
            internal,
            toBlockShapeId(output, randomnessKey),
          ]),
        ),
      },
      idToInputGroupId: {},
      outputToLocationInput: { [outputShapeId]: locationShapeId },
    },
  };
}
