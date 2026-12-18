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

import * as fs from "fs";
import * as path from "path";

import type { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import {
  dependencies,
  importedPackageNames,
  importedRandomnessKeys,
  markExplicitProductMetadata,
  markLegacyDependency,
} from "./defineOntology.js";

const MAX_SEARCH_DEPTH = 5;

/** Product dependency identity, ownership, and salt metadata emitted by a generated package. */
export interface OntologyDependencyMetadata {
  dependencyKey: string;
  /** Owners of exports and embedded references, keyed as in ImportedPackageNames. */
  packageNames: Partial<
    Record<OntologyEntityTypeEnum, Readonly<Record<string, string>>>
  >;
  /** Marketplace package name -> upstream randomness key, or null when unsalted. */
  randomnessKeys: Readonly<Record<string, string | null>>;
  /** True when an upstream dependency lacked explicit product metadata, so packageNames is incomplete. */
  incompletePackageMetadata: boolean;
}

/** Registers resolved dependency, ownership, and salt metadata from a generated package. */
export function addDependency(
  namespaceNoDot: string,
  fileInPackage: string,
  product?: OntologyDependencyMetadata,
): void {
  let dir = path.dirname(fileInPackage);
  let packageJsonPath = null;

  for (let i = 0; i < MAX_SEARCH_DEPTH; i++) {
    const candidate = path.join(dir, "package.json");
    if (fs.existsSync(candidate)) {
      packageJsonPath = candidate;
      break;
    }
    const parentDir = path.dirname(dir);
    if (parentDir === dir) break;
    dir = parentDir;
  }

  if (!packageJsonPath) {
    throw new Error(
      `Could not find a package.json within ${MAX_SEARCH_DEPTH} parent directories of ${fileInPackage}`,
    );
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
  if (product === undefined) {
    markLegacyDependency();
    dependencies[namespaceNoDot] = packageJson.version ?? "";
    return;
  }

  for (const names of Object.values(product.packageNames)) {
    for (const owner of Object.values(names)) {
      if (!Object.hasOwn(product.randomnessKeys, owner)) {
        throw new Error(
          `Missing randomnessKeys entry for Marketplace package "${owner}" in dependency "${product.dependencyKey}"`,
        );
      }
    }
  }

  markExplicitProductMetadata();
  if (product.incompletePackageMetadata) {
    markLegacyDependency();
  }
  dependencies[product.dependencyKey] = packageJson.version ?? "";

  for (const [packageName, randomnessKey] of Object.entries(
    product.randomnessKeys,
  )) {
    importedRandomnessKeys.set(packageName, randomnessKey);
  }

  for (const [type, names] of Object.entries(product.packageNames)) {
    const entityType = type as OntologyEntityTypeEnum;
    const owners =
      importedPackageNames.get(entityType) ?? new Map<string, string>();
    for (const [key, owner] of Object.entries(names)) owners.set(key, owner);
    importedPackageNames.set(entityType, owners);
  }
}
