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
  FunctionDiscovery,
  MarketplaceActionTypeMetadata,
  ObjectTypeDatasource,
  ObjectTypeDatasourceDefinition,
  OntologyIrAllowedParameterValues,
  OntologyIrStructFieldBaseParameterType,
  Parameter,
  ParameterId,
  ParameterRenderHint,
  Section,
  SectionId,
} from "@osdk/client.unstable";
import type { IDiscoveredFunction } from "@osdk/generator-converters.ontologyir";
import { isInjectedRuntimeInput } from "@osdk/generator-converters.ontologyir";
import type {
  ActionParameter,
  ActionParameterAllowedValues,
  ActionParameterType,
  ActionParameterValidation,
  ActionType,
  InterfaceType,
  ObjectTypeDatasourceMarkingConstraints,
} from "@osdk/maker";
import {
  asEntityStableId,
  extractAllowedValuesFromActionParameterType,
  getOntologyDefinition,
  isActionParameterTypePrimitive,
  isInterfaceSharedPropertyType,
  uppercaseFirstLetter,
} from "@osdk/maker";
import consola from "consola";
import invariant from "tiny-invariant";

import type { FunctionsIr } from "../../api/defineOntologyV2.js";
import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { ReadableIdGenerator } from "../../util/generateRid.js";
import {
  convertActionParameters,
  resolveInterfaceTypeRid,
} from "./convertActionParameters.js";
import { convertActionSections } from "./convertActionSections.js";
import { convertActionValidation } from "./convertActionValidation.js";
import { flattenInterface } from "./convertObject.js";
import { getFormContentOrdering } from "./getFormContentOrdering.js";

export function buildDatasource(
  apiName: string,
  definition: ObjectTypeDatasourceDefinition,
  ridGenerator: OntologyRidGenerator,
  classificationMarkingGroupName?: string,
  mandatoryMarkingGroupName?: string,
  markingConstraints?: ObjectTypeDatasourceMarkingConstraints,
): ObjectTypeDatasource {
  const needsSecurity =
    classificationMarkingGroupName !== undefined ||
    mandatoryMarkingGroupName !== undefined;

  const securityConfig = needsSecurity
    ? {
        classificationConstraint: classificationMarkingGroupName
          ? {
              markings: [classificationMarkingGroupName],
              allowEmptyMarkings: markingConstraints?.cbac?.allowEmptyMarkings,
            }
          : undefined,
        markingConstraint: mandatoryMarkingGroupName
          ? {
              markingIds: [mandatoryMarkingGroupName],
              allowEmptyMarkings:
                markingConstraints?.mandatory?.allowEmptyMarkings,
            }
          : undefined,
      }
    : undefined;
  return {
    rid: ridGenerator.generateDatasourceRid(apiName),
    datasource: definition,
    editsConfiguration: {
      onlyAllowPrivilegedEdits: false,
    },
    redacted: false,
    ...(securityConfig !== undefined && { dataSecurity: securityConfig }),
  };
}

export function convertAction(
  action: ActionType,
  ridGenerator: OntologyRidGenerator,
  functionsIr?: FunctionsIr,
): ActionTypeBlockDataV2 | undefined {
  if (action.rules.map((rule) => rule.type === "functionRule").some((v) => v)) {
    if (!functionsIr) {
      consola.info(
        "No functions IR file found, skipping some function-backed actions",
      );
      return undefined;
    }
    return convertFunctionBackedAction(action, ridGenerator, functionsIr);
  }
  const actionValidation = convertActionValidation(action, ridGenerator);
  const actionParameters: Record<ParameterId, Parameter> =
    convertActionParameters(action, ridGenerator);
  const actionSections: Record<SectionId, Section> = convertActionSections(
    action,
    ridGenerator,
  );
  const parameterOrdering =
    action.parameterOrdering ?? (action.parameters ?? []).map((p) => p.id);

  // Build parameterIds mapping: UUID (BlockInternalId) -> ParameterId (API name)
  const parameterIds: Record<string, ParameterId> = {};
  (action.parameters ?? []).forEach((p) => {
    const readableId = ReadableIdGenerator.getForParameter(
      action.apiName,
      p.id,
    );
    const uuid = ridGenerator.toBlockInternalId(readableId);
    parameterIds[uuid] = p.id;
  });

  const ontologyDefinition = getOntologyDefinition();

  // Helper function to convert interface property values from API names to RIDs
  const convertInterfacePropertyValuesToRids = (
    interfacePropertyValues: Record<string, any>,
    allParentInterfaces: Array<InterfaceType>,
  ): Record<string, any> => {
    const result: Record<string, any> = {};
    for (const [apiName, value] of Object.entries(interfacePropertyValues)) {
      const parentInterface = allParentInterfaces.find(
        (maybeSourceParent) =>
          maybeSourceParent.propertiesV3[apiName] !== undefined,
      );
      if (parentInterface) {
        const prop = parentInterface.propertiesV3[apiName];
        if (!isInterfaceSharedPropertyType(prop)) {
          const rid = ridGenerator.generateInterfacePropertyTypeRid(
            prop.id,
            parentInterface.id,
          );
          result[rid] = value;
          continue;
        }
      }
      // fall back to SPT
      const sptId = ridGenerator.resolveSptId?.(apiName) ?? apiName;
      const sptReadableId = ReadableIdGenerator.getForSpt(sptId);
      const sptRid = ridGenerator
        .getSharedPropertyTypeRids()
        .get(sptReadableId);
      invariant(
        sptRid,
        `Could not find SPT RID for property "${apiName}" used in action logic rule`,
      );
      const iptRid = sptRid.replace(
        "shared-property-type",
        "interface-property-type",
      );
      result[iptRid] = value;
    }
    return result;
  };

  // Helper function to convert shared property values from API names to RIDs
  const convertSharedPropertyValuesToRids = (
    sharedPropertyValues: Record<string, any>,
  ): Record<string, any> => {
    const result: Record<string, any> = {};
    for (const [apiName, value] of Object.entries(sharedPropertyValues)) {
      const rid = ridGenerator.generateSptRid(
        ridGenerator.resolveSptId?.(apiName) ?? apiName,
      );
      result[rid] = value;
    }
    return result;
  };
  const resolveObjectApiNameForParameter = (
    parameterId: string,
  ): string | undefined => {
    const param = (action.parameters ?? []).find((p) => p.id === parameterId);
    if (
      typeof param?.type === "object" &&
      param.type.type === "objectReference"
    ) {
      return param.type.objectReference.objectTypeId;
    }
    return undefined;
  };
  const convertPropertyValues = <T>(
    propertyValues: Record<string, T>,
    objectApiName: string | undefined,
  ): Record<string, T> => {
    if (objectApiName === undefined) return propertyValues;
    return Object.fromEntries(
      Object.entries(propertyValues).map(([propertyApiName, value]) => [
        ridGenerator.resolvePropertyId?.(objectApiName, propertyApiName) ??
          propertyApiName,
        value,
      ]),
    );
  };
  const convertStructFieldValues = <T>(
    structFieldValues: Record<string, Record<string, T>>,
    objectApiName?: string,
  ): Record<string, Record<string, T>> =>
    Object.fromEntries(
      Object.entries(structFieldValues).map(
        ([propertyApiName, fieldValues]) => {
          const propertyId =
            objectApiName !== undefined
              ? ridGenerator.resolvePropertyId(objectApiName, propertyApiName)
              : asEntityStableId(propertyApiName);
          return [
            propertyId,
            Object.fromEntries(
              Object.entries(fieldValues).map(([fieldApiName, value]) => [
                ridGenerator.generateStructFieldRid(propertyId, fieldApiName),
                value,
              ]),
            ),
          ];
        },
      ),
    );
  return {
    actionType: {
      actionTypeLogic: {
        logic: {
          // Convert logic rules with proper RID mappings
          rules: action.rules.map((rule) => {
            if (rule.type === "addInterfaceRule") {
              const targetInterface =
                ontologyDefinition.INTERFACE_TYPE[
                  rule.addInterfaceRule.interfaceApiName
                ];
              const interfaceAndParents = flattenInterface(
                targetInterface,
                new Set(),
              );
              return {
                type: "addInterfaceRule",
                addInterfaceRule: {
                  interfaceTypeRid: ridGenerator.generateRidForInterface(
                    targetInterface?.id ??
                      ridGenerator.resolveInterfaceId?.(
                        rule.addInterfaceRule.interfaceApiName,
                      ) ??
                      rule.addInterfaceRule.interfaceApiName,
                  ),
                  objectType: rule.addInterfaceRule.objectTypeParameter,
                  interfacePropertyValues: convertInterfacePropertyValuesToRids(
                    rule.addInterfaceRule.interfacePropertyValues,
                    interfaceAndParents,
                  ),
                  sharedPropertyValues: convertSharedPropertyValuesToRids(
                    rule.addInterfaceRule.sharedPropertyValues,
                  ),
                  structFieldValues: {},
                  logicRuleRid: rule.addInterfaceRule.logicRuleRid,
                },
              };
            } else if (rule.type === "modifyInterfaceRule") {
              const interfaceAndParents = flattenInterface(
                ontologyDefinition.INTERFACE_TYPE[
                  rule.modifyInterfaceRule.interfaceApiName
                ],
                new Set(),
              );

              return {
                type: "modifyInterfaceRule",
                modifyInterfaceRule: {
                  interfaceObjectToModify:
                    rule.modifyInterfaceRule.interfaceObjectToModifyParameter,
                  interfacePropertyValues: convertInterfacePropertyValuesToRids(
                    rule.modifyInterfaceRule.interfacePropertyValues,
                    interfaceAndParents,
                  ),
                  sharedPropertyValues: convertSharedPropertyValuesToRids(
                    rule.modifyInterfaceRule.sharedPropertyValues,
                  ),
                  structFieldValues: {},
                },
              };
            } else if (rule.type === "addObjectRule") {
              const targetObjectApiName = rule.addObjectRule.objectTypeId;
              return {
                type: "addObjectRule",
                addObjectRule: {
                  objectTypeId: ridGenerator.generateObjectTypeId(
                    ridGenerator.resolveObjectTypeId?.(targetObjectApiName) ??
                      targetObjectApiName,
                  ),
                  propertyValues: convertPropertyValues(
                    rule.addObjectRule.propertyValues,
                    targetObjectApiName,
                  ),
                  structFieldValues: convertStructFieldValues(
                    rule.addObjectRule.structFieldValues,
                    targetObjectApiName,
                  ),
                  logicRuleRid: rule.addObjectRule.logicRuleRid,
                },
              };
            } else if (rule.type === "addOrModifyObjectRuleV2") {
              const targetObjectApiName = resolveObjectApiNameForParameter(
                rule.addOrModifyObjectRuleV2.objectToModify,
              );
              return {
                type: "addOrModifyObjectRuleV2",
                addOrModifyObjectRuleV2: {
                  ...rule.addOrModifyObjectRuleV2,
                  propertyValues: convertPropertyValues(
                    rule.addOrModifyObjectRuleV2.propertyValues,
                    targetObjectApiName,
                  ),
                  structFieldValues: convertStructFieldValues(
                    rule.addOrModifyObjectRuleV2.structFieldValues,
                    targetObjectApiName,
                  ),
                },
              };
            } else if (rule.type === "modifyObjectRule") {
              const targetObjectApiName = resolveObjectApiNameForParameter(
                rule.modifyObjectRule.objectToModify,
              );
              return {
                type: "modifyObjectRule",
                modifyObjectRule: {
                  ...rule.modifyObjectRule,
                  propertyValues: convertPropertyValues(
                    rule.modifyObjectRule.propertyValues,
                    targetObjectApiName,
                  ),
                  structFieldValues: convertStructFieldValues(
                    rule.modifyObjectRule.structFieldValues,
                    targetObjectApiName,
                  ),
                },
              };
            } else if (rule.type === "addInterfaceLinkRuleV2") {
              const interfaceId =
                ridGenerator.resolveInterfaceId?.(
                  rule.addInterfaceLinkRuleV2.interfaceTypeRid,
                ) ?? rule.addInterfaceLinkRuleV2.interfaceTypeRid;
              return {
                type: "addInterfaceLinkRuleV2",
                addInterfaceLinkRuleV2: {
                  interfaceTypeRid:
                    ridGenerator.generateRidForInterface(interfaceId),
                  interfaceLinkTypeRid:
                    ridGenerator.generateRidForInterfaceLinkType(
                      rule.addInterfaceLinkRuleV2.interfaceLinkTypeRid,
                      interfaceId,
                    ),
                  sourceObjects: rule.addInterfaceLinkRuleV2.sourceObjects,
                  targetObjects: rule.addInterfaceLinkRuleV2.targetObjects,
                },
              };
            } else if (rule.type === "deleteInterfaceLinkRule") {
              const interfaceId =
                ridGenerator.resolveInterfaceId?.(
                  rule.deleteInterfaceLinkRule.interfaceTypeRid,
                ) ?? rule.deleteInterfaceLinkRule.interfaceTypeRid;
              return {
                type: "deleteInterfaceLinkRule",
                deleteInterfaceLinkRule: {
                  interfaceTypeRid:
                    ridGenerator.generateRidForInterface(interfaceId),
                  interfaceLinkTypeRid:
                    ridGenerator.generateRidForInterfaceLinkType(
                      rule.deleteInterfaceLinkRule.interfaceLinkTypeRid,
                      interfaceId,
                    ),
                  sourceObject: rule.deleteInterfaceLinkRule.sourceObject,
                  targetObject: rule.deleteInterfaceLinkRule.targetObject,
                },
              };
            }
            // Pass through other rule types unchanged
            return rule as any;
          }),
        },
        validation: actionValidation,
        notifications: [],
      },
      metadata: buildActionMetadata(
        action,
        ridGenerator,
        parameterOrdering,
        actionParameters,
        actionSections,
      ),
    },
    parameterIds,
  };
}

function convertFunctionBackedAction(
  action: ActionType,
  ridGenerator: OntologyRidGenerator,
  functionsIr: FunctionsIr,
): ActionTypeBlockDataV2 {
  const rule = action.rules[0];
  invariant(
    rule.type === "functionRule",
    "Function-backed action must have a functionRule",
  );
  const functionName = rule.functionRule.functionRid;

  const discoveredFunction = functionsIr.discoveredFunctions.find(
    (f) => f.locator.typescript?.functionName === functionName,
  );
  invariant(
    discoveredFunction != null,
    `Function "${functionName}" not found in functions IR`,
  );

  const actionParameters = convertActionParameters(action, ridGenerator);
  const actionSections = convertActionSections(action, ridGenerator);
  const parameterOrdering =
    action.parameterOrdering ?? (action.parameters ?? []).map((p) => p.id);
  const functionRid =
    discoveredFunction.externalMetadata?.functionRid ??
    `ri.function-registry.main.function.${functionName}`;

  return {
    actionType: {
      actionTypeLogic: {
        logic: {
          rules: [
            {
              type: "functionRule",
              functionRule: {
                functionRid,
                functionVersion:
                  discoveredFunction.externalMetadata?.functionVersion ??
                  "0.1.0",
                functionInputValues: rule.functionRule.functionInputValues,
                customExecutionMode: null,
                experimentalDeclarativeEditInformation: null,
              },
            },
          ],
          actionLogRule: null,
        },
        validation: convertActionValidation(action, ridGenerator),
        revert: {
          enabledFor: [
            {
              type: "actionApplier",
              actionApplier: {
                withinDuration: { value: 24, unit: "HOUR" },
              },
            },
          ],
        },
        webhooks: null,
        notifications: [],
        effects: null,
      },
      metadata: buildActionMetadata(
        action,
        ridGenerator,
        parameterOrdering,
        actionParameters,
        actionSections,
      ),
    },
    parameterIds: {},
  };
}

export function isFunctionBackedActionInput(
  dataType: FunctionDiscovery.DataType,
): boolean {
  return dataType.type !== "ontologyEdit" && !isInjectedRuntimeInput(dataType);
}

export function createFunctionBackedActionParameter(
  input: IDiscoveredFunction["inputs"][number],
  customTypes: Record<string, unknown>,
): ActionParameter {
  const paramType = dataTypeToActionParameterType(input.dataType, customTypes);
  const structFieldValidations = dataTypeToActionStructFieldValidations(
    input.dataType,
    customTypes,
  );
  const listTypes = [
    ...Object.values(PRIMITIVE_LIST_TYPES),
    "geohashList",
    "objectReferenceList",
    "interfaceReferenceList",
    "structList",
  ];
  const parameterTypeName =
    typeof paramType === "string" ? paramType : paramType.type;

  return {
    id: input.name,
    displayName: uppercaseFirstLetter(input.name),
    type: paramType,
    validation: {
      required: listTypes.includes(parameterTypeName)
        ? { listLength: {} }
        : (input.required ?? true),
      defaultVisibility: "editable",
      allowedValues: dataTypeToActionParameterAllowedValues(
        input.dataType,
        paramType,
      ),
      ...(structFieldValidations == null ? {} : { structFieldValidations }),
    },
  };
}

export function dataTypeToActionParameterType(
  dataType: FunctionDiscovery.DataType,
  customTypes: Record<string, unknown> = {},
): ActionParameter["type"] {
  switch (dataType.type) {
    case "object": {
      return {
        type: "objectReference",
        objectReference: {
          objectTypeId: dataType.object.objectTypeId,
          maybeCreateObjectOption: null,
        },
      };
    }
    case "objectSet": {
      return {
        type: "objectSetRid",
        objectSetRid: {
          objectTypeId: dataType.objectSet.objectTypeId,
        },
      };
    }
    case "interface": {
      return {
        type: "interfaceReference",
        interfaceReference: {
          interfaceTypeRid: dataType.interface.interfaceTypeRid,
        },
      };
    }
    case "interfaceObjectSet": {
      return {
        type: "interfaceReferenceList",
        interfaceReferenceList: {
          interfaceTypeRid: dataType.interfaceObjectSet.interfaceTypeRid,
        },
      };
    }
    case "list": {
      return dataTypeToActionParameterListType(
        dataType.list.elementsType,
        customTypes,
      );
    }
    case "set": {
      return dataTypeToActionParameterListType(
        dataType.set.elementsType,
        customTypes,
      );
    }
    case "optionalType": {
      return dataTypeToActionParameterType(
        dataType.optionalType.wrappedType,
        customTypes,
      );
    }
    case "anonymousCustomType": {
      return dataTypeToActionStructType(dataType.anonymousCustomType, false);
    }
    case "functionCustomType": {
      return dataTypeToActionStructType(
        getFunctionCustomType(dataType.functionCustomType, customTypes),
        false,
      );
    }
    case "geoShape":
      return geoShapeToActionParameterType(dataType);
    default: {
      if (isActionParameterTypePrimitive(dataType.type)) {
        return dataType.type;
      }
      throw new Error(
        `Unsupported function input data type for action parameter: ${dataType.type}`,
      );
    }
  }
}

const PRIMITIVE_LIST_TYPES: Record<string, ActionParameter["type"]> = {
  string: "stringList",
  boolean: "booleanList",
  integer: "integerList",
  long: "longList",
  double: "doubleList",
  date: "dateList",
  timestamp: "timestampList",
  attachment: "attachmentList",
  decimal: "decimalList",
  geoshape: "geoshapeList",
  mediaReference: "mediaReferenceList",
  marking: "markingList",
};

function dataTypeToActionParameterListType(
  elementType: FunctionDiscovery.DataType,
  customTypes: Record<string, unknown>,
): ActionParameter["type"] {
  if (elementType.type === "object") {
    return {
      type: "objectReferenceList",
      objectReferenceList: {
        objectTypeId: elementType.object.objectTypeId,
      },
    };
  }
  if (elementType.type === "interface") {
    return {
      type: "interfaceReferenceList",
      interfaceReferenceList: {
        interfaceTypeRid: elementType.interface.interfaceTypeRid,
      },
    };
  }
  if (elementType.type === "optionalType") {
    return dataTypeToActionParameterListType(
      elementType.optionalType.wrappedType,
      customTypes,
    );
  }
  if (elementType.type === "anonymousCustomType") {
    return dataTypeToActionStructType(elementType.anonymousCustomType, true);
  }
  if (elementType.type === "functionCustomType") {
    return dataTypeToActionStructType(
      getFunctionCustomType(elementType.functionCustomType, customTypes),
      true,
    );
  }
  if (elementType.type === "geoShape") {
    const type = geoShapeToActionParameterType(elementType);
    return type === "geohash" ? "geohashList" : "geoshapeList";
  }
  const listType = PRIMITIVE_LIST_TYPES[elementType.type];
  if (listType != null) {
    return listType;
  }
  throw new Error(
    `Unsupported list element data type for action parameter: ${elementType.type}`,
  );
}

interface IFunctionCustomTypeShape {
  fieldMetadata?: Record<string, { required?: boolean }> | null;
  fields: Record<string, FunctionDiscovery.DataType>;
}

function isFunctionCustomTypeShape(
  value: unknown,
): value is IFunctionCustomTypeShape {
  return (
    value != null &&
    typeof value === "object" &&
    "fields" in value &&
    (value as { fields?: unknown }).fields != null &&
    typeof (value as { fields: unknown }).fields === "object"
  );
}

function getFunctionCustomType(
  id: string,
  customTypes: Record<string, unknown>,
): IFunctionCustomTypeShape {
  const customType = customTypes[id];
  if (customType == null) {
    throw new Error(
      `Unknown function custom type: '${id}' not found in customTypes`,
    );
  }
  if (!isFunctionCustomTypeShape(customType)) {
    throw new Error(
      `Invalid custom type structure for '${id}': expected a 'fields' property`,
    );
  }
  return customType;
}

function dataTypeToActionStructType(
  customType: IFunctionCustomTypeShape,
  isList: boolean,
): ActionParameter["type"] {
  const structFieldTypes = Object.fromEntries(
    Object.entries(customType.fields).map(([name, fieldType]) => [
      name,
      dataTypeToActionStructFieldType(fieldType),
    ]),
  );

  return isList
    ? { type: "structList", structList: { structFieldTypes } }
    : { type: "struct", struct: { structFieldTypes } };
}

function dataTypeToActionStructFieldType(
  dataType: FunctionDiscovery.DataType,
): OntologyIrStructFieldBaseParameterType {
  switch (dataType.type) {
    case "boolean":
      return { type: "boolean", boolean: {} };
    case "integer":
      return { type: "integer", integer: {} };
    case "long":
      return { type: "long", long: {} };
    case "double":
      return { type: "double", double: {} };
    case "string":
      return { type: "string", string: {} };
    case "timestamp":
      return { type: "timestamp", timestamp: {} };
    case "date":
      return { type: "date", date: {} };
    case "object": {
      return {
        type: "objectReference",
        objectReference: {
          objectTypeId: dataType.object.objectTypeId,
          maybeCreateObjectOption: null,
        },
      };
    }
    case "optionalType": {
      return dataTypeToActionStructFieldType(dataType.optionalType.wrappedType);
    }
    default:
      throw new Error(
        `Unsupported function custom type field data type for action parameter: ${dataType.type}`,
      );
  }
}

function geoShapeToActionParameterType(
  dataType: FunctionDiscovery.DataType_geoShape,
): "geohash" | "geoshape" {
  return dataType.geoShape.subType?.type === "geoPoint"
    ? "geohash"
    : "geoshape";
}

export function dataTypeToActionParameterAllowedValues(
  dataType: FunctionDiscovery.DataType,
  parameterType: ActionParameter["type"],
): ActionParameterAllowedValues {
  const unwrappedDataType = unwrapFunctionInputDataType(dataType);
  if (unwrappedDataType.type !== "marking") {
    return extractAllowedValuesFromActionParameterType(parameterType);
  }

  const marking = unwrappedDataType.marking as
    | { subType?: { type?: string } }
    | undefined;
  switch (marking?.subType?.type) {
    case "classificationMarking":
      return { type: "cbacMarking" };
    case "mandatoryMarking":
      return { type: "mandatoryMarking" };
    default:
      throw new Error(
        `Unsupported marking subtype for action parameter: ${marking?.subType?.type ?? "missing"}`,
      );
  }
}

export function dataTypeToActionStructFieldValidations(
  dataType: FunctionDiscovery.DataType,
  customTypes: Record<string, unknown>,
):
  | NonNullable<ActionParameter["validation"]["structFieldValidations"]>
  | undefined {
  const unwrappedDataType = unwrapFunctionInputDataType(dataType);
  let customType: IFunctionCustomTypeShape | undefined;
  if (unwrappedDataType.type === "anonymousCustomType") {
    customType = unwrappedDataType.anonymousCustomType;
  } else if (unwrappedDataType.type === "functionCustomType") {
    customType = getFunctionCustomType(
      unwrappedDataType.functionCustomType,
      customTypes,
    );
  }
  if (customType == null) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(customType.fields).map(([name, fieldType]) => [
      name,
      {
        required:
          customType.fieldMetadata?.[name]?.required ??
          fieldType.type !== "optionalType",
      },
    ]),
  );
}

function unwrapFunctionInputDataType(
  dataType: FunctionDiscovery.DataType,
): FunctionDiscovery.DataType {
  switch (dataType.type) {
    case "optionalType":
      return unwrapFunctionInputDataType(dataType.optionalType.wrappedType);
    case "list":
      return unwrapFunctionInputDataType(dataType.list.elementsType);
    case "set":
      return unwrapFunctionInputDataType(dataType.set.elementsType);
    default:
      return dataType;
  }
}

/**
 * Build action type metadata with all fields that Java produces.
 * Uses an intermediate variable to allow extra fields beyond the TS type definition
 * (notificationSettings, applyingMessage) without casting to any.
 */
function buildActionMetadata(
  action: ActionType,
  ridGenerator: OntologyRidGenerator,
  parameterOrdering: string[],
  actionParameters: Record<ParameterId, Parameter>,
  actionSections: Record<SectionId, Section>,
): MarketplaceActionTypeMetadata {
  const displayMetadata = {
    configuration: {
      defaultLayout: action.defaultFormat ?? "FORM",
      displayAndFormat: action.displayAndFormat ?? {
        table: {
          columnWidthByParameterRid: {},
          enableFileImport: true,
          fitHorizontally: false,
          frozenColumnCount: 0,
          rowHeightInLines: 1,
        },
      },
      enableLayoutUserSwitch: action.enableLayoutSwitch ?? false,
    },
    description: action.description ?? "",
    displayName: action.displayName,
    icon: {
      type: "blueprint" as const,
      blueprint: action.icon ?? { locator: "edit", color: "#000000" },
    },
    applyingMessage: [] as Array<{ type: string; message: string }>,
    successMessage: action.submissionMetadata?.successMessage
      ? [
          {
            type: "message" as const,
            message: action.submissionMetadata.successMessage,
          },
        ]
      : [],
    typeClasses: action.typeClasses ?? [],
    ...(action.submissionMetadata?.submitButtonDisplayMetadata && {
      submitButtonDisplayMetadata:
        action.submissionMetadata.submitButtonDisplayMetadata,
    }),
    ...(action.submissionMetadata?.undoButtonConfiguration && {
      undoButtonConfiguration:
        action.submissionMetadata.undoButtonConfiguration,
    }),
  };

  const metadata = {
    rid: ridGenerator.generateRidForActionType(action.id),
    version: "",
    apiName: action.apiName,
    ...(action.isolationSettings !== undefined && {
      isolationSettings: action.isolationSettings,
    }),
    notificationSettings: {
      renderingSettings: {
        type: "anyNotificationRenderingCanFail" as const,
        anyNotificationRenderingCanFail: {},
      },
      redactionOverride: null,
    },
    displayMetadata,
    parameterOrdering,
    formContentOrdering: getFormContentOrdering(action, parameterOrdering),
    parameters: actionParameters,
    sections: actionSections,
    status:
      typeof action.status === "string"
        ? {
            type: action.status,
            [action.status]: {},
          }
        : action.status,
    entities: action.entities
      ? {
          // affectedInterfaceTypes may hold either API names (interface-link
          // actions) or already-resolved RIDs (function-backed actions)
          affectedInterfaceTypes: action.entities.affectedInterfaceTypes.map(
            (apiNameOrRid) =>
              resolveInterfaceTypeRid(apiNameOrRid, ridGenerator),
          ),
          affectedLinkTypes: action.entities.affectedLinkTypes,
          affectedObjectTypes: action.entities.affectedObjectTypes.map(
            (apiName) =>
              ridGenerator.generateObjectTypeId(
                ridGenerator.resolveObjectTypeId?.(apiName) ?? apiName,
              ),
          ),
          typeGroups: action.entities.typeGroups,
        }
      : {
          affectedInterfaceTypes: [],
          affectedLinkTypes: [],
          affectedObjectTypes: [],
          typeGroups: [],
        },
  };
  return metadata as MarketplaceActionTypeMetadata;
}

// Helper function to convert allowed value option values with ObjectTypeId conversion
function convertAllowedValueOptionValue(
  value: any,
  ridGenerator: OntologyRidGenerator,
): any {
  if (value?.type === "objectType") {
    return {
      type: "objectType",
      objectType: {
        objectTypeId: ridGenerator.generateObjectTypeId(
          ridGenerator.resolveObjectTypeId?.(value.objectType.objectTypeId) ??
            value.objectType.objectTypeId,
        ),
      },
    };
  }
  // Pass through other value types unchanged (staticValue, parameterValue, etc.)
  return value;
}

export function extractAllowedValues(
  allowedValues: ActionParameterAllowedValues,
  ridGenerator: OntologyRidGenerator,
): OntologyIrAllowedParameterValues {
  switch (allowedValues.type) {
    case "struct":
      return {
        type: "struct",
        struct: {
          type: "delegateToAllowedStructFieldValues",
          delegateToAllowedStructFieldValues: {},
        },
      };
    case "oneOf":
      return {
        type: "oneOf",
        oneOf: {
          type: "oneOf",
          oneOf: {
            labelledValues: allowedValues.oneOf.map((option) => ({
              ...option,
              value: convertAllowedValueOptionValue(option.value, ridGenerator),
            })),
            otherValueAllowed: {
              allowed: allowedValues.otherValueAllowed ?? false,
            },
          },
        },
      };
    case "range":
      const { min, max } = allowedValues;
      return {
        type: "range",
        range: {
          type: "range",
          range: {
            ...(min === undefined
              ? {}
              : { minimum: { inclusive: true, value: min } }),
            ...(max === undefined
              ? {}
              : { maximum: { inclusive: true, value: max } }),
          },
        },
      };
    case "text":
      const { minLength, maxLength, regex } = allowedValues;
      return {
        type: "text",
        text: {
          type: "text",
          text: {
            ...(minLength === undefined ? {} : { minLength }),
            ...(maxLength === undefined ? {} : { maxLength }),
            ...(regex === undefined
              ? {}
              : { regex: { regex, failureMessage: "Invalid input" } }),
          },
        },
      };
    case "datetime":
      const { minimum, maximum } = allowedValues;
      return {
        type: "datetime",
        datetime: {
          type: "datetime",
          datetime: {
            minimum,
            maximum,
          },
        },
      };
    case "objectTypeReference":
      return {
        type: "objectTypeReference",
        objectTypeReference: {
          type: "objectTypeReference",
          objectTypeReference: {
            interfaceTypeRids: allowedValues.interfaceTypes.map((apiName) =>
              ridGenerator.generateRidForInterface(
                ridGenerator.resolveInterfaceId?.(apiName) ?? apiName,
              ),
            ),
          },
        },
      };
    case "redacted":
      return {
        type: "redacted",
        redacted: {},
      };
    case "geotimeSeriesReference":
      return {
        type: "geotimeSeriesReference",
        geotimeSeriesReference: {
          type: "geotimeSeries",
          geotimeSeries: {},
        },
      };
    case "user":
      return {
        type: "user",
        user: {
          type: "user",
          user: {
            filter: (allowedValues.fromGroups ?? []).map((group) => {
              // Register static group IDs with ridGenerator
              if (group.type === "static") {
                ridGenerator
                  .getGroupIds()
                  .put(ReadableIdGenerator.getForGroup(group.name), group.name);
              }

              return {
                type: "groupFilter",
                groupFilter: {
                  groupId:
                    group.type === "static"
                      ? {
                          type: "staticValue",
                          staticValue: {
                            type: "string",
                            string: group.name,
                          },
                        }
                      : {
                          type: "parameterId",
                          parameterId: group.parameter,
                        },
                },
              };
            }),
          },
        },
      };
    case "multipassGroup":
      return {
        type: "multipassGroup",
        multipassGroup: {
          type: "group",
          group: {},
        },
      };
    default:
      const k: Partial<OntologyIrAllowedParameterValues["type"]> =
        allowedValues.type;
      return {
        type: k,
        [k]: {
          type: k,
          [k]: {},
        },
      } as unknown as OntologyIrAllowedParameterValues;
  }
}

export function renderHintFromBaseType(
  parameter: ActionParameter,
  validation?: ActionParameterValidation,
): ParameterRenderHint {
  return renderHintFromActionParameterType(
    parameter.type,
    validation?.allowedValues ?? parameter.validation.allowedValues,
    parameter.displayName,
  );
}

export function renderHintFromActionParameterType(
  parameterType: ActionParameterType,
  allowedValues: ActionParameterAllowedValues | undefined,
  displayName: string,
): ParameterRenderHint {
  const type =
    typeof parameterType === "string" ? parameterType : parameterType.type;
  switch (type) {
    case "boolean":
    case "booleanList":
      return { type: "checkbox", checkbox: {} };
    case "integer":
    case "integerList":
    case "long":
    case "longList":
    case "double":
    case "doubleList":
    case "decimal":
    case "decimalList":
      return { type: "numericInput", numericInput: {} };
    case "string":
      if (
        allowedValues?.type === "user" ||
        allowedValues?.type === "multipassGroup"
      ) {
        return { type: "userDropdown", userDropdown: {} };
      }
    case "stringList":
    case "geohash":
    case "geohashList":
    case "geoshape":
    case "geoshapeList":
    case "objectSetRid":
      return { type: "textInput", textInput: {} };
    case "timestamp":
    case "timestampList":
    case "date":
    case "dateList":
      return { type: "dateTimePicker", dateTimePicker: {} };
    case "attachment":
    case "attachmentList":
      return { type: "filePicker", filePicker: {} };
    case "marking":
    case "markingList":
      if (allowedValues?.type === "mandatoryMarking") {
        return { type: "mandatoryMarkingPicker", mandatoryMarkingPicker: {} };
      } else if (allowedValues?.type === "cbacMarking") {
        return { type: "cbacMarkingPicker", cbacMarkingPicker: {} };
      } else {
        throw new Error(
          `The allowed values for "${displayName}" are not compatible with the base parameter type`,
        );
      }
    case "timeSeriesReference":
    case "objectReference":
    case "objectReferenceList":
    case "interfaceReference":
    case "interfaceReferenceList":
    case "objectTypeReference":
    case "mediaReference":
    case "mediaReferenceList":
    case "geotimeSeriesReference":
    case "geotimeSeriesReferenceList":
      return { type: "dropdown", dropdown: {} };
    case "struct":
    case "structList":
      return { type: "textInput", textInput: {} };
    default:
      throw new Error(`Unknown type ${type}`);
  }
}
