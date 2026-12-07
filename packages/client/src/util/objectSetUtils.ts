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

import type { ObjectOrInterfaceDefinition } from "@osdk/api";
import type { ObjectSet as WireObjectSet } from "@osdk/foundry.ontologies";
import invariant from "tiny-invariant";

import type { MinimalClient } from "../MinimalClientContext.js";

export function resolveBaseObjectSetType(
  objectType: ObjectOrInterfaceDefinition,
): WireObjectSet {
  return objectType.type === "interface"
    ? {
        type: "interfaceBase",
        interfaceType: objectType["apiName"] as string,
      }
    : {
        type: "base",
        objectType: objectType["apiName"] as string,
      };
}

/** @internal */
export function registerNarrowTypeMapping(
  clientCtx: MinimalClient,
  definition: ObjectOrInterfaceDefinition,
): void {
  const existingMapping =
    clientCtx.narrowTypeInterfaceOrObjectMapping[definition.apiName];
  invariant(
    !existingMapping || existingMapping === definition.type,
    `${definition.apiName} was previously used as an ${existingMapping}, but now used as a ${definition.type}.`,
  );
  clientCtx.narrowTypeInterfaceOrObjectMapping[definition.apiName] =
    definition.type;
}
