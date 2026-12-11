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
  CoreFieldDefinition as Field,
  CoreFieldDataTypeDefinition as FieldDataType,
} from "../../generated/core.js";
import { defineObject } from "../defineObject.js";
import type { ObjectTypeDatasourceDefinition_stream } from "../object/ObjectTypeDatasourceDefinition.js";
import type { ObjectTypeDefinition } from "../object/ObjectTypeDefinition.js";

export function streamField(
  name: string,
  dataType?: FieldDataType,
  nullable = true,
): Field {
  return {
    name,
    schema: { dataType: dataType ?? { type: "string" }, nullable },
  };
}

export function streamObjectDefinition(
  overrides: Partial<ObjectTypeDefinition> = {},
): ObjectTypeDefinition {
  return {
    apiName: "Plan",
    displayName: "Plan",
    pluralDisplayName: "Plans",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "id",
    properties: {
      id: {
        type: "string",
        nullability: { noNulls: true, noEmptyCollections: false },
      },
      updatedAt: { type: "timestamp" },
      deleted: { type: "boolean" },
      labels: { type: "string", array: true },
      note: { type: "string", editOnly: true },
    },
    ...overrides,
  };
}

export function defineStreamBackedObject(
  stream: NonNullable<ObjectTypeDatasourceDefinition_stream["stream"]>,
  overrides: Partial<ObjectTypeDefinition> = {},
): ObjectTypeDefinition {
  return defineObject(
    streamObjectDefinition({
      datasources: [{ type: "stream", stream }],
      ...overrides,
    }),
  );
}
