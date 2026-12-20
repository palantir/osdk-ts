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

import type {
  ObjectTypeDefinition,
  PrimaryKeyType,
  PrimaryKeyTypes,
} from "@osdk/api";
import type {
  EditHistoryEntry,
  GetEditsHistoryOptions,
  GetEditsHistoryPage,
} from "@osdk/api/unstable";
import type {
  ObjectEditHistoryEntry,
  PrimaryKeyValueV2,
} from "@osdk/foundry.ontologies";
import * as ObjectTypesV2 from "@osdk/foundry.ontologies/ObjectTypeV2";

import type { MinimalClient } from "../MinimalClientContext.js";

/** Fetches one page of edits to a single object, newest first by default. */
export async function getEditsHistory<Q extends ObjectTypeDefinition>(
  client: MinimalClient,
  objectType: Q,
  primaryKey: PrimaryKeyType<Q>,
  options: GetEditsHistoryOptions = {},
): Promise<GetEditsHistoryPage> {
  const objectDefinition = await client.ontologyProvider.getObjectDefinition(
    objectType.apiName,
  );

  const response = await ObjectTypesV2.getEditsHistory(
    client,
    await client.ontologyRid,
    objectType.apiName,
    {
      objectPrimaryKey: {
        [objectDefinition.primaryKeyApiName]: toWirePrimaryKeyValue(
          objectDefinition.primaryKeyType,
          primaryKey,
        ),
      },
      pageSize: options.pageSize,
      pageToken: options.pageToken,
      sortOrder: options.sortOrder,
      includeAllPreviousProperties: options.includeAllPreviousProperties,
    },
    { branch: client.branch },
  );

  return {
    data: response.data.map(toEditHistoryEntry),
    nextPageToken: response.nextPageToken,
    totalCount: response.totalCount,
  };
}

/** Wraps a primary key in the typed form the edits history endpoint expects. */
export function toWirePrimaryKeyValue(
  primaryKeyType: PrimaryKeyTypes,
  value: unknown,
): PrimaryKeyValueV2 {
  switch (primaryKeyType) {
    case "string":
      return { type: "stringValue", value: String(value) };
    case "datetime":
      return { type: "dateValue", value: String(value) };
    case "timestamp":
      return { type: "timestampValue", value: String(value) };
    case "double":
      return { type: "doubleValue", value: Number(value) };
    case "integer":
    case "short":
    case "byte":
      return { type: "integerValue", value: Number(value) };
    case "long":
      return { type: "longValue", value: String(value) };
    default: {
      const _: never = primaryKeyType;
      throw new Error(`Unsupported primary key type: ${String(_)}`);
    }
  }
}

function toEditHistoryEntry(entry: ObjectEditHistoryEntry): EditHistoryEntry {
  return {
    operationId: entry.operationId,
    actionTypeRid: entry.actionTypeRid,
    userId: entry.userId,
    timestamp: entry.timestamp,
    edit: entry.edit,
  };
}
