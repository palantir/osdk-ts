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

import type { OntologyIrValueTypeBlockDataEntry } from "@osdk/client.unstable";

import { getLatestValueTypeVersion } from "../../api/values/getLatestValueTypeVersion.js";
import type { ValueTypeDefinitionVersion } from "../../api/values/ValueTypeDefinitionVersion.js";

export function convertValueTypesToIr(
  valueTypes: Record<string, ValueTypeDefinitionVersion[]>,
): OntologyIrValueTypeBlockDataEntry[] {
  return Object.values(valueTypes).map<OntologyIrValueTypeBlockDataEntry>(
    (definitions) => {
      // TODO(dpaquin): instead of deduping here, we should refactor the value type types from arrays to maps
      const uniqueDefinitions = Array.from(
        new Map(
          definitions.map((definition) => [definition.version, definition]),
        ).values(),
      );
      const latestVersion = getLatestValueTypeVersion(uniqueDefinitions);
      return {
        metadata: {
          apiName: latestVersion.apiName,
          packageNamespace: latestVersion.packageNamespace,
          displayMetadata: latestVersion.displayMetadata,
          status: latestVersion.status,
        },
        versions: uniqueDefinitions.map((definition) => ({
          version: definition.version,
          baseType: definition.baseType,
          constraints: definition.constraints,
          exampleValues: definition.exampleValues,
        })),
      };
    },
  );
}
