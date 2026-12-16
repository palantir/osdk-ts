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
import type { OntologyDefinition } from "@osdk/maker";

import type {
  GeneratedBlockExternalRecommendations,
  ReadableIdMappingPair,
} from "../../cli/marketplaceSerialization/supportingTypes.js";
import {
  type ReadableId,
  ReadableIdGenerator,
  type ShapeSpec,
} from "../../util/generateRid.js";

const DEFAULT_VERSION_RANGE: BlockSetVersionRange = {
  from: "0.0.0",
  until: "x.x.x",
};

/**
 * Extract the package namespace from a dotted api name.
 * E.g. "com.palantir.MyType" -> "com.palantir"
 * If there's no dot, returns the full name.
 */
function getPackage(fullApiName: string): string {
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
  packageNameOverride?: string,
): GeneratedBlockExternalRecommendations[] {
  const groups = new Map<string, ReadableIdMappingPair[]>();

  for (const item of items) {
    const apiName = getApiName(item);
    const packageName = packageNameOverride ?? getPackage(apiName);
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

function externalRecsForInterfaces(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.interfaceTypes),
    (i) => i.interfaceType.apiName,
    (apiName) => ReadableIdGenerator.getForInterface(apiName),
  );
}

function externalRecsForInterfaceProperties(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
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
        getPackage(interfaceApiName),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceLinks(
  importedOntology: OntologyBlockDataV2,
  inputShapes: Map<string, InputShape>,
  shapeSpec?: ShapeSpec,
): GeneratedBlockExternalRecommendations[] {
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
        getPackage(interfaceApiName),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceActionTypeConstraints(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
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
        getPackage(interfaceApiName),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceParameterConstraints(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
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
          getPackage(interfaceApiName),
        ),
      );
    }
  }

  return results;
}

function externalRecsForSpts(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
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
  );
}

function externalRecsForObjects(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.objectTypes).filter(
      (o) => o.objectType.apiName != null,
    ),
    (o) => o.objectType.apiName as string,
    (apiName) => ReadableIdGenerator.getForObjectType(apiName),
  );
}

function externalRecsForProperties(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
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
        getPackage(objectApiName),
      ),
    );
  }

  return results;
}

function externalRecsForLinks(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.linkTypes),
    (l) => l.linkType.id,
    (id) => ReadableIdGenerator.getForLinkType(id),
  );
}

function externalRecsForActions(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.actionTypes),
    (a) => (a.actionType as ActionType).metadata.apiName,
    (apiName) => ReadableIdGenerator.getForActionType(apiName),
  );
}

function externalRecsForActionParams(
  importedOntology: OntologyBlockDataV2,
): GeneratedBlockExternalRecommendations[] {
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
        getPackage(actionApiName),
      ),
    );
  }

  return results;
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

    const mappings: ReadableIdMappingPair[] = consumedVersions.map((v) => ({
      targetInputReadableId: ReadableIdGenerator.getForConsumedValueType(
        apiName,
        v.version,
      ),
      upstreamOutputReadableId: ReadableIdGenerator.getForProducedValueType(
        apiName,
        v.version,
      ),
    }));

    results.push({
      upstreamPackageName: consumedVersions[0].packageNamespace,
      upstreamVersionCompatibility: DEFAULT_VERSION_RANGE,
      mappings,
    });
  }

  return results;
}

/**
 * Generate external recommendations for all imported/consumed entities.
 * Port of Java's RecommendationUtils.getRecommendations() (external portion).
 */
export function getExternalRecommendations(
  importedOntology: OntologyBlockDataV2,
  producedValueTypes: ValueTypeBlockData[],
  importedTypes: OntologyDefinition,
  inputShapes: Map<string, InputShape>,
  shapeSpec?: ShapeSpec,
): GeneratedBlockExternalRecommendations[] {
  return [
    ...externalRecsForInterfaces(importedOntology),
    ...externalRecsForInterfaceProperties(importedOntology),
    ...externalRecsForInterfaceLinks(importedOntology, inputShapes, shapeSpec),
    ...externalRecsForInterfaceActionTypeConstraints(importedOntology),
    ...externalRecsForInterfaceParameterConstraints(importedOntology),
    ...externalRecsForSpts(importedOntology),
    ...externalRecsForObjects(importedOntology),
    ...externalRecsForProperties(importedOntology),
    ...externalRecsForLinks(importedOntology),
    ...externalRecsForActions(importedOntology),
    ...externalRecsForActionParams(importedOntology),
    ...getValueTypeExternalRecommendations(
      producedValueTypes,
      importedTypes,
      inputShapes,
    ),
  ];
}
