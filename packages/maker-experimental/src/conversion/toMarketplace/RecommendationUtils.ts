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
  OntologyBlockDataV2,
  OntologyIrValueTypeReferenceWithMetadata,
  ValueTypeBlockData,
} from "@osdk/client.unstable";
import type {
  BlockSetVersionRange,
  InputShape,
} from "@osdk/client.unstable/api";
import type { ImportedPackageNames, OntologyDefinition } from "@osdk/maker";
import { getValueTypeReferenceKey, OntologyEntityTypeEnum } from "@osdk/maker";

import type {
  GeneratedBlockExternalRecommendations,
  ReadableIdMappingPair,
} from "../../cli/marketplaceSerialization/supportingTypes.js";
import {
  type ReadableId,
  ReadableIdGenerator,
  type ShapeSpec,
} from "../../util/generateRid.js";

interface RecommendationContext {
  importedOntology: OntologyBlockDataV2;
  importedPackageNames: ImportedPackageNames;
  producedValueTypes: ValueTypeBlockData[];
  importedTypes: OntologyDefinition;
  inputShapes: Map<string, InputShape>;
  shapeSpec?: ShapeSpec;
}

const DEFAULT_VERSION_RANGE: BlockSetVersionRange = {
  from: "0.0.0",
  until: "x.x.x",
};

/** Imports without generated ownership metadata retain namespace-based recommendations. */
function getPackage(
  importedPackageNames: ImportedPackageNames,
  type: OntologyEntityTypeEnum,
  fullApiName: string,
): string {
  const packageName = importedPackageNames.get(type)?.get(fullApiName);
  if (packageName !== undefined) return packageName;
  const lastDotIndex = fullApiName.lastIndexOf(".");
  if (lastDotIndex === -1) {
    return fullApiName;
  }
  return fullApiName.substring(0, lastDotIndex);
}

/**
 * Generic helper to build external recommendations grouped by package.
 * For non-value-type entities, the targetInputReadableId and upstreamOutputReadableId
 * are the same (the entity's readable ID).
 */
function getExternalRecommendationsForType<T>(
  items: Iterable<T>,
  getApiName: (item: T) => string,
  getReadableId: (apiName: string) => ReadableId,
  getPackageName: string | ((apiName: string) => string),
): GeneratedBlockExternalRecommendations[] {
  const groups = new Map<string, ReadableIdMappingPair[]>();

  for (const item of items) {
    const apiName = getApiName(item);
    const packageName =
      typeof getPackageName === "string"
        ? getPackageName
        : getPackageName(apiName);
    const readableId = getReadableId(apiName);
    const pair: ReadableIdMappingPair = {
      targetInputReadableId: readableId,
      upstreamOutputReadableId: readableId,
    };

    const existing = groups.get(packageName);
    if (existing) {
      existing.push(pair);
    } else {
      groups.set(packageName, [pair]);
    }
  }

  return Array.from(groups.entries()).map(([packageName, mappings]) => ({
    upstreamPackageName: packageName,
    upstreamVersionCompatibility: DEFAULT_VERSION_RANGE,
    mappings,
  }));
}

function externalRecsForInterfaces({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.interfaceTypes),
    (i) => i.interfaceType.apiName,
    (apiName) => ReadableIdGenerator.getForInterface(apiName),
    (apiName) =>
      getPackage(
        importedPackageNames,
        OntologyEntityTypeEnum.INTERFACE_TYPE,
        apiName,
      ),
  );
}

function externalRecsForInterfaceProperties({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    const interfaceApiName = interfaceBlock.interfaceType.apiName;
    const interfaceDefinedProperties = Object.values(
      interfaceBlock.interfaceType.propertiesV3 ?? {},
    ).filter((property) => property.type === "interfaceDefinedPropertyType");

    results.push(
      ...getExternalRecommendationsForType(
        interfaceDefinedProperties,
        (property) => property.interfaceDefinedPropertyType.apiName,
        (propertyApiName) =>
          ReadableIdGenerator.getForInterfaceProperty(
            interfaceApiName,
            propertyApiName,
          ),
        getPackage(
          importedPackageNames,
          OntologyEntityTypeEnum.INTERFACE_TYPE,
          interfaceApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceLinks({
  importedOntology,
  importedPackageNames,
  inputShapes,
  shapeSpec,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    const interfaceApiName = interfaceBlock.interfaceType.apiName;
    const links = (interfaceBlock.interfaceType.links ?? []).filter((link) => {
      const id = ReadableIdGenerator.getForInterfaceLinkType(
        interfaceApiName,
        link.metadata.apiName,
      );
      return inputShapes.has(id) || shapeSpec?.inputs.has(id);
    });

    results.push(
      ...getExternalRecommendationsForType(
        links,
        (link) => link.metadata.apiName,
        (linkApiName) =>
          ReadableIdGenerator.getForInterfaceLinkType(
            interfaceApiName,
            linkApiName,
          ),
        getPackage(
          importedPackageNames,
          OntologyEntityTypeEnum.INTERFACE_TYPE,
          interfaceApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceActionTypeConstraints({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    const interfaceApiName = interfaceBlock.interfaceType.apiName;
    const constraints =
      interfaceBlock.interfaceType.actionTypeConstraints ?? [];

    results.push(
      ...getExternalRecommendationsForType(
        constraints,
        (constraint) => constraint.metadata.apiName,
        (constraintApiName) =>
          ReadableIdGenerator.getForInterfaceActionTypeConstraint(
            interfaceApiName,
            constraintApiName,
          ),
        getPackage(
          importedPackageNames,
          OntologyEntityTypeEnum.INTERFACE_TYPE,
          interfaceApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceParameterConstraints({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    const interfaceApiName = interfaceBlock.interfaceType.apiName;

    for (const constraint of interfaceBlock.interfaceType
      .actionTypeConstraints ?? []) {
      results.push(
        ...getExternalRecommendationsForType(
          Object.values(constraint.parameters ?? {}),
          (parameter) => parameter.displayMetadata.apiName!,
          (parameterApiName) =>
            ReadableIdGenerator.getForInterfaceParameterConstraint(
              interfaceApiName,
              constraint.metadata.apiName,
              parameterApiName,
            ),
          getPackage(
            importedPackageNames,
            OntologyEntityTypeEnum.INTERFACE_TYPE,
            interfaceApiName,
          ),
        ),
      );
    }
  }

  return results;
}

function externalRecsForSpts({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  // Collect SPTs from standalone shared property types
  const sptApiNames: string[] = [];

  for (const sptBlock of Object.values(importedOntology.sharedPropertyTypes)) {
    sptApiNames.push(sptBlock.sharedPropertyType.apiName);
  }

  // Collect SPTs embedded in interface propertiesV3
  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    for (const property of Object.values(
      interfaceBlock.interfaceType.propertiesV3 ?? {},
    )) {
      if (property.type === "sharedPropertyBasedPropertyType") {
        sptApiNames.push(
          property.sharedPropertyBasedPropertyType.sharedPropertyType.apiName,
        );
      }
    }
  }

  return getExternalRecommendationsForType(
    sptApiNames,
    (apiName) => apiName,
    (apiName) => ReadableIdGenerator.getForSpt(apiName),
    (apiName) =>
      getPackage(
        importedPackageNames,
        OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
        apiName,
      ),
  );
}

function externalRecsForObjects({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.objectTypes).filter(
      (o) => o.objectType.apiName != null,
    ),
    (o) => o.objectType.apiName as string,
    (apiName) => ReadableIdGenerator.getForObjectType(apiName),
    (apiName) =>
      getPackage(
        importedPackageNames,
        OntologyEntityTypeEnum.OBJECT_TYPE,
        apiName,
      ),
  );
}

function externalRecsForProperties({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const objectBlock of Object.values(importedOntology.objectTypes)) {
    const objectApiName = objectBlock.objectType.apiName;
    if (objectApiName == null) continue;

    const properties = Object.values(
      objectBlock.objectType.propertyTypes,
    ).filter((p) => p.apiName != null);

    results.push(
      ...getExternalRecommendationsForType(
        properties,
        (p) => p.apiName as string,
        (propApiName) =>
          ReadableIdGenerator.getForObjectProperty(objectApiName, propApiName),
        getPackage(
          importedPackageNames,
          OntologyEntityTypeEnum.OBJECT_TYPE,
          objectApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForLinks({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.linkTypes),
    (l) => l.linkType.id,
    (id) => ReadableIdGenerator.getForLinkType(id),
    (id) =>
      getPackage(importedPackageNames, OntologyEntityTypeEnum.LINK_TYPE, id),
  );
}

function externalRecsForActions({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.actionTypes),
    (a) => (a.actionType as ActionType).metadata.apiName,
    (apiName) => ReadableIdGenerator.getForActionType(apiName),
    (apiName) =>
      getPackage(
        importedPackageNames,
        OntologyEntityTypeEnum.ACTION_TYPE,
        apiName,
      ),
  );
}

function externalRecsForActionParams({
  importedOntology,
  importedPackageNames,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const actionBlock of Object.values(importedOntology.actionTypes)) {
    const actionApiName = (actionBlock.actionType as ActionType).metadata
      .apiName;
    const parameters = (actionBlock.actionType as ActionType).metadata
      .parameters;
    if (!parameters) continue;

    results.push(
      ...getExternalRecommendationsForType(
        Object.keys(parameters),
        (paramId) => paramId,
        (paramId) =>
          ReadableIdGenerator.getForParameter(actionApiName, paramId),
        getPackage(
          importedPackageNames,
          OntologyEntityTypeEnum.ACTION_TYPE,
          actionApiName,
        ),
      ),
    );
  }

  return results;
}

/** Value-type namespaces identify types; Marketplace ownership is registered separately. */
export function getValueTypePackageName(
  importedPackageNames: ImportedPackageNames,
  valueType: Pick<
    OntologyIrValueTypeReferenceWithMetadata,
    "apiName" | "version" | "packageNamespace"
  >,
): string {
  return (
    importedPackageNames
      .get(OntologyEntityTypeEnum.VALUE_TYPE)
      ?.get(getValueTypeReferenceKey(valueType.apiName, valueType.version)) ??
    valueType.packageNamespace
  );
}

/**
 * Build consumed value type references grouped by apiName.
 * Sources:
 * 1. Imported value type entries that have consumed input shapes
 * 2. Imported SPT value type references
 * 3. Imported property value type references
 */
function getConsumedValueTypes(
  importedTypes: OntologyDefinition,
  inputShapes: Map<string, InputShape>,
): Map<string, { version: string; packageNamespace: string }[]> {
  const consumed = new Map<
    string,
    { version: string; packageNamespace: string }[]
  >();

  function addConsumed(
    apiName: string,
    version: string,
    packageNamespace: string,
  ): void {
    const existing = consumed.get(apiName);
    if (existing) {
      if (
        !existing.some(
          (value) =>
            value.version === version &&
            value.packageNamespace === packageNamespace,
        )
      ) {
        existing.push({ version, packageNamespace });
      }
    } else {
      consumed.set(apiName, [{ version, packageNamespace }]);
    }
  }

  function addReference(
    valueType: OntologyIrValueTypeReferenceWithMetadata | undefined,
  ): void {
    if (valueType === undefined) return;
    addConsumed(
      valueType.apiName,
      valueType.version,
      valueType.packageNamespace,
    );
  }

  for (const versions of Object.values(importedTypes.VALUE_TYPE)) {
    for (const valueType of versions) {
      const consumedId = ReadableIdGenerator.getForConsumedValueType(
        valueType.apiName,
        valueType.version,
      );
      if (inputShapes.has(consumedId)) {
        addReference(valueType);
      }
    }
  }

  const importedSpts = [
    ...Object.values(importedTypes.SHARED_PROPERTY_TYPE),
    ...Object.values(importedTypes.INTERFACE_TYPE).flatMap((interfaceType) =>
      Object.values(interfaceType.propertiesV2).map(
        (property) => property.sharedPropertyType,
      ),
    ),
  ];
  for (const spt of importedSpts) {
    addReference(spt.valueType);
  }

  for (const objectType of Object.values(importedTypes.OBJECT_TYPE)) {
    for (const property of objectType.properties ?? []) {
      addReference(property.valueType);
    }
  }

  return consumed;
}

export function getValueTypeExternalRecommendations(
  producedValueTypes: ValueTypeBlockData[],
  importedTypes: OntologyDefinition,
  inputShapes: Map<string, InputShape>,
  importedPackageNames: ImportedPackageNames,
): GeneratedBlockExternalRecommendations[] {
  const producedApiNames = new Set(
    producedValueTypes.map((vt) => vt.metadata.apiName as string),
  );

  const consumed = getConsumedValueTypes(importedTypes, inputShapes);

  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const [apiName, versions] of consumed) {
    if (producedApiNames.has(apiName)) continue;

    const consumedVersions = versions.filter((version) =>
      inputShapes.has(
        ReadableIdGenerator.getForConsumedValueType(apiName, version.version),
      ),
    );
    if (consumedVersions.length === 0) continue;

    const mappingsByPackage = new Map<string, ReadableIdMappingPair[]>();
    for (const valueType of consumedVersions) {
      const packageName = getValueTypePackageName(importedPackageNames, {
        apiName,
        ...valueType,
      });
      const mappings = mappingsByPackage.get(packageName) ?? [];
      mappings.push({
        targetInputReadableId: ReadableIdGenerator.getForConsumedValueType(
          apiName,
          valueType.version,
        ),
        upstreamOutputReadableId: ReadableIdGenerator.getForProducedValueType(
          apiName,
          valueType.version,
        ),
      });
      mappingsByPackage.set(packageName, mappings);
    }

    for (const [upstreamPackageName, mappings] of mappingsByPackage) {
      results.push({
        upstreamPackageName,
        upstreamVersionCompatibility: DEFAULT_VERSION_RANGE,
        mappings,
      });
    }
  }

  return results;
}

/**
 * Generate external recommendations for all imported/consumed entities.
 * Port of Java's RecommendationUtils.getRecommendations() (external portion).
 */
export function getExternalRecommendations(
  context: RecommendationContext,
): GeneratedBlockExternalRecommendations[] {
  return [
    ...externalRecsForInterfaces(context),
    ...externalRecsForInterfaceProperties(context),
    ...externalRecsForInterfaceLinks(context),
    ...externalRecsForInterfaceActionTypeConstraints(context),
    ...externalRecsForInterfaceParameterConstraints(context),
    ...externalRecsForSpts(context),
    ...externalRecsForObjects(context),
    ...externalRecsForProperties(context),
    ...externalRecsForLinks(context),
    ...externalRecsForActions(context),
    ...externalRecsForActionParams(context),
    ...getValueTypeExternalRecommendations(
      context.producedValueTypes,
      context.importedTypes,
      context.inputShapes,
      context.importedPackageNames,
    ),
  ];
}
