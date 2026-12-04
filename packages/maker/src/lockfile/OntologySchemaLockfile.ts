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

import { isDeepStrictEqual } from "node:util";

import type { TypeClass } from "../api/common/TypeClass.js";
import { withoutNamespace } from "../api/defineOntology.js";
import type { PrimaryKeyConstraint } from "../api/interface/InterfacePropertyType.js";
import type { InterfaceSchemaGracePeriod } from "../api/interface/InterfaceSchemaMigrations.js";
import type { NormalizedPropertyType } from "../api/properties/normalizePropertyType.js";
import type { Nullability } from "../api/properties/Nullability.js";

export const ONTOLOGY_SCHEMA_LOCKFILE_VERSION = 1;
export const DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME =
  "ontology-schema-lock.json";

/**
 * A record of the last-published shape of every interface type enrolled in schema migrations.
 *
 * `@osdk/maker` is a stateless `ontology.ts -> ontology.json` transformer, so it has nothing to
 * diff a new definition against to run backwards-compatibility checks. This lockfile supplies
 * that baseline (as a checked in source file), letting us reject at authoring-time any
 * definitions that would otherwise be rejected at installation-time.
 */
export interface OntologySchemaLockfile {
  version: number;
  /**
   * Keyed by fully-qualified interface api name. Only interfaces enrolled in schema migrations
   * (i.e. those declaring a `schemaMigrations` block) appear here.
   */
  interfaces: Record<string, LockedInterfaceType>;
}

export interface LockedInterfaceType {
  /**
   * The interface's schema in its "lenient" form: as if none of the active transitions have
   * been finalized yet.
   */
  schema: LockedInterfaceSchema;
  /**
   * The transitions that are still in flight, i.e. declared by the source and not yet
   * finalized or deleted.
   */
  transitions: LockedTransition[];
}

export interface LockedInterfaceSchema {
  /**
   * The interface's locally-declared properties (i.e. non-inherited), keyed by the api name they are published under.
   */
  properties: Record<string, LockedProperty>;
  /**
   * The (sorted) api names of the interfaces this one directly extends. Absent when it extends none.
   *
   * Note this contains _only_ the direct parents: an ancestor reached through one of them is
   * that parent's business to record, and recording the transitive closure here would report
   * the same change twice.
   *
   * Recorded because `properties` above is deliberately local, so the inherited half of the
   * published schema is otherwise invisible to the lockfile: dropping a parent silently drops every
   * property it contributed.
   */
  extendsInterfaces?: string[];
  /**
   * The action type constraints the interface declares directly (i.e. non-inherited), keyed by
   * fully-qualified api name. Absent when it declares none.
   */
  actionTypeConstraints?: Record<string, LockedActionTypeConstraint>;
  /**
   * The link type constraints the interface declares directly (i.e. non-inherited), keyed by
   * fully-qualified api name. Absent when it declares none.
   */
  linkTypeConstraints?: Record<string, LockedLinkTypeConstraint>;
}

export interface LockedActionTypeConstraint {
  requireImplementation: boolean;
  /** The constraint's parameters, keyed by api name. Absent when it declares none. */
  parameters?: Record<string, LockedParameterConstraint>;
}

export interface LockedParameterConstraint {
  requireImplementation: boolean;
  /** Present when the implementing action must declare its mapped parameter required. */
  isRequiredParameterOnConcreteAction?: true;
}

export interface LockedLinkTypeConstraint {
  required: boolean;
}

/** Where a property's definition comes from. */
export type PropertyDeclaration = "interface" | "sharedPropertyType";

export interface LockedValueType {
  packageNamespace: string;
  apiName: string;
}

export type LockedPropertyType = NormalizedPropertyType;

export interface LockedProperty {
  type: LockedPropertyType;
  required: boolean;
  /** Present when a SPT backs this property; absent when the interface defines it inline. */
  declaredBy?: "sharedPropertyType";
  /**
   * The constraint on mapping this property to an implementing object type's PK. Absent when
   * there is no restriction.
   */
  primaryKeyConstraint?: Exclude<PrimaryKeyConstraint, "NO_RESTRICTION">;
  /**
   * Property nullability constraints; absent when it constraints neither (e.g. both false or
   * when undeclared).
   */
  nullability?: Nullability;
  /** The value type this property is an instance of, or absent if it's not backed by one. */
  valueType?: LockedValueType;
  /** The property's (sorted) type classes. Absent when it declares none. */
  typeClasses?: TypeClass[];
}

export interface LockedTransition {
  id: string;
  gracePeriod: InterfaceSchemaGracePeriod;
  instructions: LockedInstruction[];
}

export type LockedInstruction =
  | { type: "addRequiredProperty"; property: string }
  | { type: "addRequiredLinkTypeConstraint"; linkTypeConstraint: string }
  | { type: "addRequiredActionTypeConstraint"; actionTypeConstraint: string }
  | { type: "replace"; replacement: LockedInterfaceTypeReplacement };

export interface LockedInterfaceTypeReplacement {
  /** The replacement's fully-qualified api name. */
  interfaceType: string;
  /**
   * Replaced interface's property api name -> replacement's, or the replacement and its struct field
   * mappings when it has any. Absent when empty.
   */
  propertyMappings?: Record<string, string | LockedPropertyReplacement>;
  /** Same as `propertyMappings`, for link type constraints. Absent when empty. */
  linkTypeConstraintMappings?: Record<string, string>;
  /** Replaced interface's action type constraint api name -> replacement's. Absent when empty. */
  actionTypeConstraintMappings?: Record<
    string,
    LockedActionTypeConstraintReplacement
  >;
}

export interface LockedPropertyReplacement {
  /** The replacement's property api name. */
  property: string;
  /** Replaced struct property's field api name -> replacement's. Never empty. */
  structFieldMappings: Record<string, string>;
}

export interface LockedActionTypeConstraintReplacement {
  /** The replacement's action type constraint api name. */
  actionTypeConstraint: string;
  /** Replaced constraint's parameter api name -> replacement's. Absent when empty. */
  parameterMappings?: Record<string, string>;
}

export function declarationOf(property: LockedProperty): PropertyDeclaration {
  return property.declaredBy ?? "interface";
}

export function extensionsOf(schema: LockedInterfaceSchema): readonly string[] {
  return schema.extendsInterfaces ?? [];
}

export function actionTypeConstraintsOf(
  schema: LockedInterfaceSchema,
): Record<string, LockedActionTypeConstraint> {
  return schema.actionTypeConstraints ?? {};
}

export function parametersOf(
  constraint: LockedActionTypeConstraint,
): Record<string, LockedParameterConstraint> {
  return constraint.parameters ?? {};
}

export function linkTypeConstraintsOf(
  schema: LockedInterfaceSchema,
): Record<string, LockedLinkTypeConstraint> {
  return schema.linkTypeConstraints ?? {};
}

export function primaryKeyConstraintOf(
  property: LockedProperty,
): PrimaryKeyConstraint {
  return property.primaryKeyConstraint ?? "NO_RESTRICTION";
}

export const UNCONSTRAINED_NULLABILITY: Nullability = {
  noNulls: false,
  noEmptyCollections: false,
};

export function nullabilityOf(property: LockedProperty): Nullability {
  return property.nullability ?? UNCONSTRAINED_NULLABILITY;
}

/** Whether `next` obliges implementing object types to satisfy something `previous` did not. */
export function tightensNullability(
  previous: Nullability,
  next: Nullability,
): boolean {
  return (
    (!previous.noNulls && next.noNulls) ||
    (!previous.noEmptyCollections && next.noEmptyCollections)
  );
}

/**
 * The key the author wrote for a property, given the api name the lockfile records it under.
 */
export function authoredKeyOf(wireApiName: string): string {
  return withoutNamespace(wireApiName);
}

/**
 * `record`'s own value for `key`, or `undefined`.
 *
 * Every record in a lockfile is keyed by an author-chosen api name, and `API_NAME_PATTERN` admits
 * `constructor`, `toString` and friends. A persisted lockfile also arrives from `JSON.parse`, so
 * its records inherit from `Object.prototype`. A bare index read for one of those names would find
 * the inherited function instead of `undefined` and mistake it for a recorded entry.
 */
export function own<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

export function isEmptyLockfile(lockfile: OntologySchemaLockfile): boolean {
  return lockedInterfaceCount(lockfile) === 0;
}

/** How many interfaces the lockfile tracks. */
export function lockedInterfaceCount(lockfile: OntologySchemaLockfile): number {
  return Object.keys(lockfile.interfaces).length;
}

/** The api names of every locked interface whose recorded shape no longer matches the source. */
export function staleInterfaces(
  previousLockfile: OntologySchemaLockfile,
  nextLockfile: OntologySchemaLockfile,
): string[] {
  const previous = new Map(Object.entries(previousLockfile.interfaces));
  const next = new Map(Object.entries(nextLockfile.interfaces));

  const apiNames = [...new Set([...previous.keys(), ...next.keys()])].sort(
    (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  );
  return apiNames.filter(
    (apiName) => !isDeepStrictEqual(previous.get(apiName), next.get(apiName)),
  );
}

// JSON has no comment syntax, but a `"//"` key is a conventional stand-in for one.
export const LOCKFILE_HEADER_KEY = "//";

const LOCKFILE_HEADER = [
  "This is a generated file, do not modify manually.",
  "Run `maker --write-locks` to regenerate this file.",
];

export function serializeLockfile(lockfile: OntologySchemaLockfile): string {
  // Insertion order is preserved for non-index keys, so the header serializes first.
  const withHeader = { [LOCKFILE_HEADER_KEY]: LOCKFILE_HEADER, ...lockfile };
  return JSON.stringify(withHeader, undefined, 2) + "\n";
}
