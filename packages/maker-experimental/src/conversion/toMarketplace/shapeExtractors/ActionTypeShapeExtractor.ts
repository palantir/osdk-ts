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
  ActionTypeBlockDataV2,
  FunctionDiscovery,
  KnownMarketplaceIdentifiers,
} from "@osdk/client.unstable";
import type {
  ActionTypeParameterShape,
  ActionTypeShape,
  BaseParameterType,
  FunctionInputShape,
  FunctionInputType,
  InputPreset,
  InputShape,
  InputShapeMetadata,
  LocalizedTitleAndDescription,
  OutputShape,
} from "@osdk/client.unstable/api";
import type { IDiscoveredFunction } from "@osdk/generator-converters.ontologyir";
import { isInjectedRuntimeInput } from "@osdk/generator-converters.ontologyir";

import type { FunctionsIr } from "../../../api/defineOntologyV2.js";
import type { InputMappingEntry } from "../../../cli/marketplaceSerialization/index.js";
import {
  type BlockShapes,
  type OntologyRidGenerator,
  type ReadableId,
  ReadableIdGenerator,
} from "../../../util/generateRid.js";

/**
 * Reconcile the functions block before the action types that reference its functions, so a failed function
 * install leaves action types on the function versions they already reference instead of on versions that were
 * never registered.
 */
const FUNCTION_INPUT_SHAPE_METADATA: InputShapeMetadata = {
  isOptional: false,
  isAccessedInReconcile: true,
  reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
};

/**
 * Helper to create LocalizedTitleAndDescription with empty localizations
 */
function createLocalizedAbout(
  fallbackTitle: string,
  fallbackDescription?: string,
): LocalizedTitleAndDescription {
  return {
    fallbackTitle,
    fallbackDescription: fallbackDescription ?? "",
    localizedTitle: {},
    localizedDescription: {},
  };
}

/**
 * Converts OntologyIR BaseParameterType to marketplace BaseParameterType.
 * Matches the Java BaseParameterTypeConverter visitor pattern.
 */
class BaseParameterTypeConverter {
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
    switch (t) {
      // Simple types - return {type: "name", name: {}}
      case "boolean":
        return { type: "boolean", boolean: {} } as BaseParameterType;
      case "booleanList":
        return { type: "booleanList", booleanList: {} } as BaseParameterType;
      case "integer":
        return { type: "integer", integer: {} } as BaseParameterType;
      case "integerList":
        return { type: "integerList", integerList: {} } as BaseParameterType;
      case "long":
        return { type: "long", long: {} } as BaseParameterType;
      case "longList":
        return { type: "longList", longList: {} } as BaseParameterType;
      case "double":
        return { type: "double", double: {} } as BaseParameterType;
      case "doubleList":
        return { type: "doubleList", doubleList: {} } as BaseParameterType;
      case "string":
        return { type: "string", string: {} } as BaseParameterType;
      case "stringList":
        return { type: "stringList", stringList: {} } as BaseParameterType;
      case "decimal": {
        const dec = pt.decimal as
          | { precision?: number; scale?: number }
          | undefined;
        return {
          type: "decimal",
          decimal: { precision: dec?.precision, scale: dec?.scale },
        } as BaseParameterType;
      }
      case "decimalList": {
        const dec = pt.decimalList as
          | { precision?: number; scale?: number }
          | undefined;
        return {
          type: "decimalList",
          decimalList: { precision: dec?.precision, scale: dec?.scale },
        } as BaseParameterType;
      }
      case "geohash":
        return { type: "geohash", geohash: {} } as BaseParameterType;
      case "geohashList":
        return { type: "geohashList", geohashList: {} } as BaseParameterType;
      case "geoshape":
        return { type: "geoshape", geoshape: {} } as BaseParameterType;
      case "geoshapeList":
        return { type: "geoshapeList", geoshapeList: {} } as BaseParameterType;
      case "timeSeriesReference":
        return {
          type: "timeSeriesReference",
          timeSeriesReference: {},
        } as BaseParameterType;
      case "timestamp":
        return { type: "timestamp", timestamp: {} } as BaseParameterType;
      case "timestampList":
        return {
          type: "timestampList",
          timestampList: {},
        } as BaseParameterType;
      case "date":
        return { type: "date", date: {} } as BaseParameterType;
      case "dateList":
        return { type: "dateList", dateList: {} } as BaseParameterType;
      case "attachment":
        return { type: "attachment", attachment: {} } as BaseParameterType;
      case "attachmentList":
        return {
          type: "attachmentList",
          attachmentList: {},
        } as BaseParameterType;
      case "marking":
        return { type: "marking", marking: {} } as BaseParameterType;
      case "markingList":
        return { type: "markingList", markingList: {} } as BaseParameterType;
      case "mediaReference":
        return {
          type: "mediaReference",
          mediaReference: {},
        } as BaseParameterType;
      case "objectTypeReference":
        return {
          type: "objectTypeReference",
          objectTypeReference: {},
        } as BaseParameterType;
      case "geotimeSeriesReference":
        return {
          type: "geotimeSeriesReference",
          geotimeSeriesReference: {},
        } as BaseParameterType;
      case "geotimeSeriesReferenceList":
        return {
          type: "geotimeSeriesReferenceList",
          geotimeSeriesReferenceList: {},
        } as BaseParameterType;

      // Object reference types - need to look up objectTypeId in knownIdentifiers
      case "objectReference": {
        const objRef = pt.objectReference as
          | { objectTypeId: string }
          | undefined;
        const blockId = objRef
          ? this.objectTypeIds[objRef.objectTypeId]
          : undefined;
        return {
          type: "objectReference",
          objectReference: { objectTypeId: blockId ?? "" },
        } as BaseParameterType;
      }
      case "objectReferenceList": {
        const objRef = pt.objectReferenceList as
          | { objectTypeId: string }
          | undefined;
        const blockId = objRef
          ? this.objectTypeIds[objRef.objectTypeId]
          : undefined;
        return {
          type: "objectReferenceList",
          objectReferenceList: { objectTypeId: blockId ?? "" },
        } as BaseParameterType;
      }
      case "objectSetRid": {
        const objRef = pt.objectSetRid as { objectTypeId: string } | undefined;
        const blockId = objRef
          ? this.objectTypeIds[objRef.objectTypeId]
          : undefined;
        return {
          type: "objectSetRid",
          objectSetRid: { objectTypeId: blockId ?? "" },
        } as BaseParameterType;
      }

      // Interface reference types - need to look up interfaceTypeRid in knownIdentifiers
      case "interfaceReference": {
        const ifRef = pt.interfaceReference as
          | { interfaceTypeRid: string }
          | undefined;
        const blockId = ifRef
          ? this.interfaceTypes[ifRef.interfaceTypeRid]
          : undefined;
        return {
          type: "interfaceReference",
          interfaceReference: { interfaceTypeRid: blockId ?? "" },
        } as BaseParameterType;
      }
      case "interfaceReferenceList": {
        const ifRef = pt.interfaceReferenceList as
          | { interfaceTypeRid: string }
          | undefined;
        const blockId = ifRef
          ? this.interfaceTypes[ifRef.interfaceTypeRid]
          : undefined;
        return {
          type: "interfaceReferenceList",
          interfaceReferenceList: { interfaceTypeRid: blockId ?? "" },
        } as BaseParameterType;
      }
      case "interfaceObjectSetRid": {
        const ifRef = pt.interfaceObjectSetRid as
          | { interfaceTypeRid: string }
          | undefined;
        const blockId = ifRef
          ? this.interfaceTypes[ifRef.interfaceTypeRid]
          : undefined;
        return {
          type: "interfaceObjectSetRid",
          interfaceObjectSetRid: { interfaceTypeRid: blockId ?? "" },
        } as BaseParameterType;
      }

      // Struct types
      case "struct": {
        const structType = pt.struct as
          | {
              structFieldTypes?: Record<
                string,
                { type: string; [key: string]: unknown }
              >;
            }
          | undefined;
        const convertedFields: Record<string, unknown> = {};
        if (structType?.structFieldTypes) {
          for (const [fieldName, fieldType] of Object.entries(
            structType.structFieldTypes,
          )) {
            convertedFields[fieldName] = this.convertStructField(fieldType);
          }
        }
        return {
          type: "struct",
          struct: { structFieldTypes: convertedFields },
        } as BaseParameterType;
      }
      case "structList": {
        const structType = pt.structList as
          | {
              structFieldTypes?: Record<
                string,
                { type: string; [key: string]: unknown }
              >;
            }
          | undefined;
        const convertedFields: Record<string, unknown> = {};
        if (structType?.structFieldTypes) {
          for (const [fieldName, fieldType] of Object.entries(
            structType.structFieldTypes,
          )) {
            convertedFields[fieldName] = this.convertStructField(fieldType);
          }
        }
        // Java converts structList to struct (not structList)
        return {
          type: "struct",
          struct: { structFieldTypes: convertedFields },
        } as BaseParameterType;
      }

      default:
        throw new Error(`Unknown BaseParameterType: ${t}`);
    }
  }

  private convertStructField(fieldType: {
    type: string;
    [key: string]: unknown;
  }): unknown {
    const t = fieldType.type;
    switch (t) {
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
      case "date":
        return { type: "date", date: {} };
      case "timestamp":
        return { type: "timestamp", timestamp: {} };
      case "geohash":
        return { type: "geohash", geohash: {} };
      case "objectReference": {
        const objRef = fieldType.objectReference as
          | { objectTypeId: string }
          | undefined;
        const blockId = objRef
          ? this.objectTypeIds[objRef.objectTypeId]
          : undefined;
        return {
          type: "objectReference",
          objectReference: { objectTypeId: blockId ?? "" },
        };
      }
      default:
        throw new Error(`Unknown struct field BaseParameterType: ${t}`);
    }
  }
}

export function convertShapeDataType(
  dataType: FunctionDiscovery.DataType,
  objectTypeIds: Record<string, string>,
  interfaceTypes: Record<string, string>,
  ridGenerator: OntologyRidGenerator,
): { type: string; [key: string]: unknown } {
  switch (dataType.type) {
    case "object": {
      const objectTypeId = ridGenerator.generateObjectTypeId(
        dataType.object.objectTypeId,
      );
      const blockId = objectTypeIds[objectTypeId];
      return {
        type: "object",
        object: { objectTypeId: blockId },
      };
    }
    case "objectSet": {
      const objectTypeId = ridGenerator.generateObjectTypeId(
        dataType.objectSet.objectTypeId,
      );
      const blockId = objectTypeIds[objectTypeId];
      return {
        type: "objectSet",
        objectSet: { objectTypeId: blockId },
      };
    }
    case "interface": {
      const blockId = interfaceTypes[dataType.interface.interfaceTypeRid];
      return {
        type: "interface",
        interface: { interfaceTypeReference: blockId },
      };
    }
    case "interfaceObjectSet": {
      const blockId =
        interfaceTypes[dataType.interfaceObjectSet.interfaceTypeRid];
      return {
        type: "interfaceObjectSet",
        interfaceObjectSet: { interfaceTypeReference: blockId },
      };
    }
    case "list": {
      return {
        type: "list",
        list: {
          elementsType: convertShapeDataType(
            dataType.list.elementsType,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
        },
      };
    }
    case "set": {
      return {
        type: "set",
        set: {
          elementsType: convertShapeDataType(
            dataType.set.elementsType,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
        },
      };
    }
    case "map": {
      return {
        type: "map",
        map: {
          keysType: convertShapeDataType(
            dataType.map.keysType,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
          valuesType: convertShapeDataType(
            dataType.map.valuesType,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
        },
      };
    }
    case "optionalType": {
      return {
        type: "optionalType",
        optionalType: {
          wrappedType: convertShapeDataType(
            dataType.optionalType.wrappedType,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
        },
      };
    }
    case "anonymousCustomType": {
      return {
        type: "anonymousCustomType",
        anonymousCustomType: {
          fields: convertShapeCustomTypeFields(
            dataType.anonymousCustomType,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
        },
      };
    }
    case "union": {
      return {
        type: "union",
        union: {
          allowedTypes: dataType.union.allowedTypes.map((allowedType) =>
            convertShapeDataType(
              allowedType,
              objectTypeIds,
              interfaceTypes,
              ridGenerator,
            ),
          ),
        },
      };
    }
    default:
      return { ...dataType };
  }
}

interface IFunctionCustomTypeShape {
  about?: unknown;
  fieldMetadata?: Record<string, { required?: boolean }> | null;
  fields: Record<string, FunctionDiscovery.DataType>;
  id?: string;
}

function convertShapeCustomTypeFields(
  customType: IFunctionCustomTypeShape,
  objectTypeIds: Record<string, string>,
  interfaceTypes: Record<string, string>,
  ridGenerator: OntologyRidGenerator,
): Record<string, { type: string; [key: string]: unknown }> {
  return Object.fromEntries(
    Object.entries(customType.fields).map(([name, fieldType]) => {
      const converted = convertShapeDataType(
        fieldType,
        objectTypeIds,
        interfaceTypes,
        ridGenerator,
      );
      const required = customType.fieldMetadata?.[name]?.required ?? true;
      return [
        name,
        !required && converted.type !== "optionalType"
          ? {
              type: "optionalType",
              optionalType: { wrappedType: converted },
            }
          : converted,
      ];
    }),
  );
}

function convertShapeCustomTypes(
  customTypes: Record<string, unknown>,
  objectTypeIds: Record<string, string>,
  interfaceTypes: Record<string, string>,
  ridGenerator: OntologyRidGenerator,
): FunctionInputShape["customTypes"] {
  return Object.fromEntries(
    Object.entries(customTypes).map(([id, customType]) => {
      if (
        customType == null ||
        typeof customType !== "object" ||
        !("fields" in customType) ||
        customType.fields == null ||
        typeof customType.fields !== "object"
      ) {
        throw new Error(
          `Invalid custom type structure for '${id}': expected a 'fields' property`,
        );
      }

      const shape = customType as unknown as IFunctionCustomTypeShape;
      return [
        id,
        {
          id,
          fields: convertShapeCustomTypeFields(
            shape,
            objectTypeIds,
            interfaceTypes,
            ridGenerator,
          ),
          ...(shape.about == null ? {} : { about: shape.about }),
        },
      ];
    }),
  ) as unknown as FunctionInputShape["customTypes"];
}

export function buildFunctionShape(
  functionApiName: string,
  discoveredFunction: IDiscoveredFunction,
  ridGenerator: OntologyRidGenerator,
  knownIdentifiers: KnownMarketplaceIdentifiers,
): FunctionInputShape {
  const objectTypeIds = knownIdentifiers.objectTypeIds ?? {};
  const interfaceTypes = knownIdentifiers.interfaceTypes ?? {};

  const inputs = discoveredFunction.inputs
    .filter((input) => !isInjectedRuntimeInput(input.dataType))
    .map((input) => {
      let dataType = input.dataType;
      let required = input.required ?? true;

      if (dataType.type === "optionalType") {
        const opt = dataType.optionalType;
        if (opt) {
          dataType = opt.wrappedType;
          required = false;
        }
      }

      return {
        about: createLocalizedAbout(functionApiName, ""),
        inputName: input.name,
        dataType: convertShapeDataType(
          dataType,
          objectTypeIds,
          interfaceTypes,
          ridGenerator,
        ),
        required,
      };
    }) as unknown as FunctionInputType[];

  const output =
    "single" in discoveredFunction.output
      ? {
          type: "singleOutputType" as const,
          singleOutputType: {
            about: createLocalizedAbout("Function Output", ""),
            dataType: convertShapeDataType(
              discoveredFunction.output.single.dataType,
              objectTypeIds,
              interfaceTypes,
              ridGenerator,
            ),
          },
        }
      : { type: "voidOutputType" as const, voidOutputType: {} };

  return {
    about: createLocalizedAbout(functionApiName),
    inputs,
    output,
    customTypes: convertShapeCustomTypes(
      discoveredFunction.customTypes,
      objectTypeIds,
      interfaceTypes,
      ridGenerator,
    ),
    contracts: [],
  } as unknown as FunctionInputShape;
}

/**
 * Extracts action type shapes from an ActionTypeBlockDataV2
 */
export class ActionTypeShapeExtractor {
  /**
   * Extract action type shapes from block data
   */
  extract(
    actionType: ActionTypeBlockDataV2,
    ridGenerator: OntologyRidGenerator,
    knownIdentifiers: KnownMarketplaceIdentifiers,
    functionsIr?: FunctionsIr,
  ): BlockShapes {
    const actionApiName = (actionType.actionType as ActionType).metadata
      .apiName;
    const actionReadableId =
      ReadableIdGenerator.getForActionType(actionApiName);

    // Verify this readable ID exists in the rid generator
    const actionTypeRid = ridGenerator
      .getActionTypeRids()
      .get(actionReadableId);
    if (!actionTypeRid) {
      return {
        inputShapes: new Map(),
        outputShapes: new Map(),
        inputShapeMetadata: new Map(),
        inputMappings: [],
      };
    }

    // Build action type shape
    const actionOutputShape: ActionTypeShape = {
      about: createLocalizedAbout(
        (actionType.actionType as ActionType).metadata.displayMetadata
          .displayName,
        (actionType.actionType as ActionType).metadata.displayMetadata
          .description,
      ),
      parameters: {}, // Legacy field, kept empty
      parametersV2: Object.entries(actionType.parameterIds ?? {}).map(
        ([_key, parameterId]) => {
          const paramReadableId = this.getParameterReadableId(
            actionApiName,
            parameterId,
          );
          return this.toBlockInternalId(paramReadableId, ridGenerator);
        },
      ),
    };
    const logRule = actionType.actionType.actionTypeLogic.logic.actionLogRule;
    if (logRule?.enabled) {
      const { objectTypeIds, linkTypeIds } = knownIdentifiers;
      actionOutputShape.actionLogRule = {
        actionLogObjectTypeId: objectTypeIds[logRule.actionLogObjectTypeId],
        propertyValues: {},
        editedObjectRelations: Object.fromEntries(
          Object.entries(logRule.editedObjectRelations).map(
            ([objectId, linkId]) => [
              objectTypeIds[objectId],
              linkTypeIds[linkId],
            ],
          ),
        ),
      };
    }

    const baseParameterTypeConverter = new BaseParameterTypeConverter(
      knownIdentifiers.objectTypeIds,
      knownIdentifiers.interfaceTypes,
    );

    // Build parameter output shapes
    const allOutputShapes = new Map<ReadableId, OutputShape>();

    // Add parameter shapes
    const parameters = (actionType.actionType as ActionType).metadata
      .parameters;
    if (parameters) {
      for (const [parameterId, parameter] of Object.entries(parameters)) {
        const paramReadableId = this.getParameterReadableId(
          actionApiName,
          parameterId,
        );

        const parameterShape: ActionTypeParameterShape = {
          about: createLocalizedAbout(
            parameter.displayMetadata.displayName,
            parameter.displayMetadata.description,
          ),
          type: baseParameterTypeConverter.convert(parameter.type),
          actionType: this.toBlockInternalId(actionReadableId, ridGenerator),
        };

        allOutputShapes.set(paramReadableId, {
          type: "actionParameter",
          actionParameter: parameterShape,
        });
      }
    }

    // Add the action type shape itself
    allOutputShapes.set(actionReadableId, {
      type: "action",
      action: actionOutputShape,
    });

    const allInputShapes = new Map<ReadableId, InputShape>();
    const inputPresets = new Map<ReadableId, InputPreset>();
    const inputShapeMetadata = new Map<ReadableId, InputShapeMetadata>();
    const allInputMappings: InputMappingEntry[] = [];
    const functionRule = actionType.actionType.actionTypeLogic.logic.rules.find(
      (r) => r.type === "functionRule",
    );
    if (functionRule && functionsIr) {
      let discoveredFunction = functionsIr.discoveredFunctions.find((f) => {
        return (
          f.externalMetadata?.functionRid ===
            functionRule.functionRule.functionRid &&
          f.externalMetadata?.functionVersion ===
            functionRule.functionRule.functionVersion
        );
      });
      const functionApiName =
        discoveredFunction?.locator.typescript?.functionName ??
        functionRule.functionRule.functionRid.split(".").pop() ??
        functionRule.functionRule.functionRid;

      if (!discoveredFunction) {
        discoveredFunction = functionsIr.discoveredFunctions.find(
          (f) => f.locator.typescript?.functionName === functionApiName,
        );
      }

      if (discoveredFunction) {
        const functionShape = buildFunctionShape(
          functionApiName,
          discoveredFunction,
          ridGenerator,
          knownIdentifiers,
        );

        const readableFunctionId =
          ReadableIdGenerator.getForConsumedFunction(functionApiName);

        knownIdentifiers.functions[functionRule.functionRule.functionRid] = {
          [functionRule.functionRule.functionVersion]:
            ridGenerator.toBlockInternalId(readableFunctionId),
        };

        allInputShapes.set(readableFunctionId, {
          type: "function",
          function: functionShape,
        });
        inputShapeMetadata.set(
          readableFunctionId,
          FUNCTION_INPUT_SHAPE_METADATA,
        );
        if (discoveredFunction.externalMetadata) {
          // Imported functions remain in Foundry; the bundle does not publish them.
          inputPresets.set(readableFunctionId, {
            value: {
              type: "fromSource",
              fromSource: {
                resolver: {
                  type: "resolvedShapeResolver",
                  resolvedShapeResolver: {
                    type: "function",
                    function: {
                      functionRid:
                        discoveredFunction.externalMetadata.functionRid,
                      functionVersion:
                        discoveredFunction.externalMetadata.functionVersion,
                    },
                  },
                },
              },
            },
            exportCompatibility: "INCOMPATIBLE",
            enforcement: "SUGGESTED",
            isDefault: false,
          });
        } else {
          allInputMappings.push({
            input: readableFunctionId,
            output: ReadableIdGenerator.getForFunction(functionApiName),
          });
        }
      }
    }

    return {
      inputShapes: allInputShapes,
      inputPresets,
      outputShapes: allOutputShapes,
      inputShapeMetadata,
      inputMappings: allInputMappings,
    };
  }

  private getParameterReadableId(
    actionApiName: string,
    parameterId: string,
  ): ReadableId {
    return `action-${actionApiName}-parameter-${parameterId}` as ReadableId;
  }

  private toBlockInternalId(
    readableId: ReadableId,
    ridGenerator: OntologyRidGenerator,
  ): string {
    return ridGenerator.toBlockInternalId(readableId);
  }
}
