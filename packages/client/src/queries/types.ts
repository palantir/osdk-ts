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

import type {
  CompileTimeMetadata,
  DataValueClientToWire,
  DataValueWireToClient,
  InterfaceQueryDataType,
  ObjectQueryDataType,
  ObjectSetQueryDataType,
  QueryDataTypeDefinition,
  QueryDefinition,
  QueryParam,
  QueryResult,
} from "@osdk/api";
import type { FunctionExecution } from "@osdk/api/unstable";

import type { PartialByNotStrict } from "../util/partialBy.js";

type AsyncQuerySignature<
  TQueryDefinition extends QueryDefinition,
  Signature,
> = Signature extends (...args: infer Args) => Promise<any>
  ? (...args: Args) => Promise<FunctionExecution<TQueryDefinition>>
  : never;

export type QuerySignatureFromDef<T extends QueryDefinition> = {
  executeFunction: CompileTimeMetadata<T> extends never
    ? QuerySignature<T>
    : CompileTimeMetadata<T>["signature"];

  /**
   * Submits a query for asynchronous execution. Requires the `api:ontologies-read` and
   * `api:functions-execute` OAuth scopes. Scenario clients are unsupported.
   * On the default branch, use an unpinned query or an exact version.
   * @example
   * ```ts
   * const execution = await client(generateReport).experimental_executeFunctionAsync({ year: 2025 });
   * const result = await execution.experimental_getResult({ $timeoutSeconds: 30 });
   * ```
   * @beta
   */
  experimental_executeFunctionAsync: AsyncQuerySignature<
    T,
    QuerySignatureFromDef<T>["executeFunction"]
  >;
};

export type QuerySignature<T extends QueryDefinition<any>> =
  keyof CompileTimeMetadata<T>["parameters"] extends never
    ? () => Promise<QueryReturnType<CompileTimeMetadata<T>["output"]>>
    : (
        params: QueryParameterType<CompileTimeMetadata<T>["parameters"]>,
      ) => Promise<QueryReturnType<CompileTimeMetadata<T>["output"]>>;

export type QueryParameterType<T extends Record<any, QueryDataTypeDefinition>> =
  PartialByNotStrict<NotOptionalParams<T>, OptionalQueryParams<T>>;

export type QueryReturnType<T extends QueryDataTypeDefinition> =
  T extends ObjectQueryDataType<infer TTargetType>
    ? QueryResult.ObjectType<TTargetType>
    : T extends ObjectSetQueryDataType<infer TTargetType>
      ? QueryResult.ObjectSetType<TTargetType>
      : T["type"] extends keyof DataValueWireToClient
        ? QueryResult.PrimitiveType<T["type"]>
        : never;

type OptionalQueryParams<T extends Record<any, QueryDataTypeDefinition>> = {
  [K in keyof T]: T[K] extends { nullable: true } ? never : K;
}[keyof T];

type NotOptionalParams<T extends Record<any, QueryDataTypeDefinition>> = {
  [K in keyof T]: MaybeArrayType<T[K]>;
};

type MaybeArrayType<T extends QueryDataTypeDefinition> =
  "array" extends T["type"]
    ? ReadonlyArray<QueryBaseType<T>>
    : QueryBaseType<T>;

type QueryBaseType<T extends QueryDataTypeDefinition> =
  T extends ObjectQueryDataType<infer TTargetType>
    ? QueryParam.ObjectType<TTargetType>
    : T extends InterfaceQueryDataType<infer TTargetType>
      ? QueryParam.ObjectType<TTargetType>
      : T extends ObjectSetQueryDataType<infer TTargetType>
        ? QueryParam.ObjectSetType<TTargetType>
        : T["type"] extends keyof DataValueClientToWire
          ? QueryParam.PrimitiveType<T["type"]>
          : never;
