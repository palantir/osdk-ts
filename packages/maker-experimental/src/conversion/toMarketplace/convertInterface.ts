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
  InterfaceParameterConstraint,
  MarketplaceInterfaceType,
  OntologyIrBaseParameterConstraintType,
  OntologyIrInterfaceActionTypeConstraint,
} from "@osdk/client.unstable";
import type { InterfaceType, OntologyDefinition } from "@osdk/maker";

import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { resolveInterfaceTypeRid } from "./convertActionParameters.js";
import { convertInterfaceEditsValidation } from "./convertInterfaceEditsValidation.js";
import { convertInterfaceProperty } from "./convertInterfacePropertyType.js";
import { convertSpt } from "./convertSpt.js";

export function convertInterface(
  interfaceType: InterfaceType,
  ridGenerator: OntologyRidGenerator,
  ontologies: OntologyDefinition[],
): MarketplaceInterfaceType {
  const {
    __type,
    ridHint: _ridHint,
    status,
    linkedInterfaces: _linkedInterfaces,
    schemaMigrations,
    ...other
  } = interfaceType;
  // Normalize deprecated deadline format to match Java (strip .000 milliseconds)
  const normalizedStatus =
    status?.type === "deprecated"
      ? {
          ...status,
          deprecated: {
            ...status.deprecated,
            deadline: status.deprecated.deadline?.replace(/\.000Z$/u, "Z"),
          },
        }
      : status;
  return {
    ...other,
    // schema migrations travel in their own block data section rather than on the interface type
    // directly; we only use the declared object to determine if the IT is opted in,
    // but exclude the migrations themselves from the IT definition
    ...(schemaMigrations !== undefined
      ? { schemaMigrationsEnabled: true }
      : {}),
    status: normalizedStatus,
    // TODO: Generate proper RID based on apiName
    rid: ridGenerator.generateRidForInterface(interfaceType.apiName),
    propertiesV2: Object.fromEntries(
      Object.values(interfaceType.propertiesV2).map((spt) => {
        const convertedSpt = convertSpt(spt.sharedPropertyType, ridGenerator);
        return [
          convertedSpt.rid,
          {
            required: spt.required,
            sharedPropertyType: convertedSpt,
          },
        ];
      }),
    ),
    displayMetadata: {
      displayName: interfaceType.displayMetadata.displayName,
      description: interfaceType.displayMetadata.description,
      icon: interfaceType.displayMetadata.icon ?? {
        type: "blueprint",
        blueprint: { color: "#4C90F0", locator: "layout-hierarchy" },
      },
    },
    // TODO: Convert extendsInterfaces from API names to RIDs
    extendsInterfaces: interfaceType.extendsInterfaces.map((i) =>
      ridGenerator.generateRidForInterface(i.apiName),
    ),
    // TODO: Convert links to add RIDs
    links: interfaceType.links.map((link) => ({
      ...link,
      linkedEntityTypeId:
        link.linkedEntityTypeId.type === "interfaceType"
          ? {
              type: "interfaceType",
              interfaceType: ridGenerator.generateRidForInterface(
                link.linkedEntityTypeId.interfaceType,
              ),
            }
          : {
              type: "objectType",
              objectType: ridGenerator.generateObjectTypeId(
                link.linkedEntityTypeId.objectType,
              ),
            },
      rid: ridGenerator.generateRidForInterfaceLinkType(
        link.metadata.apiName,
        interfaceType.apiName,
      ),
    })),
    actionTypeConstraints: (interfaceType.actionTypeConstraints ?? []).map(
      ({
        editsValidation,
        ...constraint
      }: OntologyIrInterfaceActionTypeConstraint) => {
        const convertedEditsValidation =
          editsValidation == null
            ? editsValidation
            : convertInterfaceEditsValidation(
                editsValidation,
                interfaceType,
                constraint,
                ridGenerator,
                ontologies,
              );
        return {
          ...constraint,
          ...(convertedEditsValidation !== undefined
            ? { editsValidation: convertedEditsValidation }
            : {}),
          rid: ridGenerator.generateRidForInterfaceActionTypeConstraint(
            constraint.metadata.apiName,
            interfaceType.apiName,
          ),
          parameters: Object.fromEntries(
            Object.entries(constraint.parameters ?? {}).map(
              ([paramApiName, paramConstraint]) => {
                const paramDisplayApiName =
                  paramConstraint.displayMetadata.apiName!;
                return [
                  ridGenerator.generateRidForInterfaceParameterConstraint(
                    constraint.metadata.apiName,
                    interfaceType.apiName,
                    paramDisplayApiName,
                  ),
                  {
                    ...paramConstraint,
                    type: convertParameterConstraintTypeReferencesToBlockData(
                      paramConstraint.type,
                      ridGenerator,
                    ),
                  },
                ];
              },
            ),
          ),
        };
      },
    ),
    // these are omitted from our internal types but we need to re-add them for the final json
    properties: [],
    propertiesV3: Object.fromEntries(
      Object.entries(interfaceType.propertiesV3).map(([apiName, prop]) =>
        convertInterfaceProperty(
          prop,
          apiName,
          interfaceType.apiName,
          ridGenerator,
        ),
      ),
    ),
  };
}

function convertParameterConstraintTypeReferencesToBlockData(
  parameterType: OntologyIrBaseParameterConstraintType,
  ridGenerator: OntologyRidGenerator,
): InterfaceParameterConstraint["type"] {
  switch (parameterType.type) {
    case "objectReference":
      return {
        ...parameterType,
        objectReference: {
          ...parameterType.objectReference,
          objectTypeId: ridGenerator.generateObjectTypeId(
            parameterType.objectReference.objectTypeId,
          ),
        },
      };
    case "objectReferenceList":
      return {
        ...parameterType,
        objectReferenceList: {
          ...parameterType.objectReferenceList,
          objectTypeId: ridGenerator.generateObjectTypeId(
            parameterType.objectReferenceList.objectTypeId,
          ),
        },
      };
    case "objectSetRid":
      return {
        ...parameterType,
        objectSetRid: {
          ...parameterType.objectSetRid,
          objectTypeId: ridGenerator.generateObjectTypeId(
            parameterType.objectSetRid.objectTypeId,
          ),
        },
      };
    case "interfaceReference":
      return {
        ...parameterType,
        interfaceReference: {
          ...parameterType.interfaceReference,
          interfaceTypeRid: resolveInterfaceTypeRid(
            parameterType.interfaceReference.interfaceTypeRid,
            ridGenerator,
          ),
        },
      };
    case "interfaceReferenceList":
      return {
        ...parameterType,
        interfaceReferenceList: {
          ...parameterType.interfaceReferenceList,
          interfaceTypeRid: resolveInterfaceTypeRid(
            parameterType.interfaceReferenceList.interfaceTypeRid,
            ridGenerator,
          ),
        },
      };
    case "interfaceObjectSetRid":
      return {
        ...parameterType,
        interfaceObjectSetRid: {
          ...parameterType.interfaceObjectSetRid,
          interfaceTypeRid: resolveInterfaceTypeRid(
            parameterType.interfaceObjectSetRid.interfaceTypeRid,
            ridGenerator,
          ),
        },
      };
    default:
      return parameterType as InterfaceParameterConstraint["type"];
  }
}
