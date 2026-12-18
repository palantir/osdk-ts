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
  ActionTypePermissionInformation,
  ActionTypeRestrictionStatus,
  InterfaceTypeBlockDataV2,
  InterfaceTypePermissionInformation,
  InterfaceTypeRestrictionStatus,
  KnownMarketplaceIdentifiers,
  LinkTypeBlockDataV2,
  LinkTypePermissionInformation,
  LinkTypeRestrictionStatus,
  MarkingType,
  ObjectTypeBlockDataV2,
  ObjectTypePermissionInformation,
  ObjectTypeRestrictionStatus,
  OntologyBlockDataV2,
  SharedPropertyTypeBlockDataV2,
  SharedPropertyTypePermissionInformation,
  SharedPropertyTypeRestrictionStatus,
} from "@osdk/client.unstable";
import type { EntityPermission, OntologyDefinition } from "@osdk/maker";
import {
  cleanAndValidateLinkTypeId,
  isInterfaceSharedPropertyType,
  OntologyEntityTypeEnum,
} from "@osdk/maker";

import type { FunctionsIr } from "../../api/defineOntologyV2.js";
import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { ReadableIdGenerator } from "../../util/generateRid.js";
import { getMediaSetMarkings } from "../../util/mediaSetMarkings.js";
import { getPropertySecurityGroupMarkingSets } from "../../util/propertySecurityGroupMarkings.js";
import { convertAction } from "./convertActionHelpers.js";
import { convertInterface } from "./convertInterface.js";
import { convertInterfaceSchemaMigrations } from "./convertInterfaceSchemaMigrations.js";
import { convertLink } from "./convertLink.js";
import { convertObject } from "./convertObject.js";
import { convertSpt } from "./convertSpt.js";
import {
  getMultiInterfaceSptApiNames,
  MIGRATION_SHAPE_READABLE_ID,
} from "./shapeExtractors/IrShapeExtractor.js";

function toActionTypeRestrictionStatus(
  p: EntityPermission,
): ActionTypeRestrictionStatus {
  return {
    hasRolesApplied: true,
    publicProject: p === "publicProject",
    ontologyPackageRid: typeof p === "object" ? p.ontologyPackageRid : null,
  };
}

function toObjectTypeRestrictionStatus(
  p: EntityPermission,
): ObjectTypeRestrictionStatus {
  return {
    restrictedByDatasources: false,
    editRestrictedByDatasources: false,
    publicProject: p === "publicProject",
    ontologyPackageRid: typeof p === "object" ? p.ontologyPackageRid : null,
  };
}

function toLinkTypeRestrictionStatus(
  p: EntityPermission,
): LinkTypeRestrictionStatus {
  return {
    restrictedByDatasources: false,
    editRestrictedByDatasources: false,
    publicProject: p === "publicProject",
    ontologyPackageRid: typeof p === "object" ? p.ontologyPackageRid : null,
  };
}

function toInterfaceTypeRestrictionStatus(
  p: EntityPermission,
): InterfaceTypeRestrictionStatus {
  return {
    publicProject: p === "publicProject",
    ontologyPackageRid: typeof p === "object" ? p.ontologyPackageRid : null,
  };
}

function toSharedPropertyTypeRestrictionStatus(
  p: EntityPermission,
): SharedPropertyTypeRestrictionStatus {
  return {
    publicProject: p === "publicProject",
    ontologyPackageRid: typeof p === "object" ? p.ontologyPackageRid : null,
  };
}

export function convertOntologyDefinitionToWireBlockData(
  ontology: OntologyDefinition,
  ridGenerator: OntologyRidGenerator,
  allOntologies?: OntologyDefinition[],
  functionsIr?: FunctionsIr,
  packageForEdge = false,
): OntologyBlockDataV2 {
  const ontologiesToScan = allOntologies ?? [ontology];

  // Convert all entity types first to populate ridGenerator's BiMaps
  const objectTypes = Object.fromEntries(
    Object.entries(ontology[OntologyEntityTypeEnum.OBJECT_TYPE]).map<
      [string, ObjectTypeBlockDataV2]
    >(([apiName, objectType]) => {
      return [
        ridGenerator.generateRidForObjectType(apiName),
        convertObject(objectType, ridGenerator, packageForEdge),
      ];
    }),
  );

  const sharedPropertyTypes = Object.fromEntries(
    Object.entries(ontology[OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE]).map<
      [string, SharedPropertyTypeBlockDataV2]
    >(([apiName, spt]) => [
      ridGenerator.generateSptRid(apiName),
      {
        sharedPropertyType: convertSpt(spt, ridGenerator),
      },
    ]),
  );

  const interfaceTypes = Object.fromEntries(
    Object.entries(ontology[OntologyEntityTypeEnum.INTERFACE_TYPE]).map<
      [string, InterfaceTypeBlockDataV2]
    >(([apiName, interfaceType]) => {
      const schemaMigrations = convertInterfaceSchemaMigrations(
        interfaceType,
        ridGenerator,
      );
      return [
        ridGenerator.generateRidForInterface(apiName),
        {
          interfaceType: convertInterface(
            interfaceType,
            ridGenerator,
            ontologiesToScan,
          ),
          ...(schemaMigrations !== undefined ? { schemaMigrations } : {}),
        },
      ];
    }),
  );

  const linkTypes = Object.fromEntries(
    Object.entries(ontology[OntologyEntityTypeEnum.LINK_TYPE]).map<
      [string, LinkTypeBlockDataV2]
    >(([id, link]) => {
      return [
        ridGenerator.generateRidForLinkType(cleanAndValidateLinkTypeId(id)),
        convertLink(link, ridGenerator),
      ];
    }),
  );

  const actionTypes = Object.fromEntries(
    Object.entries(ontology[OntologyEntityTypeEnum.ACTION_TYPE])
      .map(([apiName, action]) => {
        const converted = convertAction(action, ridGenerator, functionsIr);
        if (converted === undefined) return undefined;
        return [ridGenerator.generateRidForActionType(apiName), converted];
      })
      .filter(
        (entry): entry is [string, ActionTypeBlockDataV2] =>
          entry !== undefined,
      ),
  );

  const interfacePropertyMappings = {
    ...getImportedInterfacePropertyMappings(
      ontologiesToScan.filter((candidate) => candidate !== ontology),
      ridGenerator,
    ),
    ...getInterfacePropertyMappings(interfaceTypes, ridGenerator),
  };

  // Build knownIdentifiers from ridGenerator's BiMaps
  const knownIdentifiers = buildKnownIdentifiers(
    ontology,
    objectTypes,
    ridGenerator,
    ontologiesToScan,
    interfacePropertyMappings,
  );

  return {
    objectTypes,
    sharedPropertyTypes,
    interfaceTypes,
    linkTypes,
    actionTypes,
    blockOutputCompassLocations: {},
    knownIdentifiers,
    ruleSets: {},
    blockPermissionInformation: {
      actionTypes: Object.fromEntries(
        ontologiesToScan.flatMap((ont) =>
          Object.entries(ontology[OntologyEntityTypeEnum.ACTION_TYPE])
            .filter(([_, action]) => action.validation || action.permission)
            .map<[string, ActionTypePermissionInformation]>(
              ([apiName, action]) => {
                return [
                  ridGenerator.generateRidForActionType(apiName),
                  {
                    restrictionStatus: toActionTypeRestrictionStatus(
                      action.permission ?? "roles",
                    ),
                  },
                ];
              },
            ),
        ),
      ),
      objectTypes: Object.fromEntries(
        ontologiesToScan.flatMap((ont) =>
          Object.entries(ontology[OntologyEntityTypeEnum.OBJECT_TYPE])
            .filter(([_, objectType]) => objectType.permission != null)
            .map<[string, ObjectTypePermissionInformation]>(
              ([apiName, objectType]) => {
                return [
                  ridGenerator.generateRidForObjectType(apiName),
                  {
                    restrictionStatus: toObjectTypeRestrictionStatus(
                      objectType.permission!,
                    ),
                  },
                ];
              },
            ),
        ),
      ),
      linkTypes: Object.fromEntries(
        ontologiesToScan.flatMap((ont) =>
          Object.entries(ontology[OntologyEntityTypeEnum.LINK_TYPE])
            .filter(([_, link]) => link.permission != null)
            .map<[string, LinkTypePermissionInformation]>(([id, link]) => {
              return [
                ridGenerator.generateRidForLinkType(
                  cleanAndValidateLinkTypeId(id),
                ),
                {
                  restrictionStatus: toLinkTypeRestrictionStatus(
                    link.permission!,
                  ),
                },
              ];
            }),
        ),
      ),
      interfaceTypes: Object.fromEntries(
        ontologiesToScan.flatMap((ont) =>
          Object.entries(ontology[OntologyEntityTypeEnum.INTERFACE_TYPE])
            .filter(([_, iface]) => iface.permission != null)
            .map<[string, InterfaceTypePermissionInformation]>(
              ([apiName, iface]) => {
                return [
                  ridGenerator.generateRidForInterface(apiName),
                  {
                    restrictionStatus: toInterfaceTypeRestrictionStatus(
                      iface.permission!,
                    ),
                  },
                ];
              },
            ),
        ),
      ),
      sharedPropertyTypes: Object.fromEntries(
        ontologiesToScan.flatMap((ont) =>
          Object.entries(ontology[OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE])
            .filter(([_, spt]) => spt.permission != null)
            .map<[string, SharedPropertyTypePermissionInformation]>(
              ([apiName, spt]) => {
                return [
                  ridGenerator.generateSptRid(apiName),
                  {
                    restrictionStatus: toSharedPropertyTypeRestrictionStatus(
                      spt.permission!,
                    ),
                  },
                ];
              },
            ),
        ),
      ),
    },
  };
}

function buildKnownIdentifiers(
  ontology: OntologyDefinition,
  objectTypes: Record<string, ObjectTypeBlockDataV2>,
  ridGenerator: OntologyRidGenerator,
  ontologiesToScan: OntologyDefinition[],
  interfacePropertyMappings: Record<string, string>,
): KnownMarketplaceIdentifiers {
  // Interface types: InterfaceTypeRid -> BlockInternalId
  const interfaceMappings = Object.fromEntries(
    Array.from(ridGenerator.getInterfaceRids().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Function IR can reference imported interfaces by temporary RID without
  // registering their API names during parameter conversion.
  for (const candidate of ontologiesToScan) {
    for (const apiName of Object.keys(candidate.INTERFACE_TYPE)) {
      interfaceMappings[ridGenerator.generateRidForInterface(apiName)] =
        ridGenerator.toBlockInternalId(
          ReadableIdGenerator.getForInterface(apiName),
        );
    }
  }

  // Shared property types: SharedPropertyTypeRid -> BlockInternalId
  const sharedPropertyMappings = Object.fromEntries(
    Array.from(
      ridGenerator.getSharedPropertyTypeRids().inverse().entries(),
    ).map(([rid, readableId]) => [
      rid,
      ridGenerator.toBlockInternalId(readableId),
    ]),
  );

  // Interface type schema transitions: TransitionRid -> BlockInternalId
  const interfaceSchemaTransitionMappings = Object.fromEntries(
    Object.entries(ontology[OntologyEntityTypeEnum.INTERFACE_TYPE]).flatMap(
      ([apiName, interfaceType]) =>
        (interfaceType.schemaMigrations?.transitions ?? []).map<
          [string, string]
        >((transition) => [
          ridGenerator.generateRidForInterfaceSchemaTransition(
            transition.id,
            apiName,
          ),
          ridGenerator.toBlockInternalId(
            ReadableIdGenerator.getForInterfaceSchemaTransition(
              apiName,
              transition.id,
            ),
          ),
        ]),
    ),
  );

  // Interface link types: InterfaceLinkTypeRid -> BlockInternalId
  const interfaceLinkMappings = Object.fromEntries(
    Array.from(ridGenerator.getInterfaceLinkTypeRids().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Interface action type constraints: InterfaceActionTypeConstraintRid -> BlockInternalId
  const interfaceActionTypeConstraintMappings = Object.fromEntries(
    Array.from(
      ridGenerator.getInterfaceActionTypeConstraintRids().inverse().entries(),
    ).map(([rid, readableId]) => [
      rid,
      ridGenerator.toBlockInternalId(readableId),
    ]),
  );

  // Interface parameter constraints: InterfaceParameterConstraintRid -> BlockInternalId
  const interfaceParameterConstraintMappings = Object.fromEntries(
    Array.from(
      ridGenerator.getInterfaceParameterConstraintRids().inverse().entries(),
    ).map(([rid, readableId]) => [
      rid,
      ridGenerator.toBlockInternalId(readableId),
    ]),
  );

  // Datasources: BlockInternalId -> DatasourceLocator
  const backingDatasourceMappings = Object.fromEntries(
    [
      ...ridGenerator.getDatasourceLocators().entries(),
      ...ridGenerator.getDirectDatasourceLocators().entries(),
    ].map(([readableId, locator]) => [
      ridGenerator.toBlockInternalId(readableId),
      locator,
    ]),
  );

  // Files datasources: BlockInternalId -> FilesDatasourceLocator
  const filesDatasourceMappings = Object.fromEntries(
    Array.from(ridGenerator.getFilesDatasourceLocators().entries()).map(
      ([readableId, locator]) => [
        ridGenerator.toBlockInternalId(readableId),
        locator,
      ],
    ),
  );

  // Object type RIDs: ObjectTypeRid -> BlockInternalId
  const objectTypeRids = Object.fromEntries(
    Array.from(ridGenerator.getObjectTypeRids().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Object type IDs: ObjectTypeId -> BlockInternalId
  // Scan all ontologies so cross-references to imported objects resolve.
  const objectTypeIds = Object.fromEntries(
    ontologiesToScan.flatMap((ont) =>
      Object.entries(ont[OntologyEntityTypeEnum.OBJECT_TYPE]).map(
        ([objectTypeApiName, objectType]) => [
          ridGenerator.generateObjectTypeId(objectTypeApiName),
          ridGenerator.toBlockInternalId(
            ReadableIdGenerator.getForObjectType(objectTypeApiName),
          ),
        ],
      ),
    ),
  );

  // Property type IDs: ObjectTypeId -> (PropertyTypeId -> BlockInternalId)
  // Scan all ontologies so imported object properties are included.
  const propertyTypeIds: Record<string, Record<string, string>> = {};
  const objectPropertyTypeIdsToRids: Record<
    string,
    Record<string, string>
  > = {};
  const structFieldRidsToApiNames: Record<string, Record<string, string>> = {};
  ontologiesToScan.forEach((ont) => {
    Object.entries(ont[OntologyEntityTypeEnum.OBJECT_TYPE]).forEach(
      ([objectTypeApiName, objectType]) => {
        const propMap: Record<string, string> = {};
        const propertyTypeIdsToRids: Record<string, string> = {};
        (objectType.properties ?? []).forEach((property) => {
          const propertyTypeRid = ridGenerator.generatePropertyRid(
            property.apiName,
            objectTypeApiName,
          );
          propMap[property.apiName] = ridGenerator.toBlockInternalId(
            ReadableIdGenerator.getForObjectProperty(
              objectTypeApiName,
              property.apiName,
            ),
          );
          propertyTypeIdsToRids[property.apiName] = propertyTypeRid;
          if (
            typeof property.type === "object" &&
            property.type.type === "struct"
          ) {
            structFieldRidsToApiNames[propertyTypeRid] = Object.fromEntries(
              Object.keys(property.type.structDefinition).map(
                (structFieldApiName) => [
                  ridGenerator.generateStructFieldRid(
                    property.apiName,
                    structFieldApiName,
                  ),
                  structFieldApiName,
                ],
              ),
            );
          }
        });
        const objTypeId = ridGenerator.generateObjectTypeId(objectTypeApiName);
        propertyTypeIds[objTypeId] = propMap;
        objectPropertyTypeIdsToRids[objTypeId] = propertyTypeIdsToRids;
      },
    );
  });

  // Property type RIDs: PropertyTypeRid -> BlockInternalId
  const propertyRids = Object.fromEntries(
    Array.from(ridGenerator.getPropertyTypeRids().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Datasource columns: BlockInternalId -> ResolvedDatasourceColumnShape
  const datasourceColumns = Object.fromEntries(
    [
      ...ridGenerator.getColumnShapes().entries(),
      ...ridGenerator.getDirectDatasourceColumnShapes().entries(),
    ].map(([readableId, shape]) => [
      ridGenerator.toBlockInternalId(readableId),
      shape,
    ]),
  );

  // Time series syncs: TimeSeriesSyncRid -> BlockInternalId
  const timeSeriesSyncs = Object.fromEntries(
    Array.from(ridGenerator.getTimeSeriesSyncs().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Geotime series syncs: GeotimeSeriesIntegrationRid -> BlockInternalId
  const geotimeSeriesSyncs = Object.fromEntries(
    Array.from(
      ridGenerator.getGeotimeSeriesIntegrationRids().inverse().entries(),
    ).map(([rid, readableId]) => [
      rid,
      ridGenerator.toBlockInternalId(readableId),
    ]),
  );

  // Link type IDs: LinkTypeId -> BlockInternalId
  // Scan all ontologies so imported link types are included.
  const linkTypeIds = Object.fromEntries(
    ontologiesToScan.flatMap((ont) =>
      Object.keys(ont[OntologyEntityTypeEnum.LINK_TYPE]).map((linkTypeId) => [
        cleanAndValidateLinkTypeId(linkTypeId),
        ridGenerator.toBlockInternalId(
          ReadableIdGenerator.getForLinkType(
            cleanAndValidateLinkTypeId(linkTypeId),
          ),
        ),
      ]),
    ),
  );

  // Link type RIDs: LinkTypeRid -> BlockInternalId
  const linkTypeRids = Object.fromEntries(
    Array.from(ridGenerator.getLinkTypeRids().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Action types: ActionTypeRid -> BlockInternalId
  const actionTypeMappings = Object.fromEntries(
    Array.from(ridGenerator.getActionTypeRids().inverse().entries()).map(
      ([rid, readableId]) => [rid, ridGenerator.toBlockInternalId(readableId)],
    ),
  );

  // Action parameters: ParameterRid -> BlockInternalId
  const actionParameterMappings: Record<string, string> = {};
  ridGenerator.getParameterRidAndIds().forEach((biMap, _actionApiName) => {
    Array.from(biMap.entries()).forEach(([readableId, ridAndId]) => {
      actionParameterMappings[ridAndId.rid] =
        ridGenerator.toBlockInternalId(readableId);
    });
  });

  // Action parameter IDs: ActionTypeRid -> (ParameterId -> BlockInternalId)
  const actionParameterIdMappings: Record<string, Record<string, string>> = {};
  Array.from(ridGenerator.getActionTypeRids().inverse().entries()).forEach(
    ([actionTypeRid, actionReadableId]) => {
      // Extract action type API name from readable ID
      const actionTypeApiName = actionReadableId.replace(/^action-type-/u, "");
      const paramBiMap = ridGenerator
        .getParameterRidAndIds()
        .get(actionTypeApiName);
      if (paramBiMap) {
        const paramMap: Record<string, string> = {};
        Array.from(paramBiMap.entries()).forEach(
          ([paramReadableId, ridAndId]) => {
            paramMap[ridAndId.id] =
              ridGenerator.toBlockInternalId(paramReadableId);
          },
        );
        actionParameterIdMappings[actionTypeRid] = paramMap;
      }
    },
  );

  // Group IDs: GroupId -> BlockInternalId
  const groupMappings = Object.fromEntries(
    Array.from(ridGenerator.getGroupIds().inverse().entries()).map(
      ([groupId, readableId]) => [
        groupId,
        ridGenerator.toBlockInternalId(readableId),
      ],
    ),
  );

  // Value types: ValueTypeRid -> (ValueTypeVersionId -> BlockInternalId)
  const valueTypeMappings: Record<string, Record<string, string>> = {};
  ridGenerator
    .getConsumedValueTypeReferences()
    .asMap()
    .forEach((valueTypeRef, readableId) => {
      if (!valueTypeMappings[valueTypeRef.rid]) {
        valueTypeMappings[valueTypeRef.rid] = {};
      }
      valueTypeMappings[valueTypeRef.rid][valueTypeRef.versionId] =
        ridGenerator.toBlockInternalId(readableId);
    });

  const markingEntries: Array<{
    markingId: string;
    markingType: "CBAC" | "MANDATORY";
  }> = [];
  Object.values(objectTypes).forEach((objectType) => {
    objectType.datasources.forEach((datasource) => {
      datasource.dataSecurity?.classificationConstraint?.markings.forEach(
        (markingId) => {
          markingEntries.push({ markingId, markingType: "CBAC" });
        },
      );
      datasource.dataSecurity?.markingConstraint?.markingIds.forEach(
        (markingId) => {
          markingEntries.push({ markingId, markingType: "MANDATORY" });
        },
      );
    });
  });

  // known markings are indexed by marking set, so one marking registered under both types breaks installation.
  const declaredMarkingTypes = new Map<string, MarkingType>();
  const declareMarkingType = (markingId: string, markingType: MarkingType) => {
    const declaredMarkingType = declaredMarkingTypes.get(markingId);
    if (
      declaredMarkingType !== undefined &&
      declaredMarkingType !== markingType
    ) {
      throw new Error(
        `Marking "${markingId}" is declared as both ${declaredMarkingType} and ${markingType}.` +
          " A marking must have the same marking type everywhere in the ontology.",
      );
    }
    declaredMarkingTypes.set(markingId, markingType);
  };

  // Deduplicate and build mapping
  const markingsMappings: Record<string, string[]> = {};
  const seenMarkings = new Set<string>();
  markingEntries.forEach(({ markingId, markingType }) => {
    declareMarkingType(markingId, markingType);
    const key = `${markingId}-${markingType}`;
    if (seenMarkings.has(key)) return;
    seenMarkings.add(key);
    const readableId = ReadableIdGenerator.getForMarking(
      markingId,
      markingType,
    );
    const blockInternalId = ridGenerator.toBlockInternalId(readableId);
    markingsMappings[blockInternalId] = [markingId];
  });

  for (const [
    readableId,
    { markingIds, markingType },
  ] of getPropertySecurityGroupMarkingSets(ontology)) {
    markingIds.forEach((markingId) =>
      declareMarkingType(markingId, markingType),
    );
    markingsMappings[ridGenerator.toBlockInternalId(readableId)] = markingIds;
  }

  // Unlike PSG markings, the installer resolves each media set's assumed markings through one input, even when they mix marking types.
  for (const object of Object.values(
    ontology[OntologyEntityTypeEnum.OBJECT_TYPE],
  )) {
    for (const property of object.properties ?? []) {
      const markings = property.backingMediaSetMarkings ?? {};
      if (Object.keys(markings).length > 0) {
        Object.entries(markings).forEach(([markingId, markingType]) =>
          declareMarkingType(markingId, markingType),
        );

        const { readableId, placeholderMarkings } =
          getMediaSetMarkings(markings);
        markingsMappings[ridGenerator.toBlockInternalId(readableId)] =
          placeholderMarkings;
      }
    }
  }

  return {
    actionParameterIds: actionParameterIdMappings,
    actionParameters: actionParameterMappings,
    actionTypes: actionTypeMappings,
    datasourceColumns,
    datasources: backingDatasourceMappings,
    filesDatasources: filesDatasourceMappings,
    functions: {},
    geotimeSeriesSyncs,
    groupIds: groupMappings,
    interfaceActionTypeConstraints: interfaceActionTypeConstraintMappings,
    interfaceLinkTypes: interfaceLinkMappings,
    interfaceParameterConstraints: interfaceParameterConstraintMappings,
    interfacePropertyTypes: interfacePropertyMappings,
    interfaceTypes: interfaceMappings,
    interfaceTypeSchemaTransitions: interfaceSchemaTransitionMappings,
    linkTypeIds,
    linkTypes: linkTypeRids,
    markings: markingsMappings,
    objectTypeIds,
    objectTypes: objectTypeRids,
    objectPropertyTypeIdsToRids,
    propertyTypeIds,
    propertyTypes: propertyRids,
    sharedPropertyTypes: sharedPropertyMappings,
    shapeIdForOntologyAllowSchemaMigrations: ridGenerator.toBlockInternalId(
      MIGRATION_SHAPE_READABLE_ID,
    ),
    shapeIdForOntologySchemaMigrationInputs: ridGenerator.toBlockInternalId(
      ReadableIdGenerator.getForSchemaMigrationInputs(),
    ),
    shapeIdForInstallPrefix: null,
    structFieldRidsToApiNames,
    timeSeriesSyncs,
    valueTypes: valueTypeMappings,
    webhooks: {},
    workshopModules: {},
  };
}

/**
 * Port of Java's OntologyAsCodeBlockGenerator.getInterfacePropertyMappings().
 */
function getInterfacePropertyMappings(
  interfaces: Record<string, InterfaceTypeBlockDataV2>,
  ridGenerator: OntologyRidGenerator,
): Record<string, string> {
  const multiInterfaceSptApiNames = getMultiInterfaceSptApiNames(interfaces);
  const mappings: Record<string, string> = {};
  for (const interfaceBlock of Object.values(interfaces)) {
    const iface = interfaceBlock.interfaceType;
    for (const [iptRid, property] of Object.entries(iface.propertiesV3)) {
      let readableId;
      if (property.type === "interfaceDefinedPropertyType") {
        readableId = ReadableIdGenerator.getForInterfaceProperty(
          iface.apiName,
          property.interfaceDefinedPropertyType.apiName,
        );
      } else {
        const sptApiName =
          property.sharedPropertyBasedPropertyType.sharedPropertyType.apiName;
        readableId = multiInterfaceSptApiNames.has(sptApiName)
          ? ReadableIdGenerator.getForSptBackedInterfaceProperty(sptApiName)
          : ReadableIdGenerator.getForSptBackedInterfaceProperty(
              iface.apiName,
              sptApiName,
            );
      }
      mappings[iptRid] = ridGenerator.toBlockInternalId(readableId);
    }
  }
  return mappings;
}

/**
 * Port of Java's OntologyAsCodeBlockGenerator.getImportedInterfacePropertyMappings().
 */
function getImportedInterfacePropertyMappings(
  importedOntologies: OntologyDefinition[],
  ridGenerator: OntologyRidGenerator,
): Record<string, string> {
  const mappings: Record<string, string> = {};
  for (const ontology of importedOntologies) {
    for (const [interfaceApiName, interfaceType] of Object.entries(
      ontology[OntologyEntityTypeEnum.INTERFACE_TYPE],
    )) {
      for (const [propertyApiName, property] of Object.entries(
        interfaceType.propertiesV3,
      )) {
        if (isInterfaceSharedPropertyType(property)) continue;
        const readableId = ReadableIdGenerator.getForInterfaceProperty(
          interfaceApiName,
          propertyApiName,
        );
        const interfacePropertyTypeRid =
          ridGenerator.generateInterfacePropertyTypeRid(
            propertyApiName,
            interfaceApiName,
          );
        mappings[interfacePropertyTypeRid] =
          ridGenerator.toBlockInternalId(readableId);
      }
    }
  }
  return mappings;
}
