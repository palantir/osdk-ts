/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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
  Analyzer,
  EmbeddingModel,
  Quantization,
  StructFieldType,
  VectorSimilarityFunction,
} from "@osdk/client.unstable";

export type PropertyTypeType =
  | PropertyTypeTypePrimitive
  | PropertyTypeTypeExotic;

export type PropertyTypeTypePrimitive =
  | "boolean"
  | "byte"
  | "date"
  | "decimal"
  | "double"
  | "float"
  | "integer"
  | "long"
  | "short"
  | "string"
  | "timestamp"
  | "attachment"
  | PropertyTypeTypeDecimal
  | PropertyTypeTypeString;

export type PropertyTypeTypeExotic =
  | "geopoint"
  | "geoshape"
  | "mediaReference"
  | "geotimeSeries"
  | PropertyTypeTypeMarking
  | PropertyTypeTypeStruct
  | PropertyTypeTypeVector;

type PropertyTypeTypeMarking = {
  type: "marking";
  markingType: "MANDATORY" | "CBAC";
  markingInputGroupName: string;
};

export type PropertyTypeTypeStruct = {
  type: "struct";
  structDefinition: {
    [api_name: string]:
      | StructPropertyType
      | Exclude<
          PropertyTypeTypesWithoutStruct,
          PropertyTypeTypeMarking | PropertyTypeTypeVector
        >;
  };
  mainValue?: {
    fields: string | Array<string>;
    // TODO(ethana): we can infer this type from fields
    type: PropertyTypeType;
  };
};

type PropertyTypeTypeString = {
  type: "string";
  isLongText?: boolean;
  supportsEfficientLeadingWildcard?: boolean;
  supportsExactMatching?: boolean;
  supportsFullTextRegex?: boolean;
  supportsPhonetic?: boolean;
  enableAsciiFolding?: boolean;
  analyzerOverride?: Analyzer;
};

/** Precision applied to decimal properties that don't specify one. */
export const DEFAULT_DECIMAL_PRECISION = 5;
/** Scale applied to decimal properties that don't specify one. */
export const DEFAULT_DECIMAL_SCALE = 2;

type PropertyTypeTypeDecimal = {
  type: "decimal";
  /** Defaults to 5. */
  precision?: number;
  /** Defaults to 2. */
  scale?: number;
};

export type PropertyTypeTypeVector = {
  type: "vector";
  /** The dimensionality of the vector (must be at least 1). */
  dimension: number;
  /** The similarity function this vector supports for vector search. */
  supportsSearchWith: VectorSimilarityFunction;
  embeddingModel?: EmbeddingModel;
  quantization?: Quantization;
};

export type PropertyTypeTypesWithoutStruct = Exclude<
  PropertyTypeType,
  PropertyTypeTypeStruct
>;

// Some silly data types to help us validate user defined property data types
// The TS types ensure this stays in sync with the TS types
const stringPropertyTypes = {
  boolean: true,
  byte: true,
  date: true,
  decimal: true,
  double: true,
  float: true,
  integer: true,
  long: true,
  short: true,
  string: true,
  timestamp: true,
  attachment: true,
  geopoint: true,
  geoshape: true,
  mediaReference: true,
  geotimeSeries: true,
} satisfies Record<Extract<PropertyTypeType, string>, true>;

const objectPropertyTypes = {
  decimal: true,
  string: true,
  marking: true,
  struct: true,
  vector: true,
} satisfies Record<Exclude<PropertyTypeType, string>["type"], true>;

/** Checks supported type names and object discriminants, not type-specific options. */
export function isPropertyTypeType(v: unknown): v is PropertyTypeType {
  if (typeof v === "string") {
    return Object.hasOwn(stringPropertyTypes, v);
  }
  return (
    typeof v === "object" &&
    v != null &&
    "type" in v &&
    typeof v.type === "string" &&
    Object.hasOwn(objectPropertyTypes, v.type)
  );
}
export function isExotic(
  type: PropertyTypeType | undefined,
): type is PropertyTypeTypeExotic {
  if (type === undefined) {
    return false;
  }
  if (typeof type === "string") {
    return ["geopoint", "geoshape", "mediaReference", "geotimeSeries"].includes(
      type,
    );
  } else if (typeof type === "object" && type != null) {
    return (
      type.type === "marking" ||
      type.type === "struct" ||
      type.type === "vector"
    );
  }
  return false;
}
export function isStruct(
  type: PropertyTypeType,
): type is PropertyTypeTypeStruct {
  return typeof type === "object" && type.type === "struct";
}
export function isVector(
  type: PropertyTypeType,
): type is PropertyTypeTypeVector {
  return typeof type === "object" && type.type === "vector";
}

type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>;

export interface StructPropertyType extends Optional<
  Omit<StructFieldType, "fieldType" | "structFieldRid" | "apiName">,
  "typeClasses" | "aliases"
> {
  fieldType: PropertyTypeTypesWithoutStruct;
  requireImplementation?: boolean;
}
