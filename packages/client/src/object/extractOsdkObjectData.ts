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
  InterfaceMetadata,
  ObjectMetadata,
  ObjectTypeDefinition,
  OsdkBase,
  PropertySecurity,
} from "@osdk/api";

import { InterfaceDefinitions } from "../ontology/OntologyProvider.js";
import type { BaseHolder } from "./convertWireToOsdkObjects/BaseHolder.js";
import { isInterfaceHolder } from "./convertWireToOsdkObjects/InterfaceHolder.js";
import {
  InterfaceDefRef,
  ObjectDefRef,
  UncastableProperties,
  UnderlyingOsdkObject,
} from "./convertWireToOsdkObjects/InternalSymbols.js";

export type ExtractedOsdkUnderlyingObject = OsdkBase<ObjectTypeDefinition> & {
  readonly $rid?: string;
  readonly $score?: number;
  readonly $propertySecurities?: Record<
    string,
    PropertySecurity[] | PropertySecurity[][]
  >;
  readonly [propertyApiName: string]: unknown;
};

export interface ExtractedOsdkObjectData {
  /**
   * The underlying concrete OSDK object instance. When the input was an
   * interface view, this is unwrapped directly from `[UnderlyingOsdkObject]`
   * without calling `$as()`, so it succeeds even when `uncastableProperties`
   * is non-empty.
   */
  readonly underlyingObject: ExtractedOsdkUnderlyingObject;
  /**
   * Plain concrete object type metadata (without internal symbol properties).
   */
  readonly objectDef: ObjectMetadata;
  /**
   * Interface definitions for every interface implemented by the underlying
   * object type, keyed by interface API name.
   */
  readonly interfaceDefsByApiName: Record<string, InterfaceMetadata>;
  /**
   * Present when the input was an interface view, identifying the interface
   * API name the instance was viewed as.
   */
  readonly interfaceApiName?: string;
  /**
   * Backing concrete property API names that were not fully loaded through
   * the interface view, preserving the `$as()` guard against casting back to
   * the concrete object type.
   */
  readonly uncastableProperties?: readonly string[];
}

/**
 * Extracts the underlying concrete object and internal metadata (object
 * definition, implemented interface definitions, active interface view, and
 * uncastable properties) from an OSDK object or interface instance for offline
 * serialization and later rehydration via `hydrateOsdkObject`.
 *
 * Returns `undefined` when `value` is not an OSDK object or interface instance
 * created by this copy of `@osdk/client`.
 *
 * Unstable API. Do not depend on this outside of experimental usage.
 */
export function extractOsdkObjectData(
  value: unknown,
): ExtractedOsdkObjectData | undefined {
  if (
    typeof value !== "object" ||
    value == null ||
    !(UnderlyingOsdkObject in value)
  ) {
    return undefined;
  }

  const underlying = (value as BaseHolder)[UnderlyingOsdkObject];
  if (
    typeof underlying !== "object" ||
    underlying == null ||
    !(ObjectDefRef in underlying)
  ) {
    return undefined;
  }

  const { [InterfaceDefinitions]: rawInterfaceDefs, ...objectDef } =
    underlying[ObjectDefRef];

  const interfaceDefsByApiName: Record<string, InterfaceMetadata> = {};
  if (rawInterfaceDefs != null) {
    for (const [apiName, entry] of Object.entries(rawInterfaceDefs)) {
      interfaceDefsByApiName[apiName] = entry.def;
    }
  }

  let interfaceApiName: string | undefined;
  if (isInterfaceHolder(value)) {
    const activeInterfaceDef = value[InterfaceDefRef];
    interfaceApiName = activeInterfaceDef.apiName;
    interfaceDefsByApiName[interfaceApiName] ??= activeInterfaceDef;
  }

  const rawUncastable = underlying[UncastableProperties];
  const uncastableProperties =
    rawUncastable != null && rawUncastable.length > 0
      ? [...rawUncastable]
      : undefined;

  return {
    underlyingObject: underlying as unknown as ExtractedOsdkUnderlyingObject,
    objectDef,
    interfaceDefsByApiName,
    ...(interfaceApiName !== undefined ? { interfaceApiName } : {}),
    ...(uncastableProperties !== undefined ? { uncastableProperties } : {}),
  };
}
