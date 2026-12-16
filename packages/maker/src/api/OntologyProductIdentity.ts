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

/** Optional Marketplace ownership and product dependency identifiers. */
export interface OntologyProductIdentityOptions {
  /** Marketplace CodeBlockSetSpec.packageName. Defaults to mavenCoordinate, then the API namespace. */
  packageName?: string;
  /** Maven group:artifact used for product dependencies, not the Marketplace package name. */
  mavenCoordinate?: string;
}

/** Resolved ontology naming, Marketplace ownership, and product dependency identity. */
export interface OntologyProductIdentity {
  /** Ontology API namespace without its trailing dot. */
  readonly apiNamespace: string;
  /** Marketplace block-set name; defaults to the Maven coordinate, then API namespace. */
  readonly packageName: string;
  /** dependencies.json key: Maven coordinate, or the legacy API namespace. */
  readonly dependencyKey: string;
}

const MAVEN_COORDINATE_PATTERN = /^[^:\s]+:[^:\s]+$/u;

/** Validates product identifiers and applies namespace-based compatibility defaults. */
export function resolveOntologyProductIdentity(
  options: OntologyProductIdentityOptions & { apiNamespace: string },
): OntologyProductIdentity {
  const { apiNamespace, packageName, mavenCoordinate } = options;
  const normalizedNamespace = apiNamespace.endsWith(".")
    ? apiNamespace.slice(0, -1)
    : apiNamespace;

  invariant(
    packageName === undefined || packageName.trim() !== "",
    "Marketplace package name must not be empty",
  );
  invariant(
    mavenCoordinate === undefined ||
      MAVEN_COORDINATE_PATTERN.test(mavenCoordinate),
    "Maven coordinate must be group:artifact",
  );

  const resolvedPackageName = (
    packageName ??
    mavenCoordinate ??
    normalizedNamespace
  )
    // Marketplace's CodeBlockTranslator.fixUpstreamPackageNameIfNecessary replaces
    // lastIndexOf('.') with ':' without checking for an existing ':', so keep
    // packageName dotted until Marketplace guards colon-formatted coordinates.
    .replaceAll(":", ".");

  return {
    apiNamespace: normalizedNamespace,
    packageName: resolvedPackageName,
    dependencyKey: mavenCoordinate ?? normalizedNamespace,
  };
}
