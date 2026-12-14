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
import { dependencies, importedPackageNames } from "./defineOntology.js";
import { resolveOntologyProductIdentity } from "./OntologyProductIdentity.js";

const MAX_SEARCH_DEPTH = 5;

function registerImportedPackageName(
  entityType: OntologyEntityTypeEnum,
  apiName: string,
  owner: string,
): void {
  let owners = importedPackageNames.get(entityType);
  if (owners === undefined) {
    owners = new Map<string, string>();
    importedPackageNames.set(entityType, owners);
  }
  owners.set(apiName, owner);
}

/**
 * Registers a generated package's product dependency and the Marketplace owner of its exports.
 * apiNames groups exports by entity kind, using canonical link IDs for link types.
 */
export function addDependency(
  namespaceNoDot: string,
  fileInPackage: string,
  product?: {
    packageName?: string;
    mavenCoordinate?: string;
    apiNames?: Partial<Record<OntologyEntityTypeEnum, readonly string[]>>;
    /** Ownership of embedded references to other as-code packages. */
    importedPackageNames?: Partial<
      Record<OntologyEntityTypeEnum, Readonly<Record<string, string>>>
    >;
  },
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
  const identity = resolveOntologyProductIdentity({
    apiNamespace: namespaceNoDot,
    packageName: product?.packageName,
    mavenCoordinate: product?.mavenCoordinate,
  });
  dependencies[identity.dependencyKey] = packageJson.version ?? "";

  if (product === undefined) {
    return;
  }

  for (const [type, names] of Object.entries(
    product.importedPackageNames ?? {},
  )) {
    const entityType = type as OntologyEntityTypeEnum;
    for (const [apiName, owner] of Object.entries(names)) {
      registerImportedPackageName(entityType, apiName, owner);
    }
  }
  for (const [type, apiNames] of Object.entries(product.apiNames ?? {})) {
    const entityType = type as OntologyEntityTypeEnum;
    for (const apiName of apiNames) {
      registerImportedPackageName(entityType, apiName, identity.packageName);
    }
  }
}
