/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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

import type { Includes, Simplify } from "type-fest";

import type {
  DataValueClientToWire,
  DataValueWireToClient,
} from "../mapping/DataValueMapping.js";
import type { Media } from "../object/Media.js";
import type { ObjectSet } from "../objectSet/ObjectSet.js";
import type { InterfaceDefinition } from "../ontology/InterfaceDefinition.js";
import type { ObjectOrInterfaceDefinition } from "../ontology/ObjectOrInterface.js";
import type { CompileTimeMetadata } from "../ontology/ObjectTypeDefinition.js";
import type {
  AggregationKeyTypes,
  AggregationRangeKeyTypes,
  AggregationValueTypes,
  QueryDefinition,
} from "../ontology/QueryDefinition.js";
import type { ObjectIdentifiers, OsdkBase } from "../OsdkBase.js";
import type { OsdkObjectPrimaryKeyType } from "../OsdkObjectPrimaryKeyType.js";
import type {
  AggKeyClientToWire,
  AggKeyWireToClient,
  AggValueClientToWire,
  AggValueWireToClient,
  ThreeDimensionalAggregation,
  TwoDimensionalAggregation,
} from "./Aggregations.js";

/**
 * Read-only queries over the projected columns of an object's external table.
 * @public
 */
export interface ExternalTabular<
  C extends ExternalTabular.Columns = ExternalTabular.Columns,
> {
  /** Runs a query configured for this property with the object's primary key and property identity. */
  execute<T>(
    query: QueryDefinition<
      (params: {
        id: string;
        objectTypeRid: string;
        property: string;
      }) => Promise<T>
    >,
  ): Promise<T>;

  /** Compute named metrics over the referenced rows, optionally grouped by projected columns. */
  aggregate<
    const M extends Record<string, ExternalTabular.Metric<C>>,
    const G extends readonly (keyof C & string)[] = [],
  >(
    options: ExternalTabular.Options<
      keyof C & string,
      NoInfer<G[number] | (keyof M & string)>
    > & {
      $select: M;
      $groupBy?: G;
    },
  ): Promise<
    ExternalTabular.Page<
      ExternalTabular.Row<C, G> & {
        -readonly [K in keyof M]: ExternalTabular.MetricValue<C, M[K]>;
      }
    >
  >;

  /** Read the selected columns of the referenced rows. */
  history<const K extends readonly (keyof C & string)[]>(
    options: ExternalTabular.Options<keyof C & string, NoInfer<K[number]>> & {
      $select: K;
    },
  ): Promise<ExternalTabular.Page<ExternalTabular.Row<C, K>>>;
}

/** @public */
export namespace ExternalTabular {
  export type ColumnType =
    | "STRING"
    | "LONG"
    | "DOUBLE"
    | "DECIMAL"
    | "TIMESTAMP"
    | "DATE"
    | "BOOLEAN";
  export type Columns = Record<string, ColumnType>;

  export interface Metadata {
    type: "externalTabular";
    queryApiNames: readonly string[];
    columns: Columns;
  }

  export type Value<T extends ColumnType> =
    | (T extends "DOUBLE" ? number : T extends "BOOLEAN" ? boolean : string)
    | null;

  export type Row<C extends Columns, K extends readonly (keyof C)[]> = Simplify<
    { [P in K[number]]?: Value<C[P]> } & {
      [P in K[number] as Includes<K, P> extends true ? P : never]: Value<C[P]>;
    }
  >;

  export type Metric<C extends Columns> =
    | { op: "COUNT"; column?: never }
    | {
        op: "SUM" | "MIN" | "MAX" | "AVG" | "STDDEV";
        column: {
          [K in keyof C]: Extract<
            C[K],
            "LONG" | "DOUBLE" | "DECIMAL"
          > extends never
            ? never
            : K;
        }[keyof C] &
          string;
      };

  export type MetricValue<C extends Columns, M extends Metric<C>> = M extends {
    op: "COUNT";
  }
    ? string
    : M extends { op: infer Op; column: infer K extends keyof C }
      ? Op extends "AVG" | "STDDEV"
        ? number | null
        : Value<C[K]>
      : never;

  export interface Options<Column extends string, Output extends string> {
    /** Combine predicates with AND. Supply one string value per predicate, or several for IN. */
    $where?: readonly {
      column: Column;
      op: "EQ" | "NE" | "GT" | "GTE" | "LT" | "LTE" | "IN";
      values: readonly string[];
    }[];
    /** Order by selected columns, grouping keys or metric aliases. */
    $orderBy?: readonly { column: Output; descending: boolean }[];
    /** Return up to 1,000 rows (the default). */
    $limit?: number;
    /** Skip up to 100,000 rows. A positive offset requires $orderBy. */
    $offset?: number;
    /** Include other objects by primary key. All objects must be readable by the caller. */
    $alsoInclude?: readonly string[];
  }

  export interface Page<R> {
    rows: R[];
    hasMore: boolean;
  }
}

/**
 * Helper types for converting query definition parameter types to typescript types
 */
export namespace QueryParam {
  /**
   * Helper type to convert action definition parameter primitives to typescript types
   */
  export type PrimitiveType<T extends keyof DataValueClientToWire> =
    DataValueClientToWire[T];

  /**
   * Helper type to convert action definition parameter object types to typescript types
   */
  export type ObjectType<T extends ObjectOrInterfaceDefinition> =
    | ObjectIdentifiers<T>
    | OsdkObjectPrimaryKeyType<T>;

  /**
   * Helper type to convert action definition parameter interface types to typescript types
   */
  export type InterfaceType<T extends InterfaceDefinition> =
    | {
        $objectType: CompileTimeMetadata<T> extends { implementedBy: infer U }
          ? U extends ReadonlyArray<never>
            ? string
            : U extends ReadonlyArray<string>
              ? U[number]
              : string
          : string;
        $primaryKey: string | number;
        $apiName?: never;
      }
    | {
        $apiName: T["apiName"];
        $objectType: string;
        $primaryKey: string | number;
      };

  /**
   * Helper type to convert action definition parameter object sets to typescript types
   */
  export type ObjectSetType<T extends ObjectOrInterfaceDefinition> =
    ObjectSet<T>;

  export type RangeKey<T extends AggregationRangeKeyTypes> = AggKeyClientToWire<
    "range",
    T
  >;

  export type TwoDimensionalAggregationType<
    T extends AggregationKeyTypes | RangeKey<any>,
    V extends AggregationValueTypes,
  > = TwoDimensionalAggregation<
    T extends AggregationKeyTypes ? AggKeyClientToWire<T> : T,
    AggValueClientToWire<V>
  >;

  export type ThreeDimensionalAggregationType<
    OUT extends AggregationKeyTypes | RangeKey<any>,
    IN extends AggregationKeyTypes | RangeKey<any>,
    V extends AggregationValueTypes,
  > = ThreeDimensionalAggregation<
    OUT extends AggregationKeyTypes ? AggKeyClientToWire<OUT> : OUT,
    IN extends AggregationKeyTypes ? AggKeyClientToWire<IN> : IN,
    AggValueClientToWire<V>
  >;
}

/**
 * Helper types for converting query result types to typescript types
 */
export namespace QueryResult {
  /**
   * Helper type to convert action definition parameter primitives to typescript types
   */
  export type PrimitiveType<T extends keyof DataValueClientToWire> =
    DataValueWireToClient[T];

  /**
   * Helper type to convert action definition parameter object types to typescript types
   */
  export type ObjectType<T extends ObjectOrInterfaceDefinition> = OsdkBase<T>;

  export type InterfaceType<T extends ObjectOrInterfaceDefinition> =
    OsdkBase<T>;

  /**
   * Helper type to convert action definition parameter object sets to typescript types
   */
  export type ObjectSetType<T extends ObjectOrInterfaceDefinition> =
    ObjectSet<T>;

  export type RangeKey<T extends AggregationRangeKeyTypes> = AggKeyWireToClient<
    "range",
    T
  >;

  export type TwoDimensionalAggregationType<
    T extends AggregationKeyTypes | RangeKey<any>,
    V extends AggregationValueTypes,
  > = TwoDimensionalAggregation<
    T extends AggregationKeyTypes ? AggKeyWireToClient<T> : T,
    AggValueWireToClient<V>
  >;

  export type ThreeDimensionalAggregationType<
    OUT extends AggregationKeyTypes | RangeKey<any>,
    IN extends AggregationKeyTypes | RangeKey<any>,
    V extends AggregationValueTypes,
  > = ThreeDimensionalAggregation<
    OUT extends AggregationKeyTypes ? AggKeyWireToClient<OUT> : OUT,
    IN extends AggregationKeyTypes ? AggKeyWireToClient<IN> : IN,
    AggValueWireToClient<V>
  >;

  /**
   * Helper type for media reference query results - returns Media interface
   */
  export type MediaType = Media;
}
