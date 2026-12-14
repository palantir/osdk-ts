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

import type * as Ontologies from "@osdk/foundry.ontologies";
import type {
  ObjectPropertyType,
  ObjectType,
  SharedPropertyType,
} from "@osdk/maker";
import { asEntityStableId, OntologyEntityTypeEnum } from "@osdk/maker";

import { mapPropertyType } from "./mapPropertyType.js";
import { withoutNamespace } from "./utils.js";

export function convertObjectType(
  fullMetadata: Ontologies.ObjectTypeFullMetadata,
  sharedPropertyTypes: Readonly<Record<string, SharedPropertyType>>,
): ObjectType {
  const obj = fullMetadata.objectType;
  const properties: Array<ObjectPropertyType> = [];
  const sharedPropertyTypeApiNameByPropertyApiName = new Map(
    Object.entries(fullMetadata.sharedPropertyTypeMapping).map(
      ([sharedPropertyTypeApiName, propertyApiName]) => [
        propertyApiName,
        sharedPropertyTypeApiName,
      ],
    ),
  );

  for (const [propApiName, propV2] of Object.entries(obj.properties)) {
    const mapped = mapPropertyType(propV2.dataType);
    const sharedPropertyTypeApiName =
      sharedPropertyTypeApiNameByPropertyApiName.get(propApiName);
    let sharedPropertyType: SharedPropertyType | undefined;
    if (sharedPropertyTypeApiName !== undefined) {
      sharedPropertyType = Object.hasOwn(
        sharedPropertyTypes,
        sharedPropertyTypeApiName,
      )
        ? sharedPropertyTypes[sharedPropertyTypeApiName]
        : {
            __type: OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
            apiName: sharedPropertyTypeApiName,
            // Public API v2 does not expose OMS id; apiName keeps imported RIDs and shapes unique.
            id: asEntityStableId(sharedPropertyTypeApiName),
            nonNameSpacedApiName: withoutNamespace(sharedPropertyTypeApiName),
            type: mapped.type,
            array: mapped.array,
          };
    }

    const prop: ObjectPropertyType = {
      apiName: propApiName,
      // Public API v2 does not expose OMS id; apiName keeps imported property RIDs and shapes unique.
      id: asEntityStableId(propApiName),
      displayName: propV2.displayName ?? propApiName,
      description: propV2.description,
      type: mapped.type,
      sharedPropertyType,
    };
    if (mapped.array) {
      (prop as ObjectPropertyType & { array?: boolean }).array = true;
    }
    properties.push(prop);
  }

  const shortName = withoutNamespace(obj.apiName);

  return {
    __type: OntologyEntityTypeEnum.OBJECT_TYPE,
    ridHint: obj.rid,
    apiName: obj.apiName,
    // Public API v2 does not expose OMS id; apiName keeps imported RIDs and shapes unique.
    id: asEntityStableId(obj.apiName),
    displayName: obj.displayName ?? shortName,
    pluralDisplayName: (obj.displayName ?? shortName) + "s",
    primaryKeyPropertyApiName: obj.primaryKey,
    titlePropertyApiName: obj.titleProperty,
    properties,
    description: obj.description,
    visibility: obj.visibility as "NORMAL" | "PROMINENT" | "HIDDEN" | undefined,
    status: mapObjectStatus(obj.status),
  };
}

function mapObjectStatus(
  status: string,
): "active" | "experimental" | undefined {
  switch (status) {
    case "ACTIVE":
      return "active";
    case "EXPERIMENTAL":
      return "experimental";
    default:
      return "active";
  }
}
