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

import type { Dataset } from "../types.js";
import { isJsonObject } from "./utils.js";

export function extractDatasetAliases(
  resources: unknown,
): Record<string, Dataset> {
  if (resources == null) {
    return {};
  }
  if (!isJsonObject(resources)) {
    throw new TypeError(
      "Failed to read aliases from resources.json: expected 'resources' to be an object.",
    );
  }
  const datasets = resources.datasets;
  if (datasets == null) {
    return {};
  }
  if (!Array.isArray(datasets)) {
    throw new TypeError(
      "Failed to read aliases from resources.json: expected 'resources.datasets' to be an array.",
    );
  }
  const result = Object.create(null) as Record<string, Dataset>;
  for (const [index, declaration] of datasets.entries()) {
    if (!isJsonObject(declaration)) {
      throw new TypeError(
        `Failed to read dataset at index ${index} from resources.json: expected an object.`,
      );
    }
    const { alias, identifier } = declaration;
    if (alias == null) {
      continue;
    }
    if (typeof alias !== "string") {
      throw new TypeError(
        `Failed to read dataset at index ${index} from resources.json: expected a string 'alias'.`,
      );
    }
    if (
      !isJsonObject(identifier) ||
      typeof identifier.rid !== "string" ||
      identifier.rid.length === 0
    ) {
      throw new TypeError(
        `Failed to read dataset alias '${alias}' from resources.json: expected a non-empty string 'identifier.rid'.`,
      );
    }
    if (Object.hasOwn(result, alias)) {
      throw new TypeError(
        `Failed to read dataset alias '${alias}' from resources.json: the alias is declared more than once.`,
      );
    }
    result[alias] = { rid: identifier.rid };
  }
  return result;
}
