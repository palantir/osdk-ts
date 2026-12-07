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

import { isDeepStrictEqual } from "node:util";

import type { StructPropertyMapping } from "@osdk/foundry.ontologies";

import type {
  CoreFieldDefinition as Field,
  CoreFieldDataTypeDefinition as FieldDataType,
} from "../../generated/core.js";
import {
  StreamsStreamDefinitionSchema,
  type StreamsStreamDefinition,
} from "../../generated/streams.js";
import {
  createValidationIssueCollector,
  parseModel,
  type MakerValidationIssue,
  type MakerValidationIssueCollector,
} from "../../validation.js";
import type { ObjectType } from "../object/ObjectType.js";
import type { ObjectTypeDatasourceDefinition_stream } from "../object/ObjectTypeDatasourceDefinition.js";
import {
  DEFAULT_DECIMAL_PRECISION,
  DEFAULT_DECIMAL_SCALE,
  MAX_DECIMAL_PRECISION,
  type PropertyTypeType,
} from "../properties/PropertyTypeType.js";
import {
  getResourceLocator,
  type ResourceLocator,
} from "../ResourceLocator.js";
import { getStreamPropertyMapping } from "./streamPropertyMapping.js";

export interface StreamDefinition extends Omit<
  StreamsStreamDefinition,
  "schema"
> {
  /**
   * The stable stream ID. Changing this will result in a new Stream being created.
   */
  id: string;
  /**
   * Optional API name.
   */
  apiName?: string;
  /**
   * If the schema fields are omitted, the fields are derived automatically when used to back an object type.
   * Explicit decimal fields must specify precision and scale.
   */
  schema?: Omit<StreamsStreamDefinition["schema"], "fields"> & {
    fields?: StreamsStreamDefinition["schema"]["fields"];
  };
}

type NormalizedStreamDefinition = StreamDefinition & { apiName: string };

export type StreamSnapshot = Omit<NormalizedStreamDefinition, "id"> & {
  locator: Extract<ResourceLocator, { type: "id" }>;
};

/** A stream snapshot with the resolved schema required by published dependency exports. */
export type ResolvedStreamSnapshot = StreamSnapshot & {
  schema: StreamsStreamDefinition["schema"];
};

export interface ResolvedStreamDefinition extends Omit<
  NormalizedStreamDefinition,
  "schema"
> {
  schema: StreamsStreamDefinition["schema"];
}

const streamsRegister = new Map<string, NormalizedStreamDefinition>();
const importedStreams = new Map<string, ResolvedStreamDefinition>();

/** @internal */
export function importStream(snapshot: ResolvedStreamSnapshot): void {
  const { locator, ...settings } = snapshot;
  importedStreams.set(locator.id, { id: locator.id, ...settings });
}

/** Streams accessed through published dependency exports, excluding locally provisioned streams. */
export function getImportedStreams(): readonly ResolvedStreamDefinition[] {
  return Array.from(importedStreams.values());
}

const AVRO_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/u;
const RESERVED_STREAM_FIELD_NAMES = new Set([
  "v1_internal_partition",
  "v1_internal_offset",
]);

/** Stream fields must be Avro identifiers and cannot shadow stream metadata columns. */
function isValidStreamFieldName(name: string): boolean {
  return AVRO_NAME_PATTERN.test(name) && !RESERVED_STREAM_FIELD_NAMES.has(name);
}

/** Declares a managed stream. Passing only its locator references it without requesting creation. */
export function defineStream(definition: StreamDefinition): StreamSnapshot {
  const schema = definition?.schema;
  // Validate the resource-definition body before semantic checks. Inferred fields
  // are provisionally empty here and remain omitted from the declaration snapshot.
  parseModel(StreamsStreamDefinitionSchema, {
    ...definition,
    schema:
      schema === undefined
        ? { fields: [] }
        : schema != null && typeof schema === "object" && !Array.isArray(schema)
          ? {
              ...schema,
              fields: schema.fields === undefined ? [] : schema.fields,
            }
          : schema,
  });
  const collector = createValidationIssueCollector();
  const { check } = collector;
  const normalized = {
    ...definition,
    apiName: definition.apiName ?? definition.id,
  };
  check(normalized.apiName.length > 0, {
    code: "invalid_stream_api_name",
    message: "Stream apiName must not be empty",
    path: ["apiName"],
  });
  check(definition.id.length > 0, {
    code: "invalid_stream_id",
    message: "Stream id must not be empty",
    path: ["id"],
  });

  check(!streamsRegister.has(definition.id), {
    code: "duplicate_definition",
    message: `Stream "${definition.id}" is already defined`,
    path: ["id"],
  });

  check(
    definition.partitionsCount === undefined ||
      (Number.isInteger(definition.partitionsCount) &&
        definition.partitionsCount > 0),
    {
      code: "invalid_stream_partitions",
      message: "Stream partitionsCount must be a positive integer",
      path: ["partitionsCount"],
    },
  );

  if (definition.schema?.fields !== undefined) {
    validateStreamSchema(
      { ...definition.schema, fields: definition.schema.fields },
      collector,
      ["schema"],
    );
  }

  collector.throwIfAnyIssues();
  streamsRegister.set(definition.id, normalized);
  const { id, ...settings } = normalized;
  return { locator: { type: "id", id }, ...settings };
}

function streamDefinitionFromSnapshot(
  snapshot: StreamSnapshot,
): NormalizedStreamDefinition {
  const { locator, ...settings } = snapshot;
  return { id: locator.id, ...settings };
}

/** @internal */
export function resetStreams(): void {
  streamsRegister.clear();
  importedStreams.clear();
}

/** Resolves schemas after all object definitions are registered, without mutating snapshots. */
export function resolveStreams(
  objects: ObjectType[],
): ResolvedStreamDefinition[] {
  const collector = createValidationIssueCollector();
  const { check } = collector;

  const declarations = new Map(streamsRegister);
  const bindings = new Map<string, ObjectType[]>();
  const apiNames = new Set<string>();
  for (const object of objects) {
    for (const datasource of object.datasources ?? []) {
      if (datasource.type !== "stream") continue;
      const stream = datasource.stream;
      // Without an explicit reference, the existing stream datasource is an installation input.
      if (stream === undefined) continue;

      const locator = getResourceLocator(stream);
      if (locator.type !== "id") continue;
      if ("locator" in stream) {
        // Snapshots can carry declarations across ontology state resets.
        const definition = streamDefinitionFromSnapshot(stream);
        const existing =
          declarations.get(locator.id) ?? importedStreams.get(locator.id);
        check(
          existing === undefined || isDeepStrictEqual(existing, definition),
          {
            code: "conflicting_stream_definition",
            message: `Conflicting declarations for stream "${locator.id}"`,
            path: ["streams", locator.id],
          },
        );
        if (existing === undefined) declarations.set(locator.id, definition);
      }
      const consumers = bindings.get(locator.id) ?? [];
      if (!consumers.includes(object)) consumers.push(object);
      bindings.set(locator.id, consumers);
    }
  }
  for (const [id, definition] of importedStreams) {
    check(!declarations.has(id), {
      code: "conflicting_stream_definition",
      message: `Stream "${id}" is both declared locally and imported from a dependency`,
      path: ["streams", id],
    });
    declarations.set(id, definition);
  }
  for (const id of bindings.keys()) {
    check(declarations.has(id), {
      code: "undefined_stream",
      message: `Stream "${id}" is not declared in this package`,
      path: ["streams", id],
      suggestion:
        "Declare the stream with defineStream before resolving the ontology.",
    });
  }
  const resolved: ResolvedStreamDefinition[] = [];
  for (const [id, definition] of declarations) {
    if (!importedStreams.has(id)) {
      check(!apiNames.has(definition.apiName), {
        code: "duplicate_stream_api_name",
        message: `Stream API name "${definition.apiName}" is already used`,
        path: ["streams", id, "apiName"],
      });
      apiNames.add(definition.apiName);
    }
    const consumers = bindings.get(id) ?? [];
    check(consumers.length <= 1, {
      code: "shared_stream",
      message: `Stream "${id}" cannot be shared by multiple object types`,
      path: ["streams", id],
    });
    const inferred =
      consumers.length === 1
        ? getExpectedStreamFields(consumers[0], definition, collector)
        : undefined;
    const fields = definition.schema?.fields ?? inferred;
    if (fields === undefined) {
      check(consumers.length > 0, {
        code: "missing_stream_schema",
        message: `Stream "${id}" needs an explicit schema when it is not bound to an object type`,
        path: ["streams", id, "schema", "fields"],
      });
      continue;
    }
    const schema: StreamsStreamDefinition["schema"] = {
      ...definition.schema,
      fields,
    };
    validateStreamSchema(schema, collector, ["streams", id, "schema"]);
    validateStreamColumns(id, fields, inferred ?? [], collector);
    const parsed = parseModel(StreamsStreamDefinitionSchema, {
      ...definition,
      schema,
    });
    if (!importedStreams.has(id))
      resolved.push({ ...parsed, apiName: definition.apiName });
  }
  validateStreamReadableIds(
    [...resolved, ...importedStreams.values()],
    objects,
    collector,
  );
  collector.throwIfAnyIssues();
  return resolved;
}

function validateStreamReadableIds(
  streams: ResolvedStreamDefinition[],
  objects: ObjectType[],
  collector: MakerValidationIssueCollector,
): void {
  const readableIds = new Map<string, string>();
  const register = (
    prefix: "stream-datasource" | "produced-stream",
    id: string,
    columns: Iterable<string>,
    path: MakerValidationIssue["path"],
  ): void => {
    // These prefixes are shared with Marketplace packaging and the CLI. A stream ID
    // starting with "column-" can otherwise alias another stream's column shape.
    for (const readableId of [
      `${prefix}-${id}`,
      ...Array.from(
        new Set(columns),
        (column) => `${prefix}-column-${id}-${column}`,
      ),
    ]) {
      const previous = readableIds.get(readableId);
      collector.check(previous === undefined, {
        code: "duplicate_stream_readable_id",
        message: `Stream "${id}" and stream "${previous}" generate the same readable ID "${readableId}"`,
        path,
        suggestion: "Choose a different stable stream ID.",
      });
      readableIds.set(readableId, id);
    }
  };

  for (const stream of streams) {
    register(
      "produced-stream",
      stream.id,
      stream.schema.fields.map((field) => field.name),
      ["streams", stream.id, "id"],
    );
  }
  for (const object of objects) {
    const derived = new Set(
      object.datasources?.flatMap((datasource) =>
        datasource.type === "derived"
          ? Object.keys(datasource.propertyMapping)
          : [],
      ),
    );
    for (const [index, datasource] of (object.datasources ?? []).entries()) {
      if (datasource.type !== "stream") continue;
      const locator =
        datasource.stream && getResourceLocator(datasource.stream);
      const columns = (object.properties ?? []).flatMap((property) => {
        if (derived.has(property.apiName)) return [];
        const mapping = getStreamPropertyMapping(property, datasource);
        return mapping.type === "editOnly" ? [] : [mapping.column];
      });
      register(
        "stream-datasource",
        locator?.type === "id" ? locator.id : object.apiName,
        columns,
        ["objects", object.apiName, "datasources", index],
      );
    }
  }
}

/**
 * Validate known explicit schemas at binding time; forward references are checked during resolution.
 * @internal
 */
export function validateStreamBindings(
  object: ObjectType,
  collector: MakerValidationIssueCollector,
): void {
  for (const [index, datasource] of (object.datasources ?? []).entries()) {
    if (datasource.type !== "stream") continue;
    validateStreamPropertyMappings(object, datasource, collector, [
      "datasources",
      index,
      "propertyMapping",
    ]);
    if (datasource.stream === undefined) continue;
    const locator = getResourceLocator(datasource.stream);
    if (locator.type !== "id") continue;
    const declaration =
      "locator" in datasource.stream
        ? streamDefinitionFromSnapshot(datasource.stream)
        : (streamsRegister.get(locator.id) ?? importedStreams.get(locator.id));
    if (declaration === undefined) continue;
    if (
      !validateStreamMappingMode(declaration, datasource, collector, [
        "datasources",
        index,
        "propertyMapping",
      ])
    )
      continue;
    if (declaration.schema?.fields === undefined) continue;
    validateStreamColumns(
      locator.id,
      declaration.schema.fields,
      getExpectedStreamFields(object, declaration, collector),
      collector,
    );
  }
}

function validateStreamColumns(
  id: string,
  fields: Field[],
  inferred: Field[],
  collector: MakerValidationIssueCollector,
): void {
  for (const property of inferred) {
    const index = fields.findIndex(
      (candidate) => candidate.name === property.name,
    );
    if (index === -1) {
      collector.check(false, {
        code: "missing_stream_column",
        message: `Stream "${id}" is missing column "${property.name}"`,
        path: ["streams", id, "schema", "fields"],
      });
      continue;
    }
    collector.check(
      equalDataTypes(fields[index].schema.dataType, property.schema.dataType),
      {
        code: "incompatible_stream_column",
        message: `Stream "${id}" column "${property.name}" does not match its object property type`,
        path: ["streams", id, "schema", "fields", index, "schema", "dataType"],
      },
    );
  }
}

function equalDataTypes(a: FieldDataType, b: FieldDataType): boolean {
  // Compare independently authored schemas without depending on object key insertion order.
  if (a.type !== b.type) return false;
  switch (a.type) {
    case "decimal":
      return (
        b.type === "decimal" &&
        a.precision === b.precision &&
        a.scale === b.scale
      );
    case "array":
      return (
        b.type === "array" &&
        equalDataTypes(a.itemsSchema.dataType, b.itemsSchema.dataType)
      );
    case "map":
      return (
        b.type === "map" &&
        equalDataTypes(a.keySchema.dataType, b.keySchema.dataType) &&
        equalDataTypes(a.valueSchema.dataType, b.valueSchema.dataType)
      );
    case "struct":
      return (
        b.type === "struct" &&
        b.subFields.every((expected) => {
          const actual = a.subFields.find(
            (field) => field.name === expected.name,
          );
          return (
            actual !== undefined &&
            equalDataTypes(actual.schema.dataType, expected.schema.dataType)
          );
        })
      );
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
      return true;
    default: {
      const unhandled: never = a;
      throw new Error(
        `Unhandled stream field type: ${JSON.stringify(unhandled)}`,
      );
    }
  }
}

function validateStreamMappingMode(
  stream: StreamDefinition,
  datasource: ObjectTypeDatasourceDefinition_stream | undefined,
  collector: MakerValidationIssueCollector,
  path: MakerValidationIssue["path"],
): boolean {
  const explicit = stream.schema?.fields !== undefined;
  return collector.check(
    explicit === (datasource?.propertyMapping !== undefined),
    {
      code: explicit
        ? "missing_stream_property_mapping"
        : "unexpected_stream_property_mapping",
      message: explicit
        ? `Stream "${stream.id}" requires an explicit propertyMapping because its schema fields were supplied`
        : `Stream "${stream.id}" infers its schema; omit propertyMapping to use property API names as column names`,
      path,
      suggestion: explicit
        ? "Supply propertyMapping for the explicit schema."
        : "To rename columns, supply both schema.fields and propertyMapping.",
    },
  );
}

function getExpectedStreamFields(
  object: ObjectType,
  stream: StreamDefinition,
  collector: MakerValidationIssueCollector,
): Field[] {
  const derived = new Set(
    (object.datasources ?? []).flatMap((ds) =>
      ds.type === "derived" ? Object.keys(ds.propertyMapping) : [],
    ),
  );
  const datasourceIndex = (object.datasources ?? []).findIndex(
    (ds) => ds.type === "stream",
  );
  const datasource = object.datasources?.find((ds) => ds.type === "stream");
  if (
    !validateStreamMappingMode(stream, datasource, collector, [
      "objects",
      object.apiName,
      "datasources",
      datasourceIndex,
      "propertyMapping",
    ])
  )
    return [];
  // The single base datasource owns all non-derived properties; edit-only bindings have no columns.
  return (object.properties ?? [])
    .filter((property) => !derived.has(property.apiName))
    .flatMap((property): Field[] => {
      if (
        stream.schema?.fields !== undefined &&
        !property.editOnly &&
        datasource?.propertyMapping?.[property.apiName] === undefined
      ) {
        collector.check(false, {
          code: "missing_stream_property_mapping",
          message: `Property "${property.apiName}" requires an explicit mapping for stream "${stream.id}" because its schema fields were supplied`,
          path: ["objects", object.apiName, "properties", property.apiName],
          suggestion:
            "Add a propertyMapping entry, or omit the stream's schema fields to infer same-name bindings.",
        });
        return [];
      }
      const mapping = getStreamPropertyMapping(property, datasource);
      if (mapping.type === "editOnly") return [];
      const dataType = propertyTypeToFieldDataType(property.type, collector, [
        "objects",
        object.apiName,
        "properties",
        property.apiName,
        "type",
      ]);
      if (dataType === undefined) return [];
      return [
        {
          name: String(mapping.column),
          schema: {
            nullable: property.nullability?.noNulls !== true,
            // Property nullability constrains the array value, not its elements.
            dataType: mapStructFields(
              property.array
                ? { type: "array", itemsSchema: { dataType, nullable: true } }
                : dataType,
              mapping.type === "struct" ? mapping.fields : undefined,
            ),
          },
        },
      ];
    });
}

function mapStructFields(
  type: FieldDataType,
  fields: StructPropertyMapping["fields"] | undefined,
): FieldDataType {
  if (fields === undefined) return type;
  if (type.type === "array")
    return {
      ...type,
      itemsSchema: {
        ...type.itemsSchema,
        dataType: mapStructFields(type.itemsSchema.dataType, fields),
      },
    };
  if (type.type !== "struct") return type;
  return {
    ...type,
    subFields: Object.entries(fields).flatMap(([name, field]) => {
      const property = type.subFields.find(
        (candidate) => candidate.name === field.apiName,
      );
      return property === undefined ? [] : [{ ...property, name }];
    }),
  };
}

function validateStreamPropertyMappings(
  object: ObjectType,
  datasource: ObjectTypeDatasourceDefinition_stream,
  collector: MakerValidationIssueCollector,
  path: MakerValidationIssue["path"],
): void {
  const derived = new Set(
    (object.datasources ?? []).flatMap((ds) =>
      ds.type === "derived" ? Object.keys(ds.propertyMapping) : [],
    ),
  );
  for (const [name, mapping] of Object.entries(
    datasource.propertyMapping ?? {},
  )) {
    const property = object.properties?.find(
      (candidate) => candidate.apiName === name,
    );
    collector.check(property !== undefined && !derived.has(name), {
      code: "invalid_stream_property_mapping",
      message: `Stream mapping must name a non-derived object property: "${name}"`,
      path: [...path, name],
    });
    if (property === undefined) continue;
    collector.check(!property.editOnly || mapping.type === "editOnly", {
      code: "conflicting_stream_property_mapping",
      message: `Edit-only property "${name}" cannot map to a stream column`,
      path: [...path, name],
    });
    if (mapping.type === "editOnly") continue;
    collector.check(isValidStreamFieldName(mapping.column), {
      code: "invalid_stream_column_name",
      message: `Invalid stream column name "${mapping.column}"`,
      path: [...path, name, "column"],
    });
    if (mapping.type !== "struct") continue;
    const type = property.type;
    collector.check(typeof type === "object" && type.type === "struct", {
      code: "invalid_stream_struct_mapping",
      message: `Struct mapping requires a struct property: "${name}"`,
      path: [...path, name],
    });
    if (typeof type !== "object" || type.type !== "struct") continue;
    const targets = new Set<string>();
    for (const [source, field] of Object.entries(mapping.fields)) {
      collector.check(isValidStreamFieldName(source), {
        code: "invalid_stream_column_name",
        message: `Invalid stream struct field name "${source}"`,
        path: [...path, name, "fields", source],
      });
      collector.check(
        Object.hasOwn(type.structDefinition, field.apiName) &&
          !targets.has(field.apiName),
        {
          code: "invalid_stream_struct_mapping",
          message: `Stream struct field "${source}" must map to a distinct field of property "${name}"`,
          path: [...path, name, "fields", source, "apiName"],
        },
      );
      targets.add(field.apiName);
    }
  }
}

/** Unsupported types record validation issues and return undefined; resolveStreams throws the collected issues after checking all streams. */
function propertyTypeToFieldDataType(
  type: PropertyTypeType,
  collector: MakerValidationIssueCollector,
  path: MakerValidationIssue["path"],
): FieldDataType | undefined {
  if (typeof type === "string") {
    switch (type) {
      case "string":
      case "boolean":
      case "byte":
      case "short":
      case "integer":
      case "long":
      case "float":
      case "double":
      case "date":
      case "timestamp":
        return { type };
      case "geopoint":
      case "geoshape":
        return { type: "string" };
      case "decimal":
        return propertyTypeToFieldDataType(
          { type: "decimal" },
          collector,
          path,
        );
      case "attachment":
      case "mediaReference":
      case "geotimeSeries":
        collector.check(false, {
          code: "unsupported_stream_property",
          message: `Cannot derive a stream column from property type "${type}"`,
          path,
          suggestion:
            "Make the property edit-only or use a property type supported by streams.",
        });
        return undefined;
      default: {
        const unhandled: never = type;
        throw new Error(
          `Unhandled property type: ${JSON.stringify(unhandled)}`,
        );
      }
    }
  }

  switch (type.type) {
    case "string":
    case "marking":
      return { type: "string" };
    case "decimal":
      return {
        type: "decimal",
        precision: type.precision ?? DEFAULT_DECIMAL_PRECISION,
        scale: type.scale ?? DEFAULT_DECIMAL_SCALE,
      };
    case "vector":
      // Vector components cannot be null; nullability of the whole vector is separate.
      return {
        type: "array",
        itemsSchema: { dataType: { type: "float" }, nullable: false },
      };
    case "struct": {
      const subFields: Field[] = [];
      let complete = true;
      for (const [name, field] of Object.entries(type.structDefinition)) {
        const fieldType =
          typeof field === "object" && "fieldType" in field
            ? field.fieldType
            : field;
        const dataType = propertyTypeToFieldDataType(fieldType, collector, [
          ...path,
          "structDefinition",
          name,
        ]);

        if (dataType === undefined) {
          complete = false;
        } else {
          // Maker has no per-field nullability constraint for structs.
          subFields.push({ name, schema: { nullable: true, dataType } });
        }
      }
      return complete ? { type: "struct", subFields } : undefined;
    }
    default: {
      const unhandled: never = type;
      throw new Error(`Unhandled property type: ${JSON.stringify(unhandled)}`);
    }
  }
}

// Stream partition hashing supports a different set of types from CDC primary keys.
const partitionKeyTypes = new Set<FieldDataType["type"]>([
  "boolean",
  "byte",
  "short",
  "integer",
  "long",
  "float",
  "double",
  "string",
  "timestamp",
  "binary",
]);

// Match the Foundry schema primary-key allowlist.
const cdcKeyTypes = new Set<FieldDataType["type"]>([
  "boolean",
  "byte",
  "short",
  "integer",
  "long",
  "decimal",
  "string",
  "date",
  "timestamp",
]);

// Nearly identical to above, just no boolean
const orderingTypes = new Set<FieldDataType["type"]>([
  "byte",
  "short",
  "integer",
  "long",
  "decimal",
  "string",
  "date",
  "timestamp",
]);

function validateStreamSchema(
  schema: StreamsStreamDefinition["schema"],
  collector: MakerValidationIssueCollector,
  path: MakerValidationIssue["path"],
): void {
  validateFields(schema.fields, collector, [...path, "fields"]);

  const { check } = collector;
  const fields = new Map(schema.fields.map((field) => [field.name, field]));
  const keys = schema.keyFieldNames ?? [];
  check(new Set(keys).size === keys.length, {
    code: "duplicate_stream_key",
    message: "Stream keyFieldNames must not contain duplicates",
    path: [...path, "keyFieldNames"],
  });

  const cdc = schema.changeDataCapture;
  for (const [index, key] of keys.entries()) {
    const field = fields.get(key);
    check(
      field !== undefined && partitionKeyTypes.has(field.schema.dataType.type),
      {
        code: "invalid_stream_key",
        message: `Stream key "${key}" must name a column supported by stream partition hashing`,
        path: [...path, "keyFieldNames", index],
      },
    );
    if (cdc !== undefined && field !== undefined) {
      check(cdcKeyTypes.has(field.schema.dataType.type), {
        code: "invalid_cdc_key_type",
        message: `Stream CDC key "${key}" must name a supported primary-key column`,
        path: [...path, "keyFieldNames", index],
      });
    }
  }

  if (cdc !== undefined) {
    check(keys.length > 0, {
      code: "missing_cdc_key",
      message: "Stream CDC requires at least one keyFieldName",
      path: [...path, "keyFieldNames"],
    });

    check(
      fields.get(cdc.deletionFieldName)?.schema.dataType.type === "boolean",
      {
        code: "invalid_cdc_deletion_column",
        message: "Stream CDC deletionFieldName must name a boolean column",
        path: [...path, "changeDataCapture", "deletionFieldName"],
      },
    );

    const ordering = fields.get(cdc.orderingFieldName);
    check(
      ordering !== undefined &&
        orderingTypes.has(ordering.schema.dataType.type),
      {
        code: "invalid_cdc_ordering_column",
        message:
          "Stream CDC orderingFieldName must name a supported ordering column",
        path: [...path, "changeDataCapture", "orderingFieldName"],
      },
    );

    for (const name of ["deletionFieldName", "orderingFieldName"] as const) {
      check(!keys.includes(cdc[name]), {
        code: "invalid_cdc_key_column",
        message:
          "Stream CDC deletion and ordering columns cannot be key columns",
        path: [...path, "changeDataCapture", name],
      });
    }
  }
}

function validateFields(
  fields: Field[],
  collector: MakerValidationIssueCollector,
  path: MakerValidationIssue["path"],
): void {
  const names = new Set<string>();
  for (const [index, field] of fields.entries()) {
    collector.check(!names.has(field.name), {
      code: "duplicate_stream_column",
      message: `Stream schema has duplicate column name "${field.name}"`,
      path: [...path, index, "name"],
    });
    names.add(field.name);

    collector.check(isValidStreamFieldName(field.name), {
      code: "invalid_stream_column_name",
      message: `Invalid stream column name "${field.name}"`,
      path: [...path, index, "name"],
    });

    validateDataType(field.schema.dataType, collector, [
      ...path,
      index,
      "schema",
      "dataType",
    ]);
  }
}

function validateDataType(
  type: FieldDataType,
  collector: MakerValidationIssueCollector,
  path: MakerValidationIssue["path"],
): void {
  switch (type.type) {
    case "decimal": {
      // Decimal schemas require explicit parameters, not inferred defaults.
      const precision = type.precision;
      const validPrecision =
        precision !== undefined &&
        Number.isInteger(precision) &&
        precision > 0 &&
        precision <= MAX_DECIMAL_PRECISION;
      collector.check(validPrecision, {
        code: "invalid_decimal_precision",
        message: `Decimal precision is required and must be an integer between 1 and ${MAX_DECIMAL_PRECISION}`,
        path: [...path, "precision"],
      });
      collector.check(
        type.scale !== undefined &&
          Number.isInteger(type.scale) &&
          type.scale >= 0 &&
          type.scale <= MAX_DECIMAL_PRECISION &&
          (!validPrecision || type.scale <= precision),
        {
          code: "invalid_decimal_scale",
          message:
            "Decimal scale is required and must be an integer between 0 and precision",
          path: [...path, "scale"],
        },
      );
      break;
    }
    case "array":
      validateDataType(type.itemsSchema.dataType, collector, [
        ...path,
        "itemsSchema",
        "dataType",
      ]);
      break;
    case "map":
      validateDataType(type.keySchema.dataType, collector, [
        ...path,
        "keySchema",
        "dataType",
      ]);
      validateDataType(type.valueSchema.dataType, collector, [
        ...path,
        "valueSchema",
        "dataType",
      ]);
      break;
    case "struct":
      validateFields(type.subFields, collector, [...path, "subFields"]);
      break;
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
      break;
    default: {
      const unhandled: never = type;
      throw new Error(
        `Unhandled stream field type: ${JSON.stringify(unhandled)}`,
      );
    }
  }
}
