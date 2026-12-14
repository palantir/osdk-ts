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

import type { OntologyEntityTypeEnum } from "./OntologyEntityTypeEnum.js";

/**
 * Branded string representing a resolved stable entity or property ID.
 * Assignable to `string`, but prevents accidentally passing a raw `apiName`
 * where a stable `id` is required.
 */
export type EntityStableId = string & {
  readonly __brand: "EntityStableId";
};

export function asEntityStableId(id: string): EntityStableId {
  return id as EntityStableId;
}

export interface OntologyEntityBase {
  __type: OntologyEntityTypeEnum;
  apiName: string;
  /**
   * Stable identifier that uniquely identifies this entity across renames.
   * Defaults to `apiName` when omitted in definitions. Do not change after
   * deployment, or it will be treated as a new entity.
   */
  id: EntityStableId;
}
