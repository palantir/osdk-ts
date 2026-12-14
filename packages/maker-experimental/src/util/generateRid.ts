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
  InterfaceTypeSchemaTransitionRid,
  MarkingType,
  ValueTypeReference,
} from "@osdk/client.unstable";
import type {
  ActionTypeRid,
  DatasourceLocator,
  FilesDatasourceLocator,
  GeotimeSeriesIntegrationRid,
  GroupId,
  InputEntityIdentifier,
  InputPreset,
  InputShape,
  InputShapeMetadata,
  InterfaceActionTypeConstraintRid,
  InterfaceLinkTypeRid,
  InterfaceParameterConstraintRid,
  InterfacePropertyTypeRid,
  InterfaceTypeRid,
  LinkTypeRid,
  ObjectTypeRid,
  OutputShape,
  PropertyTypeRid,
  ResolvedDatasourceColumnShape,
  SharedPropertyTypeRid,
  StructFieldRid,
  TimeSeriesSyncRid,
} from "@osdk/client.unstable/api";
// ParameterRid is defined in ontology-metadata but may not be re-exported through the main API
type ParameterRid = string;
import { createHash } from "crypto";

import {
  asEntityStableId,
  cleanAndValidateLinkTypeId,
  type EntityStableId,
  type OntologyDefinition,
} from "@osdk/maker";

import { toBlockShapeId } from "../cli/marketplaceSerialization/CodeBlockSpec.js";
import type { InputMappingEntry } from "../cli/marketplaceSerialization/index.js";

// Given a unique key generates a rid deterministically (from a lock file eventually)
export type ReadableId = string & { __brand: "ReadableId" };

/**
 * Placeholder interface for OntologyRidGenerator
 * This should be filled in with actual implementation
 */
// Types for datasource locators
export interface DatasetDatasourceLocator {
  rid: string;
  branchId: string;
}

export interface StreamLocator {
  streamLocatorRid: string;
  branchId: string;
}

export interface RestrictedViewLocator {
  rid: string;
}

export interface MediaSetViewLocator {
  mediaSetRid: string;
  mediaSetViewRid: string;
  mediaSetBranchRid: string;
}

export interface OntologyRidGenerator {
  getActionTypeRids(): BiMap<ReadableId, ActionTypeRid>;
  getParameterRidAndIds(): Map<string, BiMap<ReadableId, ParameterRidAndId>>;
  getInterfaceRids(): BiMap<ReadableId, InterfaceTypeRid>;
  getSharedPropertyTypeRids(): BiMap<ReadableId, SharedPropertyTypeRid>;
  getInterfaceLinkTypeRids(): BiMap<ReadableId, InterfaceLinkTypeRid>;
  getInterfacePropertyTypeRids(): BiMap<ReadableId, InterfacePropertyTypeRid>;
  getPropertyTypeRids(): BiMap<ReadableId, PropertyTypeRid>;
  getDatasourceLocators(): BiMap<ReadableId, DatasourceLocator>;
  getDirectDatasourceLocators(): BiMap<ReadableId, DatasourceLocator>;
  getFilesDatasourceLocators(): BiMap<ReadableId, FilesDatasourceLocator>;
  getGeotimeSeriesIntegrationRids(): BiMap<
    ReadableId,
    GeotimeSeriesIntegrationRid
  >;
  getTimeSeriesSyncs(): BiMap<ReadableId, TimeSeriesSyncRid>;
  getColumnShapes(): BiMap<ReadableId, ResolvedDatasourceColumnShape>;
  getDirectDatasourceColumnShapes(): BiMap<
    ReadableId,
    ResolvedDatasourceColumnShape
  >;
  getObjectTypeRids(): BiMap<ReadableId, ObjectTypeRid>;
  getLinkTypeRids(): BiMap<ReadableId, LinkTypeRid>;
  getGroupIds(): BiMap<ReadableId, GroupId>;
  getConsumedValueTypeReferences(): BiMap<ReadableId, ValueTypeReference>;
  getProducedValueTypeReferences(): Map<ValueTypeReference, ReadableId>;
  valueTypeMappingForReference(valueTypeReference: ValueTypeReference): {
    input: ReadableId;
    output: ReadableId;
  };
  hashString(input: string): string;
  // Generic RID generation for types without specific generators (datasources, sections, etc.)
  generateRid(key: string): string;
  generateDatasourceRid(datasourceName: string): string;
  generateValidationRuleRid(
    actionTypeId: EntityStableId,
    index: number,
  ): string;
  generateSectionRid(sectionId: string): string;
  generatePropertySecurityGroupRid(groupName: string): string;
  generateRidForInterface(interfaceId: EntityStableId): InterfaceTypeRid;
  generateRidForInterfaceLinkType(
    apiName: string,
    interfaceTypeId: EntityStableId,
  ): InterfaceLinkTypeRid;
  generateRidForInterfaceActionTypeConstraint(
    apiName: string,
    interfaceTypeId: EntityStableId,
  ): InterfaceActionTypeConstraintRid;
  generateRidForInterfaceParameterConstraint(
    constraintApiName: string,
    interfaceTypeId: EntityStableId,
    paramApiName: string,
  ): InterfaceParameterConstraintRid;
  generateRidForInterfaceSchemaTransition(
    transitionId: string,
    interfaceTypeId: EntityStableId,
  ): InterfaceTypeSchemaTransitionRid;
  getInterfaceActionTypeConstraintRids(): BiMap<
    ReadableId,
    InterfaceActionTypeConstraintRid
  >;
  getInterfaceParameterConstraintRids(): BiMap<
    ReadableId,
    InterfaceParameterConstraintRid
  >;
  generateRidForObjectType(objectTypeId: EntityStableId): ObjectTypeRid;
  generateRidForValueType(
    valueTypeId: EntityStableId,
    version: string,
  ): ValueTypeReference;
  generateRidForTimeSeriesSync(name: string): TimeSeriesSyncRid;
  generateRidForLinkType(linkTypeId: EntityStableId): LinkTypeRid;
  generateRidForGeotimeSeriesIntegration(
    name: string,
  ): GeotimeSeriesIntegrationRid;
  generateRidForActionType(actionTypeId: EntityStableId): ActionTypeRid;
  generateRidForParameter(
    actionTypeId: EntityStableId,
    parameterId: string,
  ): ParameterRid;
  generateSptRid(sptId: EntityStableId): SharedPropertyTypeRid;
  generatePropertyRid(
    propertyId: EntityStableId,
    objectTypeId: EntityStableId,
  ): PropertyTypeRid;
  generateInterfacePropertyTypeRid(
    propertyId: EntityStableId,
    interfaceTypeId: EntityStableId,
  ): InterfacePropertyTypeRid;
  generateIptRidFromSptRid(sptRid: string): InterfacePropertyTypeRid;
  generateStructFieldRid(
    propertyId: EntityStableId,
    apiName: string,
  ): StructFieldRid;
  // Datasource locator methods
  generateDatasetLocator(
    dataSetName: string,
    columnNames: Set<string>,
  ): DatasetDatasourceLocator;
  generateDirectDatasourceLocator(
    dataSetName: string,
    columnNames: Set<string>,
    branchId: string,
  ): DatasetDatasourceLocator;
  generateStreamLocator(
    streamName: string,
    columnNames: Set<string>,
  ): StreamLocator;
  generateRestrictedViewLocator(
    restrictedViewName: string,
    columnNames: Set<string>,
  ): RestrictedViewLocator;
  generateMediaSetViewLocator(mediaSetViewName: string): MediaSetViewLocator;
  toBlockInternalId(readableId: ReadableId): string;
  generateObjectTypeId(objectTypeId: EntityStableId): string;
  getObjectTypeIds(): BiMap<ReadableId, string>;
  registerOntology?(ontology: OntologyDefinition): void;
  resolveObjectTypeId(apiName: string): EntityStableId;
  resolvePropertyId(
    objectTypeApiName: string,
    propertyApiName: string,
  ): EntityStableId;
  resolveInterfaceId(apiName: string): EntityStableId;
  resolveSptId(apiName: string): EntityStableId;
  resolveLinkTypeId(apiNameOrId: string): EntityStableId;
  resolveActionTypeId(apiName: string): EntityStableId;
  resolveValueTypeId(apiName: string): EntityStableId;
}

export interface ParameterRidAndId {
  rid: ParameterRid;
  id: string;
}

/**
 * Simple BiMap interface (placeholder)
 */
export interface BiMap<K, V> {
  get(key: K): V | undefined;
  put(key: K, value: V): void;
  asMap(): Map<K, V>;
  inverse(): BiMap<V, K>;
  entries(): IterableIterator<[K, V]>;
  includes(key: K): boolean;
}

/**
 * BlockShapes container for input and output shapes
 */
export interface BlockShapes {
  inputPresets?: Map<ReadableId, InputPreset>;
  inputShapes: Map<ReadableId, InputShape>;
  outputShapes: Map<ReadableId, OutputShape>;
  inputShapeMetadata: Map<ReadableId, InputShapeMetadata>;
  inputMappings: InputMappingEntry[];
}

/**
 * Shapes declared by their source identities, for Foundry CLI to materialize into shapes and
 * presets from build metadata. The CLI rejects a readable ID that is also one of the block's
 * shapes, so these never appear in `BlockShapes`.
 */
export interface ShapeSpec {
  inputs: Map<ReadableId, InputEntityIdentifier>;
  inputShapeMetadata: Map<ReadableId, InputShapeMetadata>;
}

/**
 * ReadableId generator functions matching Java's ReadableIdGenerator
 */
export class ReadableIdGenerator {
  static get(interfaceTypeApiName: string): ReadableId;
  static get(
    interfaceApiName: string,
    interfaceLinkTypeApiName: string,
  ): ReadableId;
  static get(arg1: string, arg2?: string): ReadableId {
    if (arg2 !== undefined) {
      // Interface link type
      return `interface-link-type-${arg1}-${arg2}` as ReadableId;
    }
    // Single argument - check context to determine type
    // This will be called from specific methods
    return arg1 as ReadableId;
  }

  static getForInterface(interfaceTypeApiName: string): ReadableId {
    return `interface-${interfaceTypeApiName}` as ReadableId;
  }

  static getForObjectType(objectTypeApiName: string): ReadableId {
    return `object-type-${objectTypeApiName}` as ReadableId;
  }

  static getForCompassFolder(folderId: string): ReadableId {
    return `compass-folder-${folderId}` as ReadableId;
  }

  static getForCompassFolderOutput(folderId: string): ReadableId {
    return `compass-folder-output-${folderId}` as ReadableId;
  }

  static getForStream(streamName: string): ReadableId {
    return `stream-datasource-${streamName}` as ReadableId;
  }

  static getForStreamColumn(
    streamName: string,
    columnName: string,
  ): ReadableId {
    return `stream-datasource-column-${streamName}-${columnName}` as ReadableId;
  }

  static getForTimeSeriesSync(timeSeriesSyncName: string): ReadableId {
    return `time-series-sync-${timeSeriesSyncName}` as ReadableId;
  }

  static getForDataset(dataSetName: string): ReadableId {
    return `dataset-datasource-${dataSetName}` as ReadableId;
  }

  static getForDatasetOutput(dataSetName: string): ReadableId {
    return `dataset-datasource-output-${dataSetName}` as ReadableId;
  }

  static getForDatasetColumn(
    dataSetName: string,
    columnName: string,
  ): ReadableId {
    return `dataset-datasource-column-${dataSetName}-${columnName}` as ReadableId;
  }

  static getForDatasetColumnOutput(
    dataSetName: string,
    columnName: string,
  ): ReadableId {
    return `dataset-datasource-column-output-${dataSetName}-${columnName}` as ReadableId;
  }

  static getProducedReadableId(consumedReadableId: ReadableId): ReadableId {
    return `produced-${consumedReadableId}` as ReadableId;
  }

  static getForMediaSetView(mediaSetViewName: string): ReadableId {
    return `media-set-view-${mediaSetViewName}` as ReadableId;
  }

  static getForMediaSetViewOutput(mediaSetViewName: string): ReadableId {
    return `media-set-view-output-${mediaSetViewName}` as ReadableId;
  }

  static getForRestrictedView(restrictedViewName: string): ReadableId {
    return `restricted-view-datasource-${restrictedViewName}` as ReadableId;
  }

  static getForRestrictedViewColumn(
    restrictedViewName: string,
    columnName: string,
  ): ReadableId {
    return `restricted-view-datasource-column-${restrictedViewName}-${columnName}` as ReadableId;
  }

  static getForLinkType(linkTypeId: string): ReadableId {
    return `link-type-${linkTypeId}` as ReadableId;
  }

  static getForGeotimeSeriesIntegration(name: string): ReadableId {
    return `geotime-series-integration-${name}` as ReadableId;
  }

  static getForActionType(actionTypeApiName: string): ReadableId {
    return `action-type-${actionTypeApiName}` as ReadableId;
  }

  static getForParameter(actionName: string, parameterId: string): ReadableId {
    return `action-${actionName}-parameter-${parameterId}` as ReadableId;
  }

  static getForGroup(groupId: string): ReadableId {
    return `group-${groupId}` as ReadableId;
  }

  static getForProducedValueType(
    valueTypeApiName: string,
    version: string,
  ): ReadableId {
    return `produced-value-type-${valueTypeApiName}-${version}` as ReadableId;
  }

  static getForConsumedValueType(
    valueTypeApiName: string,
    version: string,
  ): ReadableId {
    return `consumed-value-type-${valueTypeApiName}-${version}` as ReadableId;
  }

  static getForSpt(fieldApiName: string): ReadableId {
    return `shared-property-type-${fieldApiName}` as ReadableId;
  }

  static getForObjectProperty(
    objectTypeApiName: string,
    fieldApiName: string,
  ): ReadableId {
    return `${objectTypeApiName}-property-type-${fieldApiName}` as ReadableId;
  }

  static getForInterfaceProperty(
    interfaceTypeApiName: string,
    interfacePropertyTypeApiName: string,
  ): ReadableId {
    return `interface-property-type-${interfaceTypeApiName}-${interfacePropertyTypeApiName}` as ReadableId;
  }

  static getForSptBackedInterfaceProperty(sptApiName: string): ReadableId;
  static getForSptBackedInterfaceProperty(
    interfaceTypeApiName: string,
    sptApiName: string,
  ): ReadableId;
  static getForSptBackedInterfaceProperty(
    arg1: string,
    arg2?: string,
  ): ReadableId {
    if (arg2 !== undefined) {
      return `interface-property-type-${arg1}-${arg2}` as ReadableId;
    }
    return `interface-property-type-${arg1}` as ReadableId;
  }

  static getForInterfaceLinkType(
    interfaceApiName: string,
    interfaceLinkTypeApiName: string,
  ): ReadableId {
    return `interface-link-type-${interfaceApiName}-${interfaceLinkTypeApiName}` as ReadableId;
  }

  static getForInterfaceActionTypeConstraint(
    interfaceApiName: string,
    constraintApiName: string,
  ): ReadableId {
    return `interface-action-type-constraint-${interfaceApiName}-${constraintApiName}` as ReadableId;
  }

  static getForInterfaceSchemaTransition(
    interfaceApiName: string,
    transitionId: string,
  ): ReadableId {
    return `interface-schema-transition-${interfaceApiName}-${transitionId}` as ReadableId;
  }

  static getForSchemaMigrationInputs(): ReadableId {
    return "schema-migration-inputs" as ReadableId;
  }

  static getForSchemaMigrationCandidateMarkingsInput(
    propertyReadableId: ReadableId,
  ): ReadableId {
    return `migration-${propertyReadableId}-backfill-marking-ref` as ReadableId;
  }

  static getForInterfaceParameterConstraint(
    interfaceApiName: string,
    constraintApiName: string,
    paramApiName: string,
  ): ReadableId {
    return `interface-parameter-constraint-${interfaceApiName}-${constraintApiName}-${paramApiName}` as ReadableId;
  }

  static getForMarking(
    markingId: string,
    supportedMarkingsType: "CBAC" | "MANDATORY",
  ): ReadableId {
    return `marking-${markingId}-${supportedMarkingsType}` as ReadableId;
  }

  static getForMarkingSet(markings: Record<string, MarkingType>): ReadableId {
    const entries = Object.keys(markings)
      .sort()
      .map((group) => [group, markings[group]] as const);
    if (entries.length === 1) {
      return this.getForMarking(entries[0][0], entries[0][1]);
    }
    return `marking-set-${JSON.stringify(entries)}` as ReadableId;
  }

  static getForFunction(functionApiName: string): ReadableId {
    return `function-${functionApiName}` as ReadableId;
  }

  static getForConsumedFunction(functionApiName: string): ReadableId {
    return `consumed-function-${functionApiName}` as ReadableId;
  }
}

export class BiMapImpl<K, V> implements BiMap<K, V> {
  forward: Map<K, V>;
  backward: Map<V, K>;
  public static create<K, V>(): BiMap<K, V> {
    return new BiMapImpl(new Map<K, V>(), new Map<V, K>());
  }

  private constructor(forward: Map<K, V>, backward: Map<V, K>) {
    this.forward = forward;
    this.backward = backward;
  }
  includes(key: K): boolean {
    return this.forward.has(key);
  }
  asMap(): Map<K, V> {
    return this.forward;
  }

  get(key: K): V | undefined {
    return this.forward.get(key);
  }

  put(key: K, value: V): void {
    this.forward.set(key, value);
    this.backward.set(value, key);
  }

  inverse(): BiMap<V, K> {
    return new BiMapImpl(this.backward, this.forward);
  }
  entries(): IterableIterator<[K, V]> {
    return this.forward.entries();
  }
}

export class OntologyRidGeneratorImpl implements OntologyRidGenerator {
  private readonly actionTypeRids: BiMap<ReadableId, ActionTypeRid>;
  private readonly parameterRids: Map<
    string,
    BiMap<ReadableId, ParameterRidAndId>
  >;
  private readonly interfaceRids: BiMap<ReadableId, InterfaceTypeRid>;
  private readonly sharedPropertyTypeRids: BiMap<
    ReadableId,
    SharedPropertyTypeRid
  >;
  private readonly interfaceLinkTypeRids: BiMap<
    ReadableId,
    InterfaceLinkTypeRid
  >;
  private readonly interfaceActionTypeConstraintRids: BiMap<
    ReadableId,
    InterfaceActionTypeConstraintRid
  >;
  private readonly interfaceParameterConstraintRids: BiMap<
    ReadableId,
    InterfaceParameterConstraintRid
  >;
  private readonly interfacePropertyTypeRids: BiMap<
    ReadableId,
    InterfacePropertyTypeRid
  >;
  private readonly geotimeSeriesIntegrationRids: BiMap<
    ReadableId,
    GeotimeSeriesIntegrationRid
  >;
  private readonly objectTypeRids: BiMap<ReadableId, ObjectTypeRid>;
  private readonly propertyTypeRids: BiMap<ReadableId, PropertyTypeRid>;
  private readonly consumedValueTypeReferences: BiMap<
    ReadableId,
    ValueTypeReference
  >;
  private readonly producedValueTypeReferences: Map<
    ValueTypeReference,
    ReadableId
  >;
  private readonly datasourceLocators: BiMap<ReadableId, DatasourceLocator>;
  private readonly directDatasourceLocators: BiMap<
    ReadableId,
    DatasourceLocator
  >;
  private readonly filesDatasourceLocators: BiMap<
    ReadableId,
    FilesDatasourceLocator
  >;
  private readonly timeSeriesSyncs: BiMap<ReadableId, TimeSeriesSyncRid>;
  private readonly columnShapes: BiMap<
    ReadableId,
    ResolvedDatasourceColumnShape
  >;
  private readonly directDatasourceColumnShapes: BiMap<
    ReadableId,
    ResolvedDatasourceColumnShape
  >;
  private readonly linkTypeRids: BiMap<ReadableId, LinkTypeRid>;
  private readonly groupIds: BiMap<ReadableId, GroupId>;
  private readonly objectTypeIds: BiMap<ReadableId, string>;
  private readonly objectTypeStableIds = new Map<string, EntityStableId>();
  private readonly propertyStableIds = new Map<string, EntityStableId>();
  private readonly interfaceStableIds = new Map<string, EntityStableId>();
  private readonly sptStableIds = new Map<string, EntityStableId>();
  private readonly linkTypeStableIds = new Map<string, EntityStableId>();
  private readonly actionTypeStableIds = new Map<string, EntityStableId>();
  private readonly valueTypeStableIds = new Map<string, EntityStableId>();
  private readonly randomnessUuid?: string;

  constructor(importedTypes: OntologyDefinition, randomnessUuid?: string) {
    this.objectTypeRids = BiMapImpl.create();
    this.registerOntology(importedTypes);

    Object.entries(importedTypes.OBJECT_TYPE)
      .filter(([_apiName, object]) => object.ridHint !== undefined)
      .map(([_apiName, object]) =>
        this.objectTypeRids.put(
          ReadableIdGenerator.getForObjectType(object.id),
          object.ridHint!,
        ),
      );
    this.randomnessUuid = randomnessUuid;
    this.geotimeSeriesIntegrationRids = BiMapImpl.create();
    this.interfaceLinkTypeRids = BiMapImpl.create();
    this.interfaceActionTypeConstraintRids = BiMapImpl.create();
    this.interfaceParameterConstraintRids = BiMapImpl.create();
    this.interfacePropertyTypeRids = BiMapImpl.create();
    this.interfaceRids = BiMapImpl.create();
    this.actionTypeRids = BiMapImpl.create();
    this.parameterRids = new Map();
    this.sharedPropertyTypeRids = BiMapImpl.create();
    this.consumedValueTypeReferences = BiMapImpl.create();
    this.producedValueTypeReferences = new Map();
    this.datasourceLocators = BiMapImpl.create();
    this.directDatasourceLocators = BiMapImpl.create();
    this.filesDatasourceLocators = BiMapImpl.create();
    this.columnShapes = BiMapImpl.create();
    this.directDatasourceColumnShapes = BiMapImpl.create();
    this.propertyTypeRids = BiMapImpl.create();
    this.timeSeriesSyncs = BiMapImpl.create();
    this.linkTypeRids = BiMapImpl.create();
    this.groupIds = BiMapImpl.create();
    this.objectTypeIds = BiMapImpl.create();
  }

  registerOntology(ontology: OntologyDefinition): void {
    for (const [apiName, objectType] of Object.entries(ontology.OBJECT_TYPE)) {
      this.objectTypeStableIds.set(apiName, objectType.id);
      this.objectTypeStableIds.set(objectType.apiName, objectType.id);
      for (const property of objectType.properties ?? []) {
        this.propertyStableIds.set(
          `${apiName}.${property.apiName}`,
          property.id,
        );
        this.propertyStableIds.set(
          `${objectType.apiName}.${property.apiName}`,
          property.id,
        );
      }
    }
    for (const [apiName, interfaceType] of Object.entries(
      ontology.INTERFACE_TYPE,
    )) {
      this.interfaceStableIds.set(apiName, interfaceType.id);
      this.interfaceStableIds.set(interfaceType.apiName, interfaceType.id);
    }
    for (const [apiName, spt] of Object.entries(
      ontology.SHARED_PROPERTY_TYPE,
    )) {
      this.sptStableIds.set(apiName, spt.id);
      this.sptStableIds.set(spt.apiName, spt.id);
    }
    for (const [apiName, link] of Object.entries(ontology.LINK_TYPE)) {
      this.linkTypeStableIds.set(cleanAndValidateLinkTypeId(apiName), link.id);
      this.linkTypeStableIds.set(
        cleanAndValidateLinkTypeId(link.apiName),
        link.id,
      );
    }
    for (const [apiName, action] of Object.entries(ontology.ACTION_TYPE)) {
      this.actionTypeStableIds.set(apiName, action.id);
      this.actionTypeStableIds.set(action.apiName, action.id);
    }
    for (const [apiName, versions] of Object.entries(ontology.VALUE_TYPE)) {
      if (versions.length > 0) {
        this.valueTypeStableIds.set(apiName, versions[0].id);
      }
    }
  }

  resolveObjectTypeId(apiName: string): EntityStableId {
    return this.objectTypeStableIds.get(apiName) ?? asEntityStableId(apiName);
  }

  resolvePropertyId(
    objectTypeApiName: string,
    propertyApiName: string,
  ): EntityStableId {
    return (
      this.propertyStableIds.get(`${objectTypeApiName}.${propertyApiName}`) ??
      asEntityStableId(propertyApiName)
    );
  }

  resolveInterfaceId(apiName: string): EntityStableId {
    return this.interfaceStableIds.get(apiName) ?? asEntityStableId(apiName);
  }

  resolveSptId(apiName: string): EntityStableId {
    return this.sptStableIds.get(apiName) ?? asEntityStableId(apiName);
  }

  resolveLinkTypeId(apiNameOrId: string): EntityStableId {
    return (
      this.linkTypeStableIds.get(apiNameOrId) ?? asEntityStableId(apiNameOrId)
    );
  }

  resolveActionTypeId(apiName: string): EntityStableId {
    return this.actionTypeStableIds.get(apiName) ?? asEntityStableId(apiName);
  }

  resolveValueTypeId(apiName: string): EntityStableId {
    return this.valueTypeStableIds.get(apiName) ?? asEntityStableId(apiName);
  }

  hashString(input: string): string {
    const stringToHash = this.randomnessUuid
      ? `${input}-${this.randomnessUuid}`
      : input;
    return createHash("sha256").update(stringToHash, "utf8").digest("hex");
  }

  // Generic RID generation for types without specific generators
  generateRid(key: string): string {
    return `ri.ontology-metadata.temp.unknown.${this.hashString(key)}`;
  }

  // Datasource RID matching Java's RidUtils.getDatasourceRidFromName format
  generateDatasourceRid(datasourceName: string): string {
    return `ri.ontology.main.datasource.${toBlockShapeId(
      datasourceName,
      this.randomnessUuid,
    )}`;
  }

  // Validation rule RID matching Java's format
  generateValidationRuleRid(actionTypeId: string, index: number): string {
    return `ri.ontology-metadata.temp.validation-rule.${this.hashString(
      `${actionTypeId}.${index}`,
    )}`;
  }

  // Section RID matching Java's format: ri.ontology-metadata.temp.section.{hash(sectionId)}
  generateSectionRid(sectionId: string): string {
    return `ri.ontology-metadata.temp.section.${this.hashString(sectionId)}`;
  }

  // Property security group RID matching Java's format
  generatePropertySecurityGroupRid(groupName: string): string {
    return `ri.ontology-metadata.temp.property-security-group.${this.hashString(
      groupName,
    )}`;
  }

  getActionTypeRids(): BiMap<ReadableId, ActionTypeRid> {
    return this.actionTypeRids;
  }

  getParameterRidAndIds(): Map<string, BiMap<ReadableId, ParameterRidAndId>> {
    return this.parameterRids;
  }

  getInterfaceRids(): BiMap<ReadableId, InterfaceTypeRid> {
    return this.interfaceRids;
  }

  getSharedPropertyTypeRids(): BiMap<ReadableId, SharedPropertyTypeRid> {
    return this.sharedPropertyTypeRids;
  }

  getInterfaceLinkTypeRids(): BiMap<ReadableId, InterfaceLinkTypeRid> {
    return this.interfaceLinkTypeRids;
  }

  getInterfaceActionTypeConstraintRids(): BiMap<
    ReadableId,
    InterfaceActionTypeConstraintRid
  > {
    return this.interfaceActionTypeConstraintRids;
  }

  getInterfaceParameterConstraintRids(): BiMap<
    ReadableId,
    InterfaceParameterConstraintRid
  > {
    return this.interfaceParameterConstraintRids;
  }

  getInterfacePropertyTypeRids(): BiMap<ReadableId, InterfacePropertyTypeRid> {
    return this.interfacePropertyTypeRids;
  }

  getPropertyTypeRids(): BiMap<ReadableId, PropertyTypeRid> {
    return this.propertyTypeRids;
  }

  getDatasourceLocators(): BiMap<ReadableId, DatasourceLocator> {
    return this.datasourceLocators;
  }

  getDirectDatasourceLocators(): BiMap<ReadableId, DatasourceLocator> {
    return this.directDatasourceLocators;
  }

  getFilesDatasourceLocators(): BiMap<ReadableId, FilesDatasourceLocator> {
    return this.filesDatasourceLocators;
  }

  getGeotimeSeriesIntegrationRids(): BiMap<
    ReadableId,
    GeotimeSeriesIntegrationRid
  > {
    return this.geotimeSeriesIntegrationRids;
  }

  getTimeSeriesSyncs(): BiMap<ReadableId, TimeSeriesSyncRid> {
    return this.timeSeriesSyncs;
  }

  getColumnShapes(): BiMap<ReadableId, ResolvedDatasourceColumnShape> {
    return this.columnShapes;
  }

  getDirectDatasourceColumnShapes(): BiMap<
    ReadableId,
    ResolvedDatasourceColumnShape
  > {
    return this.directDatasourceColumnShapes;
  }

  getObjectTypeRids(): BiMap<ReadableId, ObjectTypeRid> {
    return this.objectTypeRids;
  }

  getLinkTypeRids(): BiMap<ReadableId, LinkTypeRid> {
    return this.linkTypeRids;
  }

  getGroupIds(): BiMap<ReadableId, GroupId> {
    return this.groupIds;
  }

  getConsumedValueTypeReferences(): BiMap<ReadableId, ValueTypeReference> {
    return this.consumedValueTypeReferences;
  }

  getProducedValueTypeReferences(): Map<ValueTypeReference, ReadableId> {
    return this.producedValueTypeReferences;
  }

  valueTypeMappingForReference(valueTypeReference: ValueTypeReference): {
    input: ReadableId;
    output: ReadableId;
  } {
    const input = this.consumedValueTypeReferences
      .inverse()
      .get(valueTypeReference);
    const output = this.producedValueTypeReferences.get(valueTypeReference);

    if (!input || !output) {
      throw new Error(`Missing readable ID for value type reference`);
    }

    return { input, output };
  }

  // Interface types
  generateRidForInterface(interfaceId: string): InterfaceTypeRid {
    const rid = `ri.ontology-metadata.temp.interface-type.${this.hashString(
      interfaceId,
    )}` as InterfaceTypeRid;
    this.interfaceRids.put(
      ReadableIdGenerator.getForInterface(interfaceId),
      rid,
    );
    return rid;
  }

  // Interface Link Types
  generateRidForInterfaceLinkType(
    apiName: string,
    interfaceTypeId: string,
  ): InterfaceLinkTypeRid {
    const readableId = ReadableIdGenerator.getForInterfaceLinkType(
      interfaceTypeId,
      apiName,
    );
    const rid =
      `ri.ontology-metadata.temp.interface-link-type.${this.hashString(
        readableId,
      )}` as InterfaceLinkTypeRid;
    this.interfaceLinkTypeRids.put(readableId, rid);
    return rid;
  }

  // Interface Action Type Constraints
  generateRidForInterfaceActionTypeConstraint(
    apiName: string,
    interfaceTypeId: string,
  ): InterfaceActionTypeConstraintRid {
    const readableId = ReadableIdGenerator.getForInterfaceActionTypeConstraint(
      interfaceTypeId,
      apiName,
    );
    const rid =
      `ri.ontology-metadata.temp.interface-action-type-constraint.${this.hashString(
        readableId,
      )}` as InterfaceActionTypeConstraintRid;
    this.interfaceActionTypeConstraintRids.put(readableId, rid);
    return rid;
  }

  // Interface Parameter Constraints
  generateRidForInterfaceParameterConstraint(
    constraintApiName: string,
    interfaceTypeId: string,
    paramApiName: string,
  ): InterfaceParameterConstraintRid {
    const readableId = ReadableIdGenerator.getForInterfaceParameterConstraint(
      interfaceTypeId,
      constraintApiName,
      paramApiName,
    );
    const rid =
      `ri.ontology-metadata.temp.interface-parameter-constraint.${this.hashString(
        readableId,
      )}` as InterfaceParameterConstraintRid;
    this.interfaceParameterConstraintRids.put(readableId, rid);
    return rid;
  }

  // Interface Schema Transitions
  generateRidForInterfaceSchemaTransition(
    transitionId: string,
    interfaceTypeId: string,
  ): InterfaceTypeSchemaTransitionRid {
    const readableId = ReadableIdGenerator.getForInterfaceSchemaTransition(
      interfaceTypeId,
      transitionId,
    );
    return `ri.ontology-metadata.temp.interface-schema-transition.${this.hashString(
      readableId,
    )}` as InterfaceTypeSchemaTransitionRid;
  }

  // Object Types
  generateRidForObjectType(objectTypeId: string): ObjectTypeRid {
    const readableId = ReadableIdGenerator.getForObjectType(objectTypeId);
    if (this.objectTypeRids.includes(readableId)) {
      return this.objectTypeRids.get(readableId)!;
    }
    const rid = `ri.ontology-metadata.temp.object-type.${this.hashString(
      objectTypeId,
    )}` as ObjectTypeRid;
    this.objectTypeRids.put(readableId, rid);
    return rid;
  }

  // Value Types
  generateRidForValueType(
    valueTypeId: string,
    version: string,
  ): ValueTypeReference {
    const versionIdentity = this.randomnessUuid
      ? `${valueTypeId}-${this.randomnessUuid}-${version}`
      : `${valueTypeId}-${version}`;
    const versionHash = createHash("md5")
      .update(versionIdentity, "utf8")
      .digest("hex");
    const versionId = `${versionHash.slice(0, 8)}-${versionHash.slice(
      8,
      12,
    )}-${versionHash.slice(12, 16)}-${versionHash.slice(16, 20)}-${versionHash.slice(
      20,
      32,
    )}`;
    const valueTypeReference = {
      rid: `ri.ontology-metadata.temp.value-type.${this.hashString(valueTypeId)}`,
      versionId,
    } as ValueTypeReference;

    this.consumedValueTypeReferences.put(
      ReadableIdGenerator.getForConsumedValueType(valueTypeId, version),
      valueTypeReference,
    );
    this.producedValueTypeReferences.set(
      valueTypeReference,
      ReadableIdGenerator.getForProducedValueType(valueTypeId, version),
    );
    return valueTypeReference;
  }

  generateRidForTimeSeriesSync(name: string): TimeSeriesSyncRid {
    const rid = `ri.ontology-metadata.temp.time-series-sync.${this.hashString(
      name,
    )}` as TimeSeriesSyncRid;
    this.timeSeriesSyncs.put(
      ReadableIdGenerator.getForTimeSeriesSync(name),
      rid,
    );
    return rid;
  }

  generateRidForLinkType(linkTypeId: string): LinkTypeRid {
    const rid = `ri.ontology-metadata.temp.link-type.${this.hashString(
      linkTypeId,
    )}` as LinkTypeRid;
    this.linkTypeRids.put(ReadableIdGenerator.getForLinkType(linkTypeId), rid);
    return rid;
  }

  generateRidForGeotimeSeriesIntegration(
    name: string,
  ): GeotimeSeriesIntegrationRid {
    const rid =
      `ri.ontology-metadata.temp.geotime-series-integration.${this.hashString(
        name,
      )}` as GeotimeSeriesIntegrationRid;
    this.geotimeSeriesIntegrationRids.put(
      ReadableIdGenerator.getForGeotimeSeriesIntegration(name),
      rid,
    );
    return rid;
  }

  generateRidForActionType(actionTypeId: string): ActionTypeRid {
    const rid = `ri.ontology-metadata.temp.action-type.${this.hashString(
      actionTypeId,
    )}` as ActionTypeRid;
    this.actionTypeRids.put(
      ReadableIdGenerator.getForActionType(actionTypeId),
      rid,
    );
    return rid;
  }

  generateRidForParameter(
    actionTypeId: string,
    parameterId: string,
  ): ParameterRid {
    const rid = `ri.ontology-metadata.temp.parameter.${this.hashString(
      actionTypeId + "." + parameterId,
    )}` as ParameterRid;

    let innerMap = this.parameterRids.get(actionTypeId);
    if (!innerMap) {
      innerMap = BiMapImpl.create();
      this.parameterRids.set(actionTypeId, innerMap);
    }

    innerMap.put(
      ReadableIdGenerator.getForParameter(actionTypeId, parameterId),
      { rid, id: parameterId },
    );
    return rid;
  }

  // Shared Property Types
  generateSptRid(sptId: string): SharedPropertyTypeRid {
    const rid =
      `ri.ontology-metadata.temp.shared-property-type.${this.hashString(
        sptId,
      )}` as SharedPropertyTypeRid;
    this.sharedPropertyTypeRids.put(ReadableIdGenerator.getForSpt(sptId), rid);
    return rid;
  }

  generatePropertyRid(
    propertyId: string,
    objectTypeId: string,
  ): PropertyTypeRid {
    const rid = `ri.ontology-metadata.temp.property-type.${this.hashString(
      objectTypeId + "." + propertyId,
    )}` as PropertyTypeRid;
    this.propertyTypeRids.put(
      ReadableIdGenerator.getForObjectProperty(objectTypeId, propertyId),
      rid,
    );
    return rid;
  }

  // Interface Property Types
  generateInterfacePropertyTypeRid(
    propertyId: string,
    interfaceTypeId: string,
  ): InterfacePropertyTypeRid {
    const rid =
      `ri.ontology-metadata.temp.interface-property-type.${this.hashString(
        interfaceTypeId + "." + propertyId,
      )}` as InterfacePropertyTypeRid;
    this.interfacePropertyTypeRids.put(
      ReadableIdGenerator.getForInterfaceProperty(interfaceTypeId, propertyId),
      rid,
    );
    return rid;
  }

  generateIptRidFromSptRid(sptRid: string): InterfacePropertyTypeRid {
    return sptRid.replace(
      "shared-property-type",
      "interface-property-type",
    ) as InterfacePropertyTypeRid;
  }

  // Struct Field RIDs
  generateStructFieldRid(
    propertyApiName: string,
    apiName: string,
  ): StructFieldRid {
    const rid = `ri.ontology-metadata.temp.struct-field.${this.hashString(
      propertyApiName + "." + apiName,
    )}` as StructFieldRid;
    return rid;
  }

  // Datasource locator methods
  generateDatasetLocator(
    dataSetName: string,
    columnNames: Set<string>,
  ): DatasetDatasourceLocator {
    const datasetRid = `ri.ontology-metadata.temp.dataset.${this.hashString(
      dataSetName,
    )}`;
    const branchId = "main";

    // Register column shapes
    columnNames.forEach((name) => {
      this.columnShapes.put(
        ReadableIdGenerator.getForDatasetColumn(dataSetName, name),
        {
          datasource: {
            type: "dataset",
            dataset: { rid: datasetRid, branch: branchId },
          } as DatasourceLocator,
          name,
        } as ResolvedDatasourceColumnShape,
      );
    });

    // Register datasource locator
    this.datasourceLocators.put(
      ReadableIdGenerator.getForDataset(dataSetName),
      {
        type: "dataset",
        dataset: { rid: datasetRid, branch: branchId },
      } as DatasourceLocator,
    );

    return { rid: datasetRid, branchId };
  }

  generateDirectDatasourceLocator(
    dataSetName: string,
    columnNames: Set<string>,
    branchId: string,
  ): DatasetDatasourceLocator {
    const datasetRid = `ri.ontology-metadata.temp.dataset.${this.hashString(
      dataSetName,
    )}`;
    const locator: DatasourceLocator = {
      type: "dataset",
      dataset: { rid: datasetRid, branch: branchId },
    };

    for (const name of columnNames) {
      this.directDatasourceColumnShapes.put(
        ReadableIdGenerator.getForDatasetColumn(dataSetName, name),
        { datasource: locator, name },
      );
    }

    this.directDatasourceLocators.put(
      ReadableIdGenerator.getForDataset(dataSetName),
      locator,
    );

    return { rid: datasetRid, branchId };
  }

  generateStreamLocator(
    streamName: string,
    columnNames: Set<string>,
  ): StreamLocator {
    const streamLocatorRid = `ri.ontology-metadata.temp.stream-datasource.${this.hashString(
      streamName,
    )}`;
    const branchId = "main";

    const locator: StreamLocator = {
      streamLocatorRid,
      branchId,
    };

    const marketplaceLocator: DatasourceLocator = {
      type: "stream",
      stream: {
        rid: streamLocatorRid,
        branch: branchId,
      },
    } as DatasourceLocator;

    // Register column shapes
    columnNames.forEach((name) => {
      this.columnShapes.put(
        ReadableIdGenerator.getForStreamColumn(streamName, name),
        {
          datasource: marketplaceLocator,
          name,
        } as ResolvedDatasourceColumnShape,
      );
    });

    // Register datasource locator
    this.datasourceLocators.put(
      ReadableIdGenerator.getForStream(streamName),
      marketplaceLocator,
    );

    return locator;
  }

  generateRestrictedViewLocator(
    restrictedViewName: string,
    columnNames: Set<string>,
  ): RestrictedViewLocator {
    const restrictedViewRid = `ri.ontology-metadata.temp.restricted-view.${this.hashString(
      restrictedViewName,
    )}`;

    // Register column shapes
    columnNames.forEach((name) => {
      this.columnShapes.put(
        ReadableIdGenerator.getForRestrictedViewColumn(
          restrictedViewName,
          name,
        ),
        {
          datasource: {
            type: "restrictedView",
            restrictedView: { rid: restrictedViewRid },
          } as DatasourceLocator,
          name,
        } as ResolvedDatasourceColumnShape,
      );
    });

    // Register datasource locator
    this.datasourceLocators.put(
      ReadableIdGenerator.getForRestrictedView(restrictedViewName),
      {
        type: "restrictedView",
        restrictedView: { rid: restrictedViewRid },
      } as DatasourceLocator,
    );

    return { rid: restrictedViewRid };
  }

  generateMediaSetViewLocator(mediaSetViewName: string): MediaSetViewLocator {
    const mediaSetRid = `ri.ontology-metadata.temp.media-set.${this.hashString(
      mediaSetViewName,
    )}`;
    const mediaSetBranchRid = `ri.ontology-metadata.temp.media-set-branch.${this.hashString(
      mediaSetViewName,
    )}`;
    const mediaSetViewRid = `ri.ontology-metadata.temp.media-set-view.${this.hashString(
      mediaSetViewName,
    )}`;

    // Register files datasource locator
    this.filesDatasourceLocators.put(
      ReadableIdGenerator.getForMediaSetView(mediaSetViewName),
      {
        type: "mediaSet",
        mediaSet: {
          rid: mediaSetRid,
          branch: "master", // matches OntologyMetadataConstants.ONTOLOGY_DATASET_BRANCH_ID
        },
      } as FilesDatasourceLocator,
    );

    return {
      mediaSetRid,
      mediaSetViewRid,
      mediaSetBranchRid,
    };
  }

  toBlockInternalId(readableId: ReadableId): string {
    const id = toBlockShapeId(readableId, this.randomnessUuid);
    return id;
  }

  getObjectTypeIds(): BiMap<ReadableId, string> {
    return this.objectTypeIds;
  }

  generateObjectTypeId(objectTypeId: string): string {
    const readableId = ReadableIdGenerator.getForObjectType(objectTypeId);
    const maybeLastId = this.objectTypeIds.get(readableId);
    if (maybeLastId) {
      return maybeLastId;
    }

    // Match Java: apiName.replace(".", "-").toLowerCase()
    const normalizedId = objectTypeId.replace(/\./gu, "-").toLowerCase();
    this.objectTypeIds.put(readableId, normalizedId);
    return normalizedId;
  }
}
