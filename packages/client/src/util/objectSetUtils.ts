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

export function constrainObjectSetToType(
  objectType: ObjectOrInterfaceDefinition,
  objectSet: WireObjectSet,
): WireObjectSet {
  if (objectType.type === "interface")
    return { type: "asType", objectSet, entityType: objectType.apiName };
  const base = resolveBaseObjectSetType(objectType);
  return { type: "intersect", objectSets: [base, objectSet] };
}
