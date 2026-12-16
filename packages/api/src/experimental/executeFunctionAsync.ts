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

import type { CompileTimeMetadata } from "../ontology/ObjectTypeDefinition.js";
import type { QueryDefinition as BaseQueryDefinition } from "../ontology/QueryDefinition.js";

type QueryExecutionResult<QueryDefinition extends BaseQueryDefinition> =
  CompileTimeMetadata<QueryDefinition> extends never
    ? never
    : CompileTimeMetadata<QueryDefinition>["signature"] extends (
          ...args: any[]
        ) => Promise<infer Result>
      ? Result
      : unknown;

/** @beta */
export type FunctionExecutionResult<
  QueryDefinition extends BaseQueryDefinition = BaseQueryDefinition<unknown>,
> =
  | { type: "running" }
  | { type: "succeeded"; value: QueryExecutionResult<QueryDefinition> };

/**
 * An in-memory handle to an asynchronous function execution.
 * @beta
 */
export interface FunctionExecution<
  QueryDefinition extends BaseQueryDefinition = BaseQueryDefinition<unknown>,
> {
  /** The opaque execution ID, or undefined if the function completed during submission. */
  readonly executionId: string | undefined;

  /**
   * Checks for the result once. Successful results are cached on this handle.
   * Rejects if the function failed or the execution was canceled.
   * @beta
   */
  experimental_getResult(options?: {
    /** Maximum seconds to wait, from zero (the default) to 280. Larger values are capped at 280. */
    $timeoutSeconds?: number;
  }): Promise<FunctionExecutionResult<QueryDefinition>>;

  /**
   * Requests cancellation. Resolves immediately if the handle has already received the result.
   * @beta
   */
  experimental_cancel(): Promise<void>;
}
