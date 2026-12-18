/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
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
  InterfacePropertyTypeType,
  InterfaceStructFieldType,
} from "@osdk/client.unstable";
import type { PropertyTypeType } from "@osdk/maker";

import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { distributeTypeHelper } from "../toConjure/distributeTypeHelper.js";
import {
  DEFAULT_DECIMAL_PRECISION,
  DEFAULT_DECIMAL_SCALE,
} from "./propertyTypeTypeToOntologyIrType.js";

export function propertyTypeTypeToOntologyIrInterfaceType(
  type: PropertyTypeType,
  propertyApiName: string,
  ridGenerator: OntologyRidGenerator,
): InterfacePropertyTypeType {
  switch (true) {
    case typeof type === "object" && type.type === "marking":
      return {
        type: "marking",
        marking: { markingType: type.markingType },
      };

    case typeof type === "object" && type.type === "struct":
      const structFields: Array<InterfaceStructFieldType> = new Array();
      // Preserve iteration semantics; an own-property guard would exclude inherited fields.
      // oxlint-disable-next-line guard-for-in
      for (const key in type.structDefinition) {
        const fieldTypeDefinition = type.structDefinition[key];
        let field: InterfaceStructFieldType;
        if (typeof fieldTypeDefinition === "string") {
          field = {
            structFieldRid: ridGenerator.generateStructFieldRid(
              propertyApiName,
              key,
            ),
            apiName: key,
            displayMetadata: { displayName: key, description: undefined },
            typeClasses: [],
            aliases: [],
            fieldType: propertyTypeTypeToOntologyIrInterfaceType(
              fieldTypeDefinition,
              propertyApiName,
              ridGenerator,
            ),
            requireImplementation: true,
          };
        } else {
          // If it is a full form type definition then process it as such
          if (
            typeof fieldTypeDefinition === "object" &&
            "fieldType" in fieldTypeDefinition
          ) {
            field = {
              ...fieldTypeDefinition,
              apiName: key,
              structFieldRid: ridGenerator.generateStructFieldRid(
                propertyApiName,
                key,
              ),
              fieldType: propertyTypeTypeToOntologyIrInterfaceType(
                fieldTypeDefinition.fieldType,
                propertyApiName,
                ridGenerator,
              ),
              displayMetadata: fieldTypeDefinition.displayMetadata ?? {
                displayName: key,
                description: undefined,
              },
              typeClasses: fieldTypeDefinition.typeClasses ?? [],
              aliases: fieldTypeDefinition.aliases ?? [],
              requireImplementation:
                fieldTypeDefinition.requireImplementation ?? true,
            };
          } else {
            field = {
              apiName: key,
              structFieldRid: ridGenerator.generateStructFieldRid(
                propertyApiName,
                key,
              ),
              displayMetadata: { displayName: key, description: undefined },
              typeClasses: [],
              aliases: [],
              fieldType: propertyTypeTypeToOntologyIrInterfaceType(
                fieldTypeDefinition,
                propertyApiName,
                ridGenerator,
              ),
              requireImplementation: true,
            };
          }
        }

        structFields.push(field);
      }

      return {
        type: "struct",
        struct: { structFields },
      };

    case typeof type === "object" && type.type === "string":
      return {
        type: "string",
        string: {
          analyzerOverride: type.analyzerOverride,
          enableAsciiFolding: type.enableAsciiFolding,
          isLongText: type.isLongText ?? false,
          supportsEfficientLeadingWildcard:
            type.supportsEfficientLeadingWildcard ?? false,
          supportsExactMatching: type.supportsExactMatching ?? true,
          supportsFullTextRegex: type.supportsFullTextRegex,
          supportsPhonetic: type.supportsPhonetic,
        },
      };

    case typeof type === "object" && type.type === "decimal":
      return {
        type: "decimal",
        decimal: {
          precision: type.precision ?? DEFAULT_DECIMAL_PRECISION,
          scale: type.scale ?? DEFAULT_DECIMAL_SCALE,
        },
      };

    case typeof type === "object" && type.type === "vector":
      return {
        type: "vector",
        vector: {
          dimension: type.dimension,
          supportsSearchWith: [type.supportsSearchWith],
          embeddingModel: type.embeddingModel,
          quantization: type.quantization,
        },
      };

    case type === "geopoint":
      return { type: "geohash", geohash: {} };

    case type === "decimal":
      return {
        type,
        [type]: {
          precision: DEFAULT_DECIMAL_PRECISION,
          scale: DEFAULT_DECIMAL_SCALE,
        },
      };

    case type === "string":
      return {
        type,
        [type]: {
          analyzerOverride: undefined,
          enableAsciiFolding: undefined,
          isLongText: false,
          supportsEfficientLeadingWildcard: false,
          supportsExactMatching: true,
        },
      };

    case type === "mediaReference":
      return {
        type,
        mediaReference: {},
      };

    case type === "geotimeSeries":
      return {
        type: "geotimeSeriesReference",
        geotimeSeriesReference: {},
      };

    default:
      // use helper function to distribute `type` properly
      if (typeof type === "object") {
        throw new Error(`Unhandled exotic type: ${JSON.stringify(type)}`);
      }
      return distributeTypeHelper(type);
  }
}
