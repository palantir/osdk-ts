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

export type {
  ActionTypeIsolationMode,
  ActionTypeIsolationSettings,
  ActionTypeRetrySettings,
} from "@osdk/client.unstable";

export type { ActionLevelValidationDefinition } from "./api/action/ActionLevelValidationDefinition.js";
export type {
  ActionParameter,
  ActionParameterValidation,
} from "./api/action/ActionParameter.js";
export type { ActionParameterAllowedValues } from "./api/action/ActionParameterAllowedValues.js";
export type { ActionParameterConditionalOverride } from "./api/action/ActionParameterConditionalOverride.js";
export type {
  ActionParameterConfiguration,
  ActionParameterRequirementConstraint,
  StructFieldValidationConfiguration,
} from "./api/action/ActionParameterConfiguration.js";
export type { ActionParameterType } from "./api/action/ActionParameterType.js";
export { isActionParameterTypePrimitive } from "./api/action/ActionParameterType.js";
export type { ActionSection } from "./api/action/ActionSection.js";
export type { ActionStatus } from "./api/action/ActionStatus.js";
export type { ActionType } from "./api/action/ActionType.js";
export type { ConditionDefinition } from "./api/action/ConditionDefinition.js";
export type { DefaultFormat } from "./api/action/DefaultFormat.js";
export type {
  CurrentTimeMappingValue,
  CurrentUserMappingValue,
  CustomMapping,
  MappingValue,
  UuidMappingValue,
} from "./api/action/MappingValue.js";
export type { SectionConditionalOverride } from "./api/action/SectionConditionalOverride.js";
export type { StructFieldDefaultValue } from "./api/action/StructFieldDefaultValue.js";
export type { SubmissionMetadata } from "./api/action/SubmissionMetadata.js";
export type { TableConfiguration } from "./api/action/TableConfiguration.js";
export {
  addDependency,
  type OntologyDependencyMetadata,
} from "./api/addDependency.js";
export type { BlueprintIcon } from "./api/common/BlueprintIcons.js";
export type { EntityPermission } from "./api/common/EntityPermission.js";
export type { Folder } from "./api/common/Folder.js";
export type { OntologyDefinition } from "./api/common/OntologyDefinition.js";
export { OntologyEntityTypeEnum } from "./api/common/OntologyEntityTypeEnum.js";
export {
  convertValidationRule,
  CREATE_INTERFACE_OBJECT_PARAMETER,
  CREATE_OR_MODIFY_OBJECT_PARAMETER,
  defineAction,
  DELETE_OBJECT_PARAMETER,
  extractAllowedValuesFromActionParameterType,
  kebab,
  MODIFY_INTERFACE_OBJECT_PARAMETER,
  MODIFY_OBJECT_PARAMETER,
  validateParameterOrdering,
} from "./api/defineAction.js";
export { defineCreateInterfaceLinkAction } from "./api/defineCreateInterfaceLinkAction.js";
export { defineCreateInterfaceObjectAction } from "./api/defineCreateInterfaceObjectAction.js";
export { defineCreateObjectAction } from "./api/defineCreateObjectAction.js";
export { defineCreateOrModifyObjectAction } from "./api/defineCreateOrModifyObjectAction.js";
export { defineDeleteInterfaceLinkAction } from "./api/defineDeleteInterfaceLinkAction.js";
export { defineDeleteInterfaceObjectAction } from "./api/defineDeleteInterfaceObjectAction.js";
export { defineDeleteObjectAction } from "./api/defineDeleteObjectAction.js";
export { defineFolder, type FolderDefinition } from "./api/defineFolder.js";
export { defineInterface } from "./api/defineInterface.js";
export { defineInterfaceActionTypeConstraint } from "./api/defineInterfaceActionTypeConstraint.js";
export { defineInterfaceLinkConstraint } from "./api/defineInterfaceLinkConstraint.js";
export { defineLink } from "./api/defineLink.js";
export { defineModifyInterfaceObjectAction } from "./api/defineModifyInterfaceObjectAction.js";
export { defineModifyObjectAction } from "./api/defineModifyObjectAction.js";
export {
  convertToPluralDisplayName,
  defineObject,
  uppercaseFirstLetter,
  uppercaseFirstLetter as convertToDisplayName,
} from "./api/defineObject.js";
export {
  addNamespaceIfNone,
  cleanAndValidateLinkTypeId,
  convertObjectStatus,
  defineOntology,
  dumpOntologyFullMetadata,
  extractNamespace,
  getFolderDefinitions,
  getImportedProductMetadata,
  getImportedTypes,
  getNamespace,
  getOntologyDefinition,
  type ImportedPackageNames,
  type ImportedProductMetadata,
  initializeOntologyState,
  withoutNamespace,
  writeDependencyFile,
  writeStaticObjects,
} from "./api/defineOntology.js";
export type { OntologyProductIdentityOptions } from "./api/OntologyProductIdentity.js";
export { defineSharedPropertyType } from "./api/defineSpt.js";
export { defineValueType } from "./api/defineValueType.js";
export { getValueTypeReferenceKey } from "./api/values/getValueTypeReferenceKey.js";
export { importOntologyEntity } from "./api/importOntologyEntity.js";
export { importSharedPropertyType } from "./api/importSharedPropertyType.js";
export type {
  InterfaceDefinedProperty,
  InterfacePropertyType,
} from "./api/interface/InterfacePropertyType.js";
export {
  interfacePropertyWireApiName,
  isInterfacePropertyRequired,
  isInterfaceSharedPropertyType,
} from "./api/interface/InterfacePropertyType.js";
export { getFlattenedInterfaceProperties } from "./api/interface/getFlattenedInterfaceProperties.js";
export type {
  InterfaceActionTypeConstraintReplacement,
  InterfacePropertyTypeReplacement,
  InterfaceSchemaGracePeriod,
  InterfaceSchemaMigrationInstruction,
  InterfaceSchemaMigrations,
  InterfaceSchemaTransition,
  InterfaceTypeReplacement,
} from "./api/interface/InterfaceSchemaMigrations.js";
export { collectInterfaceDefinitions } from "./api/interface/collectInterfaceDefinitions.js";
export type { InterfaceType } from "./api/interface/InterfaceType.js";
export {
  type InterfaceEditsValidationReferenceConverters,
  mapInterfaceEditsValidationReferences,
} from "./api/interface/mapInterfaceEditsValidationReferences.js";
export type {
  ResolvedInterfaceActionTypeConstraint,
  ResolvedInterfaceLinkTypeConstraint,
  ResolvedInterfaceMember,
  ResolvedInterfaceProperty,
} from "./api/interface/ResolvedInterfaceMember.js";
export type {
  ResolvedInterfaceActionTypeConstraintMapping,
  ResolvedInterfaceMemberMapping,
  ResolvedInterfacePropertyMapping,
  ResolvedInterfaceTypeReplacement,
} from "./api/interface/resolveInterfaceTypeReplacement.js";
export {
  resolveInterfaceProperty,
  resolveInterfaceTypeReplacement,
} from "./api/interface/resolveInterfaceTypeReplacement.js";
export type {
  LinkType,
  OneToManyLinkTypeDefinition,
  UserLinkTypeStatus,
} from "./api/links/LinkType.js";
export type { InterfaceLinkConstraint } from "./api/defineInterfaceLinkConstraint.js";
export type { EditsHistoryConfig } from "./api/object/EditsHistoryConfig.js";
export type { InterfaceImplementation } from "./api/object/InterfaceImplementation.js";
export type { ResourceLocator } from "./api/ResourceLocator.js";
export type {
  MediaPropertyReference,
  MediaReferenceSource,
} from "./api/object/MediaReference.js";
export type { ObjectPropertyType } from "./api/object/ObjectPropertyType.js";
export type { ObjectType } from "./api/object/ObjectType.js";
export type {
  DerivedPropertyAggregation,
  ObjectSecurityPolicy,
  ObjectTypeBaseDatasourceDefinition,
  ObjectTypeDatasourceConflictResolution,
  ObjectTypeDatasourceDefinition,
  ObjectTypeDatasourceDefinition_dataset,
  ObjectTypeDatasourceDefinition_derived,
  ObjectTypeDatasourceDefinition_direct,
  ObjectTypeDatasourceDefinition_editsOnly,
  ObjectTypeDatasourceMarkingConstraints,
  ObjectTypeMarkingConstraintSettings,
  ObjectTypePsgDatasourceDefinition,
  PropertySecurityGroup,
} from "./api/object/ObjectTypeDatasourceDefinition.js";
export {
  filterDatasourcesByType,
  getDatasourceConflictResolution,
  getDatasourceSecurityConfig,
  isBaseDatasource,
  resolveBaseDatasource,
} from "./api/object/ObjectTypeDatasourceDefinition.js";
export type { ObjectTypeDefinition } from "./api/object/ObjectTypeDefinition.js";
export { resolveDerivedPropertyLinks } from "./api/object/resolveDerivedPropertyLinks.js";
export type { SecurityConditionDefinition } from "./api/object/SecurityCondition.js";
export type { Nullability } from "./api/properties/Nullability.js";
export type {
  PropertyTypeType,
  PropertyTypeTypeVector,
} from "./api/properties/PropertyTypeType.js";
export { isExotic } from "./api/properties/PropertyTypeType.js";
export type { SharedPropertyType } from "./api/properties/SharedPropertyType.js";
export {
  defaultTypeClasses,
  getPropertyTypeName,
  hasRenderHints,
  shouldBeIndexedForSearch,
  shouldNotHaveRenderHints,
  validateVectorProperty,
} from "./api/propertyConversionUtils.js";
export {
  type OntologyContext,
  validateOntology,
} from "./api/validateOntology.js";
export { getLatestValueTypeVersion } from "./api/values/getLatestValueTypeVersion.js";
export type { ValueTypeDefinitionVersion } from "./api/values/ValueTypeDefinitionVersion.js";
export type {
  AuthoringDataConstraint,
  AuthoringValueTypeDataConstraint,
} from "./api/values/ValueTypeType.js";
export { wrapWithProxy } from "./api/wrapWithProxy.js";
export { default } from "./cli/main.js";
export { convertInterfaceSchemaGracePeriod } from "./conversion/toMarketplace/convertInterfaceSchemaMigrations.js";
export { convertMappingValue } from "./conversion/toMarketplace/convertMappingValue.js";
export { propertyTypeTypeToOntologyIrType as convertType } from "./conversion/toMarketplace/propertyTypeTypeToOntologyIrType.js";
export {
  createValidationIssueCollector,
  formatValidationPath,
  MakerValidationError,
  type MakerValidationIssue,
  type MakerValidationIssueCollector,
  parseModel,
  throwIfAnyValidationIssues,
} from "./validation.js";
export { DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME } from "./lockfile/OntologySchemaLockfile.js";
export {
  reconcileOntologySchemaLockfile,
  type ReconcileOntologySchemaLockfileOptions,
} from "./lockfile/reconcileOntologySchemaLockfile.js";
