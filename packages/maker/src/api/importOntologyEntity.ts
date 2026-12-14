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

import {
  asEntityStableId,
  type OntologyEntityBase,
} from "./common/OntologyEntityBase.js";
import { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import { cleanAndValidateLinkTypeId, importedTypes } from "./defineOntology.js";
import { isInterfaceSharedPropertyType } from "./interface/InterfacePropertyType.js";
import type { InterfaceType } from "./interface/InterfaceType.js";
import type { ObjectType } from "./object/ObjectType.js";
import type { SharedPropertyType } from "./properties/SharedPropertyType.js";

function normalizeSptId(spt: SharedPropertyType): SharedPropertyType {
  return spt.id === undefined
    ? { ...spt, id: asEntityStableId(spt.apiName) }
    : spt;
}

function normalizeInterfaceIds(iface: InterfaceType): InterfaceType {
  const propertiesV2 = Object.fromEntries(
    Object.entries(iface.propertiesV2 ?? {}).map(([k, entry]) => [
      k,
      {
        ...entry,
        sharedPropertyType: normalizeSptId(entry.sharedPropertyType),
      },
    ]),
  );
  const propertiesV3 = Object.fromEntries(
    Object.entries(iface.propertiesV3 ?? {}).map(([propApiName, prop]) => [
      propApiName,
      isInterfaceSharedPropertyType(prop)
        ? {
            ...prop,
            sharedPropertyType: normalizeSptId(prop.sharedPropertyType),
          }
        : prop.id === undefined
          ? { ...prop, id: asEntityStableId(propApiName) }
          : prop,
    ]),
  );
  const extendsInterfaces = (iface.extendsInterfaces ?? []).map(
    normalizeInterfaceIds,
  );
  return {
    ...iface,
    id: iface.id ?? asEntityStableId(iface.apiName),
    propertiesV2,
    propertiesV3,
    extendsInterfaces,
  };
}

function normalizeObjectIds(obj: ObjectType): ObjectType {
  const properties = obj.properties?.map((prop) => ({
    ...prop,
    id: prop.id ?? asEntityStableId(prop.apiName),
    ...(prop.sharedPropertyType !== undefined
      ? { sharedPropertyType: normalizeSptId(prop.sharedPropertyType) }
      : {}),
  }));
  return {
    ...obj,
    id: obj.id ?? asEntityStableId(obj.apiName),
    ...(properties !== undefined ? { properties } : {}),
  };
}

/**
 * Normalizes entities imported from external or pre-existing packages that may
 * omit `id` at runtime, preserving the required `id: string` invariant downstream.
 */
function normalizeEntityIds<T extends OntologyEntityBase>(e: T): T {
  switch (e.__type) {
    case OntologyEntityTypeEnum.OBJECT_TYPE:
      return normalizeObjectIds(e as unknown as ObjectType) as unknown as T;
    case OntologyEntityTypeEnum.INTERFACE_TYPE:
      return normalizeInterfaceIds(
        e as unknown as InterfaceType,
      ) as unknown as T;
    case OntologyEntityTypeEnum.LINK_TYPE:
      return e.id === undefined
        ? { ...e, id: asEntityStableId(cleanAndValidateLinkTypeId(e.apiName)) }
        : e;
    default:
      return e.id === undefined ? { ...e, id: asEntityStableId(e.apiName) } : e;
  }
}

export function importOntologyEntity<T extends OntologyEntityBase>(e: T): void {
  const normalized = normalizeEntityIds(e);
  if (normalized.__type !== OntologyEntityTypeEnum.VALUE_TYPE) {
    importedTypes[normalized.__type][normalized.apiName] = normalized as any;
    if (normalized.__type === OntologyEntityTypeEnum.OBJECT_TYPE) {
      const objectType = importedTypes.OBJECT_TYPE[normalized.apiName];
      for (const property of objectType.properties ?? []) {
        const sharedPropertyType = property.sharedPropertyType;
        if (
          sharedPropertyType !== undefined &&
          !Object.hasOwn(
            importedTypes.SHARED_PROPERTY_TYPE,
            sharedPropertyType.apiName,
          )
        ) {
          importedTypes.SHARED_PROPERTY_TYPE[sharedPropertyType.apiName] =
            sharedPropertyType;
        }
      }
    }
    return;
  }
  // value types are a special case
  if (
    importedTypes[OntologyEntityTypeEnum.VALUE_TYPE][normalized.apiName] ===
    undefined
  ) {
    importedTypes[OntologyEntityTypeEnum.VALUE_TYPE][normalized.apiName] = [];
  }
  importedTypes[OntologyEntityTypeEnum.VALUE_TYPE][normalized.apiName].push(
    normalized as any,
  );
}
