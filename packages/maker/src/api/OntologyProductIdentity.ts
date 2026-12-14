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

import invariant from "tiny-invariant";

/**
 * Resolved product identity for an ontology-as-code package.
 *
 * Three identities are independent and must not be conflated:
 * 1. `apiNamespace`: names ontology entities (without a trailing dot).
 * 2. `packageName`: Marketplace `CodeBlockSetSpec.packageName`, used to match
 *    downstream external recommendations to this product's block set.
 * 3. `dependencyKey`: key written to `dependencies.json` for product dependencies.
 *
 * Legacy fallback rules (when callers or older generated packages omit explicit identity):
 * - `packageName` falls back to `mavenCoordinate`, then `apiNamespace`.
 * - `dependencyKey` falls back to `mavenCoordinate`, then `apiNamespace`.
 */
export interface OntologyProductIdentity {
  readonly apiNamespace: string;
  readonly packageName: string;
  readonly dependencyKey: string;
  readonly mavenCoordinate?: string;
  readonly hasExplicitIdentity: boolean;
}

const MAVEN_COORDINATE_PATTERN = /^[^:\s]+:[^:\s]+$/u;

/**
 * Validates and resolves product identity from an API namespace and optional
 * explicit Marketplace/Maven identifiers. All fallback and legacy rules live here.
 */
export function resolveOntologyProductIdentity(options: {
  apiNamespace: string;
  packageName?: string;
  mavenCoordinate?: string;
}): OntologyProductIdentity {
  const { apiNamespace, packageName, mavenCoordinate } = options;
  const normalizedNamespace = apiNamespace.endsWith(".")
    ? apiNamespace.slice(0, -1)
    : apiNamespace;

  invariant(
    packageName !== "",
    "Marketplace package name must not be empty",
  );
  invariant(
    mavenCoordinate === undefined ||
      MAVEN_COORDINATE_PATTERN.test(mavenCoordinate),
    "Maven coordinate must be group:artifact",
  );

  return {
    apiNamespace: normalizedNamespace,
    packageName: packageName ?? mavenCoordinate ?? normalizedNamespace,
    dependencyKey: mavenCoordinate ?? normalizedNamespace,
    ...(mavenCoordinate !== undefined ? { mavenCoordinate } : {}),
    hasExplicitIdentity:
      packageName !== undefined || mavenCoordinate !== undefined,
  };
}
