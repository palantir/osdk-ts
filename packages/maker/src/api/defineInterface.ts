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

import type { InterfaceTypeStatus } from "@osdk/client.unstable";

import {
  API_NAME_PATTERN,
  isValidApiName,
  isValidNamespacedApiName,
  NAMESPACED_API_NAME_PATTERN,
} from "../util/ApiNameValidator.js";
import {
  createValidationIssueCollector,
  type MakerValidationIssueCollector,
} from "../validation.js";
import { cloneDefinition } from "./cloneDefinition.js";
import type { BlueprintIcon } from "./common/BlueprintIcons.js";
import type { EntityPermission } from "./common/EntityPermission.js";
import { asEntityStableId } from "./common/OntologyEntityBase.js";
import { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import {
  namespace,
  ontologyDefinition,
  updateOntology,
  withoutNamespace,
} from "./defineOntology.js";
import {
  type InterfaceDefinedPropertyUserDefinition,
  type InterfacePropertyType,
  isInterfaceSharedPropertyType,
} from "./interface/InterfacePropertyType.js";
import type { InterfaceSchemaMigrations } from "./interface/InterfaceSchemaMigrations.js";
import { type InterfaceType } from "./interface/InterfaceType.js";
import { mapSimplifiedStatusToInterfaceTypeStatus } from "./interface/mapSimplifiedStatusToInterfaceTypeStatus.js";
import { validateInterfaceSchemaMigrations } from "./interface/validateInterfaceSchemaMigrations.js";
import { validateSchemaMigrationsFamilyOptIn } from "./interface/validateSchemaMigrationsFamilyOptIn.js";
import { combineApiNamespaceIfMissing } from "./namespace/combineApiNamespaceIfMissing.js";
import { isExotic, isPropertyTypeType } from "./properties/PropertyTypeType.js";
import { type SharedPropertyType } from "./properties/SharedPropertyType.js";
import {
  validateDisplayMetadataLengths,
  validateStructFieldMetadata,
} from "./validateMetadataLengths.js";

export type SimplifiedInterfaceTypeStatus =
  | { type: "deprecated"; message: string; deadline: string }
  | { type: "active" }
  | { type: "experimental" }
  | { type: "example" };

type PropertyBase = SharedPropertyType | InterfaceDefinedPropertyUserDefinition;
type SptWithOptional = {
  required: boolean;
  sharedPropertyType: SharedPropertyType;
};

export type InterfaceTypeDefinition = {
  apiName: string;
  /**
   * Stable identifier that uniquely identifies this interface across renames.
   * Defaults to `apiName` when omitted. Do not change after deployment, or it
   * will be treated as a new interface.
   */
  id?: string;
  displayName?: string;
  description?: string;
  icon?: { locator: BlueprintIcon; color: string };
  status?: SimplifiedInterfaceTypeStatus;
  properties?: Record<string, PropertyBase | SptWithOptional>;
  extends?: InterfaceType | InterfaceType[];
  searchable?: boolean;
  permission?: EntityPermission;
  schemaMigrations?: InterfaceSchemaMigrations;
};

export function defineInterface(
  interfaceDefInput: InterfaceTypeDefinition,
): InterfaceType {
  const interfaceDef = cloneDefinition(interfaceDefInput);
  const apiName = namespace + interfaceDef.apiName;
  const interfaceId = asEntityStableId(interfaceDef.id ?? apiName);
  const collector = createValidationIssueCollector();
  collector.check(
    ontologyDefinition[OntologyEntityTypeEnum.INTERFACE_TYPE][apiName] ===
      undefined,
    `Interface ${apiName} already exists`,
  );
  collector.check(
    !Object.values(
      ontologyDefinition[OntologyEntityTypeEnum.INTERFACE_TYPE],
    ).some(
      (existing) => existing.apiName !== apiName && existing.id === interfaceId,
    ),
    `Interface with id "${interfaceId}" already exists`,
  );

  collector.check(
    isValidNamespacedApiName(interfaceDef.apiName),
    `Invalid API name ${interfaceDef.apiName}. API names must match the regex ${NAMESPACED_API_NAME_PATTERN}.`,
  );

  // legacy support for propertiesV2 (only SPTs)
  const spts: Record<string, SptWithOptional> = Object.fromEntries(
    Object.entries(interfaceDef.properties ?? {})
      .filter(([_name, prop]) => {
        return isInterfaceSharedPropertyType(prop) || "apiName" in prop;
      })
      .map(([s, spt]) => {
        const required = isInterfaceSharedPropertyType(spt)
          ? spt.required
          : true;
        return [
          s,
          {
            sharedPropertyType: (isInterfaceSharedPropertyType(spt)
              ? spt.sharedPropertyType
              : spt) as SharedPropertyType,
            required,
          },
        ];
      }),
  );
  const propertiesV2 = Object.fromEntries(
    Object.entries(spts).map<
      [string, { required: boolean; sharedPropertyType: SharedPropertyType }]
    >(([propName, type]) => {
      const sptApiName = combineApiNamespaceIfMissing(
        namespace,
        type.sharedPropertyType.apiName,
      );
      return [
        sptApiName,
        {
          required: type.required,
          sharedPropertyType: verifyBasePropertyDefinition(
            namespace,
            propName,
            type.sharedPropertyType,
            collector,
          ),
        },
      ];
    }),
  );

  const propertiesV3 = Object.fromEntries(
    Object.entries(interfaceDef.properties ?? {}).map<
      [string, InterfacePropertyType]
    >(([apiName, prop]) => {
      collector.check(
        isValidApiName(apiName),
        `Invalid API name ${apiName} for property on interface ${interfaceDef.apiName}. API names must match the regex ${API_NAME_PATTERN}.`,
      );
      const required =
        typeof prop === "object" && isInterfaceSharedPropertyType(prop)
          ? prop.required
          : true;
      const propertyBase: PropertyBase =
        typeof prop === "object" && isInterfaceSharedPropertyType(prop)
          ? prop.sharedPropertyType
          : prop;
      if (
        typeof propertyBase === "object" &&
        "nonNameSpacedApiName" in propertyBase
      ) {
        // SPT
        return [
          apiName,
          {
            required,
            sharedPropertyType: propertyBase,
          },
        ];
      } else {
        // IDP
        return [
          apiName,
          {
            ...propertyBase,
            id: asEntityStableId(propertyBase.id ?? apiName),
          },
        ];
      }
    }),
  );

  const seenPropertyIds = new Set<string>();
  for (const property of Object.values(propertiesV3)) {
    if (!isInterfaceSharedPropertyType(property)) {
      collector.check(
        !seenPropertyIds.has(property.id),
        `Duplicate property id "${property.id}" on interface "${apiName}"`,
      );
      seenPropertyIds.add(property.id);
    }
  }

  const extendsInterfaces = interfaceDef.extends
    ? Array.isArray(interfaceDef.extends)
      ? interfaceDef.extends
      : [interfaceDef.extends]
    : [];

  const status: InterfaceTypeStatus = mapSimplifiedStatusToInterfaceTypeStatus(
    interfaceDef.status ?? { type: "active" },
  );

  collector.check(
    status.type !== "deprecated" ||
      (status.deprecated.message && status.deprecated.deadline),
    `Deprecated status must include message and deadline properties.`,
  );

  const fullInterface: InterfaceType = {
    apiName,
    id: interfaceId,
    displayMetadata: {
      displayName: interfaceDef.displayName ?? interfaceDef.apiName,
      description:
        interfaceDef.description ??
        interfaceDef.displayName ??
        interfaceDef.apiName,
      icon:
        interfaceDef.icon !== undefined
          ? {
              type: "blueprint",
              blueprint: {
                color: interfaceDef.icon.color,
                locator: interfaceDef.icon.locator,
              },
            }
          : undefined,
    },
    extendsInterfaces,
    linkedInterfaces: [],
    links: [],
    actionTypeConstraints: [],
    status,
    propertiesV2,
    propertiesV3,
    permission: interfaceDef.permission,
    searchable: interfaceDef.searchable ?? true,
    schemaMigrations:
      interfaceDef.schemaMigrations !== undefined
        ? structuredClone(interfaceDef.schemaMigrations)
        : undefined,
    __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  };

  const context = `Interface "${apiName}"`;
  validateDisplayMetadataLengths(
    fullInterface.displayMetadata,
    context,
    collector,
  );
  for (const [propertyApiName, property] of Object.entries(propertiesV3)) {
    if (isInterfaceSharedPropertyType(property)) {
      continue;
    }
    const propertyContext = `${context}, property "${propertyApiName}"`;
    validateDisplayMetadataLengths(
      { ...property, displayName: property.displayName ?? propertyApiName },
      propertyContext,
      collector,
    );
    validateStructFieldMetadata(property.type, propertyContext, collector);
  }
  // Run the separate migration validators only after local validation succeeds.
  collector.throwIfAnyIssues();

  if (interfaceDef.schemaMigrations !== undefined) {
    validateInterfaceSchemaMigrations(
      apiName,
      interfaceDef.schemaMigrations,
      propertiesV3,
    );
  }
  validateSchemaMigrationsFamilyOptIn(
    apiName,
    interfaceDef.schemaMigrations !== undefined,
    extendsInterfaces.flatMap(
      (parent) =>
        ontologyDefinition[OntologyEntityTypeEnum.INTERFACE_TYPE][
          parent.apiName
        ] ?? [],
    ),
  );

  updateOntology(fullInterface);
  return fullInterface;
}

function verifyBasePropertyDefinition(
  namespace: string,
  apiName: string,
  type: SharedPropertyType,
  collector: MakerValidationIssueCollector,
): SharedPropertyType {
  const unNamespacedTypeApiName = withoutNamespace(type.apiName);
  collector.check(
    type.type != null && (isPropertyTypeType(type.type) || isExotic(type.type)),
    `Invalid data type ${JSON.stringify(
      type,
    )} for property ${apiName} on InterfaceType ${apiName}`,
  );
  collector.check(
    namespace + apiName === type.apiName || apiName === unNamespacedTypeApiName,
    `property key and it's apiName must be identical. ${JSON.stringify({
      key: apiName,
      apiName: type.apiName,
    })}`,
  );
  return type;
}
