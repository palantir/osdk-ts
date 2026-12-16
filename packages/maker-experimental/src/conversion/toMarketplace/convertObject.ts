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
  DerivedPropertiesDefinition,
  DerivedPropertyAggregation as DerivedPropertyAggregationWire,
  EditsHistory,
  ImplementingActionType,
  ImplementingLinkType,
  MarketplaceObjectTypeEntityMetadata,
  ObjectTypeBlockDataV2,
  ObjectTypeDatasource,
  ObjectTypeDatasourceDefinition,
  PropertyType,
} from "@osdk/client.unstable";
import type {
  DerivedPropertyAggregation,
  EditsHistoryConfig,
  EntityStableId,
  InterfacePropertyType,
  InterfaceType,
  LinkType,
  ObjectPropertyType,
  ObjectType,
  ObjectTypeDatasourceDefinition_derived,
} from "@osdk/maker";
import {
  asEntityStableId,
  cleanAndValidateLinkTypeId,
  convertObjectStatus,
  getOntologyDefinition,
  isExotic,
  isInterfaceSharedPropertyType,
  OntologyEntityTypeEnum,
  resolveDerivedPropertyLinks,
  withoutNamespace,
} from "@osdk/maker";
import invariant from "tiny-invariant";

import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { getMediaSetMarkings } from "../../util/mediaSetMarkings.js";
import { buildDatasource } from "./convertActionHelpers.js";
import {
  convertDatasourceDefinition,
  convertDatasourceForEdge,
} from "./convertDatasourceDefinition.js";
import { convertObjectPropertyType } from "./convertObjectPropertyType.js";

type EditsResolutionStrategies = NonNullable<
  MarketplaceObjectTypeEntityMetadata["editsResolutionStrategies"]
>;

/**
 * Maps the selected side of a concrete link type to its wire representation.
 * The side identifies where traversal of the implemented interface link begins.
 */
function convertImplementingLinkTypeSide(
  linkType: LinkType,
  sideApiName: string,
): ImplementingLinkType["startingFromLinkTypeSide"] {
  if ("one" in linkType) {
    if (sideApiName === linkType.one.metadata.apiName) {
      return {
        type: "oneToManyLinkTypeSide",
        oneToManyLinkTypeSide: "ONE_SIDE",
      };
    }
    if (sideApiName === linkType.toMany.metadata.apiName) {
      return {
        type: "oneToManyLinkTypeSide",
        oneToManyLinkTypeSide: "MANY_SIDE",
      };
    }
  } else if ("intermediaryObjectType" in linkType) {
    if (sideApiName === linkType.many.metadata.apiName) {
      return {
        type: "intermediaryLinkTypeSide",
        intermediaryLinkTypeSide: "A_SIDE",
      };
    }
    if (sideApiName === linkType.toMany.metadata.apiName) {
      return {
        type: "intermediaryLinkTypeSide",
        intermediaryLinkTypeSide: "B_SIDE",
      };
    }
  } else {
    if (sideApiName === linkType.many.metadata.apiName) {
      return {
        type: "manyToManyLinkTypeSide",
        manyToManyLinkTypeSide: "A_SIDE",
      };
    }
    if (sideApiName === linkType.toMany.metadata.apiName) {
      return {
        type: "manyToManyLinkTypeSide",
        manyToManyLinkTypeSide: "B_SIDE",
      };
    }
  }
  throw new Error(
    `Interface link implementation references link side "${sideApiName}" ` +
      `which does not exist on link type "${linkType.apiName}".`,
  );
}

export function convertObject(
  objectType: ObjectType,
  ridGenerator: OntologyRidGenerator,
  packageForEdge = false,
): ObjectTypeBlockDataV2 {
  const objectStableId = objectType.id;
  const propertyStableId = (propApiName: string): EntityStableId =>
    objectType.properties?.find((p) => p.apiName === propApiName)?.id ??
    asEntityStableId(propApiName);

  const { derivedDatasources, derivedPropertyNames } =
    extractDerivedDatasources(objectType, ridGenerator);

  const propertyDatasources: ObjectTypeDatasource[] = (
    objectType.properties ?? []
  )
    .filter((prop) => !derivedPropertyNames.includes(prop.apiName))
    .flatMap((prop) =>
      extractPropertyDatasource(
        prop,
        objectType.apiName,
        ridGenerator,
        objectStableId,
      ),
    );

  const mediaDatasources = (objectType.referenceSources ?? []).flatMap(
    ({ mediaSet }) => {
      const properties = (objectType.properties ?? []).filter((property) =>
        property.reference?.sources.some(
          (source) => source.apiName === mediaSet.apiName,
        ),
      );
      if (properties.length === 0) return [];
      return [
        buildDatasource(
          `${objectType.apiName}.media.${mediaSet.apiName}`,
          {
            type: "mediaSetView",
            mediaSetView: {
              assumedMarkings: [],
              clearOnDeleteProperties: [],
              mediaSetViewLocator: ridGenerator.generateMediaSetViewLocator(
                mediaSet.apiName,
              ),
              properties: properties.map((property) =>
                ridGenerator.generatePropertyRid(property.id, objectStableId),
              ),
              uploadProperties: properties
                .filter(
                  (property) =>
                    property.reference?.uploadDestination?.apiName ===
                    mediaSet.apiName,
                )
                .map((property) =>
                  ridGenerator.generatePropertyRid(property.id, objectStableId),
                ),
            },
          },
          ridGenerator,
        ),
      ];
    },
  );
  propertyDatasources.push(...mediaDatasources);

  const classificationGroupMarkingNames = extractMarkingGroups(
    objectType.properties ?? [],
    "CBAC",
  );

  const mandatoryMarkingNames = extractMarkingGroups(
    objectType.properties ?? [],
    "MANDATORY",
  );

  const classificationInputGroup =
    classificationGroupMarkingNames.length > 0
      ? classificationGroupMarkingNames.reduce((l, r) => l + "/" + r)
      : undefined;

  const mandatoryInputGroup =
    mandatoryMarkingNames.length > 0
      ? mandatoryMarkingNames.reduce((l, r) => l + "/" + r)
      : undefined;

  // Derived datasources are emitted separately; omission uses the default dataset.
  const baseDatasource = objectType.datasources?.find(
    (ds) => ds.type !== "derived",
  );
  const objectDatasource = buildDatasource(
    objectType.apiName,
    convertDatasourceDefinition(
      objectType,
      (objectType.properties ?? []).filter(
        (prop) => !derivedPropertyNames.includes(prop.apiName),
      ),
      ridGenerator,
      baseDatasource,
    ),
    ridGenerator,
    classificationInputGroup,
    mandatoryInputGroup,
    baseDatasource?.markingConstraints,
  );
  const editsResolutionStrategies: EditsResolutionStrategies = {
    strategies: {},
  };
  if (
    baseDatasource?.type !== "stream" &&
    baseDatasource?.conflictResolution?.type === "mostRecentValue"
  ) {
    editsResolutionStrategies.strategies[objectDatasource.rid] = {
      type: "timestampProperty",
      timestampProperty: {
        timestampPropertyRid: ridGenerator.generatePropertyRid(
          propertyStableId(
            baseDatasource.conflictResolution.timestampPropertyApiName,
          ),
          objectStableId,
        ),
      },
    };
  }

  const implementations = objectType.implementsInterfaces ?? [];

  const objectTypeRid = ridGenerator.generateRidForObjectType(objectStableId);

  // Convert propertyTypes to use RIDs as keys
  const propertyTypesWithRids = Object.fromEntries(
    objectType.properties?.map<[string, PropertyType]>((val) => {
      const convertedProp = convertObjectPropertyType(
        val,
        objectStableId,
        ridGenerator,
      );
      return [convertedProp.rid, convertedProp];
    }) ?? [],
  );

  const titlePropertyRid = ridGenerator.generatePropertyRid(
    propertyStableId(objectType.titlePropertyApiName),
    objectStableId,
  );

  return {
    objectType: {
      displayMetadata: {
        description: objectType.description,
        displayName: objectType.displayName,
        groupDisplayName: undefined,
        icon: {
          type: "blueprint",
          blueprint: objectType.icon ?? { locator: "cube", color: "#2D72D2" },
        },
        pluralDisplayName: objectType.pluralDisplayName,
        visibility: objectType.visibility ?? "NORMAL",
      },
      primaryKeys: [
        ridGenerator.generatePropertyRid(
          propertyStableId(objectType.primaryKeyPropertyApiName),
          objectStableId,
        ),
      ],
      propertyTypes: propertyTypesWithRids,
      titlePropertyTypeRid: titlePropertyRid,
      apiName: objectType.apiName,
      rid: objectTypeRid,
      id: ridGenerator.generateObjectTypeId(objectStableId),
      status: convertObjectStatus(objectType.status),
      redacted: false,
      implementsInterfaces: implementations.map((impl) =>
        ridGenerator.generateRidForInterface(impl.implements.id),
      ),
      implementsInterfaces2: implementations.map((impl) => {
        const allParents = flattenInterface(impl.implements, new Set());
        return {
          interfaceTypeRid: ridGenerator.generateRidForInterface(
            impl.implements.id,
          ),
          interfaceTypeApiName: impl.implements.apiName,
          links: {},
          linksV2: Object.fromEntries(
            Object.entries(impl.linkImplementations ?? {}).map(
              ([interfaceLinkApiName, implementingLinks]) => {
                const sourceInterface =
                  allParents.find((parentInterface) =>
                    (parentInterface.links ?? []).some(
                      (link) => link.metadata.apiName === interfaceLinkApiName,
                    ),
                  ) ?? impl.implements;
                return [
                  ridGenerator.generateRidForInterfaceLinkType(
                    interfaceLinkApiName,
                    sourceInterface.id,
                  ),
                  implementingLinks.map((implementingLink) => {
                    const linkType =
                      getOntologyDefinition()[OntologyEntityTypeEnum.LINK_TYPE][
                        implementingLink.linkTypeApiName
                      ];
                    invariant(
                      linkType !== undefined,
                      `Interface link implementation references link type "${implementingLink.linkTypeApiName}" which is not defined.`,
                    );
                    return {
                      linkTypeRid: ridGenerator.generateRidForLinkType(
                        linkType.id,
                      ),
                      startingFromLinkTypeSide: convertImplementingLinkTypeSide(
                        linkType,
                        implementingLink.sideApiName,
                      ),
                    };
                  }),
                ];
              },
            ),
          ),
          propertiesV2: Object.fromEntries(
            impl.propertyMapping.map((mappings) => {
              const resolvedProperty = resolveInterfaceProperty(
                allParents,
                mappings.interfaceProperty,
              );
              invariant(
                resolvedProperty !== undefined,
                `Interface property '${mappings.interfaceProperty}' not found on interface '${impl.implements.apiName}'`,
              );
              const interfacePropertyTypeRid = isInterfaceSharedPropertyType(
                resolvedProperty.property,
              )
                ? ridGenerator.generateIptRidFromSptRid(
                    ridGenerator.generateSptRid(
                      resolvedProperty.property.sharedPropertyType.id,
                    ),
                  )
                : ridGenerator.generateInterfacePropertyTypeRid(
                    resolvedProperty.property.id,
                    resolvedProperty.interfaceType.id,
                  );
              return [
                interfacePropertyTypeRid,
                {
                  type: "propertyTypeRid",
                  propertyTypeRid: ridGenerator.generatePropertyRid(
                    propertyStableId(mappings.mapsTo),
                    objectStableId,
                  ),
                },
              ];
            }),
          ),
          properties: {},
          actionTypes: Object.fromEntries(
            Object.entries(impl.actionTypeImplementations ?? {}).map(
              ([constraintApiName, implementation]) => {
                const sourceInterface =
                  allParents.find((parentInterface) =>
                    (parentInterface.actionTypeConstraints ?? []).some(
                      (constraint) =>
                        constraint.metadata.apiName === constraintApiName,
                    ),
                  ) ?? impl.implements;
                return [
                  ridGenerator.generateRidForInterfaceActionTypeConstraint(
                    constraintApiName,
                    sourceInterface.id,
                  ),
                  convertImplementingActionType(
                    constraintApiName,
                    sourceInterface,
                    implementation.actionTypeApiName,
                    implementation.parameterMapping ?? {},
                    ridGenerator,
                  ),
                ];
              },
            ),
          ),
        };
      }),
      allImplementsInterfaces: {},
      traits: { workflowObjectTypeTraits: {} },
      typeGroups: [],
    },
    datasources: [
      ...propertyDatasources,
      ...derivedDatasources,
      objectDatasource,
    ],
    // Property and derived datasources already work on edge.
    ...(packageForEdge
      ? {
          mappedEdgeOnlyDatasources: [
            convertDatasourceForEdge(objectDatasource, objectType.apiName),
          ],
        }
      : {}),
    entityMetadata: buildEntityMetadata(
      objectType,
      ridGenerator,
      editsResolutionStrategies,
    ),
    propertySecurityGroupPackagingVersion: { type: "v2", v2: {} },
    schemaMigrations: undefined,
    writebackDatasets: [],
  } as ObjectTypeBlockDataV2;
}

function convertImplementingActionType(
  constraintApiName: string,
  sourceInterface: InterfaceType,
  actionTypeApiName: string,
  parameterMapping: Record<string, string>,
  ridGenerator: OntologyRidGenerator,
): ImplementingActionType {
  const actionTypeId =
    ridGenerator.resolveActionTypeId?.(actionTypeApiName) ?? actionTypeApiName;
  return {
    actionTypeRid: ridGenerator.generateRidForActionType(actionTypeId),
    parameters: Object.fromEntries(
      Object.entries(parameterMapping).map(
        ([constraintParameterApiName, actionParameterId]) => [
          ridGenerator.generateRidForInterfaceParameterConstraint(
            constraintApiName,
            sourceInterface.id,
            constraintParameterApiName,
          ),
          ridGenerator.generateRidForParameter(actionTypeId, actionParameterId),
        ],
      ),
    ),
  };
}

function resolveInterfaceProperty(
  interfaceTypes: InterfaceType[],
  mappedApiName: string,
):
  | {
      apiName: string;
      interfaceType: InterfaceType;
      property: InterfacePropertyType;
    }
  | undefined {
  const properties = interfaceTypes.flatMap((interfaceType) =>
    Object.entries(interfaceType.propertiesV3).map(([apiName, property]) => ({
      apiName,
      interfaceType,
      property,
      mappedApiName: isInterfaceSharedPropertyType(property)
        ? property.sharedPropertyType.apiName
        : apiName,
    })),
  );
  const resolvedProperty =
    properties.find((property) => property.mappedApiName === mappedApiName) ??
    properties.find(
      (property) =>
        withoutNamespace(property.mappedApiName) ===
        withoutNamespace(mappedApiName),
    );
  if (resolvedProperty === undefined) {
    return undefined;
  }
  return {
    apiName: resolvedProperty.apiName,
    interfaceType: resolvedProperty.interfaceType,
    property: resolvedProperty.property,
  };
}

/**
 * Extracts the distinct marking group names of a specific type from object
 * properties, in first-seen order. Properties that share a group share one
 * datasource marking input.
 */
export function extractMarkingGroups(
  properties: ObjectPropertyType[],
  markingType: "CBAC" | "MANDATORY",
): string[] {
  return [
    ...new Set(
      properties
        .map((prop) => {
          if (
            typeof prop.type === "object" &&
            prop.type.type === "marking" &&
            prop.type.markingType === markingType
          ) {
            return prop.type.markingInputGroupName;
          }
          return undefined;
        })
        .filter((val): val is string => val !== undefined),
    ),
  ];
}
export function extractPropertyDatasource(
  property: ObjectPropertyType,
  objectTypeApiName: string,
  ridGenerator: OntologyRidGenerator,
  objectTypeId: EntityStableId = asEntityStableId(objectTypeApiName),
): ObjectTypeDatasource[] {
  if (!isExotic(property.type)) {
    return [];
  }
  const identifier = objectTypeApiName + "." + property.apiName;
  switch (property.type as string) {
    case "geotimeSeries":
      const geotimeDefinition: ObjectTypeDatasourceDefinition = {
        type: "geotimeSeries",
        geotimeSeries: {
          geotimeSeriesIntegrationRid:
            ridGenerator.generateRidForGeotimeSeriesIntegration(identifier),
          properties: [
            ridGenerator.generatePropertyRid(property.id, objectTypeId),
          ],
        },
      };
      return [
        buildDatasource(property.apiName, geotimeDefinition, ridGenerator),
      ];
    case "mediaReference":
      if (property.reference !== undefined) return [];
      const propertyRid = ridGenerator.generatePropertyRid(
        property.id,
        objectTypeId,
      );
      const mediaSetDefinition: ObjectTypeDatasourceDefinition = {
        type: "mediaSetView",
        mediaSetView: {
          assumedMarkings: getMediaSetMarkings(
            property.backingMediaSetMarkings ?? {},
          ).placeholderMarkings,
          clearOnDeleteProperties: [],
          mediaSetViewLocator:
            ridGenerator.generateMediaSetViewLocator(identifier),
          properties: [propertyRid],
          uploadProperties: property.includeEmptyBackingMediaSet
            ? [propertyRid]
            : [],
        },
      };
      return [
        buildDatasource(property.apiName, mediaSetDefinition, ridGenerator),
      ];
    default:
      return [];
  }
}

function extractDerivedDatasources(
  objectType: ObjectType,
  ridGenerator: OntologyRidGenerator,
): {
  derivedDatasources: ObjectTypeDatasource[];
  derivedPropertyNames: string[];
} {
  const inputDerivedDatasources = (objectType.datasources ?? []).filter(
    (ds) => ds.type === "derived",
  );
  const propertyApiNames = new Set(
    (objectType.properties ?? []).map((prop) => prop.apiName),
  );
  inputDerivedDatasources.forEach((ds) =>
    Object.keys(ds.propertyMapping).forEach((prop) =>
      invariant(
        propertyApiNames.has(prop),
        `Property '${prop}' used in derived datasource for object '${objectType.apiName}' is not defined.`,
      ),
    ),
  );
  const derivedDatasources = inputDerivedDatasources.map((ds, i) =>
    buildDerivedDatasource(ds, i, objectType.apiName, ridGenerator),
  );
  const derivedPropertyNames = inputDerivedDatasources.flatMap((ds) =>
    Object.keys(ds.propertyMapping),
  );
  return { derivedDatasources, derivedPropertyNames };
}

function buildDerivedDatasource(
  datasource: ObjectTypeDatasourceDefinition_derived,
  index: number,
  objectTypeApiName: string,
  ridGenerator: OntologyRidGenerator,
): ObjectTypeDatasource {
  const { steps, targetObjectApiName } = resolveDerivedPropertyLinks(
    objectTypeApiName,
    datasource.linkDefinition,
  );

  const linkDefinition = {
    type: "multiHopLink" as const,
    multiHopLink: {
      steps: steps.map((step) => ({
        type: "searchAround" as const,
        searchAround: {
          linkTypeIdentifier: {
            type: "linkType" as const,
            linkType: ridGenerator.generateRidForLinkType(step.linkType.id),
          },
          linkTypeSide: step.side,
        },
      })),
    },
  };

  const sourceObjectId =
    ridGenerator.resolveObjectTypeId?.(objectTypeApiName) ?? objectTypeApiName;
  const targetObjectId =
    ridGenerator.resolveObjectTypeId?.(targetObjectApiName) ??
    targetObjectApiName;

  const isLinkedProperties =
    typeof Object.values(datasource.propertyMapping)[0] === "string";
  const derivedDefinition: DerivedPropertiesDefinition = isLinkedProperties
    ? {
        type: "linkedProperties",
        linkedProperties: {
          linkDefinition,
          propertyTypeMapping: Object.fromEntries(
            Object.entries(datasource.propertyMapping).map(
              ([sourceProp, targetProp]) => [
                ridGenerator.generatePropertyRid(
                  ridGenerator.resolvePropertyId?.(
                    objectTypeApiName,
                    sourceProp,
                  ) ?? sourceProp,
                  sourceObjectId,
                ),
                {
                  type: "propertyType" as const,
                  propertyType: ridGenerator.generatePropertyRid(
                    ridGenerator.resolvePropertyId?.(
                      targetObjectApiName,
                      targetProp,
                    ) ?? targetProp,
                    targetObjectId,
                  ),
                },
              ],
            ),
          ),
        },
      }
    : {
        type: "aggregatedProperties",
        aggregatedProperties: {
          linkDefinition,
          propertyTypeMapping: Object.fromEntries(
            Object.entries(datasource.propertyMapping).map(
              ([sourceProp, agg]) => [
                ridGenerator.generatePropertyRid(
                  ridGenerator.resolvePropertyId?.(
                    objectTypeApiName,
                    sourceProp,
                  ) ?? sourceProp,
                  sourceObjectId,
                ),
                buildAggregation(
                  agg,
                  targetObjectApiName,
                  targetObjectId,
                  ridGenerator,
                ),
              ],
            ),
          ),
        },
      };
  const fullDefinition: ObjectTypeDatasourceDefinition = {
    type: "derived",
    derived: {
      definition: derivedDefinition,
    },
  };
  return buildDatasource(
    objectTypeApiName + ".derived." + index.toString(),
    fullDefinition,
    ridGenerator,
  );
}

function buildAggregation(
  agg: DerivedPropertyAggregation,
  targetObjectApiName: string,
  targetObjectId: EntityStableId,
  ridGenerator: OntologyRidGenerator,
): DerivedPropertyAggregationWire {
  if (agg.type === "count") {
    return { type: "count", count: {} };
  }
  const property = {
    type: "propertyType" as const,
    propertyType: ridGenerator.generatePropertyRid(
      ridGenerator.resolvePropertyId?.(targetObjectApiName, agg.property) ??
        agg.property,
      targetObjectId,
    ),
  };
  switch (agg.type) {
    case "avg":
      return { type: "avg", avg: property };
    case "sum":
      return { type: "sum", sum: property };
    case "min":
      return { type: "min", min: property };
    case "max":
      return { type: "max", max: property };
    case "approximateCardinality":
      return {
        type: "approximateCardinality",
        approximateCardinality: property,
      };
    case "exactCardinality":
      return { type: "exactCardinality", exactCardinality: property };
    case "collectList":
      return {
        type: "collectList",
        collectList: { linkedProperty: property, limit: agg.limit },
      };
    case "collectSet":
      return {
        type: "collectSet",
        collectSet: { linkedProperty: property, limit: agg.limit },
      };
  }
}

/**
 * Build entity metadata with fields that match Java's output.
 * Some fields (highbury, editsResolutionStrategies, propertySecurityGroupPackagingVersion)
 * aren't in the TS type definitions yet but are required by the Java converter output.
 */
function buildEntityMetadata(
  objectType: ObjectType,
  ridGenerator: OntologyRidGenerator,
  editsResolutionStrategies: EditsResolutionStrategies,
): MarketplaceObjectTypeEntityMetadata {
  const metadata = {
    arePatchesEnabled: objectType.editsEnabled ?? false,
    aliases: objectType.aliases ?? [],
    diffEdits: false,
    entityConfig: {
      objectDbTypeConfigs: {
        highbury: {
          objectDbConfigs: {
            "ri.highbury.main.cluster.1": { configValue: "{}" },
          },
        },
      },
    },
    editsResolutionStrategies,
    targetStorageBackend: { type: "objectStorageV2", objectStorageV2: {} },
    editsHistory: convertEditsHistory(
      ridGenerator,
      objectType.apiName,
      objectType.editsHistoryConfig,
    ),
    ...(objectType.interfaceActionsEnabled === undefined
      ? {}
      : {
          interfaceSettings: {
            enableInterfaceActions: objectType.interfaceActionsEnabled
              ? { type: "enabled", enabled: {} }
              : { type: "disabled", disabled: {} },
          },
        }),
  };
  return metadata as MarketplaceObjectTypeEntityMetadata;
}

function convertEditsHistory(
  ridGenerator: OntologyRidGenerator,
  apiName: string,
  config?: EditsHistoryConfig,
): EditsHistory | undefined {
  if (config) {
    return config.enabled
      ? {
          type: "config",
          config: {
            store: ridGenerator.generateRidForObjectType(
              ridGenerator.resolveObjectTypeId?.(apiName) ?? apiName,
            ),
            storeAllPreviousProperties: config.storeAllPreviousProperties,
          },
        }
      : {
          type: "none",
          none: {},
        };
  }
  return undefined;
}

export function flattenInterface(
  interfaceType: InterfaceType,
  seen: Set<string>,
): Array<InterfaceType> {
  if (seen.has(interfaceType.apiName)) {
    return [];
  }
  seen.add(interfaceType.apiName);
  if (interfaceType.extendsInterfaces.length === 0) {
    return [interfaceType];
  }
  const parents = interfaceType.extendsInterfaces.flatMap((parent) =>
    flattenInterface(parent, seen),
  );
  return [interfaceType, ...parents];
}
