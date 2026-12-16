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
  ActionType,
  IntermediaryLinkDefinition,
  ManyToManyLinkDefinition,
  ObjectTypeRid,
  OntologyBlockDataV2,
} from "@osdk/client.unstable";
import type {
  ActionTypeIdentifier,
  ActionTypeParameterShape,
  ActionTypeRid,
  ActionTypeShape,
  BaseParameterType,
  InterfaceActionTypeConstraintShape,
  InterfaceLinkTypeInputShape,
  InterfaceParameterConstraintRid,
  InterfaceParameterConstraintShape,
  InterfacePropertyTypeInputShape,
  InterfaceTypeInputShape,
  InputEntityIdentifier,
  InputPreset,
  InputShapeResolver,
  LinkTypeInputShape,
  LinkTypeIntermediaryShape,
  LinkTypeManyToManyInputShape,
  LinkTypeOneToManyShape,
  LocalizedTitleAndDescription,
  ObjectTypeInputShape,
  PropertyInputShape,
  ResolvedBlockSetInputShape,
  ResolvedSharedPropertyTypeShape,
  SharedPropertyTypeInputShape,
} from "@osdk/client.unstable/api";
import type { OntologyFullMetadata } from "@osdk/foundry.ontologies";
import { withoutNamespace } from "@osdk/maker";

import type {
  BlockShapes,
  OntologyRidGenerator,
  ReadableId,
  ShapeSpec,
} from "../../../util/generateRid.js";
import {
  requireParameterReadableId,
  requireReadableId,
} from "../../../util/generateRid.js";
import { typeToMarketplaceObjectPropertyType } from "../typeVisitors.js";
import {
  convertParameterConstraintTypeReferencesToShape,
  extractValueTypeInputShapeIfPresent,
} from "./IrShapeExtractor.js";

interface ImportedBlockShapes extends BlockShapes {
  inputPresets: Map<ReadableId, InputPreset>;
  /** Source identities of the external imports among `inputShapes`. */
  shapeSpecInputs: Map<ReadableId, InputEntityIdentifier>;
}

interface ImportedShapes extends BlockShapes {
  inputPresets: Map<ReadableId, InputPreset>;
  /** External imports by their source identities in the imports file. Set only with `isImportsV1`. */
  shapeSpec?: ShapeSpec;
}

export type LinkTypeIdsByApiName = Readonly<Record<string, string>>;

export interface ExternalImportedOntologyMetadata extends OntologyFullMetadata {
  actionTypeVersionsByRid?: Readonly<Record<string, string>>;
  linkTypeIdsByRid?: Readonly<Record<string, string>>;
  objectTypeIdsByRid?: Readonly<Record<string, string>>;
  resolvedShapePresetEntityRids?: ReadonlyArray<string>;
}

type GatewaySharedPropertyType =
  ExternalImportedOntologyMetadata["sharedPropertyTypes"][string];

function isResolvedShapePresetEligible(
  metadata: ExternalImportedOntologyMetadata | undefined,
  rid: string,
): boolean {
  return metadata?.resolvedShapePresetEntityRids?.includes(rid) ?? false;
}

function getGatewaySharedPropertyType(
  metadata: ExternalImportedOntologyMetadata | undefined,
  apiName: string,
): GatewaySharedPropertyType | undefined {
  const direct = metadata?.sharedPropertyTypes[apiName];
  if (direct !== undefined) {
    return direct;
  }
  for (const interfaceType of Object.values(metadata?.interfaceTypes ?? {})) {
    const legacy = Object.values(interfaceType.properties).find(
      (property) => property.apiName === apiName,
    );
    if (legacy !== undefined) {
      return legacy;
    }
    const property = Object.values(interfaceType.propertiesV2).find(
      (candidate) =>
        candidate.type === "interfaceSharedPropertyType" &&
        candidate.apiName === apiName,
    );
    if (property?.type === "interfaceSharedPropertyType") {
      return property;
    }
  }
  return undefined;
}

function createLocalizedAbout(
  fallbackTitle: string,
  fallbackDescription: string = "",
): LocalizedTitleAndDescription {
  return {
    fallbackTitle,
    fallbackDescription,
    localizedTitle: {},
    localizedDescription: {},
  };
}

/**
 * Extracts INPUT shapes from imported ontology block data.
 * Each imported entity becomes an input shape so the marketplace can wire it
 * from the block that originally defined it.
 *
 * With `isImportsV1` (a schemaVersion 1 imports.json), entities from `externalImportedMetadata`
 * are instead declared in `shapeSpec` by their source RIDs, so Foundry CLI can derive their
 * shapes and presets from the source entities. As-code imports keep their input shapes.
 */
export function getImportedShapes(
  importedBlockData: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
  localOutputShapes: BlockShapes["outputShapes"],
  linkTypeIdsByApiName: LinkTypeIdsByApiName = {},
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
  isImportsV1: boolean = false,
): ImportedShapes {
  const blockShapes: ImportedBlockShapes = {
    inputShapes: new Map(),
    inputPresets: new Map(),
    outputShapes: new Map(),
    inputShapeMetadata: new Map(),
    inputMappings: [],
    shapeSpecInputs: new Map(),
  };

  extractImportedObjectTypes(
    importedBlockData,
    ridGenerator,
    blockShapes,
    externalImportedMetadata,
  );
  extractImportedLinkTypes(
    importedBlockData,
    ridGenerator,
    blockShapes,
    linkTypeIdsByApiName,
  );
  extractImportedInterfaceTypes(
    importedBlockData,
    ridGenerator,
    blockShapes,
    localOutputShapes,
    externalImportedMetadata,
  );
  extractImportedSharedPropertyTypes(
    importedBlockData,
    ridGenerator,
    blockShapes,
    externalImportedMetadata,
  );
  extractImportedActionTypes(
    importedBlockData,
    ridGenerator,
    blockShapes,
    externalImportedMetadata,
  );

  const { shapeSpecInputs, ...shapes } = blockShapes;
  if (isImportsV1) {
    // Foundry CLI owns presets for v1 imports files, and rejects inputs also declared in the spec.
    return {
      ...shapes,
      inputShapes: new Map(
        Array.from(shapes.inputShapes).filter(
          ([id]) => !shapeSpecInputs.has(id),
        ),
      ),
      inputShapeMetadata: new Map(
        Array.from(shapes.inputShapeMetadata).filter(
          ([id]) => !shapeSpecInputs.has(id),
        ),
      ),
      inputPresets: new Map(),
      shapeSpec: {
        inputs: shapeSpecInputs,
        inputShapeMetadata: new Map(
          Array.from(shapes.inputShapeMetadata).filter(([id]) =>
            shapeSpecInputs.has(id),
          ),
        ),
      },
    };
  }
  return shapes;
}

function extractImportedObjectTypes(
  importedBlockData: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
  blockShapes: ImportedBlockShapes,
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
): void {
  const objectReadableIds = ridGenerator.getObjectTypeRids().inverse();
  const propertyReadableIds = ridGenerator.getPropertyTypeRids().inverse();

  for (const [rid, objectType] of Object.entries(
    importedBlockData.objectTypes,
  )) {
    const readableId = objectReadableIds.get(rid as ObjectTypeRid);
    if (!readableId) continue;

    const propertyBlockIds: string[] = [];
    for (const propertyRid of Object.keys(
      objectType.objectType.propertyTypes,
    )) {
      const propReadableId = propertyReadableIds.get(propertyRid);
      if (propReadableId) {
        propertyBlockIds.push(ridGenerator.toBlockInternalId(propReadableId));
      }
    }

    const inputShape: ObjectTypeInputShape = {
      about: createLocalizedAbout(
        objectType.objectType.displayMetadata.displayName,
        objectType.objectType.displayMetadata.description ?? "",
      ),
      editsSupport: "ANY",
      objectsBackendVersion: "V2",
      propertyTypes: propertyBlockIds,
    };

    blockShapes.inputShapes.set(readableId, {
      type: "objectType",
      objectType: inputShape,
    });
    const apiName = objectType.objectType.apiName!;
    const sourceObjectType =
      externalImportedMetadata?.objectTypes[apiName]?.objectType;
    const objectTypeId =
      sourceObjectType !== undefined &&
      isResolvedShapePresetEligible(
        externalImportedMetadata,
        sourceObjectType.rid,
      )
        ? externalImportedMetadata?.objectTypeIdsByRid?.[sourceObjectType.rid]
        : undefined;
    if (
      externalImportedMetadata !== undefined &&
      sourceObjectType !== undefined &&
      objectTypeId !== undefined
    ) {
      addResolvedShapePreset(blockShapes, readableId, {
        type: "objectType",
        objectType: {
          apiName,
          id: objectTypeId,
          ontologyRid: externalImportedMetadata.ontology.rid,
          rid: sourceObjectType.rid,
        },
      });
    } else {
      addApiNamePreset(blockShapes, readableId, apiName);
    }
    if (sourceObjectType !== undefined) {
      blockShapes.shapeSpecInputs.set(readableId, {
        type: "objectType",
        objectType: {
          identifier: { type: "rid", rid: sourceObjectType.rid },
          editsSupport: inputShape.editsSupport,
          objectsBackendVersion: inputShape.objectsBackendVersion,
        },
      });
    }

    blockShapes.inputShapeMetadata.set(readableId, {
      isOptional: false,
      isAccessedInReconcile: true,
      reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      preallocateAccessRequirements: "RESOURCE_PREALLOCATION_REQUIRED",
    });

    // Generate property input shapes
    for (const [propertyRid, propertyType] of Object.entries(
      objectType.objectType.propertyTypes,
    )) {
      const propReadableId = propertyReadableIds.get(propertyRid);
      if (!propReadableId) continue;

      const sptReadableId = propertyType.sharedPropertyTypeRid
        ? ridGenerator
            .getSharedPropertyTypeRids()
            .inverse()
            .get(propertyType.sharedPropertyTypeRid)
        : undefined;

      const propInputShape: PropertyInputShape = {
        about: createLocalizedAbout(
          propertyType.displayMetadata.displayName,
          propertyType.displayMetadata.description ?? "",
        ),
        objectType: ridGenerator.toBlockInternalId(readableId),
        type: {
          type: "objectPropertyType",
          objectPropertyType: typeToMarketplaceObjectPropertyType(
            propertyType.type,
          ),
        },
        sharedPropertyType: sptReadableId
          ? ridGenerator.toBlockInternalId(sptReadableId)
          : undefined,
      };

      blockShapes.inputShapes.set(propReadableId, {
        type: "property",
        property: propInputShape,
      });
      addApiNamePreset(blockShapes, propReadableId, propertyType.apiName!);
      const sourceProperty =
        sourceObjectType?.properties[propertyType.apiName!];
      if (sourceObjectType !== undefined && sourceProperty !== undefined) {
        blockShapes.shapeSpecInputs.set(propReadableId, {
          type: "property",
          property: {
            type: "propertyAndObject",
            propertyAndObject: {
              objectTypeIdentifier: { type: "rid", rid: sourceObjectType.rid },
              propertyKey: { type: "rid", rid: sourceProperty.rid },
            },
          },
        });
      }

      blockShapes.inputShapeMetadata.set(propReadableId, {
        isOptional: false,
        isAccessedInReconcile: true,
        reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
        preallocateAccessRequirements: "RESOURCE_PREALLOCATION_REQUIRED",
      });
    }
  }
}

function extractImportedLinkTypes(
  importedBlockData: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
  blockShapes: ImportedBlockShapes,
  linkTypeIdsByApiName: LinkTypeIdsByApiName,
): void {
  const linkReadableIds = ridGenerator.getLinkTypeRids().inverse();

  for (const [rid, linkType] of Object.entries(importedBlockData.linkTypes)) {
    const readableId = linkReadableIds.get(rid);
    if (!readableId) continue;

    const definition = linkType.linkType.definition;
    let linkInputShape: LinkTypeInputShape;

    switch (definition.type) {
      case "oneToMany": {
        const def = definition.oneToMany;
        const shape: LinkTypeOneToManyShape = {
          about: createLocalizedAbout(
            def.oneToManyLinkMetadata.displayMetadata.displayName,
          ),
          objectTypeShapeIdOneSide: getObjectTypeBlockId(
            ridGenerator,
            def.objectTypeRidOneSide,
          ),
          objectTypeShapeIdManySide: getObjectTypeBlockId(
            ridGenerator,
            def.objectTypeRidManySide,
          ),
          manyToOneLinkMetadata: createLocalizedAbout(
            def.manyToOneLinkMetadata.displayMetadata.displayName,
          ),
          oneToManyLinkMetadata: createLocalizedAbout(
            def.oneToManyLinkMetadata.displayMetadata.displayName,
          ),
          cardinalityHint:
            def.cardinalityHint === "ONE_TO_ONE" ? "ONE_TO_ONE" : "ONE_TO_MANY",
        };
        linkInputShape = { type: "oneToMany", oneToMany: shape };
        break;
      }
      case "manyToMany": {
        const def = definition.manyToMany as ManyToManyLinkDefinition;
        const shape: LinkTypeManyToManyInputShape = {
          about: createLocalizedAbout(
            def.objectTypeAToBLinkMetadata.displayMetadata.displayName,
          ),
          objectTypeShapeIdA: getObjectTypeBlockId(
            ridGenerator,
            def.objectTypeRidA,
          ),
          objectTypeShapeIdB: getObjectTypeBlockId(
            ridGenerator,
            def.objectTypeRidB,
          ),
          objectTypeAToBLinkMetadata: createLocalizedAbout(
            def.objectTypeAToBLinkMetadata.displayMetadata.displayName,
          ),
          objectTypeBToALinkMetadata: createLocalizedAbout(
            def.objectTypeBToALinkMetadata.displayMetadata.displayName,
          ),
          editsSupport: "ANY",
          objectsBackendVersion: "V2",
        };
        linkInputShape = { type: "manyToMany", manyToMany: shape };
        break;
      }
      case "intermediary": {
        const def = definition.intermediary as IntermediaryLinkDefinition;
        const shape: LinkTypeIntermediaryShape = {
          about: createLocalizedAbout(
            def.objectTypeAToBLinkMetadata.displayMetadata.displayName,
          ),
          objectTypeAToBLinkMetadata: createLocalizedAbout(
            def.objectTypeAToBLinkMetadata.displayMetadata.displayName,
          ),
          objectTypeBToALinkMetadata: createLocalizedAbout(
            def.objectTypeBToALinkMetadata.displayMetadata.displayName,
          ),
          objectTypeAShapeId: getObjectTypeBlockId(
            ridGenerator,
            def.objectTypeRidA,
          ),
          objectTypeBShapeId: getObjectTypeBlockId(
            ridGenerator,
            def.objectTypeRidB,
          ),
          intermediaryObjectTypeShapeId: getObjectTypeBlockId(
            ridGenerator,
            def.intermediaryObjectTypeRid,
          ),
          aToIntermediaryLinkTypeShapeId: getLinkTypeBlockId(
            ridGenerator,
            def.aToIntermediaryLinkTypeRid,
          ),
          intermediaryToBLinkTypeShapeId: getLinkTypeBlockId(
            ridGenerator,
            def.intermediaryToBLinkTypeRid,
          ),
        };
        linkInputShape = { type: "intermediary", intermediary: shape };
        break;
      }
      default:
        continue;
    }

    blockShapes.inputShapes.set(readableId, {
      type: "linkType",
      linkType: linkInputShape,
    });
    const linkTypeId = linkTypeIdsByApiName[linkType.linkType.id];
    if (linkTypeId !== undefined) {
      addPreset(blockShapes, readableId, {
        type: "linkTypeIdResolver",
        linkTypeIdResolver: {
          linkTypeIdWithoutOntologyPrefix: linkTypeId,
        },
      });
    }

    blockShapes.inputShapeMetadata.set(readableId, {
      isOptional: false,
      isAccessedInReconcile: true,
      reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      preallocateAccessRequirements: "RESOURCE_PREALLOCATION_REQUIRED",
    });
  }
}

function extractImportedInterfaceTypes(
  importedBlockData: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
  blockShapes: ImportedBlockShapes,
  localOutputShapes: BlockShapes["outputShapes"],
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
): void {
  const knownIdentifiers = importedBlockData.knownIdentifiers;
  const interfaceReadableIds = ridGenerator.getInterfaceRids().inverse();

  for (const [_rid, interfaceTypeBlock] of Object.entries(
    importedBlockData.interfaceTypes,
  )) {
    const interfaceType = interfaceTypeBlock.interfaceType;
    const interfaceReadableId = requireReadableId(
      ridGenerator.getInterfaceRids(),
      interfaceType.rid,
      "imported interface type",
    );

    // Build properties list from propertiesV2 (SPT references as BlockInternalIds)
    const properties: string[] = Object.values(
      interfaceType.propertiesV2 ?? {},
    ).map((propEntry) =>
      ridGenerator.toBlockInternalId(
        requireReadableId(
          ridGenerator.getSharedPropertyTypeRids(),
          propEntry.sharedPropertyType.rid,
          "imported shared property type",
        ),
      ),
    );

    const propertiesV2: string[] = [];
    for (const [propertyRid, property] of Object.entries(
      interfaceType.propertiesV3 ?? {},
    )) {
      if (property.type !== "interfaceDefinedPropertyType") continue;
      const propReadableId = ridGenerator
        .getInterfacePropertyTypeRids()
        .inverse()
        .get(propertyRid);
      if (!propReadableId) {
        throw new Error(
          `Missing readable ID for interface-defined property RID ${propertyRid} on interface ${interfaceType.apiName}`,
        );
      }
      propertiesV2.push(ridGenerator.toBlockInternalId(propReadableId));
    }

    const resolvedLinks = (interfaceType.links ?? []).flatMap(
      (interfaceLinkType) => {
        const target = interfaceLinkType.linkedEntityTypeId;
        if (target.type !== "interfaceType") return [];
        const targetRid = target.interfaceType;

        // The RID registry also contains reference-only types with no shape in this block.
        const targetReadableId = interfaceReadableIds.get(targetRid);
        if (
          !targetReadableId ||
          (importedBlockData.interfaceTypes[targetRid] === undefined &&
            !localOutputShapes.has(targetReadableId))
        ) {
          return [];
        }

        const linkReadableId = requireReadableId(
          ridGenerator.getInterfaceLinkTypeRids(),
          interfaceLinkType.rid,
          "imported interface link type",
        );
        return [{ interfaceLinkType, linkReadableId, targetReadableId }];
      },
    );

    // Build actionTypeConstraints list
    const actionTypeConstraints: string[] = (
      interfaceType.actionTypeConstraints ?? []
    ).map((constraint) => {
      const constraintId =
        knownIdentifiers.interfaceActionTypeConstraints?.[constraint.rid];
      return constraintId ?? constraint.rid;
    });

    const inputShape: InterfaceTypeInputShape = {
      about: createLocalizedAbout(
        interfaceType.displayMetadata.displayName,
        interfaceType.displayMetadata.description ?? "",
      ),
      actionTypeConstraints,
      properties,
      propertiesV2,
      links: resolvedLinks.map(({ linkReadableId }) =>
        ridGenerator.toBlockInternalId(linkReadableId),
      ),
    };

    blockShapes.inputShapes.set(interfaceReadableId, {
      type: "interfaceType",
      interfaceType: inputShape,
    });
    const sourceInterfaceType =
      externalImportedMetadata?.interfaceTypes[interfaceType.apiName];
    if (
      externalImportedMetadata !== undefined &&
      sourceInterfaceType !== undefined &&
      isResolvedShapePresetEligible(
        externalImportedMetadata,
        sourceInterfaceType.rid,
      )
    ) {
      addResolvedShapePreset(blockShapes, interfaceReadableId, {
        type: "interfaceType",
        interfaceType: {
          apiName: interfaceType.apiName,
          ontologyRid: externalImportedMetadata.ontology.rid,
          rid: sourceInterfaceType.rid,
        },
      });
    } else {
      addApiNamePreset(blockShapes, interfaceReadableId, interfaceType.apiName);
    }
    if (sourceInterfaceType !== undefined) {
      blockShapes.shapeSpecInputs.set(interfaceReadableId, {
        type: "interfaceType",
        interfaceType: { type: "rid", rid: sourceInterfaceType.rid },
      });
    }

    // Generate SPT input shapes
    for (const [_sptRid, propEntry] of Object.entries(
      interfaceType.propertiesV2 ?? {},
    )) {
      const spt = propEntry.sharedPropertyType;
      const sptReadableId = requireReadableId(
        ridGenerator.getSharedPropertyTypeRids(),
        spt.rid,
        "imported shared property type",
      );
      if (blockShapes.inputShapes.has(sptReadableId)) continue;

      blockShapes.inputShapes.set(sptReadableId, {
        type: "sharedPropertyType",
        sharedPropertyType: {
          about: createLocalizedAbout(
            spt.displayMetadata.displayName,
            spt.displayMetadata.description ?? "",
          ),
          type: {
            type: "objectPropertyType",
            objectPropertyType: typeToMarketplaceObjectPropertyType(spt.type),
          },
        },
      });
      addSharedPropertyTypePreset(
        blockShapes,
        sptReadableId,
        spt.apiName,
        externalImportedMetadata,
      );
      addSharedPropertyTypeSpecInput(
        blockShapes,
        sptReadableId,
        spt.apiName,
        externalImportedMetadata,
      );
      blockShapes.inputShapeMetadata.set(sptReadableId, {
        isOptional: false,
        isAccessedInReconcile: true,
        reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
        preallocateAccessRequirements: "RESOURCE_PREALLOCATION_REQUIRED",
      });
    }

    // Generate interface-defined property type input shapes. SPT-backed
    // properties are represented by their shared property type input shapes.
    for (const [propertyRid, property] of Object.entries(
      interfaceType.propertiesV3 ?? {},
    )) {
      if (property.type !== "interfaceDefinedPropertyType") continue;
      const propReadableId = ridGenerator
        .getInterfacePropertyTypeRids()
        .inverse()
        .get(propertyRid);
      if (!propReadableId) {
        throw new Error(
          `Missing readable ID for interface-defined property RID ${propertyRid} on interface ${interfaceType.apiName}`,
        );
      }
      const propInputShape: InterfacePropertyTypeInputShape = {
        about: createLocalizedAbout(
          property.interfaceDefinedPropertyType.displayMetadata.displayName,
          property.interfaceDefinedPropertyType.displayMetadata.description ??
            "",
        ),
        type: {
          type: "objectPropertyType",
          objectPropertyType: typeToMarketplaceObjectPropertyType(
            property.interfaceDefinedPropertyType.type,
          ),
        },
        interfaceType: ridGenerator.toBlockInternalId(interfaceReadableId),
        requireImplementation:
          property.interfaceDefinedPropertyType.constraints
            .requireImplementation,
      };
      blockShapes.inputShapes.set(propReadableId, {
        type: "interfacePropertyType",
        interfacePropertyType: propInputShape,
      });
      addApiNamePreset(
        blockShapes,
        propReadableId,
        property.interfaceDefinedPropertyType.apiName,
      );
      // Interface-defined property API names drop their namespace when imported.
      const sourceProperty = Object.values(
        sourceInterfaceType?.propertiesV2 ?? {},
      ).find(
        (candidate) =>
          candidate.type === "interfaceDefinedPropertyType" &&
          withoutNamespace(candidate.apiName) ===
            withoutNamespace(property.interfaceDefinedPropertyType.apiName),
      );
      if (sourceInterfaceType !== undefined && sourceProperty !== undefined) {
        blockShapes.shapeSpecInputs.set(propReadableId, {
          type: "interfacePropertyType",
          interfacePropertyType: {
            interfacePropertyTypeKey: sourceProperty.rid,
            interfaceTypeIdentifier: {
              type: "rid",
              rid: sourceInterfaceType.rid,
            },
          },
        });
      }
    }

    // Generate interface link type input shapes
    for (const {
      interfaceLinkType,
      linkReadableId,
      targetReadableId,
    } of resolvedLinks) {
      const linkInputShape: InterfaceLinkTypeInputShape = {
        about: createLocalizedAbout(
          interfaceLinkType.metadata.displayName,
          interfaceLinkType.metadata.description,
        ),
        interfaceType: ridGenerator.toBlockInternalId(interfaceReadableId),
        linkedEntityType: {
          type: "interfaceType",
          interfaceType: ridGenerator.toBlockInternalId(targetReadableId),
        },
        cardinality:
          interfaceLinkType.cardinality === "SINGLE" ? "SINGLE" : "MANY",
        required: interfaceLinkType.required,
      };

      blockShapes.inputShapes.set(linkReadableId, {
        type: "interfaceLinkType",
        interfaceLinkType: linkInputShape,
      });
      addApiNamePreset(
        blockShapes,
        linkReadableId,
        interfaceLinkType.metadata.apiName,
      );
      const sourceLink =
        sourceInterfaceType?.links[interfaceLinkType.metadata.apiName];
      if (sourceInterfaceType !== undefined && sourceLink !== undefined) {
        blockShapes.shapeSpecInputs.set(linkReadableId, {
          type: "interfaceLinkType",
          interfaceLinkType: {
            interfaceLinkTypeKey: sourceLink.rid,
            interfaceTypeIdentifier: {
              type: "rid",
              rid: sourceInterfaceType.rid,
            },
          },
        });
      }
    }

    // Generate interface action type constraint input shapes
    for (const actionTypeConstraint of interfaceType.actionTypeConstraints ??
      []) {
      const constraintReadableId = requireReadableId(
        ridGenerator.getInterfaceActionTypeConstraintRids(),
        actionTypeConstraint.rid,
        "imported interface action type constraint",
      );

      const parameterConstraintRefs: string[] = Object.keys(
        actionTypeConstraint.parameters ?? {},
      ).map((paramRid) =>
        ridGenerator.toBlockInternalId(
          requireReadableId(
            ridGenerator.getInterfaceParameterConstraintRids(),
            paramRid as InterfaceParameterConstraintRid,
            "imported interface parameter constraint",
          ),
        ),
      );

      const constraintInputShape: InterfaceActionTypeConstraintShape = {
        about: createLocalizedAbout(
          actionTypeConstraint.metadata.displayName,
          actionTypeConstraint.metadata.description ??
            actionTypeConstraint.metadata.displayName,
        ),
        interfaceType: ridGenerator.toBlockInternalId(interfaceReadableId),
        parameterConstraints: parameterConstraintRefs,
        requireImplementation: actionTypeConstraint.requireImplementation,
      };

      blockShapes.inputShapes.set(constraintReadableId, {
        type: "interfaceActionTypeConstraint",
        interfaceActionTypeConstraint: constraintInputShape,
      });
      addApiNamePreset(
        blockShapes,
        constraintReadableId,
        actionTypeConstraint.metadata.apiName,
      );

      // Generate interface parameter constraint input shapes
      for (const [paramRid, paramConstraint] of Object.entries(
        actionTypeConstraint.parameters ?? {},
      )) {
        const paramDisplayApiName = paramConstraint.displayMetadata.apiName!;
        const paramReadableId = requireReadableId(
          ridGenerator.getInterfaceParameterConstraintRids(),
          paramRid as InterfaceParameterConstraintRid,
          "imported interface parameter constraint",
        );

        const paramInputShape: InterfaceParameterConstraintShape = {
          about: createLocalizedAbout(
            paramConstraint.displayMetadata.displayName,
            paramConstraint.displayMetadata.displayName,
          ),
          actionTypeConstraint:
            ridGenerator.toBlockInternalId(constraintReadableId),
          requireImplementation: paramConstraint.requireImplementation,
          isRequiredParameterOnConcreteAction:
            paramConstraint.isRequiredParameterOnConcreteAction,
          type: convertParameterConstraintTypeReferencesToShape(
            paramConstraint.type,
            knownIdentifiers,
          ),
        };

        blockShapes.inputShapes.set(paramReadableId, {
          type: "interfaceParameterConstraint",
          interfaceParameterConstraint: paramInputShape,
        });
        addApiNamePreset(blockShapes, paramReadableId, paramDisplayApiName);
      }
    }
  }
}

function extractImportedSharedPropertyTypes(
  importedBlockData: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
  blockShapes: ImportedBlockShapes,
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
): void {
  for (const [_rid, sptBlock] of Object.entries(
    importedBlockData.sharedPropertyTypes,
  )) {
    const spt = sptBlock.sharedPropertyType;
    const readableId = requireReadableId(
      ridGenerator.getSharedPropertyTypeRids(),
      spt.rid,
      "imported shared property type",
    );

    const inputShape: SharedPropertyTypeInputShape = {
      about: createLocalizedAbout(
        spt.displayMetadata.displayName,
        spt.displayMetadata.description ?? "",
      ),
      type: {
        type: "objectPropertyType",
        objectPropertyType: typeToMarketplaceObjectPropertyType(spt.type),
      },
    };

    blockShapes.inputShapes.set(readableId, {
      type: "sharedPropertyType",
      sharedPropertyType: inputShape,
    });
    addSharedPropertyTypePreset(
      blockShapes,
      readableId,
      spt.apiName,
      externalImportedMetadata,
    );
    addSharedPropertyTypeSpecInput(
      blockShapes,
      readableId,
      spt.apiName,
      externalImportedMetadata,
    );

    blockShapes.inputShapeMetadata.set(readableId, {
      isOptional: false,
      isAccessedInReconcile: true,
      reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      preallocateAccessRequirements: "RESOURCE_PREALLOCATION_REQUIRED",
    });

    extractValueTypeInputShapeIfPresent(
      spt.valueType ?? undefined,
      spt.type,
      blockShapes,
      ridGenerator,
    );
  }
}

function extractImportedActionTypes(
  importedBlockData: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
  blockShapes: ImportedBlockShapes,
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
): void {
  for (const [rid, actionTypeBlock] of Object.entries(
    importedBlockData.actionTypes ?? {},
  )) {
    const actionTypeRid = rid as ActionTypeRid;
    const actionApiName = (actionTypeBlock.actionType as ActionType).metadata
      .apiName;
    const actionReadableId = requireReadableId(
      ridGenerator.getActionTypeRids(),
      actionTypeRid,
      "imported action type",
    );

    const parametersV2: string[] = Object.entries(
      actionTypeBlock.parameterIds ?? {},
    ).map(([_key, parameterId]) => {
      const paramReadableId = requireParameterReadableId(
        ridGenerator,
        actionTypeRid,
        parameterId,
      );
      return ridGenerator.toBlockInternalId(paramReadableId);
    });

    const actionShape: ActionTypeShape = {
      about: createLocalizedAbout(
        (actionTypeBlock.actionType as ActionType).metadata.displayMetadata
          .displayName,
        (actionTypeBlock.actionType as ActionType).metadata.displayMetadata
          .description,
      ),
      parameters: {},
      parametersV2,
    };

    blockShapes.inputShapes.set(actionReadableId, {
      type: "action",
      action: actionShape,
    });
    const sourceActionType =
      externalImportedMetadata?.actionTypes[actionApiName];
    const actionTypeVersion =
      sourceActionType !== undefined &&
      isResolvedShapePresetEligible(
        externalImportedMetadata,
        sourceActionType.rid,
      )
        ? externalImportedMetadata?.actionTypeVersionsByRid?.[
            sourceActionType.rid
          ]
        : undefined;
    if (
      externalImportedMetadata !== undefined &&
      sourceActionType !== undefined &&
      actionTypeVersion !== undefined
    ) {
      addResolvedShapePreset(blockShapes, actionReadableId, {
        type: "action",
        action: {
          apiName: actionApiName,
          ontologyRid: externalImportedMetadata.ontology.rid,
          parameters: {},
          rid: sourceActionType.rid,
          version: actionTypeVersion,
        },
      });
    } else {
      addApiNamePreset(blockShapes, actionReadableId, actionApiName);
    }
    const sourceActionTypeIdentifier: ActionTypeIdentifier | undefined =
      sourceActionType !== undefined
        ? {
            type: "ridWithoutNestedParameters",
            ridWithoutNestedParameters: sourceActionType.rid,
          }
        : undefined;
    if (sourceActionTypeIdentifier !== undefined) {
      blockShapes.shapeSpecInputs.set(actionReadableId, {
        type: "action",
        action: sourceActionTypeIdentifier,
      });
    }

    // Generate parameter input shapes
    const parameters = (actionTypeBlock.actionType as ActionType).metadata
      .parameters;
    if (parameters) {
      const converter = new ImportedBaseParameterTypeConverter(
        importedBlockData.knownIdentifiers.objectTypeIds,
        importedBlockData.knownIdentifiers.interfaceTypes,
      );

      for (const [parameterId, parameter] of Object.entries(parameters)) {
        const paramReadableId = requireParameterReadableId(
          ridGenerator,
          actionTypeRid,
          parameterId,
        );

        const parameterShape: ActionTypeParameterShape = {
          about: createLocalizedAbout(
            parameter.displayMetadata.displayName,
            parameter.displayMetadata.description,
          ),
          type: converter.convert(parameter.type),
          actionType: ridGenerator.toBlockInternalId(actionReadableId),
        };

        blockShapes.inputShapes.set(paramReadableId, {
          type: "actionParameter",
          actionParameter: parameterShape,
        });
        addApiNamePreset(blockShapes, paramReadableId, parameterId);
        if (sourceActionTypeIdentifier !== undefined) {
          // Imported parameter IDs are the source action's parameter API names.
          blockShapes.shapeSpecInputs.set(paramReadableId, {
            type: "actionParameter",
            actionParameter: {
              type: "parameterAndAction",
              parameterAndAction: {
                actionTypeIdentifier: sourceActionTypeIdentifier,
                parameterKey: { type: "id", id: parameterId },
              },
            },
          });
        }
      }
    }
  }
}

function addApiNamePreset(
  blockShapes: ImportedBlockShapes,
  readableId: ReadableId,
  apiName: string,
): void {
  addPreset(blockShapes, readableId, {
    type: "apiNameResolver",
    apiNameResolver: { apiName },
  });
}

function addSharedPropertyTypePreset(
  blockShapes: ImportedBlockShapes,
  readableId: ReadableId,
  apiName: string,
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
): void {
  const sourceSharedPropertyType = getGatewaySharedPropertyType(
    externalImportedMetadata,
    apiName,
  );
  if (
    sourceSharedPropertyType !== undefined &&
    externalImportedMetadata !== undefined &&
    isResolvedShapePresetEligible(
      externalImportedMetadata,
      sourceSharedPropertyType.rid,
    )
  ) {
    addResolvedShapePreset(blockShapes, readableId, {
      type: "sharedPropertyType",
      sharedPropertyType: {
        apiName,
        ontologyRid: externalImportedMetadata.ontology.rid,
        rid: sourceSharedPropertyType.rid,
        structFieldRids: getStructFieldRids(sourceSharedPropertyType.dataType),
      },
    });
  } else {
    addApiNamePreset(blockShapes, readableId, apiName);
  }
}

function addSharedPropertyTypeSpecInput(
  blockShapes: ImportedBlockShapes,
  readableId: ReadableId,
  apiName: string,
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
): void {
  const source = getGatewaySharedPropertyType(
    externalImportedMetadata,
    apiName,
  );
  if (source !== undefined) {
    blockShapes.shapeSpecInputs.set(readableId, {
      type: "sharedPropertyType",
      sharedPropertyType: { type: "rid", rid: source.rid },
    });
  }
}

function addResolvedShapePreset(
  blockShapes: ImportedBlockShapes,
  readableId: ReadableId,
  resolvedShape: ResolvedBlockSetInputShape,
): void {
  addPreset(
    blockShapes,
    readableId,
    {
      type: "resolvedShapeResolver",
      resolvedShapeResolver: resolvedShape,
    },
    "INCOMPATIBLE",
  );
}

function addPreset(
  blockShapes: ImportedBlockShapes,
  readableId: ReadableId,
  resolver: InputShapeResolver,
  exportCompatibility: InputPreset["exportCompatibility"] = "COMPATIBLE",
): void {
  blockShapes.inputPresets.set(readableId, {
    value: {
      type: "fromSource",
      fromSource: { resolver },
    },
    exportCompatibility,
    enforcement: "SUGGESTED",
    isDefault: false,
  });
}

function getObjectTypeBlockId(
  ridGenerator: OntologyRidGenerator,
  objectTypeRid: ObjectTypeRid,
): string {
  const readableId = ridGenerator
    .getObjectTypeRids()
    .inverse()
    .get(objectTypeRid);
  if (!readableId) {
    throw new Error(`Object type RID not found: ${objectTypeRid}`);
  }
  return ridGenerator.toBlockInternalId(readableId);
}

function getLinkTypeBlockId(
  ridGenerator: OntologyRidGenerator,
  linkTypeRid: string,
): string {
  const readableId = ridGenerator.getLinkTypeRids().inverse().get(linkTypeRid);
  if (!readableId) {
    throw new Error(`Link type RID not found: ${linkTypeRid}`);
  }
  return ridGenerator.toBlockInternalId(readableId);
}

export function getStructFieldRids(
  dataType: GatewaySharedPropertyType["dataType"],
): ResolvedSharedPropertyTypeShape["structFieldRids"] {
  switch (dataType.type) {
    case "array":
      return getStructFieldRids(dataType.subType);
    case "struct":
      return Object.fromEntries(
        dataType.structFieldTypes.map((field) => [field.apiName, field.rid]),
      );
    case "attachment":
    case "boolean":
    case "byte":
    case "cipherText":
    case "date":
    case "decimal":
    case "double":
    case "float":
    case "geopoint":
    case "geoshape":
    case "geotimeSeriesReference":
    case "integer":
    case "long":
    case "marking":
    case "mediaReference":
    case "short":
    case "string":
    case "timeseries":
    case "timestamp":
    case "vector":
      return {};
  }
}

/**
 * Simplified parameter type converter for imported action types.
 * Mirrors BaseParameterTypeConverter from ActionTypeShapeExtractor.
 */
class ImportedBaseParameterTypeConverter {
  private readonly objectTypeIds: Record<string, string>;
  private readonly interfaceTypes: Record<string, string>;

  constructor(
    objectTypeIds?: Record<string, string>,
    interfaceTypes?: Record<string, string>,
  ) {
    this.objectTypeIds = objectTypeIds ?? {};
    this.interfaceTypes = interfaceTypes ?? {};
  }

  convert(parameterType: { type: string }): BaseParameterType {
    const pt = parameterType as Record<string, unknown> & { type: string };
    const t = pt.type;

    // Simple types
    const simpleTypes = [
      "boolean",
      "booleanList",
      "integer",
      "integerList",
      "long",
      "longList",
      "double",
      "doubleList",
      "string",
      "stringList",
      "geohash",
      "geohashList",
      "geoshape",
      "geoshapeList",
      "timeSeriesReference",
      "timestamp",
      "timestampList",
      "date",
      "dateList",
      "attachment",
      "attachmentList",
      "marking",
      "markingList",
      "mediaReference",
      "objectTypeReference",
      "geotimeSeriesReference",
      "geotimeSeriesReferenceList",
    ];

    if (simpleTypes.includes(t)) {
      return { type: t, [t]: {} } as unknown as BaseParameterType;
    }

    // Object reference types
    if (
      t === "objectReference" ||
      t === "objectReferenceList" ||
      t === "objectSetRid"
    ) {
      const objRef = pt[t] as { objectTypeId: string } | undefined;
      const blockId = objRef
        ? this.objectTypeIds[objRef.objectTypeId]
        : undefined;
      return {
        type: t,
        [t]: { objectTypeId: blockId ?? "" },
      } as unknown as BaseParameterType;
    }

    // Interface reference types
    if (
      t === "interfaceReference" ||
      t === "interfaceReferenceList" ||
      t === "interfaceObjectSetRid"
    ) {
      const ifRef = pt[t] as { interfaceTypeRid: string } | undefined;
      const blockId = ifRef
        ? this.interfaceTypes[ifRef.interfaceTypeRid]
        : undefined;
      return {
        type: t,
        [t]: { interfaceTypeRid: blockId ?? "" },
      } as unknown as BaseParameterType;
    }

    // Decimal types
    if (t === "decimal" || t === "decimalList") {
      const dec = pt[t] as { precision?: number; scale?: number } | undefined;
      return {
        type: t,
        [t]: { precision: dec?.precision, scale: dec?.scale },
      } as unknown as BaseParameterType;
    }

    return { type: t, [t]: {} } as unknown as BaseParameterType;
  }
}
