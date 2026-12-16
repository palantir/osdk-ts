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

import type { Parameter, ParameterId } from "@osdk/client.unstable";
import type { BaseParameterType } from "@osdk/client.unstable/api";
import { convertToDisplayName, type ActionType } from "@osdk/maker";

import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { getStructFieldTypes } from "./structActionParameterUtils.js";

const FUNCTIONS_IR_INTERFACE_TYPE_RID_REGEX =
  /^ri\.ontology-metadata\.temp\.interface-type\.[0-9a-f]+$/u;

export function convertActionParameters(
  action: ActionType,
  ridGenerator: OntologyRidGenerator,
): Record<ParameterId, Parameter> {
  return Object.fromEntries(
    (action.parameters ?? []).map((parameter) => {
      let convertedType: BaseParameterType;

      if (typeof parameter.type === "string") {
        // Simple string types like "string", "integer", etc.
        convertedType = {
          type: parameter.type,
          [parameter.type]: {},
        } as unknown as BaseParameterType;
      } else {
        // Complex types that need ObjectTypeId conversion
        switch (parameter.type.type) {
          case "objectReference":
            convertedType = {
              type: "objectReference",
              objectReference: {
                ...parameter.type.objectReference,
                objectTypeId: ridGenerator.generateObjectTypeId(
                  ridGenerator.resolveObjectTypeId?.(
                    parameter.type.objectReference.objectTypeId,
                  ) ?? parameter.type.objectReference.objectTypeId,
                ),
              },
            };
            break;

          case "objectReferenceList":
            convertedType = {
              type: "objectReferenceList",
              objectReferenceList: {
                ...parameter.type.objectReferenceList,
                objectTypeId: ridGenerator.generateObjectTypeId(
                  ridGenerator.resolveObjectTypeId?.(
                    parameter.type.objectReferenceList.objectTypeId,
                  ) ?? parameter.type.objectReferenceList.objectTypeId,
                ),
              },
            };
            break;

          case "interfaceReference":
            convertedType = {
              type: "interfaceReference",
              interfaceReference: {
                // the functionsIR uses resolved rids over the wire, so function-backed action
                // interface parameters should be unconverted
                interfaceTypeRid: resolveInterfaceTypeRid(
                  parameter.type.interfaceReference.interfaceTypeRid,
                  ridGenerator,
                ),
              },
            };
            break;
          case "interfaceReferenceList":
            convertedType = {
              type: "interfaceReferenceList",
              interfaceReferenceList: {
                interfaceTypeRid: resolveInterfaceTypeRid(
                  parameter.type.interfaceReferenceList.interfaceTypeRid,
                  ridGenerator,
                ),
              },
            };
            break;

          case "objectSetRid":
            convertedType = {
              type: "objectSetRid",
              objectSetRid: {
                objectTypeId: ridGenerator.generateObjectTypeId(
                  ridGenerator.resolveObjectTypeId?.(
                    parameter.type.objectSetRid.objectTypeId,
                  ) ?? parameter.type.objectSetRid.objectTypeId,
                ),
              },
            };
            break;

          case "objectTypeReference":
            convertedType = {
              type: "objectTypeReference",
              objectTypeReference: {},
            };
            break;

          default:
            // Pass through other types unchanged
            convertedType = parameter.type;
        }
      }

      const structFieldsV2 = Object.keys(
        getStructFieldTypes(parameter) ?? {},
      ).map((apiName) => ({
        apiName,
        displayName:
          parameter.validation.structFieldValidations?.[apiName]?.displayName ??
          convertToDisplayName(apiName),
      }));

      return [
        parameter.id,
        {
          id: parameter.id,
          rid: ridGenerator.generateRidForParameter(action.id, parameter.id),
          type: convertedType,
          displayMetadata: {
            displayName: parameter.displayName,
            description: parameter.description ?? "",
            typeClasses: [],
            structFields: {},
            structFieldsV2,
          },
        },
      ];
    }),
  );
}

export function resolveInterfaceTypeRid(
  interfaceTypeRidOrApiName: string,
  ridGenerator: OntologyRidGenerator,
): string {
  return FUNCTIONS_IR_INTERFACE_TYPE_RID_REGEX.test(interfaceTypeRidOrApiName)
    ? interfaceTypeRidOrApiName
    : ridGenerator.generateRidForInterface(
        ridGenerator.resolveInterfaceId?.(interfaceTypeRidOrApiName) ??
          interfaceTypeRidOrApiName,
      );
}
