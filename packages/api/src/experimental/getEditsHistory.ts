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

import type { ObjectTypeDefinition } from "../ontology/ObjectTypeDefinition.js";
import type { PrimaryKeyType } from "../OsdkBase.js";
import type { Experiment } from "./Experiment.js";

/**
 * Property values keyed by property API name, in their wire format: dates and
 * timestamps are ISO strings, and structured types are plain JSON.
 */
export type EditHistoryPropertyValues = Record<string, unknown>;

/** The object was created with these property values. */
export interface EditHistoryCreateEdit {
  type: "createEdit";
  properties: EditHistoryPropertyValues;
}

/**
 * The object's properties were modified. A property missing from
 * `previousProperties` means its previous value was not recorded.
 */
export interface EditHistoryModifyEdit {
  type: "modifyEdit";
  /** Whether `previousProperties` holds every property's previous value. */
  includesAllPreviousValues?: boolean;
  previousProperties: EditHistoryPropertyValues;
  properties: EditHistoryPropertyValues;
}

/** The object was deleted. */
export interface EditHistoryDeleteEdit {
  type: "deleteEdit";
  previousProperties: EditHistoryPropertyValues;
}

export type EditHistoryEdit =
  | EditHistoryCreateEdit
  | EditHistoryModifyEdit
  | EditHistoryDeleteEdit;

/** A single create, modify, or delete of an object by an action. */
export interface EditHistoryEntry {
  /** RID of the action run that made the edit. */
  operationId: string;
  /** RID of the action type that made the edit. */
  actionTypeRid: string;
  /** ID of the user who ran the action. */
  userId: string;
  /** ISO 8601 time of the edit. */
  timestamp: string;
  edit: EditHistoryEdit;
}

export interface GetEditsHistoryOptions {
  /** The preferred number of entries per page. The server may return fewer. */
  pageSize?: number;
  /** The `nextPageToken` from the previous page. Omit for the first page. */
  pageToken?: string;
  /** @default "newest_first" */
  sortOrder?: "newest_first" | "oldest_first";
  /**
   * Request every property's previous value on modify edits, not just the
   * properties that changed.
   */
  includeAllPreviousProperties?: boolean;
}

export interface GetEditsHistoryPage {
  data: EditHistoryEntry[];
  /** Pass as `pageToken` to fetch the next page. Absent on the last page. */
  nextPageToken?: string;
  totalCount?: number;
}

type getEditsHistoryFn = <Q extends ObjectTypeDefinition>(
  objectType: Q,
  primaryKey: PrimaryKeyType<Q>,
  options?: GetEditsHistoryOptions,
) => Promise<GetEditsHistoryPage>;

/**
 * Fetches one page of the action edits made to a single object.
 *
 * @example
 * ```ts
 * const page = await client(__EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory)
 *   .getEditsHistory(Employee, 42, { pageSize: 20 });
 * ```
 */
export const __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory: Experiment<
  "2.107.0",
  "__EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory",
  { getEditsHistory: getEditsHistoryFn }
> = {
  name: "__EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory",
  type: "experiment",
  version: "2.107.0",
};
