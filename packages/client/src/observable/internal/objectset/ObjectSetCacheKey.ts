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

import type { CollectionStorageData } from "../base-list/BaseCollectionQuery.js";
import type { CacheKey } from "../CacheKey.js";
import type { Canonical } from "../Canonical.js";
import type { Rdp } from "../RdpCanonicalizer.js";
import type { SimpleWhereClause } from "../SimpleWhereClause.js";
import type { ObjectSetQuery } from "./ObjectSetQuery.js";

export interface ObjectSetStorageData extends CollectionStorageData {}

export interface ObjectSetOperations {
  where?: Canonical<SimpleWhereClause>;
  withProperties?: Canonical<Rdp>;
  union?: Canonical<string[]>;
  intersect?: Canonical<string[]>;
  subtract?: Canonical<string[]>;
  pivotTo?: string;
  orderBy?: Canonical<Record<string, "asc" | "desc" | undefined>>;
  select?: Canonical<readonly string[]>;
  pageSize?: number;
  loadPropertySecurity?: true;
}

type OperationKeyPart =
  | string
  | number
  | boolean
  | undefined
  | Canonical<object>;

type ObjectSetOperationKeyParts = readonly [
  ObjectSetOperations["where"],
  ObjectSetOperations["withProperties"],
  ObjectSetOperations["union"],
  ObjectSetOperations["intersect"],
  ObjectSetOperations["subtract"],
  ObjectSetOperations["pivotTo"],
  ObjectSetOperations["orderBy"],
  ObjectSetOperations["select"],
  ObjectSetOperations["pageSize"],
  ObjectSetOperations["loadPropertySecurity"],
];

export function getObjectSetOperationKeyParts(
  operations: ObjectSetOperations,
): ObjectSetOperationKeyParts {
  return [
    operations.where,
    operations.withProperties,
    operations.union,
    operations.intersect,
    operations.subtract,
    operations.pivotTo,
    operations.orderBy,
    operations.select,
    operations.pageSize,
    operations.loadPropertySecurity,
  ] as const satisfies readonly OperationKeyPart[];
}

export interface ObjectSetCacheKey extends CacheKey<
  "objectSet",
  ObjectSetStorageData,
  ObjectSetQuery,
  [baseObjectSetWire: string, ...Partial<ObjectSetOperationKeyParts>]
> {}
