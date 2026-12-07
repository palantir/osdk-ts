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
  ObjectPropertyType,
  ObjectType,
  OntologyDefinition,
} from "@osdk/maker";
import { OntologyEntityTypeEnum } from "@osdk/maker";
import { describe, expect, it } from "vitest";

import {
  OntologyRidGeneratorImpl,
  ReadableIdGenerator,
} from "../../util/generateRid.js";
import { convertDatasourceDefinition } from "./convertDatasourceDefinition.js";

const emptyOntology: OntologyDefinition = {
  ACTION_TYPE: {},
  INTERFACE_TYPE: {},
  LINK_TYPE: {},
  OBJECT_TYPE: {},
  SHARED_PROPERTY_TYPE: {},
  VALUE_TYPE: {},
};
const object: ObjectType = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "com.example.Plan",
  displayName: "Plan",
  pluralDisplayName: "Plans",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
};
const properties: ObjectPropertyType[] = [
  { apiName: "id", displayName: "ID", type: "string" },
  {
    apiName: "address",
    displayName: "Address",
    type: { type: "struct", structDefinition: { cityName: "string" } },
  },
  { apiName: "note", displayName: "Note", type: "string", editOnly: true },
  { apiName: "actionNote", displayName: "Action note", type: "string" },
];

describe("stream datasource conversion", () => {
  it.each(["snapshot", "id"] as const)(
    "registers backing column names under the stable stream ID through a %s reference",
    (reference) => {
      const generator = new OntologyRidGeneratorImpl(emptyOntology);
      const locator = { type: "id" as const, id: "updates" };
      const result = convertDatasourceDefinition(
        object,
        properties,
        generator,
        {
          type: "stream",
          stream:
            reference === "snapshot"
              ? { locator, apiName: "eventUpdates" }
              : locator,
          propertyMapping: {
            id: { type: "column", column: "record_id" },
            address: {
              type: "struct",
              column: "address_data",
              fields: { city_name: { apiName: "cityName" } },
            },
            actionNote: { type: "editOnly" },
          },
        },
      );
      expect(result).toMatchObject({
        type: "streamV3",
        streamV3: {
          propertyMapping: {
            [generator.generatePropertyRid("id", object.apiName)]: {
              type: "column",
              column: "record_id",
            },
            [generator.generatePropertyRid("address", object.apiName)]: {
              type: "struct",
              struct: {
                column: "address_data",
                mapping: { city_name: { apiName: "cityName", mappings: {} } },
              },
            },
            ...Object.fromEntries(
              ["note", "actionNote"].map((name) => [
                generator.generatePropertyRid(name, object.apiName),
                { type: "editOnly", editOnly: {} },
              ]),
            ),
          },
        },
      });
      expect([...generator.getDatasourceLocators().asMap().keys()]).toEqual([
        ReadableIdGenerator.getForStream("updates"),
      ]);
      expect([...generator.getColumnShapes().asMap().keys()]).toEqual(
        ["record_id", "address_data"].map((column) =>
          ReadableIdGenerator.getForStreamColumn("updates", column),
        ),
      );
    },
  );

  it("uses the object API name for an implicit installation input", () => {
    const generator = new OntologyRidGeneratorImpl(emptyOntology);
    convertDatasourceDefinition(object, [properties[0]], generator, {
      type: "stream",
    });
    expect([...generator.getDatasourceLocators().asMap().keys()]).toEqual([
      ReadableIdGenerator.getForStream(object.apiName),
    ]);
    expect([...generator.getColumnShapes().asMap().keys()]).toEqual([
      ReadableIdGenerator.getForStreamColumn(object.apiName, "id"),
    ]);
  });
});
