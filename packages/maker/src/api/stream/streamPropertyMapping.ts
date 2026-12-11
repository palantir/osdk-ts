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

import type { PropertyTypeMappingInfo as InternalMapping } from "@osdk/client.unstable";
import type { PropertyTypeMappingInfo } from "@osdk/foundry.ontologies";

import type { ObjectPropertyType } from "../object/ObjectPropertyType.js";
import type { ObjectTypeDatasourceDefinition_stream } from "../object/ObjectTypeDatasourceDefinition.js";

export function getStreamPropertyMapping(
  property: ObjectPropertyType,
  datasource: ObjectTypeDatasourceDefinition_stream | undefined,
): PropertyTypeMappingInfo {
  const explicit = datasource?.propertyMapping?.[property.apiName];
  if (explicit !== undefined) return explicit;
  if (property.editOnly) return { type: "editOnly" };
  if (typeof property.type === "object" && property.type.type === "struct") {
    return {
      type: "struct",
      column: property.apiName,
      fields: Object.fromEntries(
        Object.keys(property.type.structDefinition).map((name) => [
          name,
          { apiName: name },
        ]),
      ),
    };
  }
  return { type: "column", column: property.apiName };
}

/** Converts public stream bindings into ontology block-data mappings keyed by property API name. */
export function convertStreamPropertyMappings(
  properties: ObjectPropertyType[],
  datasource: ObjectTypeDatasourceDefinition_stream,
): Record<string, InternalMapping> {
  return Object.fromEntries(
    properties.map((property): [string, InternalMapping] => {
      const mapping = getStreamPropertyMapping(property, datasource);
      switch (mapping.type) {
        case "column":
          return [property.apiName, { type: "column", column: mapping.column }];
        case "editOnly":
          return [property.apiName, { type: "editOnly", editOnly: {} }];
        case "struct":
          return [
            property.apiName,
            {
              type: "struct",
              struct: {
                column: mapping.column,
                mapping: Object.fromEntries(
                  Object.entries(mapping.fields).map(([name, field]) => [
                    name,
                    { apiName: field.apiName, mappings: {} },
                  ]),
                ),
              },
            },
          ];
        default: {
          const unhandled: never = mapping;
          throw new Error(
            `Unhandled stream property mapping: ${JSON.stringify(unhandled)}`,
          );
        }
      }
    }),
  );
}
