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

import { compareLoose } from "semver-ts";

import type { ValueTypeDefinitionVersion } from "./ValueTypeDefinitionVersion.js";

export function getLatestValueTypeVersion(
  versions: readonly ValueTypeDefinitionVersion[],
): ValueTypeDefinitionVersion {
  if (versions.length === 0) {
    throw new Error("Value type must have at least one version");
  }
  return versions.reduce((latest, current) =>
    compareLoose(current.version, latest.version) > 0 ? current : latest,
  );
}
