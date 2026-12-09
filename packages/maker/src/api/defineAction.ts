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
  ActionTypeIsolationSettings,
  OntologyIrAddObjectRule,
  OntologyIrInterfacePropertyLogicRuleValue,
  OntologyIrParameterPrefill,
  OntologyIrStructFieldBaseParameterType,
  ParameterId,
} from "@osdk/client.unstable";

import { convertConditionDefinition } from "../conversion/toMarketplace/convertConditionDefinition.js";
import {
  createValidationIssueCollector,
  type MakerValidationIssueCollector,
} from "../validation.js";
import type { ActionLevelValidationDefinition } from "./action/ActionLevelValidationDefinition.js";
import { type ActionParameter } from "./action/ActionParameter.js";
import type { ActionParameterAllowedValues } from "./action/ActionParameterAllowedValues.js";
import type { ActionParameterConfiguration } from "./action/ActionParameterConfiguration.js";
import type {
  ActionParameterType,
  ActionParameterTypePrimitive,
} from "./action/ActionParameterType.js";
import type { ActionSection } from "./action/ActionSection.js";
import type { ActionStatus } from "./action/ActionStatus.js";
import { type ActionType } from "./action/ActionType.js";
import type { ActionValidationRule } from "./action/ActionValidationRule.js";
import type { ConditionDefinition } from "./action/ConditionDefinition.js";
import type { DefaultFormat } from "./action/DefaultFormat.js";
import type { MappingValue } from "./action/MappingValue.js";
import type { StructFieldDefaultValue } from "./action/StructFieldDefaultValue.js";
import type { SubmissionMetadata } from "./action/SubmissionMetadata.js";
import type { TableConfiguration } from "./action/TableConfiguration.js";
import { cloneDefinition } from "./cloneDefinition.js";
import type { BlueprintIcon } from "./common/BlueprintIcons.js";
import type { EntityPermission } from "./common/EntityPermission.js";
import { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import { uppercaseFirstLetter } from "./defineObject.js";
import {
  addNamespaceIfNone,
  importedTypes,
  namespace,
  ontologyDefinition,
  updateOntology,
  withoutNamespace,
} from "./defineOntology.js";
import { getFlattenedInterfaceProperties } from "./interface/getFlattenedInterfaceProperties.js";
import {
  getInterfacePropertyTypeType,
  type InterfaceDefinedProperty,
  type InterfacePropertyType,
  isInterfaceSharedPropertyType,
} from "./interface/InterfacePropertyType.js";
import type { InterfaceType } from "./interface/InterfaceType.js";
import {
  getProperty,
  getPropertyKeys,
} from "./object/objectPropertyHelpers.js";
import type { ObjectPropertyType } from "./object/ObjectPropertyType.js";
import type { ObjectPropertyTypeUserDefinition } from "./object/ObjectPropertyTypeUserDefinition.js";
import type { ObjectType } from "./object/ObjectType.js";
import type { ObjectTypeDefinition } from "./object/ObjectTypeDefinition.js";
import {
  DEFAULT_DECIMAL_PRECISION,
  DEFAULT_DECIMAL_SCALE,
  isStruct,
  isVector,
  type PropertyTypeType,
  type PropertyTypeTypeStruct,
} from "./properties/PropertyTypeType.js";
import {
  ACTION_DESCRIPTION_LIMIT,
  ACTION_DISPLAY_NAME_LIMIT,
  validateDisplayMetadataLengths,
} from "./validateMetadataLengths.js";

export const MODIFY_OBJECT_PARAMETER: string = "objectToModifyParameter";

export const CREATE_OR_MODIFY_OBJECT_PARAMETER: string =
  "objectToCreateOrModifyParameter";

export const DELETE_OBJECT_PARAMETER: string = "objectToDeleteParameter";

export const CREATE_INTERFACE_OBJECT_PARAMETER: string = "objectTypeParameter";

export const MODIFY_INTERFACE_OBJECT_PARAMETER: string =
  "interfaceObjectToModifyParameter";

export type ActionTypeDefinition = Omit<ActionType, "__type">;

export type ActionTypeUserDefinition = {
  objectType: ObjectTypeDefinition | ObjectType;
  apiName?: string;
  displayName?: string;
  description?: string;
  status?: ActionStatus;
  isolationSettings?: ActionTypeIsolationSettings;
  parameterConfiguration?: Record<string, ActionParameterConfiguration>;
  nonParameterMappings?: Record<string, MappingValue>;
  actionLevelValidation?: ActionLevelValidationDefinition;
  excludedProperties?: Array<ParameterId>;
  sections?: Array<ActionSection>;
  defaultFormat?: DefaultFormat;
  enableLayoutSwitch?: boolean;
  tableConfiguration?: TableConfiguration;
  parameterOrdering?: Array<string>;
  submissionMetadata?: SubmissionMetadata;
  // Used for Create or Modify actions
  primaryKeyOption?: "autoGenerated" | "userInput";
  permission?: EntityPermission;
  icon?: { locator: BlueprintIcon; color: string };
};

export type InterfaceActionTypeUserDefinition = {
  interfaceType: InterfaceType;
  objectType?: ObjectTypeDefinition | ObjectType;
  apiName?: string;
  displayName?: string;
  description?: string;
  status?: ActionStatus;
  isolationSettings?: ActionTypeIsolationSettings;
  parameterConfiguration?: Record<string, ActionParameterConfiguration>;
  nonParameterMappings?: Record<string, MappingValue>;
  actionLevelValidation?: ActionLevelValidationDefinition;
  excludedProperties?: Array<string>;
  sections?: Array<ActionSection>;
  defaultFormat?: DefaultFormat;
  enableLayoutSwitch?: boolean;
  tableConfiguration?: TableConfiguration;
  parameterOrdering?: Array<string>;
  submissionMetadata?: SubmissionMetadata;
  // Use the below options for Java OSDK compatibility
  useNonNamespacedParameters?: boolean;
  conflictingParameterOverrides?: Record<string, string>;
  permission?: EntityPermission;
  icon?: { locator: BlueprintIcon; color: string };
};

export function defineAction(actionDefInput: ActionTypeDefinition): ActionType {
  const collector: MakerValidationIssueCollector =
    createValidationIssueCollector();
  const actionDef = cloneDefinition(actionDefInput);
  // Namespace normalization rewrites nested rule values, which contain no entity references.
  actionDef.rules = structuredClone(actionDef.rules);
  const apiName = namespace + actionDef.apiName;
  const parameterIds = (actionDef.parameters ?? []).map((p) => p.id);

  if (
    ontologyDefinition[OntologyEntityTypeEnum.ACTION_TYPE][apiName] !==
    undefined
  ) {
    collector.check(
      false,
      `Action type with apiName ${actionDef.apiName} is already defined`,
    );
  }
  collector.check(
    /^[a-z0-9]+(?:[-.][a-z0-9]+)*$/u.test(actionDef.apiName),
    `Action type apiName "${actionDef.apiName}" must contain lowercase alphanumeric segments separated by hyphens or dots`,
  );

  const parameterIdsSet = new Set(parameterIds);
  collector.check(
    parameterIdsSet.size === parameterIds.length,
    `Parameter ids must be unique`,
  );

  const parameterIdsNotFound = Array.from(
    referencedParameterIds(actionDef),
  ).filter((p) => !parameterIdsSet.has(p));
  collector.check(
    parameterIdsNotFound.length === 0,
    `Parameters ${JSON.stringify(
      parameterIdsNotFound,
    )} were referenced but not defined`,
  );

  const definedSectionIds = new Set(Object.keys(actionDef.sections ?? []));
  const undefinedSectionsInOrdering = (actionDef.formContentOrdering ?? [])
    .flatMap((s) => (s.type === "parameterId" ? [] : [s.sectionId]))
    .filter((sId) => !definedSectionIds.has(sId));
  collector.check(
    undefinedSectionsInOrdering.length === 0,
    `Sections [${undefinedSectionsInOrdering}] were referenced in content ordering but not defined`,
  );

  collector.check(
    actionDef.rules.length > 0,
    `Action type ${actionDef.apiName} must have at least one logic rule`,
  );
  actionDef.rules.forEach((rule) => {
    if (rule.type === "modifyObjectRule") {
      collector.check(
        parameterIds.some((id) => id === rule.modifyObjectRule.objectToModify),
        `Object to modify parameter must be defined in parameters`,
      );
    }
    if (rule.type === "deleteObjectRule") {
      collector.check(
        parameterIds.some((id) => id === rule.deleteObjectRule.objectToDelete),
        `Object to delete parameter must be defined in parameters`,
      );
    }
    if (rule.type === "modifyInterfaceRule") {
      const interfaceParam = actionDef.parameters?.find(
        (p) =>
          p.id === rule.modifyInterfaceRule.interfaceObjectToModifyParameter,
      );
      collector.assert(
        interfaceParam !== undefined &&
          typeof interfaceParam.type === "object" &&
          (interfaceParam.type.type === "interfaceReference" ||
            interfaceParam.type.type === "interfaceReferenceList"),
        `Interface object to modify parameter must be an interface reference`,
      );
      const interfaceReference =
        interfaceParam.type.type === "interfaceReference"
          ? interfaceParam.type.interfaceReference.interfaceTypeRid
          : interfaceParam.type.interfaceReferenceList.interfaceTypeRid;
      const interfaceType =
        ontologyDefinition.INTERFACE_TYPE[interfaceReference] ??
        importedTypes.INTERFACE_TYPE[interfaceReference];
      collector.assert(
        interfaceType !== undefined,
        `Interface type ${interfaceReference} does not exist`,
      );

      // All referenced SPTs must exist on the interface
      Object.keys(rule.modifyInterfaceRule.sharedPropertyValues).forEach(
        (spt) => {
          collector.check(
            Object.keys(
              getFlattenedInterfaceProperties(interfaceType),
            ).includes(spt),
            `Shared property type ${spt} does not exist in interface type ${interfaceReference}`,
          );
        },
      );
    }
    if (rule.type === "addInterfaceRule") {
      // The referenced interface must exist globally
      const interfaceType =
        ontologyDefinition.INTERFACE_TYPE[
          rule.addInterfaceRule.interfaceApiName
        ] ??
        importedTypes.INTERFACE_TYPE[rule.addInterfaceRule.interfaceApiName];
      collector.assert(
        interfaceType !== undefined,
        `Interface type ${rule.addInterfaceRule.interfaceApiName} does not exist`,
      );

      // All referenced SPTs must exist on the interface
      Object.keys(rule.addInterfaceRule.sharedPropertyValues).forEach((spt) => {
        collector.check(
          Object.keys(getFlattenedInterfaceProperties(interfaceType)).includes(
            spt,
          ),
          `Shared property type ${spt} does not exist in interface type ${interfaceType.apiName}`,
        );
      });
    }
    if (rule.type === "addInterfaceLinkRuleV2") {
      const ilr = rule.addInterfaceLinkRuleV2;
      const interfaceType =
        ontologyDefinition.INTERFACE_TYPE[ilr.interfaceTypeRid] ??
        importedTypes.INTERFACE_TYPE[ilr.interfaceTypeRid];
      collector.assert(
        interfaceType !== undefined,
        `Interface type ${ilr.interfaceTypeRid} does not exist`,
      );
      collector.check(
        interfaceType.links.some(
          (link) => link.metadata.apiName === ilr.interfaceLinkTypeRid,
        ),
        `Interface link type ${ilr.interfaceLinkTypeRid} does not exist on interface ${ilr.interfaceTypeRid}`,
      );
    }
  });

  const fullAction = {
    ...actionDef,
    apiName,
    entities: actionDef.entities ?? {
      affectedInterfaceTypes: [],
      affectedObjectTypes: [],
      affectedLinkTypes: [],
      typeGroups: [],
    },
    __type: OntologyEntityTypeEnum.ACTION_TYPE,
  } as ActionType;
  validateActionConfiguration(fullAction, collector);
  const context = `Action type "${apiName}"`;
  validateDisplayMetadataLengths(
    fullAction,
    context,
    collector,
    ACTION_DISPLAY_NAME_LIMIT,
    ACTION_DESCRIPTION_LIMIT,
  );
  for (const parameter of fullAction.parameters ?? []) {
    validateDisplayMetadataLengths(
      parameter,
      `${context}, parameter "${parameter.id}"`,
      collector,
      ACTION_DISPLAY_NAME_LIMIT,
      ACTION_DESCRIPTION_LIMIT,
    );
  }
  for (const [id, section] of Object.entries(fullAction.sections ?? {})) {
    validateDisplayMetadataLengths(
      section,
      `${context}, section "${id}"`,
      collector,
      ACTION_DISPLAY_NAME_LIMIT,
      ACTION_DESCRIPTION_LIMIT,
    );
  }

  collector.throwIfAnyIssues();
  updateOntology(fullAction);
  return fullAction;
}

export function isPropertyParameter(
  def: ActionTypeUserDefinition | InterfaceActionTypeUserDefinition,
  name: string,
  type: PropertyTypeType,
): boolean {
  if ("interfaceType" in def) {
    return (
      Object.keys(getFlattenedInterfaceProperties(def.interfaceType)).includes(
        name,
      ) &&
      !Object.keys(def.nonParameterMappings ?? {}).includes(name) &&
      !isStruct(type) &&
      !isVector(type) &&
      !def.excludedProperties?.includes(name)
    );
  }
  return (
    getPropertyKeys(def.objectType).includes(name) &&
    !Object.keys(def.nonParameterMappings ?? {}).includes(name) &&
    !isVector(type) &&
    !def.excludedProperties?.includes(name)
  );
}

export function createParameters(
  def: ActionTypeUserDefinition | InterfaceActionTypeUserDefinition,
  propertyMap:
    | Record<string, ObjectPropertyTypeUserDefinition>
    | Record<string, ObjectPropertyType>
    | Record<string, ObjectPropertyType | ObjectPropertyTypeUserDefinition>
    | Record<string, InterfacePropertyType>,
  parameterSet: Set<string>,
  requiredMap?: Record<string, boolean>,
): Array<ActionParameter> {
  const targetParams = getTargetParameters(def, parameterSet);
  return [
    ...targetParams,
    ...Array.from(parameterSet).map((id) => {
      let propertyMetadata;
      if (id in propertyMap) {
        propertyMetadata =
          "sharedPropertyType" in propertyMap[id]
            ? propertyMap[id].sharedPropertyType
            : propertyMap[id];
      }
      return {
        id,
        displayName:
          def.parameterConfiguration?.[id]?.displayName ??
          propertyMetadata?.displayName ??
          uppercaseFirstLetter(id),
        type:
          def.parameterConfiguration?.[id]?.customParameterType ??
          extractActionParameterType(propertyMetadata!),
        validation:
          def.parameterConfiguration?.[id] !== undefined
            ? {
                ...def.parameterConfiguration?.[id],
                allowedValues:
                  def.parameterConfiguration?.[id].allowedValues ??
                  (def.parameterConfiguration?.[id].customParameterType
                    ? extractAllowedValuesFromActionParameterType(
                        def.parameterConfiguration?.[id].customParameterType,
                      )
                    : extractAllowedValuesFromPropertyType(
                        propertyMetadata!.type,
                      )),
                required:
                  def.parameterConfiguration?.[id].required ??
                  ((propertyMetadata?.array ?? false)
                    ? {
                        listLength: propertyMetadata?.nullability
                          ?.noEmptyCollections
                          ? { min: 1 }
                          : {},
                      }
                    : (propertyMetadata?.nullability?.noNulls ?? false)),
              }
            : {
                required:
                  (propertyMetadata!.array ?? false)
                    ? {
                        listLength: propertyMetadata!.nullability
                          ?.noEmptyCollections
                          ? { min: 1 }
                          : {},
                      }
                    : (requiredMap?.[id] ??
                      propertyMetadata?.nullability?.noNulls ??
                      false),
                allowedValues: extractAllowedValuesFromPropertyType(
                  propertyMetadata?.type!,
                ),
              },
        defaultValue: def.parameterConfiguration?.[id]?.defaultValue,
        description: def.parameterConfiguration?.[id]?.description,
        renderHint: def.parameterConfiguration?.[id]?.renderHint,
      };
    }),
  ];
}

export function createStructFieldValues(
  def: ActionTypeUserDefinition,
  parameters: Array<ActionParameter>,
): OntologyIrAddObjectRule["structFieldValues"] {
  const collector: MakerValidationIssueCollector =
    createValidationIssueCollector();
  return Object.fromEntries(
    parameters.flatMap((parameter) => {
      const property = getProperty(def.objectType, parameter.id);
      if (property === undefined || !isStruct(property.type)) {
        return [];
      }

      // Convenience actions build mappings before defineAction runs, so reject
      // incompatible struct parameters here rather than returning invalid mappings.
      collector.assert(
        typeof parameter.type === "object" &&
          (parameter.type.type === "struct" ||
            parameter.type.type === "structList"),
        `Parameter ${parameter.id} for struct property ${parameter.id} must have a struct parameter type`,
      );
      return [
        [
          parameter.id,
          Object.fromEntries(
            Object.keys(property.type.structDefinition).map((fieldApiName) => [
              fieldApiName,
              property.array
                ? {
                    type: "structListParameterFieldValue",
                    structListParameterFieldValue: {
                      parameterId: parameter.id,
                      structFieldApiName: fieldApiName,
                    },
                  }
                : {
                    type: "structParameterFieldValue",
                    structParameterFieldValue: {
                      parameterId: parameter.id,
                      structFieldApiName: fieldApiName,
                    },
                  },
            ]),
          ),
        ],
      ];
    }),
  );
}

export function createPropertyParameterValues(
  def: ActionTypeUserDefinition,
  parameterIds: Array<ParameterId>,
): OntologyIrAddObjectRule["propertyValues"] {
  return Object.fromEntries(
    parameterIds
      .filter((parameterId) => {
        const property = getProperty(def.objectType, parameterId);
        return property === undefined || !isStruct(property.type);
      })
      .map(
        (parameterId) =>
          [parameterId, { type: "parameterId", parameterId }] as const,
      ),
  );
}

function getTargetParameters(
  def: ActionTypeUserDefinition | InterfaceActionTypeUserDefinition,
  parameterSet: Set<string>,
): Array<ActionParameter> {
  const targetParams: Array<ActionParameter> = [];
  parameterSet.forEach((name) => {
    if (name === MODIFY_OBJECT_PARAMETER) {
      targetParams.push({
        id: MODIFY_OBJECT_PARAMETER,
        displayName:
          def.parameterConfiguration?.[name]?.displayName ?? "Modify object",
        type:
          typeof def.parameterConfiguration?.[name]?.required === "object" &&
          "listLength" in def.parameterConfiguration?.[name]?.required
            ? {
                type: "objectReferenceList",
                objectReferenceList: { objectTypeId: def.objectType!.apiName },
              }
            : {
                type: "objectReference",
                objectReference: { objectTypeId: def.objectType!.apiName },
              },
        validation: {
          ...def.parameterConfiguration?.[name],
          allowedValues: { type: "objectQuery" },
          required: def.parameterConfiguration?.[name]?.required ?? true,
        },
        defaultValue: def.parameterConfiguration?.[name]?.defaultValue,
        description: def.parameterConfiguration?.[name]?.description,
      });
      parameterSet.delete(MODIFY_OBJECT_PARAMETER);
    }
    if (name === CREATE_OR_MODIFY_OBJECT_PARAMETER) {
      targetParams.push({
        id: CREATE_OR_MODIFY_OBJECT_PARAMETER,
        displayName:
          def.parameterConfiguration?.[name]?.displayName ??
          "Create or modify object",
        type: {
          type: "objectReference",
          objectReference: {
            objectTypeId: def.objectType!.apiName,
            maybeCreateObjectOption: !("primaryKeyOption" in def)
              ? {
                  type: "autoGenerated",
                  autoGenerated: {},
                }
              : def.primaryKeyOption === "autoGenerated"
                ? {
                    type: "autoGenerated",
                    autoGenerated: {},
                  }
                : {
                    type: "userInput",
                    userInput: {},
                  },
          },
        },
        validation: {
          ...def.parameterConfiguration?.[name],
          allowedValues: { type: "objectQuery" },
          required: def.parameterConfiguration?.[name]?.required ?? true,
        },
        defaultValue: def.parameterConfiguration?.[name]?.defaultValue,
        description: def.parameterConfiguration?.[name]?.description,
      });
      parameterSet.delete(CREATE_OR_MODIFY_OBJECT_PARAMETER);
    }
    if (name === DELETE_OBJECT_PARAMETER && !("interfaceType" in def)) {
      targetParams.push({
        id: DELETE_OBJECT_PARAMETER,
        displayName:
          def.parameterConfiguration?.[name]?.displayName ?? "Delete object",
        type:
          typeof def.parameterConfiguration?.[name]?.required === "object" &&
          "listLength" in def.parameterConfiguration?.[name]?.required
            ? {
                type: "objectReferenceList",
                objectReferenceList: { objectTypeId: def.objectType!.apiName },
              }
            : {
                type: "objectReference",
                objectReference: { objectTypeId: def.objectType!.apiName },
              },
        validation: {
          ...def.parameterConfiguration?.[name],
          allowedValues: { type: "objectQuery" },
          required: def.parameterConfiguration?.[name]?.required ?? true,
        },
        defaultValue: def.parameterConfiguration?.[name]?.defaultValue,
        description: def.parameterConfiguration?.[name]?.description,
      });
      parameterSet.delete(DELETE_OBJECT_PARAMETER);
    }
    if (name === CREATE_INTERFACE_OBJECT_PARAMETER && "interfaceType" in def) {
      targetParams.push({
        id: CREATE_INTERFACE_OBJECT_PARAMETER,
        displayName:
          def.parameterConfiguration?.[name]?.displayName ??
          "Object type to create",
        type:
          typeof def.parameterConfiguration?.[name]?.required === "object" &&
          "listLength" in def.parameterConfiguration?.[name]?.required
            ? {
                type: "objectReferenceList",
                objectReferenceList: { objectTypeId: def.objectType!.apiName },
              }
            : {
                type: "objectTypeReference",
                objectTypeReference: {
                  interfaceTypeRids: [def.interfaceType.apiName],
                },
              },
        validation: {
          ...def.parameterConfiguration?.[name],
          required: def.parameterConfiguration?.[name]?.required ?? true,
          allowedValues:
            def.objectType === undefined
              ? {
                  type: "objectTypeReference",
                  interfaceTypes: [def.interfaceType.apiName],
                }
              : {
                  type: "oneOf",
                  oneOf: [
                    {
                      label: def.objectType.displayName,
                      value: {
                        type: "objectType",
                        objectType: { objectTypeId: def.objectType.apiName },
                      },
                    },
                  ],
                },
        },
        defaultValue: def.parameterConfiguration?.[name]?.defaultValue,
        description: def.parameterConfiguration?.[name]?.description,
      });
      parameterSet.delete(CREATE_INTERFACE_OBJECT_PARAMETER);
    }
    if (name === MODIFY_INTERFACE_OBJECT_PARAMETER && "interfaceType" in def) {
      targetParams.push({
        id: MODIFY_INTERFACE_OBJECT_PARAMETER,
        displayName:
          def.parameterConfiguration?.[name]?.displayName ??
          "Object type to modify",
        type:
          typeof def.parameterConfiguration?.[name]?.required === "object" &&
          "listLength" in def.parameterConfiguration?.[name]?.required
            ? {
                type: "interfaceReferenceList",
                interfaceReferenceList: {
                  interfaceTypeRid: def.interfaceType.apiName,
                },
              }
            : {
                type: "interfaceReference",
                interfaceReference: {
                  interfaceTypeRid: def.interfaceType.apiName,
                },
              },
        validation: {
          ...def.parameterConfiguration?.[name],
          required: def.parameterConfiguration?.[name]?.required ?? true,
          allowedValues:
            def.objectType === undefined
              ? { type: "interfaceObjectQuery" }
              : {
                  type: "oneOf",
                  oneOf: [
                    {
                      label: def.objectType.displayName,
                      value: {
                        type: "objectType",
                        objectType: { objectTypeId: def.objectType.apiName },
                      },
                    },
                  ],
                },
        },
        defaultValue: def.parameterConfiguration?.[name]?.defaultValue,
        description: def.parameterConfiguration?.[name]?.description,
      });
      parameterSet.delete(MODIFY_INTERFACE_OBJECT_PARAMETER);
    }
    if (name === DELETE_OBJECT_PARAMETER && "interfaceType" in def) {
      targetParams.push({
        id: DELETE_OBJECT_PARAMETER,
        displayName:
          def.parameterConfiguration?.[name]?.displayName ?? "Delete Object",
        type:
          typeof def.parameterConfiguration?.[name]?.required === "object" &&
          "listLength" in def.parameterConfiguration?.[name]?.required
            ? {
                type: "interfaceReferenceList",
                interfaceReferenceList: {
                  interfaceTypeRid: def.interfaceType.apiName,
                },
              }
            : {
                type: "interfaceReference",
                interfaceReference: {
                  interfaceTypeRid: def.interfaceType.apiName,
                },
              },
        validation: {
          ...def.parameterConfiguration?.[name],
          required: def.parameterConfiguration?.[name]?.required ?? true,
          allowedValues:
            def.objectType === undefined
              ? { type: "interfaceObjectQuery" }
              : {
                  type: "oneOf",
                  oneOf: [
                    {
                      label: def.objectType.displayName,
                      value: {
                        type: "objectType",
                        objectType: { objectTypeId: def.objectType.apiName },
                      },
                    },
                  ],
                },
        },
        defaultValue: def.parameterConfiguration?.[name]?.defaultValue,
        description: def.parameterConfiguration?.[name]?.description,
      });
      parameterSet.delete(DELETE_OBJECT_PARAMETER);
    }
  });
  return targetParams;
}

function referencedParameterIds(
  actionDef: ActionTypeDefinition,
): Set<ParameterId> {
  const parameterIds: Set<ParameterId> = new Set();

  // section definitions
  Object.values(actionDef.sections ?? {})
    .flatMap((p) => p.parameters)
    .forEach((pId) => parameterIds.add(pId));

  // form content ordering
  (actionDef.formContentOrdering ?? []).forEach((item) => {
    if (item.type === "parameterId") {
      parameterIds.add(item.parameterId);
    }
  });

  // logic rules
  actionDef.rules.forEach((rule) => {
    // when visiting each rule, we also do drive-by namespace prefixing
    switch (rule.type) {
      case "addInterfaceRule":
        rule.addInterfaceRule.interfaceApiName = sanitize(
          rule.addInterfaceRule.interfaceApiName,
        );
        parameterIds.add(rule.addInterfaceRule.objectTypeParameter);
        Object.entries(rule.addInterfaceRule.sharedPropertyValues).forEach(
          ([k, v]) => {
            if (v.type === "parameterId") {
              parameterIds.add(v.parameterId);
            }
            delete rule.addInterfaceRule.sharedPropertyValues[k];
            rule.addInterfaceRule.sharedPropertyValues[sanitize(k)] = v;
          },
        );
        break;
      case "modifyInterfaceRule":
        parameterIds.add(
          rule.modifyInterfaceRule.interfaceObjectToModifyParameter,
        );
        Object.entries(rule.modifyInterfaceRule.sharedPropertyValues).forEach(
          ([k, v]) => {
            if (v.type === "parameterId") {
              parameterIds.add(v.parameterId);
            }
            delete rule.modifyInterfaceRule.sharedPropertyValues[k];
            rule.modifyInterfaceRule.sharedPropertyValues[sanitize(k)] = v;
          },
        );
        break;
      case "addObjectRule":
        Object.entries(rule.addObjectRule.propertyValues).forEach(([k, v]) => {
          if (v.type === "parameterId") {
            parameterIds.add(v.parameterId);
          }
        });
        break;
      case "modifyObjectRule":
        Object.entries(rule.modifyObjectRule.propertyValues).forEach(
          ([k, v]) => {
            if (v.type === "parameterId") {
              parameterIds.add(v.parameterId);
            }
          },
        );
        break;
      case "addOrModifyObjectRuleV2":
        Object.entries(rule.addOrModifyObjectRuleV2.propertyValues).forEach(
          ([k, v]) => {
            if (v.type === "parameterId") {
              parameterIds.add(v.parameterId);
            }
          },
        );
        break;
      case "addInterfaceLinkRuleV2":
        rule.addInterfaceLinkRuleV2.interfaceTypeRid = sanitize(
          rule.addInterfaceLinkRuleV2.interfaceTypeRid,
        );
        rule.addInterfaceLinkRuleV2.interfaceLinkTypeRid = sanitize(
          rule.addInterfaceLinkRuleV2.interfaceLinkTypeRid,
        );
        [
          ...rule.addInterfaceLinkRuleV2.sourceObjects,
          ...rule.addInterfaceLinkRuleV2.targetObjects,
        ].forEach((ref) => {
          switch (ref.type) {
            case "existingObject":
              parameterIds.add(ref.existingObject);
              break;
            case "createdInterfaceObjectReferenceByPk":
              parameterIds.add(
                ref.createdInterfaceObjectReferenceByPk.objectType,
              );
              parameterIds.add(
                ref.createdInterfaceObjectReferenceByPk.primaryKey,
              );
              break;
            case "createdInterfaceObjectReferenceByUniqueIdentifier":
              parameterIds.add(
                ref.createdInterfaceObjectReferenceByUniqueIdentifier
                  .objectType,
              );
              break;
            case "createdObjectReference":
              // references another logic rule by LogicRuleRid, not a parameter
              break;
            default:
              ref satisfies never;
              throw new Error("Unknown object reference type");
          }
        });
        break;
      case "deleteInterfaceLinkRule":
        rule.deleteInterfaceLinkRule.interfaceTypeRid = sanitize(
          rule.deleteInterfaceLinkRule.interfaceTypeRid,
        );
        rule.deleteInterfaceLinkRule.interfaceLinkTypeRid = sanitize(
          rule.deleteInterfaceLinkRule.interfaceLinkTypeRid,
        );
        parameterIds.add(rule.deleteInterfaceLinkRule.sourceObject);
        parameterIds.add(rule.deleteInterfaceLinkRule.targetObject);
        break;
      case "functionRule":
        Object.values(rule.functionRule.functionInputValues).forEach((v) => {
          switch (v.type) {
            case "parameterId":
              parameterIds.add(v.parameterId);
              break;
            case "objectParameterPropertyValue":
              parameterIds.add(v.objectParameterPropertyValue.parameterId);
              break;
            case "interfaceParameterPropertyValue":
              parameterIds.add(v.interfaceParameterPropertyValue.parameterId);
              break;
            case "staticValue":
            case "mediaReferenceParameterPropertyValue":
            case "currentUser":
            case "currentTime":
            case "uniqueIdentifier":
            case "synchronousWebhookOutput":
            case "scheduleRunRid":
              break;
            default:
              v satisfies never;
              throw new Error("Unknown function input value type");
          }
        });
        break;
      case "deleteObjectRule":
      case "addLinkRule":
      case "deleteLinkRule":
      case "scenarioRule":
        break;
      default:
        rule satisfies never;
        throw new Error("Unknown logic rule type");
    }
  });
  return parameterIds;
}

export function extractAllowedValuesFromActionParameterType(
  type: ActionParameterType,
): ActionParameterAllowedValues {
  if (typeof type === "object") {
    switch (type.type) {
      case "decimal":
      case "decimalList":
        return { type: "range" };
      case "objectReference":
      case "objectReferenceList":
        return { type: "objectQuery" };
      case "interfaceReference":
      case "interfaceReferenceList":
        return { type: "interfaceObjectQuery" };
      case "objectSetRid":
        return { type: "objectSetRid" };
      case "struct":
      case "structList":
        return { type: "struct" };
      case "timestamp":
      case "timestampList":
      case "objectTypeReference":
        throw new Error(
          `Inferred allowed values for ${type.type} not yet supported. Please explicitly provide allowed values.`,
        );
      default:
        (type) satisfies never;
        throw new Error("Unknown action parameter type");
    }
  }
  switch (type) {
    case "boolean":
    case "booleanList":
      return { type: "boolean" };
    case "integer":
    case "integerList":
    case "decimal":
    case "decimalList":
    case "double":
    case "doubleList":
    case "long":
    case "longList":
      return { type: "range" };
    case "timestamp":
    case "timestampList":
    case "date":
    case "dateList":
      return { type: "datetime" };
    case "string":
    case "stringList":
      return { type: "text" };
    case "geohash":
    case "geohashList":
      return { type: "geohash" };
    case "geoshape":
    case "geoshapeList":
      return { type: "geoshape" };
    case "mediaReference":
    case "mediaReferenceList":
      return { type: "mediaReference" };
    case "geotimeSeriesReference":
    case "geotimeSeriesReferenceList":
      return { type: "geotimeSeriesReference" };
    case "timeSeriesReference":
      return { type: "timeSeriesReference" };
    case "attachment":
    case "attachmentList":
      return { type: "attachment" };
    case "marking":
    case "markingList":
    case "objectTypeReference":
      throw new Error(
        `Inferred allowed values for ${type} not yet supported. Please explicitly provide allowed values.`,
      );
    default:
      (type) satisfies never;
      throw new Error("Unknown action parameter type");
  }
}

function extractAllowedValuesFromPropertyType(
  type: PropertyTypeType,
): ActionParameterAllowedValues {
  if (typeof type === "object") {
    switch (type.type) {
      case "decimal":
        return { type: "range" };
      case "marking":
        return type.markingType === "CBAC"
          ? { type: "cbacMarking" }
          : { type: "mandatoryMarking" };
      case "string":
        return { type: "text" };
      case "struct":
        return { type: "struct" };
      case "vector":
        throw new Error("Vectors are not supported as action parameters yet");
      default:
        (type) satisfies never;
        throw new Error("Unknown type");
    }
  }
  switch (type) {
    case "boolean":
      return { type: "boolean" };
    case "byte":
      return {
        type: "range",
        min: {
          type: "staticValue",
          staticValue: { type: "integer", integer: 0 },
        },
        max: {
          type: "staticValue",
          staticValue: { type: "integer", integer: 255 },
        },
      };
    case "timestamp":
    case "date":
      return { type: "datetime" };
    case "decimal":
    case "double":
    case "float":
    case "integer":
    case "long":
      return { type: "range" };
    case "short":
      return {
        type: "range",
        min: {
          type: "staticValue",
          staticValue: { type: "integer", integer: 0 },
        },
        max: {
          type: "staticValue",
          staticValue: { type: "integer", integer: 65535 },
        },
      };
    case "string":
      return { type: "text" };
    case "geopoint":
      return { type: "geohash" };
    case "geoshape":
      return { type: "geoshape" };
    case "mediaReference":
      return { type: "mediaReference" };
    case "geotimeSeries":
      return { type: "geotimeSeriesReference" };
    case "attachment":
      return { type: "attachment" };
    default:
      (type) satisfies never;
      throw new Error("Unknown type");
  }
}

function extractActionParameterType(
  pt:
    | InterfaceDefinedProperty
    | ObjectPropertyType
    | ObjectPropertyTypeUserDefinition,
): ActionParameterType {
  const typeType = pt.type;
  if (typeof typeType === "object") {
    switch (typeType.type) {
      case "decimal":
        return extractDecimalActionParameterType(typeType, pt);
      case "marking":
        return maybeAddList("marking", pt);
      case "string":
        return maybeAddList("string", pt);
      case "struct":
        return extractStructActionParameterType(typeType, pt.array ?? false);
      case "vector":
        throw new Error("Vectors are not supported as action parameters yet");
      default:
        typeType satisfies never;
        throw new Error("Unknown type");
    }
  }
  switch (typeType) {
    case "boolean":
    case "date":
    case "decimal":
    case "double":
    case "integer":
    case "long":
    case "string":
    case "timestamp":
    case "attachment":
    case "geoshape":
    case "mediaReference":
      return maybeAddList(typeType, pt);
    case "byte":
    case "short":
      return maybeAddList("integer", pt);
    case "geopoint":
      return maybeAddList("geohash", pt);
    case "float":
      return maybeAddList("double", pt);
    case "geotimeSeries":
      return maybeAddList("geotimeSeriesReference", pt);
    default:
      typeType satisfies never;
      throw new Error("Unknown type");
  }
}

/**
 * A parameter derived from a decimal property that sets a precision or scale
 * carries the property's precision and scale, defaulted the same way as the
 * property itself. A decimal property that sets neither keeps an unbounded
 * decimal parameter: for an imported property the values may simply be missing
 * from the source metadata, so a default could contradict the real property.
 */
function extractDecimalActionParameterType(
  type: { precision?: number; scale?: number },
  pt:
    | InterfaceDefinedProperty
    | ObjectPropertyType
    | ObjectPropertyTypeUserDefinition,
): ActionParameterType {
  if (type.precision === undefined && type.scale === undefined) {
    return maybeAddList("decimal", pt);
  }
  const decimal = {
    precision: type.precision ?? DEFAULT_DECIMAL_PRECISION,
    scale: type.scale ?? DEFAULT_DECIMAL_SCALE,
  };
  return (pt.array ?? false)
    ? { type: "decimalList", decimalList: decimal }
    : { type: "decimal", decimal };
}

function extractStructActionParameterType(
  type: PropertyTypeTypeStruct,
  isList: boolean,
): ActionParameterType {
  const structFieldTypes = Object.fromEntries(
    Object.entries(type.structDefinition).map(([apiName, fieldDefinition]) => [
      apiName,
      extractStructFieldParameterType(
        typeof fieldDefinition === "object" && "fieldType" in fieldDefinition
          ? fieldDefinition.fieldType
          : fieldDefinition,
      ),
    ]),
  );
  return isList
    ? { type: "structList", structList: { structFieldTypes } }
    : { type: "struct", struct: { structFieldTypes } };
}

function extractStructFieldParameterType(
  type: Exclude<PropertyTypeType, PropertyTypeTypeStruct>,
): OntologyIrStructFieldBaseParameterType {
  const typeName = typeof type === "object" ? type.type : type;
  switch (typeName) {
    case "boolean":
      return { type: "boolean", boolean: {} };
    case "byte":
    case "integer":
    case "short":
      return { type: "integer", integer: {} };
    case "long":
      return { type: "long", long: {} };
    case "decimal":
    case "double":
    case "float":
      return { type: "double", double: {} };
    case "string":
      return { type: "string", string: {} };
    case "geopoint":
      return { type: "geohash", geohash: {} };
    case "geoshape":
      return { type: "geoshape", geoshape: {} };
    case "timestamp":
      return { type: "timestamp", timestamp: {} };
    case "date":
      return { type: "date", date: {} };
    case "attachment":
    case "mediaReference":
    case "geotimeSeries":
    case "marking":
    case "vector":
      throw new Error(
        `Property type ${typeName} is not supported for struct action parameter fields`,
      );
    default:
      typeName satisfies never;
      throw new Error(
        "Unknown property type for struct action parameter fields",
      );
  }
}

function maybeAddList(
  type: ActionParameterTypePrimitive,
  pt:
    | InterfaceDefinedProperty
    | ObjectPropertyType
    | ObjectPropertyTypeUserDefinition,
): ActionParameterType {
  return ((pt.array ?? false) ? type + "List" : type) as ActionParameterType;
}

export function kebab(s: string): string {
  return s
    .replace(/([a-z])([A-Z])/gu, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/gu, "$1-$2")
    .replace(/\./gu, "-")
    .toLowerCase();
}

function sanitize(s: string): string {
  return s.includes(".") ? s : namespace + s;
}

export function convertValidationRule(
  actionValidation: ActionLevelValidationDefinition,
  actionParameters?: ActionParameter[],
): Array<ActionValidationRule> {
  return actionValidation.map((rule) => {
    return {
      condition: convertConditionDefinition(rule.condition, actionParameters),
      displayMetadata: rule.displayMetadata ?? {
        failureMessage: "Did not satisfy validation",
        typeClasses: [],
      },
    };
  });
}

function validateActionConfiguration(
  action: ActionType,
  collector: MakerValidationIssueCollector,
): void {
  const seenParameterIds = new Set<ParameterId>();
  const parameterMap = new Map(
    action.parameters?.map((param) => [param.id, param]),
  );
  const orderedParameters =
    action.parameterOrdering?.map((id) => parameterMap.get(id)) ??
    action.parameters ??
    [];
  orderedParameters.forEach((param, index) => {
    collector.assert(
      param !== undefined,
      `Action parameter ordering references unknown parameter ${action.parameterOrdering?.[index]}`,
    );
    param.validation.conditionalOverrides?.forEach((override) => {
      validateParameterCondition(
        override.condition,
        collector,
        param.id,
        seenParameterIds,
        action.parameters,
      );
    });
    validateParameterPrefill(
      param.id,
      collector,
      seenParameterIds,
      action.parameters,
      param.defaultValue,
    );
    const structFieldDefaultSources = new Set<string>();
    for (const [fieldApiName, configuration] of Object.entries(
      param.validation.structFieldValidations ?? {},
    )) {
      validateStructFieldDefaultValue(
        param,
        collector,
        fieldApiName,
        configuration.defaultValue,
        seenParameterIds,
        structFieldDefaultSources,
        action.parameters,
      );
      for (const override of configuration.conditionalOverrides ?? []) {
        validateParameterCondition(
          override.condition,
          collector,
          param.id,
          seenParameterIds,
          action.parameters,
        );
        if (override.type === "defaultValue") {
          validateStructFieldDefaultValue(
            param,
            collector,
            fieldApiName,
            override.defaultValue,
            seenParameterIds,
            structFieldDefaultSources,
            action.parameters,
          );
        }
      }
    }
    collector.check(
      structFieldDefaultSources.size <= 1,
      `Struct field defaults for parameter ${param.id} must reference the same source object parameter and property`,
    );
    seenParameterIds.add(param.id);
  });
}

function validateStructFieldDefaultValue(
  parameter: ActionParameter,
  collector: MakerValidationIssueCollector,
  fieldApiName: string,
  defaultValue: StructFieldDefaultValue | null | undefined,
  seenParameterIds: Set<ParameterId>,
  defaultSources: Set<string>,
  parameters?: ActionParameter[],
): void {
  if (defaultValue == null) return;
  const context = `Default value for struct field ${parameter.id}.${fieldApiName}`;
  collector.assert(
    typeof parameter.type !== "string" &&
      (parameter.type.type === "struct" ||
        parameter.type.type === "structList"),
    `${context} requires a struct parameter`,
  );
  const targetFields =
    parameter.type.type === "struct"
      ? parameter.type.struct.structFieldTypes
      : parameter.type.structList.structFieldTypes;
  const targetField = targetFields[fieldApiName];
  collector.assert(
    targetField != null,
    `${context} references an unknown target field`,
  );
  const reference =
    defaultValue.type === "objectParameterStructFieldValue"
      ? defaultValue.objectParameterStructFieldValue
      : defaultValue.objectParameterStructListFieldValue;
  const sourceParameter = parameters?.find(
    (p) => p.id === reference.parameterId,
  );
  collector.assert(
    sourceParameter != null,
    `${context} is referencing unknown parameter ${reference.parameterId}`,
  );
  const isEarlier = collector.check(
    seenParameterIds.has(reference.parameterId),
    `${context} must reference an earlier parameter: ${reference.parameterId}`,
  );
  collector.assert(
    typeof sourceParameter.type !== "string" &&
      sourceParameter.type.type === "objectReference",
    `${context} must reference a single object parameter`,
  );
  const objectApiName = sourceParameter.type.objectReference.objectTypeId;
  const sourceObject =
    ontologyDefinition.OBJECT_TYPE[objectApiName] ??
    importedTypes.OBJECT_TYPE[objectApiName];
  collector.assert(
    sourceObject !== undefined,
    `Object ${objectApiName} is not defined`,
  );
  const sourceProperty = getProperty(sourceObject, reference.propertyTypeId);
  collector.assert(
    sourceProperty != null && isStruct(sourceProperty.type),
    `${context} references unknown or non-struct property ${reference.propertyTypeId}`,
  );
  const isList = defaultValue.type === "objectParameterStructListFieldValue";
  const matchingCardinality = collector.check(
    (sourceProperty.array === true) === isList &&
      (parameter.type.type === "structList") === isList,
    `${context} must match the source and target struct cardinality`,
  );
  const sourceField =
    sourceProperty.type.structDefinition[reference.structFieldApiName];
  collector.assert(
    sourceField != null,
    `${context} references unknown source field ${reference.structFieldApiName}`,
  );
  const sourceFieldType = extractStructFieldParameterType(
    typeof sourceField === "object" && "fieldType" in sourceField
      ? sourceField.fieldType
      : sourceField,
  );
  const matchingType = collector.check(
    sourceFieldType.type === targetField.type,
    `${context} has an incompatible source field type`,
  );
  if (isEarlier && matchingCardinality && matchingType) {
    defaultSources.add(
      JSON.stringify([reference.parameterId, reference.propertyTypeId]),
    );
  }
}

function validateParameterCondition(
  condition: ConditionDefinition,
  collector: MakerValidationIssueCollector,
  currentParameterId: ParameterId,
  seenParameterIds: Set<ParameterId>,
  parameters?: ActionParameter[],
): void {
  switch (condition.type) {
    case "parameter":
      const overrideParamId = condition.parameterId;
      collector.assert(
        parameters?.some((p) => p.id === overrideParamId),
        `Parameter condition on ${currentParameterId} is referencing unknown parameter ${overrideParamId}`,
      );
      collector.assert(
        overrideParamId !== currentParameterId,
        `Parameter condition on ${currentParameterId} is referencing itself`,
      );
      collector.check(
        seenParameterIds.has(overrideParamId),
        `Parameter condition on ${currentParameterId} is referencing later parameter ${overrideParamId}`,
      );
      break;
    case "and":
      // this will not catch the niche edge case where users use the full syntax for unions
      if ("conditions" in condition) {
        condition.conditions.forEach((c) =>
          validateParameterCondition(
            c,
            collector,
            currentParameterId,
            seenParameterIds,
            parameters,
          ),
        );
      }
      break;
    case "or":
      if ("conditions" in condition) {
        condition.conditions.forEach((c) =>
          validateParameterCondition(
            c,
            collector,
            currentParameterId,
            seenParameterIds,
            parameters,
          ),
        );
      }
      break;
    case "comparison":
    case "group":
    case "not":
    case "markings":
    case "regex":
    case "redacted":
    case "true":
      break;
    case "executionContext":
      throw new Error(
        `Unknown condition type on parameter ${currentParameterId}`,
      );
    default:
      condition satisfies never;
      throw new Error(
        `Unknown condition type on parameter ${currentParameterId}`,
      );
  }
}

function validateParameterPrefill(
  currentParameterId: ParameterId,
  collector: MakerValidationIssueCollector,
  seenParameterIds: Set<ParameterId>,
  parameters?: ActionParameter[],
  defaultValue?: OntologyIrParameterPrefill,
): void {
  if (!defaultValue) return;
  switch (defaultValue.type) {
    case "objectParameterPropertyValue":
      collector.assert(
        parameters?.some(
          (p) => p.id === defaultValue.objectParameterPropertyValue.parameterId,
        ),
        `Default value for parameter ${currentParameterId} is referencing unknown parameter ${defaultValue.objectParameterPropertyValue.parameterId}`,
      );
      collector.check(
        seenParameterIds.has(
          defaultValue.objectParameterPropertyValue.parameterId,
        ),
        `Default value for parameter ${currentParameterId} is referencing later parameter ${defaultValue.objectParameterPropertyValue.parameterId}`,
      );
      break;
    case "staticValue":
      collector.check(
        defaultValue.staticValue.type ===
          parameters?.find((p) => p.id === currentParameterId)?.type,
        `Default static value for parameter ${currentParameterId} does not match type`,
      );
      break;
    case "staticObject":
    case "interfaceParameterPropertyValue":
    case "objectQueryPrefill":
    case "objectQueryPropertyValue":
    case "objectSetRidPrefill":
    case "redacted":
      break;
    case "staticObjectV2":
    case "parameterTransformPrefill":
      throw new Error(
        `Unknown default value type for parameter ${currentParameterId}`,
      );
    default:
      defaultValue satisfies never;
      throw new Error(
        `Unknown default value type for parameter ${currentParameterId}`,
      );
  }
}

export function validateActionParameters(
  def: ActionTypeUserDefinition | InterfaceActionTypeUserDefinition,
  properties: Array<string>,
  name: string,
): void {
  const collector = createValidationIssueCollector();
  // validates that parameters either exist as object properties or have a type defined
  [...Object.keys(def.parameterConfiguration ?? {})].forEach((id) => {
    collector.check(
      properties.includes(id) ||
        properties.includes(addNamespaceIfNone(id)) ||
        def.parameterConfiguration?.[id].customParameterType !== undefined ||
        isTargetParameter(id),
      `Parameter ${id} does not exist as a property on ${name} and its type is not explicitly defined`,
    );
  });
  [
    ...Object.keys(def.nonParameterMappings ?? {}),
    ...(def.excludedProperties ?? []),
  ].forEach((id) => {
    collector.check(
      properties.includes(id) ||
        properties.includes(addNamespaceIfNone(id)) ||
        properties.includes(withoutNamespace(id)),
      `Property ${id} does not exist as a property on ${name}`,
    );
  });
  // Parameter construction assumes each configured ID has a property or explicit
  // type. Reject invalid references before convenience actions perform those lookups.
  collector.throwIfAnyIssues();
}

// Parameters with configurations will be ordered first in the order they were defined
// followed by the rest of the parameters in the order they were defined on the object type.
export function createDefaultParameterOrdering(
  def: ActionTypeUserDefinition | InterfaceActionTypeUserDefinition,
  properties: Array<string>,
  parameters: ActionParameter[],
  priorityId?: string,
): string[] {
  return [
    ...(priorityId ? [priorityId] : []),
    ...Object.keys(def.parameterConfiguration ?? {}).filter(
      (id) => id !== priorityId,
    ),
    ...properties.filter(
      (id) =>
        !def.parameterConfiguration?.[id] &&
        parameters.some((p) => p.id === id),
    ),
  ];
}

export function validateParameterOrdering(
  parameterOrdering: string[],
  parameterSet: Set<string>,
  actionApiName: string,
): void {
  const collector: MakerValidationIssueCollector =
    createValidationIssueCollector();
  const orderingSet = new Set(parameterOrdering);
  const missingParameters = [...parameterSet].filter(
    (param) => !orderingSet.has(param),
  );
  const extraneousParameters = parameterOrdering.filter(
    (param) => !parameterSet.has(param),
  );
  // Convenience actions validate ordering before defineAction, so this standalone
  // prerequisite check throws here rather than sharing the later action pass.
  collector.assert(
    extraneousParameters.length === 0 && missingParameters.length === 0,
    `Action parameter ordering for ${actionApiName} does not match expected parameters. Extraneous parameters in ordering: {${extraneousParameters}}, Missing parameters in ordering: {${missingParameters}}`,
  );
}

export function isTargetParameter(parameterId: string): boolean {
  return (
    parameterId === MODIFY_OBJECT_PARAMETER ||
    parameterId === CREATE_OR_MODIFY_OBJECT_PARAMETER ||
    parameterId === CREATE_INTERFACE_OBJECT_PARAMETER ||
    parameterId === MODIFY_INTERFACE_OBJECT_PARAMETER
  );
}

export function addNamespaceToActionDefinition(
  def: InterfaceActionTypeUserDefinition,
): void {
  def.parameterConfiguration = Object.fromEntries(
    Object.entries(def.parameterConfiguration ?? {}).map(([id, config]) => [
      getInterfaceParameterName(def, id),
      config,
    ]),
  );
  def.nonParameterMappings = Object.fromEntries(
    Object.entries(def.nonParameterMappings ?? {}).map(([id, value]) => [
      addNamespaceIfNone(id),
      value,
    ]),
  );
  def.excludedProperties = (def.excludedProperties ?? []).map((id) =>
    addNamespaceIfNone(id),
  );
  def.sections = def.sections?.map((section) => ({
    ...section,
    parameters: section.parameters.map((p) =>
      getInterfaceParameterName(def, p),
    ),
  }));
}

// Adds a namespace to an interface parameter name if it is supposed to be namespaced
export function getInterfaceParameterName(
  def: InterfaceActionTypeUserDefinition,
  parameter: string,
): string {
  if (def.useNonNamespacedParameters) {
    return getNonNamespacedParameterName(def, parameter);
  }
  return isTargetParameter(parameter) ||
    !Object.keys(def.interfaceType.propertiesV2).includes(
      addNamespaceIfNone(parameter),
    )
    ? parameter
    : addNamespaceIfNone(parameter);
}

export function getNonNamespacedParameterName(
  def: InterfaceActionTypeUserDefinition,
  parameter: string,
): string {
  return (
    def.conflictingParameterOverrides?.[parameter] ??
    (parameter.split(".").pop() || parameter)
  );
}

export function createInterfacePropertyLogicRuleValue(
  id: string,
  def: InterfacePropertyType,
  actionDef: InterfaceActionTypeUserDefinition,
): OntologyIrInterfacePropertyLogicRuleValue {
  const type = getInterfacePropertyTypeType(def);
  const array = isInterfaceSharedPropertyType(def)
    ? def.sharedPropertyType.array
    : def.array;
  const parameterId = actionDef.useNonNamespacedParameters
    ? getNonNamespacedParameterName(actionDef, id)
    : id;
  if (isStruct(type)) {
    return {
      type: "structLogicRuleValue",
      structLogicRuleValue: Object.fromEntries(
        Object.entries(type.structDefinition).map(([apiName, fieldValue]) => {
          return [
            apiName,
            array
              ? {
                  type: "structListParameterFieldValue",
                  structListParameterFieldValue: {
                    parameterId,
                    structFieldApiName: apiName,
                  },
                }
              : {
                  type: "structParameterFieldValue",
                  structParameterFieldValue: {
                    parameterId,
                    structFieldApiName: apiName,
                  },
                },
          ];
        }),
      ),
    };
  }
  return {
    type: "logicRuleValue",
    logicRuleValue: {
      type: "parameterId",
      parameterId,
    },
  };
}
