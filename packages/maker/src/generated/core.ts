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

// Generated from OmniAPI IR; do not edit.

import { z } from "zod/v4";

export type CoreArrayFieldTypeDefinition = {
  itemsSchema: CoreFieldSchemaDefinition;
};

export const CoreArrayFieldTypeDefinitionSchema: z.ZodType<CoreArrayFieldTypeDefinition> =
  z.lazy(() =>
    z.strictObject({
      itemsSchema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
    }),
  );

export type CoreBinaryTypeDefinition = {};

export const CoreBinaryTypeDefinitionSchema: z.ZodType<CoreBinaryTypeDefinition> =
  z.lazy(() => z.strictObject({}));

export type CoreBooleanTypeDefinition = {};

export const CoreBooleanTypeDefinitionSchema: z.ZodType<CoreBooleanTypeDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * The name of a Branch.
 */
export type CoreBranchName = string;

export const CoreBranchNameSchema: z.ZodType<CoreBranchName> = z.lazy(() =>
  z.string(),
);

/**
 * The name of a Branch.
 */
export type CoreBranchNameLocator =
  | { type: "local"; id: string }
  | { type: "external"; id: CoreBranchName }
  | { type: "placeholder"; id: string };

export const CoreBranchNameLocatorSchema: z.ZodType<CoreBranchNameLocator> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("local"), id: z.string() }),
      z.strictObject({
        type: z.literal("external"),
        id: z.lazy(() => CoreBranchNameSchema),
      }),
      z.strictObject({ type: z.literal("placeholder"), id: z.string() }),
    ]),
  );

export type CoreByteTypeDefinition = {};

export const CoreByteTypeDefinitionSchema: z.ZodType<CoreByteTypeDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * Configuration for utilizing the stream as a change data capture (CDC) dataset. To configure CDC on a stream, at
 * least one key needs to be provided.
 *
 * For more information on CDC in
 * Foundry, see the [Change Data Capture](/docs/foundry/data-integration/change-data-capture/) user documentation.
 */
export type CoreChangeDataCaptureConfigurationDefinition = {
  type: "fullRow";
  /**
   * The name of a boolean field in the schema that indicates whether or not a row has been deleted.
   */
  deletionFieldName: CoreFieldNameDefinition;
  /**
   * The name of an ordering field that determines the newest state for a row in the dataset.
   *
   * The ordering field can only be of the following types:
   * - Byte
   * - Date
   * - Decimal
   * - Integer
   * - Long
   * - Short
   * - String
   * - Timestamp
   */
  orderingFieldName: CoreFieldNameDefinition;
};

export const CoreChangeDataCaptureConfigurationDefinitionSchema: z.ZodType<CoreChangeDataCaptureConfigurationDefinition> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({
        type: z.literal("fullRow"),
        deletionFieldName: z.lazy(() => CoreFieldNameDefinitionSchema),
        orderingFieldName: z.lazy(() => CoreFieldNameDefinitionSchema),
      }),
    ]),
  );

export type CoreCustomMetadataDefinition = Record<string, unknown>;

export const CoreCustomMetadataDefinitionSchema: z.ZodType<CoreCustomMetadataDefinition> =
  z.lazy(() => z.record(z.string(), z.unknown()));

/**
 * The Resource Identifier (RID) of a Dataset.
 */
export type CoreDatasetLocator =
  | { type: "local"; id: string }
  | { type: "external"; id: CoreDatasetRid }
  | { type: "placeholder"; id: string };

export const CoreDatasetLocatorSchema: z.ZodType<CoreDatasetLocator> = z.lazy(
  () =>
    z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("local"), id: z.string() }),
      z.strictObject({
        type: z.literal("external"),
        id: z.lazy(() => CoreDatasetRidSchema),
      }),
      z.strictObject({ type: z.literal("placeholder"), id: z.string() }),
    ]),
);

/**
 * The Resource Identifier (RID) of a Dataset.
 */
export type CoreDatasetRid = string;

export const CoreDatasetRidSchema: z.ZodType<CoreDatasetRid> = z.lazy(() =>
  z.string(),
);

export type CoreDateTypeDefinition = {};

export const CoreDateTypeDefinitionSchema: z.ZodType<CoreDateTypeDefinition> =
  z.lazy(() => z.strictObject({}));

export type CoreDecimalTypeDefinition = {
  /**
   * The number of digits to the right of the decimal point. The maximum value is 38.
   */
  scale?: number | undefined;
  /**
   * The total number of digits of the Decimal type. The maximum value is 38.
   */
  precision?: number | undefined;
};

export const CoreDecimalTypeDefinitionSchema: z.ZodType<CoreDecimalTypeDefinition> =
  z.lazy(() =>
    z.strictObject({
      scale: z.int32().optional(),
      precision: z.int32().optional(),
    }),
  );

export type CoreDoubleTypeDefinition = {};

export const CoreDoubleTypeDefinitionSchema: z.ZodType<CoreDoubleTypeDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * A measurement of duration.
 */
export type CoreDurationDefinition = {
  /**
   * The duration value.
   */
  value: number;
  /**
   * The unit of duration.
   */
  unit: CoreTimeUnitDefinition;
};

export const CoreDurationDefinitionSchema: z.ZodType<CoreDurationDefinition> =
  z.lazy(() =>
    z.strictObject({
      value: z.int32(),
      unit: z.lazy(() => CoreTimeUnitDefinitionSchema),
    }),
  );

export type CoreExternalBranchNameLocator = { id: CoreBranchName };

export const CoreExternalBranchNameLocatorSchema: z.ZodType<CoreExternalBranchNameLocator> =
  z.lazy(() => z.strictObject({ id: z.lazy(() => CoreBranchNameSchema) }));

export type CoreExternalDatasetLocator = { id: CoreDatasetRid };

export const CoreExternalDatasetLocatorSchema: z.ZodType<CoreExternalDatasetLocator> =
  z.lazy(() => z.strictObject({ id: z.lazy(() => CoreDatasetRidSchema) }));

export type CoreExternalScheduleLocator = { id: CoreScheduleRid };

export const CoreExternalScheduleLocatorSchema: z.ZodType<CoreExternalScheduleLocator> =
  z.lazy(() => z.strictObject({ id: z.lazy(() => CoreScheduleRidSchema) }));

export type CoreFieldDataTypeDefinition =
  | { type: "struct"; subFields: Array<CoreFieldDefinition> }
  | { type: "date" }
  | { type: "string" }
  | { type: "byte" }
  | { type: "double" }
  | { type: "integer" }
  | { type: "float" }
  | { type: "long" }
  | { type: "boolean" }
  | { type: "array"; itemsSchema: CoreFieldSchemaDefinition }
  | { type: "binary" }
  | { type: "short" }
  | {
      type: "decimal";
      /**
       * The number of digits to the right of the decimal point. The maximum value is 38.
       */
      scale?: number | undefined;
      /**
       * The total number of digits of the Decimal type. The maximum value is 38.
       */
      precision?: number | undefined;
    }
  | {
      type: "map";
      keySchema: CoreFieldSchemaDefinition;
      valueSchema: CoreFieldSchemaDefinition;
    }
  | { type: "timestamp" };

export const CoreFieldDataTypeDefinitionSchema: z.ZodType<CoreFieldDataTypeDefinition> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({
        type: z.literal("struct"),
        subFields: z.array(z.lazy(() => CoreFieldDefinitionSchema)),
      }),
      z.strictObject({ type: z.literal("date") }),
      z.strictObject({ type: z.literal("string") }),
      z.strictObject({ type: z.literal("byte") }),
      z.strictObject({ type: z.literal("double") }),
      z.strictObject({ type: z.literal("integer") }),
      z.strictObject({ type: z.literal("float") }),
      z.strictObject({ type: z.literal("long") }),
      z.strictObject({ type: z.literal("boolean") }),
      z.strictObject({
        type: z.literal("array"),
        itemsSchema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
      }),
      z.strictObject({ type: z.literal("binary") }),
      z.strictObject({ type: z.literal("short") }),
      z.strictObject({
        type: z.literal("decimal"),
        scale: z.int32().optional(),
        precision: z.int32().optional(),
      }),
      z.strictObject({
        type: z.literal("map"),
        keySchema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
        valueSchema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
      }),
      z.strictObject({ type: z.literal("timestamp") }),
    ]),
  );

/**
 * A field in a Foundry schema. For more information on supported data types, see the
 * [supported field types](/docs/foundry/data-integration/datasets/#supported-field-types) user documentation.
 */
export type CoreFieldDefinition = {
  name: CoreFieldNameDefinition;
  schema: CoreFieldSchemaDefinition;
};

export const CoreFieldDefinitionSchema: z.ZodType<CoreFieldDefinition> = z.lazy(
  () =>
    z.strictObject({
      name: z.lazy(() => CoreFieldNameDefinitionSchema),
      schema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
    }),
);

export type CoreFieldNameDefinition = string;

export const CoreFieldNameDefinitionSchema: z.ZodType<CoreFieldNameDefinition> =
  z.lazy(() => z.string());

/**
 * The specification of the type of a Foundry schema field.
 */
export type CoreFieldSchemaDefinition = {
  nullable: boolean;
  customMetadata?: CoreCustomMetadataDefinition | undefined;
  dataType: CoreFieldDataTypeDefinition;
};

export const CoreFieldSchemaDefinitionSchema: z.ZodType<CoreFieldSchemaDefinition> =
  z.lazy(() =>
    z.strictObject({
      nullable: z.boolean(),
      customMetadata: z
        .lazy(() => CoreCustomMetadataDefinitionSchema)
        .optional(),
      dataType: z.lazy(() => CoreFieldDataTypeDefinitionSchema),
    }),
  );

export type CoreFloatTypeDefinition = {};

export const CoreFloatTypeDefinitionSchema: z.ZodType<CoreFloatTypeDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * Configuration for change data capture which resolves the latest state of the dataset based on new full rows
 * being pushed to the stream. For example, if a value for a row is updated, it is only sufficient to publish
 * the entire new state of that row to the stream.
 */
export type CoreFullRowChangeDataCaptureConfigurationDefinition = {
  /**
   * The name of a boolean field in the schema that indicates whether or not a row has been deleted.
   */
  deletionFieldName: CoreFieldNameDefinition;
  /**
   * The name of an ordering field that determines the newest state for a row in the dataset.
   *
   * The ordering field can only be of the following types:
   * - Byte
   * - Date
   * - Decimal
   * - Integer
   * - Long
   * - Short
   * - String
   * - Timestamp
   */
  orderingFieldName: CoreFieldNameDefinition;
};

export const CoreFullRowChangeDataCaptureConfigurationDefinitionSchema: z.ZodType<CoreFullRowChangeDataCaptureConfigurationDefinition> =
  z.lazy(() =>
    z.strictObject({
      deletionFieldName: z.lazy(() => CoreFieldNameDefinitionSchema),
      orderingFieldName: z.lazy(() => CoreFieldNameDefinitionSchema),
    }),
  );

export type CoreIntegerTypeDefinition = {};

export const CoreIntegerTypeDefinitionSchema: z.ZodType<CoreIntegerTypeDefinition> =
  z.lazy(() => z.strictObject({}));

export type CoreLocalLocator = { id: string };

export const CoreLocalLocatorSchema: z.ZodType<CoreLocalLocator> = z.lazy(() =>
  z.strictObject({ id: z.string() }),
);

export type CoreLongTypeDefinition = {};

export const CoreLongTypeDefinitionSchema: z.ZodType<CoreLongTypeDefinition> =
  z.lazy(() => z.strictObject({}));

export type CoreMapFieldTypeDefinition = {
  keySchema: CoreFieldSchemaDefinition;
  valueSchema: CoreFieldSchemaDefinition;
};

export const CoreMapFieldTypeDefinitionSchema: z.ZodType<CoreMapFieldTypeDefinition> =
  z.lazy(() =>
    z.strictObject({
      keySchema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
      valueSchema: z.lazy(() => CoreFieldSchemaDefinitionSchema),
    }),
  );

/**
 * The Resource Identifier (RID) of a Media Set
 */
export type CoreMediaSetRidDefinition = string;

export const CoreMediaSetRidDefinitionSchema: z.ZodType<CoreMediaSetRidDefinition> =
  z.lazy(() => z.string());

export type CorePlaceholderLocator = { id: string };

export const CorePlaceholderLocatorSchema: z.ZodType<CorePlaceholderLocator> =
  z.lazy(() => z.strictObject({ id: z.string() }));

/**
 * The RID of a Schedule.
 */
export type CoreScheduleLocator =
  | { type: "local"; id: string }
  | { type: "external"; id: CoreScheduleRid }
  | { type: "placeholder"; id: string };

export const CoreScheduleLocatorSchema: z.ZodType<CoreScheduleLocator> = z.lazy(
  () =>
    z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("local"), id: z.string() }),
      z.strictObject({
        type: z.literal("external"),
        id: z.lazy(() => CoreScheduleRidSchema),
      }),
      z.strictObject({ type: z.literal("placeholder"), id: z.string() }),
    ]),
);

/**
 * The RID of a Schedule.
 */
export type CoreScheduleRid = string;

export const CoreScheduleRidSchema: z.ZodType<CoreScheduleRid> = z.lazy(() =>
  z.string(),
);

export type CoreShortTypeDefinition = {};

export const CoreShortTypeDefinitionSchema: z.ZodType<CoreShortTypeDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * The schema for a Foundry stream. Records pushed to this stream must match this schema.
 */
export type CoreStreamSchemaDefinition = {
  fields: Array<CoreFieldDefinition>;
  /**
   * The names of the fields to be used as keys for partitioning records. These key fields are used to group
   * all records with the same key into the same partition, to guarantee processing order of grouped records. These
   * keys are not meant to uniquely identify records, and do not by themselves deduplicate records. To deduplicate
   * records, provide a change data capture configuration for the schema.
   *
   * Key fields can only be of the following types:
   * - Boolean
   * - Byte
   * - Date
   * - Decimal
   * - Integer
   * - Long
   * - Short
   * - String
   * - Timestamp
   *
   * For additional information on keys for Foundry streams, see the
   * [streaming keys](/docs/foundry/building-pipelines/streaming-keys/) user documentation.
   */
  keyFieldNames?: Array<CoreFieldNameDefinition> | undefined;
  changeDataCapture?: CoreChangeDataCaptureConfigurationDefinition | undefined;
};

export const CoreStreamSchemaDefinitionSchema: z.ZodType<CoreStreamSchemaDefinition> =
  z.lazy(() =>
    z.strictObject({
      fields: z.array(z.lazy(() => CoreFieldDefinitionSchema)),
      keyFieldNames: z
        .array(z.lazy(() => CoreFieldNameDefinitionSchema))
        .optional(),
      changeDataCapture: z
        .lazy(() => CoreChangeDataCaptureConfigurationDefinitionSchema)
        .optional(),
    }),
  );

export type CoreStringTypeDefinition = {};

export const CoreStringTypeDefinitionSchema: z.ZodType<CoreStringTypeDefinition> =
  z.lazy(() => z.strictObject({}));

export type CoreStructFieldTypeDefinition = {
  subFields: Array<CoreFieldDefinition>;
};

export const CoreStructFieldTypeDefinitionSchema: z.ZodType<CoreStructFieldTypeDefinition> =
  z.lazy(() =>
    z.strictObject({
      subFields: z.array(z.lazy(() => CoreFieldDefinitionSchema)),
    }),
  );

/**
 * The Resource Identifier (RID) of a Table.
 */
export type CoreTableRidDefinition = string;

export const CoreTableRidDefinitionSchema: z.ZodType<CoreTableRidDefinition> =
  z.lazy(() => z.string());

export type CoreTimeUnitDefinition =
  | "MILLISECONDS"
  | "SECONDS"
  | "MINUTES"
  | "HOURS"
  | "DAYS"
  | "WEEKS"
  | "MONTHS"
  | "YEARS";

export const CoreTimeUnitDefinitionSchema: z.ZodType<CoreTimeUnitDefinition> =
  z.lazy(() =>
    z.enum([
      "MILLISECONDS",
      "SECONDS",
      "MINUTES",
      "HOURS",
      "DAYS",
      "WEEKS",
      "MONTHS",
      "YEARS",
    ]),
  );

export type CoreTimestampTypeDefinition = {};

export const CoreTimestampTypeDefinitionSchema: z.ZodType<CoreTimestampTypeDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * A string representation of a java.time.ZoneId
 */
export type CoreZoneIdDefinition = string;

export const CoreZoneIdDefinitionSchema: z.ZodType<CoreZoneIdDefinition> =
  z.lazy(() => z.string());
