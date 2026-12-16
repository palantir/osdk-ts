/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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

import type { InterfaceMetadata, ObjectMetadata, Osdk } from "@osdk/api";
import type {
  OntologyObjectV2,
  PropertySecurities,
} from "@osdk/foundry.ontologies";

import type { Client } from "../Client.js";
import { additionalContext } from "../Client.js";
import {
  type FetchedObjectTypeDefinition,
  InterfaceDefinitions,
} from "../ontology/OntologyProvider.js";
import { convertWireToOsdkObjects } from "./convertWireToOsdkObjects.js";
import { ObjectDefRef } from "./convertWireToOsdkObjects/InternalSymbols.js";

export interface HydrateOsdkObjectOptions {
  /**
   * When provided, each hydrated object is returned as a view of this
   * interface (equivalent to calling `$as(interfaceApiName)`).
   */
  readonly interfaceApiName?: string;
  /**
   * Interface definitions keyed by interface API name, attached to the
   * caller-supplied `objectDefsByApiName` definitions so interface views and
   * `$as()` work without calling the ontology provider over the network.
   */
  readonly interfaceDefsByApiName?: Record<string, InterfaceMetadata>;
  /**
   * Backing concrete property API names keyed by concrete object type API name
   * that were not fully loaded through the interface view, preserving the
   * `$as()` guard against casting back to the concrete object type.
   */
  readonly uncastablePropertiesByApiName?: Record<string, readonly string[]>;
}

/**
 * Hydrates raw wire objects into OSDK object or interface instances.
 *
 * When supplied, the `objectDefsByApiName` map (object type api name -> object
 * definition) is used exclusively to resolve each object's type, avoiding calls
 * to the ontology provider; an object whose api name is missing from the map
 * throws. When the map is omitted, definitions are resolved via the ontology
 * provider network call.
 *
 * Unstable API. Do not depend on this outside of experimental usage.
 *
 * @param client - the OSDK client
 * @param objects - the raw wire objects to hydrate
 * @param objectDefsByApiName - optional map of object type api name to its
 * definition. When provided, every object's api name must be present.
 * @param propertySecurities - optional property securities for the objects
 * @param options - optional interface hydration settings
 */
export async function hydrateOsdkObject(
  client: Client,
  objects: OntologyObjectV2[],
  objectDefsByApiName?: Record<string, ObjectMetadata>,
  propertySecurities?: PropertySecurities[],
  options?: HydrateOsdkObjectOptions,
): Promise<Array<Osdk.Instance<any>>> {
  const preparedObjectDefs =
    objectDefsByApiName != null
      ? attachInterfaceDefinitions(
          objects,
          objectDefsByApiName,
          options?.interfaceDefsByApiName,
        )
      : undefined;

  const hydratedObjects = await convertWireToOsdkObjects(
    client[additionalContext],
    objects,
    /* interfaceApiName */ undefined,
    /* derivedPropertyTypeByName */ {},
    propertySecurities,
    /* forceRemoveRid */ undefined,
    /* selectedProps */ undefined,
    /* strictNonNull */ undefined,
    /* interfaceToObjectTypeMappings */ undefined,
    /* interfaceToObjectTypeMappingsV2 */ undefined,
    preparedObjectDefs,
    /* includeAllBaseObjectProperties */ undefined,
    options?.uncastablePropertiesByApiName,
  );

  const interfaceApiName = options?.interfaceApiName;
  if (interfaceApiName == null) {
    return hydratedObjects as unknown as Array<Osdk.Instance<any>>;
  }

  return hydratedObjects.map((hydratedObject) => {
    const objectDef = hydratedObject[ObjectDefRef];
    const interfaceDefs = objectDef[InterfaceDefinitions];
    const hasInterfaceDef =
      interfaceApiName !== hydratedObject.$apiName &&
      Object.hasOwn(interfaceDefs, interfaceApiName);
    if (!hasInterfaceDef) {
      if (
        objectDefsByApiName != null &&
        getImplementedInterfaces(objectDef).has(interfaceApiName)
      ) {
        throw new Error(
          `Missing interface definition for '${interfaceApiName}' in interfaceDefsByApiName.`,
        );
      }
      throw new Error(
        `Object '${hydratedObject.$apiName}' does not implement interface '${interfaceApiName}'.`,
      );
    }
    return hydratedObject.$as(interfaceApiName);
  }) as unknown as Array<Osdk.Instance<any>>;
}

function getImplementedInterfaces(objectDef: ObjectMetadata): Set<string> {
  return new Set<string>([
    ...(objectDef.implements ?? []),
    ...Object.keys(objectDef.interfaceMap ?? {}),
    ...Object.keys(objectDef.interfaceImplementations ?? {}),
  ]);
}

function attachInterfaceDefinitions(
  objects: OntologyObjectV2[],
  objectDefsByApiName: Record<string, ObjectMetadata>,
  interfaceDefsByApiName?: Record<string, InterfaceMetadata>,
): Record<string, FetchedObjectTypeDefinition> {
  const result: Record<string, FetchedObjectTypeDefinition> = {};

  for (const rawObj of objects) {
    const apiName = rawObj.$apiName ?? rawObj.__apiName;
    if (
      typeof apiName !== "string" ||
      Object.hasOwn(result, apiName) ||
      !Object.hasOwn(objectDefsByApiName, apiName)
    ) {
      continue;
    }

    const objectDef = objectDefsByApiName[apiName];
    if (objectDef == null) {
      continue;
    }

    const existingInterfaceDefs = (
      objectDef as Partial<FetchedObjectTypeDefinition>
    )[InterfaceDefinitions];
    if (existingInterfaceDefs != null && interfaceDefsByApiName == null) {
      result[apiName] = objectDef as FetchedObjectTypeDefinition;
      continue;
    }

    const interfaceDefs: Record<string, { def: InterfaceMetadata }> =
      existingInterfaceDefs != null ? { ...existingInterfaceDefs } : {};

    if (interfaceDefsByApiName != null) {
      for (const interfaceApiName of getImplementedInterfaces(objectDef)) {
        const interfaceDef = interfaceDefsByApiName[interfaceApiName];
        if (interfaceDef != null) {
          interfaceDefs[interfaceApiName] = { def: interfaceDef };
        }
      }
    }

    result[apiName] = Object.freeze({
      ...objectDef,
      [InterfaceDefinitions]: Object.freeze(interfaceDefs),
    });
  }

  return result;
}
