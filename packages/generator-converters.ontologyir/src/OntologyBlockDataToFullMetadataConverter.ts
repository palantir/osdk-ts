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

import type {
  ActionTypeBlockDataV2,
  ActionTypeStatus,
  InterfacePropertyTypeType,
  InterfaceTypeBlockDataV2,
  LinkTypeBlockDataV2,
  LinkTypeStatus,
  MarketplaceInterfaceLinkType,
  ObjectTypeBlockDataV2,
  ObjectTypeStatus,
  OntologyBlockDataV2,
  OntologyIrStructFieldBaseParameterType,
  SharedPropertyType,
  SharedPropertyTypeBlockDataV2,
  Type,
  ValueTypeBlockData,
} from "@osdk/client.unstable";
import type * as Ontologies from "@osdk/foundry.ontologies";

import invariant from "tiny-invariant";
import type { ApiName } from "./ApiName.js";
import {
  convertActionParameterValidation,
  isActionParameterRequired,
} from "./convertActionParameterValidation.js";
import { convertValueType } from "./convertValueType.js";
import { OntologyIrToFullMetadataConverter } from "./OntologyIrToFullMetadataConverter.js";

export class OntologyBlockDataToFullMetadataConverter {
  static getFullMetadataFromBlockData(
    blockData: OntologyBlockDataV2,
    importedTypes?: Ontologies.OntologyFullMetadata,
    transitiveImportedBlockData?: OntologyBlockDataV2,
    valueTypes: Record<string, ValueTypeBlockData> = {},
  ): Ontologies.OntologyFullMetadata {
    const objectTypeLookup = buildBlockDataObjectTypeLookup(
      blockData,
      importedTypes,
      transitiveImportedBlockData,
    );
    const interfaceTypeLookup = buildBlockDataInterfaceTypeLookup(
      blockData,
      importedTypes,
      transitiveImportedBlockData,
    );
    const interfaceBlockData = {
      ...blockData.interfaceTypes,
      ...transitiveImportedBlockData?.interfaceTypes,
    };
    const interfacePropertyApiNames = buildInterfacePropertyApiNameLookup(
      interfaceBlockData,
      importedTypes?.interfaceTypes,
    );
    const convertedInterfaceTypes = this.getOsdkInterfaceTypesFromBlockData(
      interfaceBlockData,
      interfaceTypeLookup,
      importedTypes?.interfaceTypes,
      valueTypes,
    );
    const interfaceTypes: Record<ApiName, Ontologies.InterfaceType> = {
      ...convertedInterfaceTypes,
      ...Object.fromEntries(
        Object.entries(importedTypes?.interfaceTypes ?? {}).map(
          ([apiName, interfaceType]) => [apiName, {
            ...interfaceType,
            implementedByObjectTypes: [
              ...(interfaceType.implementedByObjectTypes ?? []),
            ],
          }],
        ),
      ),
    };
    const sharedPropertyTypes = this.getOsdkSharedPropertyTypesFromBlockData(
      blockData.sharedPropertyTypes,
      valueTypes,
    );
    const convertedObjectTypes = this.getOsdkObjectTypesFromBlockData(
      blockData.objectTypes,
      interfacePropertyApiNames,
      valueTypes,
    );
    addInheritedInterfaceImplementations(
      convertedObjectTypes,
      interfaceTypes,
    );
    const objectTypes: Record<ApiName, Ontologies.ObjectTypeFullMetadata> = {
      ...convertedObjectTypes,
      ...importedTypes?.objectTypes,
    };
    for (const apiName of Object.keys(importedTypes?.interfaceTypes ?? {})) {
      const interfaceType = interfaceTypes[apiName];
      interfaceType.links = linksToKnownTypes(
        interfaceType.links,
        objectTypes,
        interfaceTypes,
      );
      interfaceType.allLinks = linksToKnownTypes(
        interfaceType.allLinks,
        objectTypes,
        interfaceTypes,
      );
    }
    const propRidToApiName: Record<string, string> = {};
    for (
      const properties of Object.values(
        blockData.knownIdentifiers.objectPropertyTypeIdsToRids ?? {},
      )
    ) {
      for (const [apiName, rid] of Object.entries(properties)) {
        propRidToApiName[rid] = apiName;
      }
    }
    for (const { objectType } of Object.values(objectTypes)) {
      for (const [apiName, property] of Object.entries(objectType.properties)) {
        if (property.rid != null) {
          propRidToApiName[property.rid] = apiName;
        }
      }
    }
    const linkMappings = this.getLinkMappingsFromBlockData(
      Object.values(blockData.linkTypes),
      propRidToApiName,
      objectTypeLookup,
    );
    const shadowedLinkRids = getShadowedImportedLinkRids(
      importedTypes?.objectTypes ?? {},
      linkMappings,
    );
    for (const [objectApiName, objectType] of Object.entries(objectTypes)) {
      const localLinks = linkMappings[objectType.objectType.rid] ?? [];
      const importedLinks = objectType.linkTypes.filter(link =>
        !shadowedLinkRids.has(link.linkTypeRid)
      );
      if (
        localLinks.length > 0
        || importedLinks.length !== objectType.linkTypes.length
      ) {
        objectTypes[objectApiName] = {
          ...objectType,
          linkTypes: [
            ...importedLinks,
            ...localLinks.filter(link =>
              !importedLinks.some(existing =>
                existing.linkTypeRid === link.linkTypeRid
                && existing.apiName === link.apiName
              )
            ),
          ],
        };
      }
      for (
        const interfaceApiName of Object.keys(
          objectType.implementsInterfaces2 ?? {},
        )
      ) {
        const implementors = interfaceTypes[interfaceApiName]
          ?.implementedByObjectTypes;
        if (implementors != null && !implementors.includes(objectApiName)) {
          implementors.push(objectApiName);
        }
      }
    }
    const actionTypes = this.getOsdkActionTypesFromBlockData(
      blockData,
      objectTypeLookup,
      interfaceTypeLookup,
      valueTypes,
    );

    return {
      interfaceTypes,
      sharedPropertyTypes: importedTypes
        ? { ...sharedPropertyTypes, ...importedTypes.sharedPropertyTypes }
        : sharedPropertyTypes,
      objectTypes,
      queryTypes: importedTypes?.queryTypes ?? {},
      actionTypes: importedTypes
        ? { ...actionTypes, ...importedTypes.actionTypes }
        : actionTypes,
      actionTypesFullMetadata: importedTypes?.actionTypesFullMetadata ?? {},
      ontology: {
        apiName: "ontology",
        defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000001",
        rid: `ri.ontology.main.ontology.00000`,
        displayName: "ontology",
        description: "",
      },
      valueTypes: Object.fromEntries(
        Object.entries(valueTypes).map(([rid, valueType]) => [
          valueType.metadata.apiName,
          convertValueType(rid, valueType),
        ]),
      ),
    };
  }

  static getOsdkObjectTypesFromBlockData(
    objects: Record<string, ObjectTypeBlockDataV2>,
    interfacePropertyApiNames: Record<string, ApiName> = {},
    valueTypes: Record<string, ValueTypeBlockData> = {},
  ): Record<ApiName, Ontologies.ObjectTypeFullMetadata> {
    const result: Record<ApiName, Ontologies.ObjectTypeFullMetadata> = {};
    const propRidToApiName: Record<string, string> = {};

    for (const [rid, fullObject] of Object.entries(objects)) {
      const object = fullObject.objectType;
      const icon = object.displayMetadata.icon;

      if (icon.type !== "blueprint") {
        throw new Error("Only blueprint icons are supported");
      }

      // Ensure we have exactly one primary key
      if (object.primaryKeys.length !== 1) {
        throw new Error("Object must have exactly 1 primary key");
      }

      // Build a mapping from property RID to apiName for resolving references
      for (const [propRid, prop] of Object.entries(object.propertyTypes)) {
        propRidToApiName[propRid] = prop.apiName!;
      }

      // Resolve primaryKey and titleProperty from RID to apiName
      const primaryKeyRid = object.primaryKeys[0];
      const primaryKey = propRidToApiName[primaryKeyRid] ?? primaryKeyRid;
      const titlePropertyRid = object.titlePropertyTypeRid;
      const titleProperty = propRidToApiName[titlePropertyRid]
        ?? titlePropertyRid;

      const properties: Record<ApiName, Ontologies.PropertyV2> = {};
      for (const [propRid, prop] of Object.entries(object.propertyTypes)) {
        const propApiName = prop.apiName!;
        const visibility = prop.displayMetadata.visibility;
        let visibilityEnum: "NORMAL" | "PROMINENT" | "HIDDEN" = "NORMAL";

        if (!visibility) {
          visibilityEnum = "NORMAL";
        } else {
          switch (visibility) {
            case "PROMINENT":
              visibilityEnum = "PROMINENT";
              break;
            case "NORMAL":
              visibilityEnum = "NORMAL";
              break;
            case "HIDDEN":
              visibilityEnum = "HIDDEN";
              break;
            default:
              visibilityEnum = "NORMAL";
          }
        }

        const dataType = this.getOsdkPropertyTypeFromBlockData(prop.type);
        if (dataType) {
          const status = {
            type: prop.status.type,
            ...((prop.status as unknown as Record<string, unknown>)[
              prop.status.type
            ] ?? {}),
          } as unknown as Ontologies.PropertyTypeStatus;

          properties[propApiName] = {
            displayName: prop.displayMetadata.displayName,
            rid: propRid,
            status,
            description: prop.displayMetadata.description ?? undefined,
            visibility: visibilityEnum,
            dataType,
            valueTypeApiName: getValueTypeApiName(prop.valueType, valueTypes),
            typeClasses: [],
          };
        }
      }

      const objectTypeV2: Ontologies.ObjectTypeV2 = {
        apiName: object.apiName!,
        description: object.displayMetadata.description ?? undefined,
        displayName: object.displayMetadata.displayName,
        pluralDisplayName: "", // Not available in IR
        primaryKey,
        titleProperty,
        icon: {
          type: "blueprint",
          color: icon.blueprint.color,
          name: icon.blueprint.locator,
        },
        status: this.convertObjectTypeStatusFromBlockData(object.status),
        properties,
        rid,
        // TODO: aliases and datasources are not yet derived from the block
        // data; to be implemented later.
        aliases: [],
        datasources: [],
      };

      const sharedPropertyTypeMappings: Record<ApiName, ApiName> = {};
      const implementsInterfaces2: Record<
        ApiName,
        Ontologies.ObjectTypeInterfaceImplementation
      > = {};

      for (
        const ii of [
          ...Object.values(object.allImplementsInterfaces ?? {}),
          ...object.implementsInterfaces2,
        ]
      ) {
        const interfaceApiName = ii.interfaceTypeApiName;
        const propertyMappings: Record<ApiName, ApiName> = {};
        const propertyMappingsV2: Record<
          ApiName,
          Ontologies.InterfacePropertyTypeImplementation
        > = {};

        for (
          const [sharedPropKey, propMapping] of Object.entries(ii.properties)
        ) {
          const propertyApiName = propMapping.propertyTypeRid;
          propertyMappings[sharedPropKey] = propertyApiName;
          sharedPropertyTypeMappings[sharedPropKey] = propertyApiName;
        }

        for (
          const [interfacePropertyRid, implementation] of Object.entries(
            ii.propertiesV2,
          )
        ) {
          if (implementation.type !== "propertyTypeRid") {
            continue;
          }

          const interfacePropertyApiName =
            interfacePropertyApiNames[interfacePropertyRid];
          const propertyApiName =
            propRidToApiName[implementation.propertyTypeRid];
          if (interfacePropertyApiName != null && propertyApiName != null) {
            propertyMappingsV2[interfacePropertyApiName] = {
              type: "localPropertyImplementation",
              propertyApiName,
            };
          }
        }

        implementsInterfaces2[interfaceApiName] = {
          properties: propertyMappings,
          propertiesV2: propertyMappingsV2,
          links: {},
          actionTypes: {},
        };
      }

      for (const property of Object.values(object.propertyTypes)) {
        if (
          property.sharedPropertyTypeApiName != null
          && property.apiName != null
          && properties[property.apiName] != null
        ) {
          sharedPropertyTypeMappings[property.sharedPropertyTypeApiName] =
            property.apiName;
        }
      }

      const objectApiName = object.apiName!;
      result[objectApiName] = {
        objectType: objectTypeV2,
        implementsInterfaces: Object.keys(implementsInterfaces2),
        implementsInterfaces2,
        sharedPropertyTypeMapping: sharedPropertyTypeMappings,
        linkTypes: [],
      };
    }

    return result;
  }

  static getLinkMappingsFromBlockData(
    links: LinkTypeBlockDataV2[],
    propRidToApiName: Record<string, string>,
    objectTypeLookup: BlockDataApiNameLookup | undefined,
  ): Record<string, Ontologies.LinkTypeSideV2[]> {
    const result: Record<string, Ontologies.LinkTypeSideV2[]> = {};

    for (const link of links) {
      const linkType = link.linkType;
      const linkStatus = this.convertLinkTypeStatusFromBlockData(
        linkType.status,
      );

      let mappings: Record<string, Ontologies.LinkTypeSideV2[]>;
      switch (linkType.definition.type) {
        case "manyToMany":
        case "intermediary": {
          const linkDef = linkType.definition.type === "manyToMany"
            ? linkType.definition.manyToMany
            : linkType.definition.intermediary;
          const sideA: Ontologies.LinkTypeSideV2 = {
            apiName: linkDef.objectTypeAToBLinkMetadata.apiName ?? "",
            displayName: linkDef.objectTypeAToBLinkMetadata
              .displayMetadata.displayName,
            cardinality: "MANY",
            objectTypeApiName: resolveBlockDataApiName(
              linkDef.objectTypeRidB,
              objectTypeLookup,
            ),
            linkTypeRid: linkType.rid,
            status: linkStatus,
          };

          const sideB: Ontologies.LinkTypeSideV2 = {
            ...sideA,
            apiName: linkDef.objectTypeBToALinkMetadata.apiName
              ?? "",
            displayName: linkDef.objectTypeBToALinkMetadata
              .displayMetadata.displayName,
            objectTypeApiName: resolveBlockDataApiName(
              linkDef.objectTypeRidA,
              objectTypeLookup,
            ),
          };

          mappings = {
            [linkDef.objectTypeRidA]: [],
            [linkDef.objectTypeRidB]: [],
          };
          mappings[linkDef.objectTypeRidA].push(sideA);
          mappings[linkDef.objectTypeRidB].push(sideB);
          break;
        }
        case "oneToMany": {
          const linkDef = linkType.definition.oneToMany;

          invariant(
            Object.keys(linkDef.oneSidePrimaryKeyToManySidePropertyMapping)
              .length === 1,
          );

          const common = {
            linkTypeRid: linkType.rid,
            status: linkStatus,
          };

          const manySide: Ontologies.LinkTypeSideV2 = {
            ...common,
            apiName: linkDef.manyToOneLinkMetadata.apiName ?? "",
            displayName:
              linkDef.manyToOneLinkMetadata.displayMetadata.displayName,
            objectTypeApiName: resolveBlockDataApiName(
              linkDef.objectTypeRidOneSide,
              objectTypeLookup,
            ),
            cardinality: "ONE",
            // This should only exist on the one side and it should be the property on this object
            // that points to the PK on the other object
            foreignKeyPropertyApiName: propRidToApiName[
              Object.values(
                linkDef.oneSidePrimaryKeyToManySidePropertyMapping,
              )[0]
            ],
          };

          const oneSide: Ontologies.LinkTypeSideV2 = {
            ...common,
            cardinality: "MANY",
            apiName: linkDef.oneToManyLinkMetadata.apiName ?? "",
            displayName:
              linkDef.oneToManyLinkMetadata.displayMetadata.displayName,
            objectTypeApiName: resolveBlockDataApiName(
              linkDef.objectTypeRidManySide,
              objectTypeLookup,
            ),
          };

          mappings = {
            [linkDef.objectTypeRidOneSide]: [],
            [linkDef.objectTypeRidManySide]: [],
          };
          mappings[linkDef.objectTypeRidOneSide].push(oneSide);
          mappings[linkDef.objectTypeRidManySide].push(manySide);
          break;
        }
        default:
          throw new Error("Unknown link definition type");
      }

      // Add mappings to result
      for (const [objectTypeApiName, linkSide] of Object.entries(mappings)) {
        if (!result[objectTypeApiName]) {
          result[objectTypeApiName] = [];
        }
        result[objectTypeApiName].push(...linkSide);
      }
    }

    return result;
  }

  static getOsdkActionTypesFromBlockData(
    blockData: OntologyBlockDataV2,
    objectTypeLookup: BlockDataApiNameLookup | undefined,
    interfaceTypeLookup: BlockDataApiNameLookup | undefined,
    valueTypes: Record<string, ValueTypeBlockData> = {},
  ): Record<ApiName, Ontologies.ActionTypeV2> {
    const result: Record<ApiName, Ontologies.ActionTypeV2> = {};

    for (const [rid, action] of Object.entries(blockData.actionTypes)) {
      const metadata = action.actionType.metadata;
      const actionType: Ontologies.ActionTypeV2 = {
        rid,
        apiName: metadata.apiName,
        displayName: metadata.displayMetadata.displayName,
        description: metadata.displayMetadata.description,
        parameters: this.getOsdkActionParametersFromBlockData(
          action,
          objectTypeLookup,
          interfaceTypeLookup,
          valueTypes,
        ),
        operations: this.getOsdkActionOperationsFromBlockData(
          action,
          objectTypeLookup,
          interfaceTypeLookup,
        ),
        status: this.convertActionTypeStatusFromBlockData(metadata.status),
      };

      result[actionType.apiName] = actionType;
    }

    return result;
  }

  static getOsdkActionOperationsFromBlockData(
    action: ActionTypeBlockDataV2,
    objectTypeLookup: BlockDataApiNameLookup | undefined,
    interfaceTypeLookup: BlockDataApiNameLookup | undefined,
  ): Ontologies.LogicRule[] {
    return action.actionType.actionTypeLogic.logic.rules.flatMap(irLogic => {
      switch (irLogic.type) {
        case "addInterfaceRule": {
          const r = irLogic.addInterfaceRule;
          return {
            type: "createInterfaceObject",
            interfaceTypeApiName: resolveBlockDataApiName(
              r.interfaceTypeRid,
              interfaceTypeLookup,
            ),
            // interfaceTypeApiName: interfaces[r.interfaceTypeRid].interfaceType.apiName,
          } satisfies Ontologies.LogicRule;
        }
        case "addLinkRule":
          throw new Error("Add link rule not supported");
        case "addObjectRule": {
          const r = irLogic.addObjectRule;
          return {
            type: "createObject",
            objectTypeApiName: resolveBlockDataApiName(
              r.objectTypeId,
              objectTypeLookup,
            ),
          } satisfies Ontologies.LogicRule;
        }
        case "addOrModifyObjectRuleV2": {
          const r = irLogic.addOrModifyObjectRuleV2;

          const modifyParamType =
            action.actionType.metadata.parameters[r.objectToModify].type;
          if (modifyParamType.type === "objectReference") {
            return {
              type: "modifyObject",
              objectTypeApiName: resolveBlockDataApiName(
                modifyParamType.objectReference.objectTypeId,
                objectTypeLookup,
              ),
            } satisfies Ontologies.LogicRule;
          } else {
            throw new Error(
              "Unable to convert modifyAction because parameter does not exist",
            );
          }
        }
        case "deleteLinkRule":
          throw new Error("Delete link rule not supported");
        case "deleteObjectRule": {
          const r = irLogic.deleteObjectRule;
          const ontologyIrParameter =
            action.actionType.metadata.parameters[r.objectToDelete];
          switch (ontologyIrParameter.type.type) {
            case "objectReference": {
              return {
                type: "deleteObject",
                objectTypeApiName: resolveBlockDataApiName(
                  ontologyIrParameter.type.objectReference.objectTypeId,
                  objectTypeLookup,
                ),
              } satisfies Ontologies.LogicRule;
            }
            case "interfaceReference": {
              return {
                type: "deleteInterfaceObject",
                interfaceTypeApiName: resolveBlockDataApiName(
                  ontologyIrParameter.type.interfaceReference.interfaceTypeRid,
                  objectTypeLookup,
                ),
              } satisfies Ontologies.LogicRule;
            }
            default:
              throw new Error("invalid objectToDelete parameter type");
          }
        }
        case "modifyInterfaceRule": {
          const r = irLogic.modifyInterfaceRule;
          const parameter = action.actionType.metadata
            .parameters[r.interfaceObjectToModify];
          if (!parameter) {
            throw new Error("Could not find interface type api name");
          }

          let interfaceTypeApiName: string | null = null;
          switch (parameter.type.type) {
            case "interfaceReference":
              interfaceTypeApiName =
                parameter.type.interfaceReference.interfaceTypeRid;
              break;
            case "interfaceReferenceList":
              interfaceTypeApiName =
                parameter.type.interfaceReferenceList.interfaceTypeRid;
              break;
            default:
              interfaceTypeApiName = null;
          }

          if (!interfaceTypeApiName) {
            throw new Error("Could not find interface type api name");
          }

          return {
            type: "modifyInterfaceObject",
            interfaceTypeApiName,
          } satisfies Ontologies.LogicRule;
        }
        case "modifyObjectRule": {
          const r = irLogic.modifyObjectRule;

          const modifyParamType =
            action.actionType.metadata.parameters[r.objectToModify].type;
          if (modifyParamType.type === "objectReference") {
            return {
              type: "modifyObject",
              objectTypeApiName: resolveBlockDataApiName(
                modifyParamType.objectReference.objectTypeId,
                objectTypeLookup,
              ),
            } satisfies Ontologies.LogicRule;
          } else {
            throw new Error(
              "Unable to convert modifyAction because parameter does not exist",
            );
          }
        }
        case "functionRule":
        case "addInterfaceLinkRuleV2":
        case "deleteInterfaceLinkRule":
          return [];
        default:
          throw new Error("Unknown logic rule type");
      }
    });
  }

  static getOsdkActionParametersFromBlockData(
    action: ActionTypeBlockDataV2,
    objectTypeLookup: BlockDataApiNameLookup | undefined,
    interfaceTypeLookup: BlockDataApiNameLookup | undefined,
    valueTypes: Record<string, ValueTypeBlockData> = {},
  ): Record<string, Ontologies.ActionParameterV2> {
    const result: Record<string, Ontologies.ActionParameterV2> = {};

    for (
      const [paramKey, irParameter] of Object.entries(
        action.actionType.metadata.parameters,
      )
    ) {
      let dataType: Ontologies.ActionParameterType;
      switch (irParameter.type.type) {
        case "attachment":
          dataType = { type: "attachment" };
          break;
        case "attachmentList":
          dataType = {
            type: "array",
            subType: { type: "attachment" },
          };
          break;
        case "boolean":
          dataType = { type: "boolean" };
          break;
        case "booleanList":
          dataType = {
            type: "array",
            subType: { type: "boolean" },
          };
          break;
        case "date":
          dataType = { type: "date" };
          break;
        case "dateList":
          dataType = {
            type: "array",
            subType: { type: "date" },
          };
          break;
        case "decimal":
          dataType = {
            type: "decimal",
            precision: irParameter.type.decimal.precision ?? undefined,
            scale: irParameter.type.decimal.scale ?? undefined,
          };
          break;
        case "decimalList":
          dataType = {
            type: "array",
            subType: {
              type: "decimal",
              precision: irParameter.type.decimalList.precision ?? undefined,
              scale: irParameter.type.decimalList.scale ?? undefined,
            },
          };
          break;
        case "double":
          dataType = { type: "double" };
          break;
        case "doubleList":
          dataType = {
            type: "array",
            subType: { type: "double" },
          };
          break;
        case "geohash":
          dataType = { type: "geohash" };
          break;
        case "geohashList":
          dataType = {
            type: "array",
            subType: { type: "geohash" },
          };
          break;
        case "geoshape":
          dataType = { type: "geoshape" };
          break;
        case "geoshapeList":
          dataType = {
            type: "array",
            subType: { type: "geoshape" },
          };
          break;
        case "geotimeSeriesReference":
        case "geotimeSeriesReferenceList":
          continue;
        case "integer":
          dataType = { type: "integer" };
          break;
        case "integerList":
          dataType = {
            type: "array",
            subType: { type: "integer" },
          };
          break;
        case "long":
          dataType = { type: "long" };
          break;
        case "longList":
          dataType = {
            type: "array",
            subType: { type: "long" },
          };
          break;
        case "marking":
          dataType = { type: "marking" };
          break;
        case "markingList":
          dataType = {
            type: "array",
            subType: { type: "marking" },
          };
          break;
        case "mediaReference":
          dataType = { type: "mediaReference" };
          break;
        case "mediaReferenceList":
          dataType = {
            type: "array",
            subType: { type: "mediaReference" },
          };
          break;
        case "interfaceReference": {
          const t = irParameter.type.interfaceReference;
          dataType = {
            type: "interfaceObject",
            interfaceTypeApiName: resolveBlockDataApiName(
              t.interfaceTypeRid,
              interfaceTypeLookup,
            ),
          };
          break;
        }
        case "interfaceReferenceList": {
          const t = irParameter.type.interfaceReferenceList;
          dataType = {
            type: "array",
            subType: {
              type: "interfaceObject",
              interfaceTypeApiName: resolveBlockDataApiName(
                t.interfaceTypeRid,
                interfaceTypeLookup,
              ),
            },
          };
          break;
        }
        case "objectReference": {
          const t = irParameter.type.objectReference;
          dataType = {
            type: "object",
            objectTypeApiName: resolveBlockDataApiName(
              t.objectTypeId,
              objectTypeLookup,
            ),
            objectApiName: resolveBlockDataApiName(
              t.objectTypeId,
              objectTypeLookup,
            ),
          };
          break;
        }
        case "objectReferenceList": {
          const t = irParameter.type.objectReferenceList;
          dataType = {
            type: "array",
            subType: {
              type: "object",
              objectTypeApiName: resolveBlockDataApiName(
                t.objectTypeId,
                objectTypeLookup,
              ),
              objectApiName: resolveBlockDataApiName(
                t.objectTypeId,
                objectTypeLookup,
              ),
            },
          };
          break;
        }
        case "objectSetRid":
          dataType = { type: "objectSet" };
          break;
        case "objectTypeReference":
          dataType = { type: "objectType" };
          break;
        case "string":
          dataType = { type: "string" };
          break;
        case "stringList":
          dataType = {
            type: "array",
            subType: { type: "string" },
          };
          break;
        case "struct": {
          dataType = {
            type: "struct",
            fields: getOsdkActionStructFieldsFromBlockData(
              action,
              paramKey,
              irParameter.type.struct.structFieldTypes,
              objectTypeLookup,
            ),
          };
          break;
        }
        case "structList": {
          dataType = {
            type: "array",
            subType: {
              type: "struct",
              fields: getOsdkActionStructFieldsFromBlockData(
                action,
                paramKey,
                irParameter.type.structList.structFieldTypes,
                objectTypeLookup,
              ),
            },
          };
          break;
        }
        case "timeSeriesReference":
          dataType = { type: "timeSeriesReference" };
          break;
        case "timestamp":
          dataType = { type: "timestamp" };
          break;
        case "timestampList":
          dataType = {
            type: "array",
            subType: { type: "timestamp" },
          };
          break;
        default:
          throw new Error("Unknown parameter type");
      }

      const { validation } = action.actionType.actionTypeLogic.validation
        .parameterValidations[paramKey].defaultValidation;
      const convertedValidation = convertActionParameterValidation(
        validation,
        valueTypes,
      );
      result[paramKey] = {
        displayName: irParameter.displayMetadata.displayName,
        description: irParameter.displayMetadata.description,
        required: isActionParameterRequired(validation.required),
        dataType,
        typeClasses: [],
        ...(convertedValidation && { validation: convertedValidation }),
      };
    }

    return result;
  }

  static getOsdkInterfaceTypesFromBlockData(
    interfaceBlockData: Record<string, InterfaceTypeBlockDataV2>,
    interfaceTypeLookup: BlockDataApiNameLookup | undefined,
    importedInterfaceTypes: Record<ApiName, Ontologies.InterfaceType> = {},
    valueTypes: Record<string, ValueTypeBlockData> = {},
  ): Record<ApiName, Ontologies.InterfaceType> {
    const result: Record<ApiName, Ontologies.InterfaceType> = {};

    for (const [rid, interfaceData] of Object.entries(interfaceBlockData)) {
      const interfaceType = interfaceData.interfaceType;

      // Convert shared properties to interface shared properties
      const properties: Record<
        ApiName,
        Ontologies.InterfaceSharedPropertyType
      > = {};
      for (
        const [propKey, propValue] of Object.entries(interfaceType.propertiesV2)
      ) {
        const spt = propValue.sharedPropertyType;
        const dataType = this.getOsdkPropertyTypeFromBlockData(spt.type);
        if (dataType) {
          properties[propKey] = {
            rid: spt.rid,
            apiName: spt.apiName,
            displayName: spt.displayMetadata.displayName,
            description: spt.displayMetadata.description ?? undefined,
            dataType,
            valueTypeApiName: getValueTypeApiName(spt.valueType, valueTypes),
            required: false, // Default to false for now - this should come from IR if available
            typeClasses: [],
          };
        }
      }

      // Convert shared properties to interface shared properties
      const propertiesV2: Record<
        ApiName,
        Ontologies.InterfacePropertyType
      > = {};
      const allPropertiesV2: Record<
        ApiName,
        Ontologies.ResolvedInterfacePropertyType
      > = {};
      for (
        const [propKey, propValue] of Object.entries(interfaceType.propertiesV3)
      ) {
        switch (propValue.type) {
          case "interfaceDefinedPropertyType":
            const idp = propValue.interfaceDefinedPropertyType;
            const idpDataType = this.getOsdkPropertyTypeFromBlockData(idp.type);
            if (idpDataType) {
              const resolved = {
                rid: idp.rid,
                apiName: idp.apiName,
                displayName: idp.displayMetadata.displayName,
                description: idp.displayMetadata.description ?? undefined,
                dataType: idpDataType,
                valueTypeApiName: getValueTypeApiName(
                  idp.constraints.valueType,
                  valueTypes,
                ),
                requireImplementation: idp.constraints.requireImplementation,
              };
              propertiesV2[idp.apiName] = {
                ...resolved,
                type: "interfaceDefinedPropertyType",
                typeClasses: [],
              };
              allPropertiesV2[idp.apiName] = {
                ...resolved,
                rid: propKey,
              };
            }
            break;
          case "sharedPropertyBasedPropertyType":
            const spt =
              propValue.sharedPropertyBasedPropertyType.sharedPropertyType;
            const sptDataType = this.getOsdkPropertyTypeFromBlockData(spt.type);
            if (sptDataType) {
              const resolved = {
                rid: spt.rid,
                apiName: spt.apiName,
                displayName: spt.displayMetadata.displayName,
                description: spt.displayMetadata.description ?? undefined,
                dataType: sptDataType,
                valueTypeApiName: getValueTypeApiName(
                  spt.valueType,
                  valueTypes,
                ),
                requireImplementation: propValue.sharedPropertyBasedPropertyType
                  .requireImplementation,
              };
              propertiesV2[spt.apiName] = {
                ...resolved,
                type: "interfaceSharedPropertyType",
                required: resolved.requireImplementation,
                typeClasses: [],
              };
              allPropertiesV2[spt.apiName] = {
                ...resolved,
                rid: propKey,
              };
            }
        }
      }

      const result_interfaceType: Ontologies.InterfaceType = {
        apiName: interfaceType.apiName,
        rid,
        properties,
        allProperties: properties, // Same as properties for now
        propertiesV2,
        allPropertiesV2,
        extendsInterfaces: interfaceType.extendsInterfaces.map(val =>
          resolveBlockDataApiName(val, interfaceTypeLookup)
        ),
        allExtendsInterfaces: interfaceType.extendsInterfaces.map(val =>
          resolveBlockDataApiName(val, interfaceTypeLookup)
        ),
        implementedByObjectTypes: [], // Empty for now
        displayName: interfaceType.displayMetadata.displayName,
        description: interfaceType.displayMetadata.description ?? undefined,
        links: this.getOsdkInterfaceLinkTypesFromBlockData(
          interfaceType.links,
          interfaceTypeLookup,
        ),
        allLinks: this.getOsdkInterfaceLinkTypesFromBlockData(
          interfaceType.links,
          interfaceTypeLookup,
        ), // Same as links for now
      };

      result[result_interfaceType.apiName] = result_interfaceType;
    }

    const availableInterfaceTypes = {
      ...importedInterfaceTypes,
      ...result,
    };
    const resolvedInterfaceTypes = new Set<ApiName>(
      Object.keys(importedInterfaceTypes ?? {}),
    );
    const resolvingInterfaceTypes = new Set<ApiName>();
    const resolveInterfaceHierarchy = (interfaceApiName: ApiName): void => {
      if (
        resolvedInterfaceTypes.has(interfaceApiName)
        || resolvingInterfaceTypes.has(interfaceApiName)
      ) {
        return;
      }

      const interfaceType = result[interfaceApiName];
      if (interfaceType == null) {
        return;
      }

      resolvingInterfaceTypes.add(interfaceApiName);
      for (const parentApiName of interfaceType.extendsInterfaces) {
        resolveInterfaceHierarchy(parentApiName);
      }

      const ancestorInterfaceTypes = getAllAncestorInterfaceTypes(
        interfaceType.apiName,
        availableInterfaceTypes,
      );

      interfaceType.allExtendsInterfaces = ancestorInterfaceTypes.map(
        ancestor => ancestor.apiName,
      );
      interfaceType.allProperties = Object.assign(
        {},
        ...ancestorInterfaceTypes.map(ancestor => ancestor.allProperties),
        interfaceType.properties,
      );
      interfaceType.allPropertiesV2 = Object.assign(
        {},
        ...ancestorInterfaceTypes.map(ancestor => ancestor.allPropertiesV2),
        interfaceType.allPropertiesV2,
      );
      interfaceType.allLinks = Object.assign(
        {},
        ...ancestorInterfaceTypes.map(ancestor => ancestor.allLinks),
        interfaceType.links,
      );

      resolvingInterfaceTypes.delete(interfaceApiName);
      resolvedInterfaceTypes.add(interfaceApiName);
    };

    for (const interfaceApiName of Object.keys(result)) {
      resolveInterfaceHierarchy(interfaceApiName);
    }

    return result;
  }

  static getOsdkInterfaceLinkTypesFromBlockData(
    ilts: MarketplaceInterfaceLinkType[],
    interfaceTypeLookup: BlockDataApiNameLookup | undefined,
  ): Record<ApiName, Ontologies.InterfaceLinkType> {
    const result: Record<ApiName, Ontologies.InterfaceLinkType> = {};

    for (const ilt of ilts) {
      let linkedEntityApiName: {
        type: "interfaceTypeApiName";
        apiName: string;
      };
      switch (ilt.linkedEntityTypeId.type) {
        case "interfaceType": {
          const interfaceType = ilt.linkedEntityTypeId.interfaceType;
          linkedEntityApiName = {
            type: "interfaceTypeApiName" as const,
            apiName: resolveBlockDataApiName(
              interfaceType,
              interfaceTypeLookup,
            ),
          };
          break;
        }
        case "objectType":
          throw new Error(
            "Interface links to object types should not be possible in ontology as code yet",
          );
        default:
          throw new Error("Unknown linked entity type");
      }

      let cardinality: Ontologies.InterfaceLinkTypeCardinality;
      switch (ilt.cardinality) {
        case "SINGLE":
          cardinality = "ONE";
          break;
        case "MANY":
          cardinality = "MANY";
          break;
        default:
          throw new Error("Unknown cardinality type");
      }

      const interfaceLinkType: Ontologies.InterfaceLinkType = {
        rid: ilt.rid,
        apiName: ilt.metadata.apiName,
        displayName: ilt.metadata.displayName,
        description: ilt.metadata.description,
        linkedEntityApiName,
        cardinality,
        required: ilt.required,
      };

      result[interfaceLinkType.apiName] = interfaceLinkType;
    }

    return result;
  }

  static getOsdkSharedPropertyTypesFromBlockData(
    spts: Record<string, SharedPropertyTypeBlockDataV2>,
    valueTypes: Record<string, ValueTypeBlockData> = {},
  ): Record<ApiName, Ontologies.SharedPropertyType> {
    const result: Record<ApiName, Ontologies.SharedPropertyType> = {};

    for (const [rid, spt] of Object.entries(spts)) {
      const dataType = this.getOsdkPropertyTypeFromBlockData(
        spt.sharedPropertyType.type,
      );
      if (dataType) {
        const sharedPropertyType: Ontologies.SharedPropertyType = {
          rid,
          apiName: spt.sharedPropertyType.apiName,
          displayName: spt.sharedPropertyType.displayMetadata.displayName,
          description: spt.sharedPropertyType.displayMetadata.description
            ?? undefined,
          dataType,
          valueTypeApiName: getValueTypeApiName(
            spt.sharedPropertyType.valueType,
            valueTypes,
          ),
          typeClasses: [],
        };

        result[sharedPropertyType.apiName] = sharedPropertyType;
      } else {
        throw new Error(
          `Unsupported property type '${
            JSON.stringify(spt.sharedPropertyType.type)
          }' for spt '${spt.sharedPropertyType.apiName}'`,
        );
      }
    }

    return result;
  }

  static getOsdkPropertyTypeFromBlockData(
    type: Type | InterfacePropertyTypeType,
  ): Ontologies.ObjectPropertyType | null {
    return OntologyIrToFullMetadataConverter.getOsdkPropertyType(type);
  }

  private static convertObjectTypeStatusFromBlockData(
    status: ObjectTypeStatus,
  ): "ACTIVE" | "DEPRECATED" | "EXPERIMENTAL" {
    switch (status.type) {
      case "active":
        return "ACTIVE";
      case "deprecated":
        return "DEPRECATED";
      case "endorsed":
        throw new Error("Endorsed status is not supported yet");
      case "example":
        throw new Error("Example status has no mapping");
      case "experimental":
        return "EXPERIMENTAL";
      default:
        throw new Error(`Unknown object type status: ${status}`);
    }
  }

  private static convertActionTypeStatusFromBlockData(
    status: ActionTypeStatus,
  ): "ACTIVE" | "DEPRECATED" | "EXPERIMENTAL" {
    switch (status.type) {
      case "active":
        return "ACTIVE";
      case "deprecated":
        return "DEPRECATED";
      case "example":
        throw new Error("Example status has no mapping");
      case "experimental":
        return "EXPERIMENTAL";
      default:
        throw new Error(`Unknown action type status: ${status}`);
    }
  }

  private static convertLinkTypeStatusFromBlockData(
    status: LinkTypeStatus,
  ): "ACTIVE" | "DEPRECATED" | "EXPERIMENTAL" {
    switch (status.type) {
      case "active":
        return "ACTIVE";
      case "deprecated":
        return "DEPRECATED";
      case "example":
        throw new Error("Example status has no mapping");
      case "experimental":
        return "EXPERIMENTAL";
      default:
        throw new Error(`Unknown link type status: ${status}`);
    }
  }
}

function getShadowedImportedLinkRids(
  importedObjects: Record<ApiName, Ontologies.ObjectTypeFullMetadata>,
  localLinksByObjectRid: Record<string, Ontologies.LinkTypeSideV2[]>,
): Set<Ontologies.LinkTypeRid> {
  const shadowed = new Set<Ontologies.LinkTypeRid>();
  for (const { objectType, linkTypes } of Object.values(importedObjects)) {
    const localLinks = localLinksByObjectRid[objectType.rid];
    if (!localLinks) continue;

    const localRidsByApiName = new Map(
      localLinks.map(link => [link.apiName, link.linkTypeRid]),
    );
    for (const { apiName, linkTypeRid } of linkTypes) {
      const localRid = localRidsByApiName.get(apiName);
      if (localRid !== undefined && localRid !== linkTypeRid) {
        // Drop both imported sides even if only one side's name overlaps.
        shadowed.add(linkTypeRid);
      }
    }
  }
  return shadowed;
}

function getValueTypeApiName(
  reference: SharedPropertyType["valueType"],
  valueTypes: Record<string, ValueTypeBlockData>,
): Ontologies.ValueTypeApiName | undefined {
  return reference ? valueTypes[reference.rid]?.metadata.apiName : undefined;
}

function linksToKnownTypes(
  links: Record<ApiName, Ontologies.InterfaceLinkType>,
  objectTypes: Record<ApiName, Ontologies.ObjectTypeFullMetadata>,
  interfaceTypes: Record<ApiName, Ontologies.InterfaceType>,
): Record<ApiName, Ontologies.InterfaceLinkType> {
  if (links == null) {
    return links;
  }
  return Object.fromEntries(
    Object.entries(links).filter(([, { linkedEntityApiName }]) =>
      linkedEntityApiName.type === "objectTypeApiName"
        ? linkedEntityApiName.apiName in objectTypes
        : linkedEntityApiName.apiName in interfaceTypes
    ),
  );
}

function getAllAncestorInterfaceTypes(
  apiName: ApiName,
  interfaceTypes: Record<ApiName, Ontologies.InterfaceType>,
): Ontologies.InterfaceType[] {
  const ancestors: Ontologies.InterfaceType[] = [];
  const visited = new Set<ApiName>([apiName]);

  const visitParents = (currentApiName: ApiName): void => {
    const current = interfaceTypes[currentApiName];
    if (!current) {
      return;
    }

    for (const parentApiName of current.extendsInterfaces) {
      if (visited.has(parentApiName)) {
        continue;
      }
      visited.add(parentApiName);
      const parent = interfaceTypes[parentApiName];
      if (!parent) {
        continue;
      }
      ancestors.push(parent);
      visitParents(parentApiName);
    }
  };

  visitParents(apiName);
  return ancestors;
}

function getOsdkActionStructFieldsFromBlockData(
  action: ActionTypeBlockDataV2,
  paramKey: string,
  structFieldTypes: Record<string, OntologyIrStructFieldBaseParameterType>,
  objectTypeLookup: BlockDataApiNameLookup | undefined,
): Ontologies.OntologyStructField[] {
  return Object.entries(structFieldTypes).map(([fieldApiName, fieldType]) => ({
    name: fieldApiName,
    fieldType: getOsdkActionStructFieldTypeFromBlockData(
      fieldType,
      objectTypeLookup,
    ) as Ontologies.OntologyStructField["fieldType"],
    required: isBlockDataStructFieldRequired(
      action,
      paramKey,
      fieldApiName,
    ),
  }));
}

function getOsdkActionStructFieldTypeFromBlockData(
  fieldType: OntologyIrStructFieldBaseParameterType,
  objectTypeLookup: BlockDataApiNameLookup | undefined,
): Ontologies.ActionParameterType {
  switch (fieldType.type) {
    case "boolean":
      return { type: "boolean" };
    case "integer":
      return { type: "integer" };
    case "long":
      return { type: "long" };
    case "double":
      return { type: "double" };
    case "string":
      return { type: "string" };
    case "geohash":
      return { type: "geohash" };
    case "geoshape":
      return { type: "geoshape" };
    case "timestamp":
      return { type: "timestamp" };
    case "date":
      return { type: "date" };
    case "objectReference": {
      const objectTypeApiName = resolveBlockDataApiName(
        fieldType.objectReference.objectTypeId,
        objectTypeLookup,
      );
      return {
        type: "object",
        objectTypeApiName,
        objectApiName: objectTypeApiName,
      };
    }
    default:
      throw new Error("Unknown struct field parameter type");
  }
}

function isBlockDataStructFieldRequired(
  action: ActionTypeBlockDataV2,
  paramKey: string,
  fieldApiName: string,
): boolean {
  const required = action.actionType.actionTypeLogic.validation
    .parameterValidations[paramKey]?.structFieldValidations[fieldApiName]
    ?.defaultValidation.validation.required;
  return required != null && isActionParameterRequired(required);
}

export interface BlockDataApiNameLookup {
  byRid: Map<string, string>;
  byHyphenated: Map<string, string>;
}

export function buildBlockDataObjectTypeLookup(
  blockdata: OntologyBlockDataV2 | undefined,
  importedTypes?: Ontologies.OntologyFullMetadata,
  transitiveImportedBlockData?: OntologyBlockDataV2,
): BlockDataApiNameLookup | undefined {
  if (!blockdata?.objectTypes) {
    return undefined;
  }
  const byRid = new Map<string, string>();
  const byHyphenated = new Map<string, string>();
  for (const [key, value] of Object.entries(blockdata.objectTypes)) {
    const apiName = value.objectType.apiName!;
    byRid.set(key, apiName);
    byHyphenated.set(hyphenateApiName(apiName), apiName);
  }
  if (importedTypes) {
    for (const [key, value] of Object.entries(importedTypes.objectTypes)) {
      byRid.set(value.objectType.rid, value.objectType.apiName);
      byHyphenated.set(
        hyphenateApiName(value.objectType.apiName),
        value.objectType.apiName,
      );
    }
  }
  if (transitiveImportedBlockData) {
    for (
      const [key, value] of Object.entries(
        transitiveImportedBlockData.objectTypes,
      )
    ) {
      const apiName = value.objectType.apiName!;
      byRid.set(key, apiName);
      byHyphenated.set(hyphenateApiName(apiName), apiName);
    }
  }
  return { byRid, byHyphenated };
}

export function buildBlockDataInterfaceTypeLookup(
  blockdata: OntologyBlockDataV2 | undefined,
  importedTypes?: Ontologies.OntologyFullMetadata,
  transitiveImportedBlockData?: OntologyBlockDataV2,
): BlockDataApiNameLookup | undefined {
  if (!blockdata?.interfaceTypes) {
    return undefined;
  }
  const byRid = new Map<string, string>();
  const byHyphenated = new Map<string, string>();
  for (const [key, value] of Object.entries(blockdata.interfaceTypes)) {
    const apiName = value.interfaceType.apiName!;
    byRid.set(key, apiName);
    byHyphenated.set(hyphenateApiName(apiName), apiName);
  }
  if (importedTypes) {
    for (const [key, value] of Object.entries(importedTypes.interfaceTypes)) {
      byRid.set(value.rid, value.apiName);
      byHyphenated.set(
        hyphenateApiName(value.apiName),
        value.apiName,
      );
    }
  }
  if (transitiveImportedBlockData) {
    for (
      const [key, value] of Object.entries(
        transitiveImportedBlockData.interfaceTypes,
      )
    ) {
      const apiName = value.interfaceType.apiName!;
      byRid.set(key, apiName);
      byHyphenated.set(hyphenateApiName(apiName), apiName);
    }
  }
  return { byRid, byHyphenated };
}

function buildInterfacePropertyApiNameLookup(
  interfaceTypes: Record<string, InterfaceTypeBlockDataV2>,
  importedInterfaceTypes: Record<string, Ontologies.InterfaceType> = {},
): Record<string, ApiName> {
  const result: Record<string, ApiName> = {};

  for (const { interfaceType } of Object.values(interfaceTypes)) {
    for (
      const [interfacePropertyRid, property] of Object.entries(
        interfaceType.propertiesV3,
      )
    ) {
      result[interfacePropertyRid] = property.type
          === "interfaceDefinedPropertyType"
        ? property.interfaceDefinedPropertyType.apiName
        : property.sharedPropertyBasedPropertyType.sharedPropertyType.apiName;
    }
  }

  for (const interfaceType of Object.values(importedInterfaceTypes)) {
    for (
      const property of Object.values(
        interfaceType.allPropertiesV2 ?? interfaceType.propertiesV2 ?? {},
      )
    ) {
      result[property.rid] = property.apiName;
    }
  }

  return result;
}

function addInheritedInterfaceImplementations(
  objectTypes: Record<ApiName, Ontologies.ObjectTypeFullMetadata>,
  interfaceTypes: Record<ApiName, Ontologies.InterfaceType>,
): void {
  for (const objectType of Object.values(objectTypes)) {
    const implementations = objectType.implementsInterfaces2;
    const pendingImplementations = new Map(Object.entries(implementations));

    for (const [interfaceApiName, implementation] of pendingImplementations) {
      const interfaceType = interfaceTypes[interfaceApiName];
      if (interfaceType == null) {
        continue;
      }

      for (const parentApiName of interfaceType.extendsInterfaces) {
        const parentInterfaceType = interfaceTypes[parentApiName];
        if (parentInterfaceType == null) {
          continue;
        }

        const parentImplementation = implementations[parentApiName] ??=
          createInheritedInterfaceImplementation(
            implementation,
            parentInterfaceType,
          );
        pendingImplementations.set(parentApiName, parentImplementation);
      }
    }
    objectType.implementsInterfaces = Object.keys(implementations);
  }
}

function createInheritedInterfaceImplementation(
  implementation: Ontologies.ObjectTypeInterfaceImplementation,
  interfaceType: Ontologies.InterfaceType,
): Ontologies.ObjectTypeInterfaceImplementation {
  return {
    properties: filterImplementationMappings(
      implementation.properties,
      interfaceType.allProperties,
    ),
    propertiesV2: filterImplementationMappings(
      implementation.propertiesV2,
      interfaceType.allPropertiesV2,
    ),
    links: filterImplementationMappings(
      implementation.links,
      interfaceType.allLinks,
    ),
    actionTypes: {},
  };
}

function filterImplementationMappings<TImplementation, TDefinition>(
  implementations: Record<ApiName, TImplementation>,
  availableDefinitions: Record<ApiName, TDefinition>,
): Record<ApiName, TImplementation> {
  return Object.fromEntries(
    Object.entries(implementations).filter(([apiName]) =>
      apiName in availableDefinitions
    ),
  );
}

export function buildBlockDataInterfaceLinkTypeLookup(
  blockdata: OntologyBlockDataV2 | undefined,
): BlockDataApiNameLookup | undefined {
  if (!blockdata?.interfaceTypes) {
    return undefined;
  }
  const byRid = new Map<string, string>();
  const byHyphenated = new Map<string, string>();
  for (const value of Object.values(blockdata.interfaceTypes)) {
    for (const link of value.interfaceType.links) {
      const apiName = link.metadata.apiName;
      byRid.set(link.rid, apiName);
      byHyphenated.set(apiName.replace(/\./g, "-").toLowerCase(), apiName);
    }
  }
  return { byRid, byHyphenated };
}

function hyphenateApiName(apiName: string): string {
  return apiName.replace(/\./g, "-").toLowerCase();
}

export function resolveBlockDataApiName(
  id: string,
  lookup: BlockDataApiNameLookup | undefined,
): string {
  if (!lookup) {
    return id;
  }
  return lookup.byRid.get(id) ?? lookup.byHyphenated.get(id) ?? id;
}
