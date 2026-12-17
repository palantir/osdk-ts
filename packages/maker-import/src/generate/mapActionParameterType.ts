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

import type { OntologyIrStructFieldBaseParameterType } from "@osdk/client.unstable";
import type * as Ontologies from "@osdk/foundry.ontologies";
import type { ActionParameterType } from "@osdk/maker";

function mapStructFieldType(
  fieldType: Ontologies.OntologyDataType,
): OntologyIrStructFieldBaseParameterType {
  const typeName = fieldType.type;
  switch (fieldType.type) {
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
    case "object":
      return {
        type: "objectReference",
        objectReference: { objectTypeId: fieldType.objectTypeApiName },
      };
    case "struct":
    case "set":
    case "byte":
    case "float":
    case "any":
    case "cipherText":
    case "marking":
    case "unsupported":
    case "mediaReference":
    case "array":
    case "objectSet":
    case "binary":
    case "short":
    case "decimal":
    case "map":
    case "geohash":
      throw new Error(
        `Unsupported struct parameter field type "${fieldType.type}"`,
      );
    default:
      fieldType satisfies never;
      throw new Error(`Unsupported struct parameter field type "${typeName}"`);
  }
}

function mapGatewayStructFieldsToIr(
  dataType: Ontologies.OntologyStructType,
): Record<string, OntologyIrStructFieldBaseParameterType> {
  const fields = dataType.fields;
  if (!fields) {
    throw new Error("Cannot map struct parameter type with missing fields");
  }
  const structFieldTypes: Record<
    string,
    OntologyIrStructFieldBaseParameterType
  > = {};
  for (const field of fields) {
    structFieldTypes[field.name] = mapStructFieldType(field.fieldType);
  }
  return structFieldTypes;
}

function mapDecimalParameterType(
  dataType: Extract<Ontologies.ActionParameterType, { type: "decimal" }>,
  isList: boolean,
): ActionParameterType {
  const decimal = {
    precision: dataType.precision,
    scale: dataType.scale,
  };
  return isList
    ? { type: "decimalList", decimalList: decimal }
    : { type: "decimal", decimal };
}

/**
 * Maps a gateway ActionParameterType (discriminated union from OntologyFullMetadata)
 * to a maker ActionParameterType (string primitives or complex objects).
 *
 * Throws for unsupported types or invalid type configurations.
 */
export function mapActionParameterType(
  dataType: Ontologies.ActionParameterType,
): ActionParameterType {
  const typeName = dataType.type;
  switch (dataType.type) {
    case "string":
    case "integer":
    case "boolean":
    case "double":
    case "long":
    case "date":
    case "timestamp":
    case "attachment":
    case "marking":
    case "geohash":
    case "geoshape":
    case "mediaReference":
    case "timeSeriesReference":
      return dataType.type;
    case "decimal":
      return mapDecimalParameterType(dataType, false);
    case "object":
      return {
        type: "objectReference",
        objectReference: { objectTypeId: dataType.objectTypeApiName },
      };
    case "objectSet":
      return {
        type: "objectSetRid",
        objectSetRid: { objectTypeId: dataType.objectTypeApiName ?? "" },
      };
    case "interfaceObject":
      return {
        type: "interfaceReference",
        interfaceReference: {
          interfaceTypeRid: dataType.interfaceTypeApiName ?? "",
        },
      };
    case "array": {
      const subType = dataType.subType;
      if (!subType) {
        throw new Error("Cannot map array parameter type with missing subType");
      }

      const subTypeName = subType.type;
      switch (subType.type) {
        case "string":
          return "stringList";
        case "integer":
          return "integerList";
        case "boolean":
          return "booleanList";
        case "double":
          return "doubleList";
        case "long":
          return "longList";
        case "date":
          return "dateList";
        case "timestamp":
          return "timestampList";
        case "attachment":
          return "attachmentList";
        case "marking":
          return "markingList";
        case "geohash":
          return "geohashList";
        case "geoshape":
          return "geoshapeList";
        case "mediaReference":
          return "mediaReferenceList";
        case "decimal":
          return mapDecimalParameterType(subType, true);
        case "object":
          return {
            type: "objectReferenceList",
            objectReferenceList: { objectTypeId: subType.objectTypeApiName },
          };
        case "interfaceObject":
          return {
            type: "interfaceReferenceList",
            interfaceReferenceList: {
              interfaceTypeRid: subType.interfaceTypeApiName ?? "",
            },
          };
        case "struct": {
          const structFields = mapGatewayStructFieldsToIr(subType);
          return {
            type: "structList",
            structList: { structFieldTypes: structFields },
          };
        }
        case "array":
        case "objectSet":
        case "objectType":
        case "scenarioReference":
        case "timeSeriesReference":
        case "geotimeSeriesReference":
        case "interfaceObjectSet":
        case "vector":
          throw new Error(
            `Cannot map array parameter with unsupported subType: ${subType.type}`,
          );
        default:
          subType satisfies never;
          throw new Error(
            `Cannot map array parameter with unsupported subType: ${subTypeName}`,
          );
      }
    }
    case "struct": {
      const structFields = mapGatewayStructFieldsToIr(dataType);
      return {
        type: "struct",
        struct: { structFieldTypes: structFields },
      };
    }
    case "vector":
      throw new Error("Cannot map vector parameter type: no maker equivalent");
    case "objectType":
      return "objectTypeReference";
    case "scenarioReference":
    case "geotimeSeriesReference":
    case "interfaceObjectSet":
      throw new Error(`Unsupported action parameter type "${dataType.type}"`);
    default:
      dataType satisfies never;
      throw new Error(`Unsupported action parameter type "${typeName}"`);
  }
}
