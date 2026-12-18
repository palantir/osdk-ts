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
import type { ImportedProductMetadata, OntologyDefinition } from "@osdk/maker";
import { getValueTypeReferenceKey, OntologyEntityTypeEnum } from "@osdk/maker";

import type {
  GeneratedBlockExternalRecommendations,
  ReadableIdMappingPair,
} from "../../cli/marketplaceSerialization/supportingTypes.js";
import {
  type OntologyRidGenerator,
  type ReadableId,
  ReadableIdGenerator,
  type ShapeSpec,
} from "../../util/generateRid.js";

export interface ResolvedUpstreamProduct {
  readonly packageName: string;
  readonly randomnessKey?: string;
}

interface RecommendationContext {
  ridGenerator: OntologyRidGenerator;
  importedOntology: OntologyBlockDataV2;
  importedProductMetadata: ImportedProductMetadata;
  producedValueTypes: ValueTypeBlockData[];
  importedTypes: OntologyDefinition;
  inputShapes: Map<string, InputShape>;
  shapeSpec?: ShapeSpec;
}

const DEFAULT_VERSION_RANGE: BlockSetVersionRange = {
  from: "0.0.0",
  until: "x.x.x",
};

function stripEntityNamespace(fullApiName: string): string {
  const lastDotIndex = fullApiName.lastIndexOf(".");
  if (lastDotIndex === -1) {
    return fullApiName;
  }
  return fullApiName.substring(0, lastDotIndex);
}

/**
 * Resolves the upstream Marketplace package and salt for an imported entity.
 * Fails fast when explicit product metadata is present and an entry is missing;
 * falls back to legacy namespace inference only when importing without metadata.
 */
function resolveUpstreamProduct(
  importedProductMetadata: ImportedProductMetadata,
  type: OntologyEntityTypeEnum,
  key: string,
  legacyFallback: () => string,
): ResolvedUpstreamProduct {
  const packageName = importedProductMetadata.packageNames.get(type)?.get(key);

  if (packageName !== undefined) {
    // If we have a packageName, that means we're using the new dependency injection
    // system, and we should fail fast if something is missing
    if (!importedProductMetadata.randomnessKeys.has(packageName)) {
      throw new Error(
        `Missing randomnessKeys entry for Marketplace package "${packageName}"`,
      );
    }
    return {
      packageName,
      randomnessKey:
        importedProductMetadata.randomnessKeys.get(packageName) ?? undefined,
    };
  }

  // If we get here, that means either something has gone wrong, or
  // the generated code is still using the old dependency system that relies
  // on namespaces. Check if we're in "strict" mode aka all dependencies are using
  // the new system. If so, fail fast.
  if (importedProductMetadata.strict) {
    throw new Error(`Missing Marketplace package name for ${type} "${key}"`);
  }

  // Fallback to the previous behavior (the API namespace)
  return { packageName: legacyFallback() };
}

function getUpstreamProduct(
  importedProductMetadata: ImportedProductMetadata,
  type: OntologyEntityTypeEnum,
  fullApiName: string,
): ResolvedUpstreamProduct {
  return resolveUpstreamProduct(
    importedProductMetadata,
    type,
    fullApiName,
    () => stripEntityNamespace(fullApiName),
  );
}

/**
 * Generic helper to build external recommendations grouped by package.
 * For non-value-type entities, the targetInputReadableId and upstreamOutputReadableId
 * are the same (the entity's readable ID).
 */
function getExternalRecommendationsForType<T>(
  items: Iterable<T>,
  getApiName: (item: T) => string,
  getReadableId: (item: T) => ReadableId,
  getProduct:
    | ResolvedUpstreamProduct
    | ((apiName: string) => ResolvedUpstreamProduct),
): GeneratedBlockExternalRecommendations[] {
  const groups = new Map<
    string,
    { randomnessKey?: string; mappings: ReadableIdMappingPair[] }
  >();

  for (const item of items) {
    const apiName = getApiName(item);
    const { packageName, randomnessKey } =
      typeof getProduct === "function" ? getProduct(apiName) : getProduct;
    const readableId = getReadableId(item);
    const pair: ReadableIdMappingPair = {
      targetInputReadableId: readableId,
      upstreamOutputReadableId: readableId,
    };

    const existing = groups.get(packageName);
    if (existing) {
      existing.mappings.push(pair);
    } else {
      groups.set(packageName, { randomnessKey, mappings: [pair] });
    }
  }

  return Array.from(groups.entries()).map(
    ([packageName, { randomnessKey, mappings }]) => ({
      upstreamPackageName: packageName,
      upstreamVersionCompatibility: DEFAULT_VERSION_RANGE,
      mappings,
      upstreamRandomnessKey: randomnessKey,
    }),
  );
}

function externalRecsForInterfaces({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.values(importedOntology.interfaceTypes),
    (i) => i.interfaceType.apiName,
    (i) => ridGenerator.getReadableId(i.interfaceType.rid),
    (apiName) =>
      getUpstreamProduct(
        importedProductMetadata,
        OntologyEntityTypeEnum.INTERFACE_TYPE,
        apiName,
      ),
  );
}

function externalRecsForInterfaceProperties({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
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
        (property) =>
          ridGenerator.getReadableId(property.interfaceDefinedPropertyType.rid),
        getUpstreamProduct(
          importedProductMetadata,
          OntologyEntityTypeEnum.INTERFACE_TYPE,
          interfaceApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceLinks({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
  inputShapes,
  shapeSpec,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    const interfaceApiName = interfaceBlock.interfaceType.apiName;
    const links = (interfaceBlock.interfaceType.links ?? []).filter((link) => {
      const id = ridGenerator.getReadableId(link.rid);
      return inputShapes.has(id) || shapeSpec?.inputs.has(id);
    });

    results.push(
      ...getExternalRecommendationsForType(
        links,
        (link) => link.metadata.apiName,
        (link) => ridGenerator.getReadableId(link.rid),
        getUpstreamProduct(
          importedProductMetadata,
          OntologyEntityTypeEnum.INTERFACE_TYPE,
          interfaceApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceActionTypeConstraints({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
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
        (constraint) => ridGenerator.getReadableId(constraint.rid),
        getUpstreamProduct(
          importedProductMetadata,
          OntologyEntityTypeEnum.INTERFACE_TYPE,
          interfaceApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForInterfaceParameterConstraints({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    const interfaceApiName = interfaceBlock.interfaceType.apiName;

    for (const constraint of interfaceBlock.interfaceType
      .actionTypeConstraints ?? []) {
      results.push(
        ...getExternalRecommendationsForType(
          Object.entries(constraint.parameters ?? {}),
          ([_paramRid, parameter]) => parameter.displayMetadata.apiName!,
          ([paramRid]) => ridGenerator.getReadableId(paramRid),
          getUpstreamProduct(
            importedProductMetadata,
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
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  // Collect SPTs from standalone shared property types
  const spts: Array<{
    apiName: string;
    rid: OntologyBlockDataV2["sharedPropertyTypes"][string]["sharedPropertyType"]["rid"];
  }> = [];

  for (const sptBlock of Object.values(importedOntology.sharedPropertyTypes)) {
    spts.push(sptBlock.sharedPropertyType);
  }

  // Collect SPTs embedded in interface propertiesV3
  for (const interfaceBlock of Object.values(importedOntology.interfaceTypes)) {
    for (const property of Object.values(
      interfaceBlock.interfaceType.propertiesV3 ?? {},
    )) {
      if (property.type === "sharedPropertyBasedPropertyType") {
        spts.push(property.sharedPropertyBasedPropertyType.sharedPropertyType);
      }
    }
  }

  return getExternalRecommendationsForType(
    spts,
    (spt) => spt.apiName,
    (spt) => ridGenerator.getReadableId(spt.rid),
    (apiName) =>
      getUpstreamProduct(
        importedProductMetadata,
        OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
        apiName,
      ),
  );
}

function externalRecsForObjects({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.entries(importedOntology.objectTypes).filter(
      ([_rid, o]) => o.objectType.apiName != null,
    ),
    ([_rid, o]) => o.objectType.apiName as string,
    ([rid]) => ridGenerator.getReadableId(rid),
    (apiName) =>
      getUpstreamProduct(
        importedProductMetadata,
        OntologyEntityTypeEnum.OBJECT_TYPE,
        apiName,
      ),
  );
}

function externalRecsForProperties({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const objectBlock of Object.values(importedOntology.objectTypes)) {
    const objectApiName = objectBlock.objectType.apiName;
    if (objectApiName == null) continue;

    const properties = Object.entries(
      objectBlock.objectType.propertyTypes,
    ).filter(([_propRid, p]) => p.apiName != null);

    results.push(
      ...getExternalRecommendationsForType(
        properties,
        ([_propRid, p]) => p.apiName as string,
        ([propRid]) => ridGenerator.getReadableId(propRid),
        getUpstreamProduct(
          importedProductMetadata,
          OntologyEntityTypeEnum.OBJECT_TYPE,
          objectApiName,
        ),
      ),
    );
  }

  return results;
}

function externalRecsForLinks({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.entries(importedOntology.linkTypes),
    ([_rid, l]) => l.linkType.id,
    ([rid]) => ridGenerator.getReadableId(rid),
    (id) =>
      getUpstreamProduct(
        importedProductMetadata,
        OntologyEntityTypeEnum.LINK_TYPE,
        id,
      ),
  );
}

function externalRecsForActions({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  return getExternalRecommendationsForType(
    Object.entries(importedOntology.actionTypes),
    ([_rid, a]) => (a.actionType as ActionType).metadata.apiName,
    ([rid]) => ridGenerator.getReadableId(rid),
    (apiName) =>
      getUpstreamProduct(
        importedProductMetadata,
        OntologyEntityTypeEnum.ACTION_TYPE,
        apiName,
      ),
  );
}

function externalRecsForActionParams({
  ridGenerator,
  importedOntology,
  importedProductMetadata,
}: RecommendationContext): GeneratedBlockExternalRecommendations[] {
  const results: GeneratedBlockExternalRecommendations[] = [];

  for (const [actionTypeRid, actionBlock] of Object.entries(
    importedOntology.actionTypes,
  )) {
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
          ridGenerator.getParameterReadableId(actionTypeRid, paramId),
        getUpstreamProduct(
          importedProductMetadata,
          OntologyEntityTypeEnum.ACTION_TYPE,
          actionApiName,
        ),
      ),
    );
  }

  return results;
}

/** Value-type namespaces identify types; Marketplace ownership and salt are registered separately. */
export function getValueTypeUpstreamProduct(
  importedProductMetadata: ImportedProductMetadata,
  valueType: Pick<
    OntologyIrValueTypeReferenceWithMetadata,
    "apiName" | "version" | "packageNamespace"
  >,
): ResolvedUpstreamProduct {
  return resolveUpstreamProduct(
    importedProductMetadata,
    OntologyEntityTypeEnum.VALUE_TYPE,
    getValueTypeReferenceKey(valueType.apiName, valueType.version),
    () => valueType.packageNamespace,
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
  importedProductMetadata: ImportedProductMetadata,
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

    const mappingsByPackage = new Map<
      string,
      { randomnessKey?: string; mappings: ReadableIdMappingPair[] }
    >();
    for (const valueType of consumedVersions) {
      const { packageName, randomnessKey } = getValueTypeUpstreamProduct(
        importedProductMetadata,
        {
          apiName,
          ...valueType,
        },
      );
      const group = mappingsByPackage.get(packageName) ?? {
        randomnessKey,
        mappings: [],
      };
      group.mappings.push({
        targetInputReadableId: ReadableIdGenerator.getForConsumedValueType(
          apiName,
          valueType.version,
        ),
        upstreamOutputReadableId: ReadableIdGenerator.getForProducedValueType(
          apiName,
          valueType.version,
        ),
      });
      mappingsByPackage.set(packageName, group);
    }

    for (const [
      upstreamPackageName,
      { randomnessKey, mappings },
    ] of mappingsByPackage) {
      results.push({
        upstreamPackageName,
        upstreamVersionCompatibility: DEFAULT_VERSION_RANGE,
        mappings,
        ...(randomnessKey !== undefined
          ? { upstreamRandomnessKey: randomnessKey }
          : {}),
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
      context.importedProductMetadata,
    ),
  ];
}
