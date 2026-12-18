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

import type { OntologyDefinition, SharedPropertyType } from "@osdk/maker";
import { OntologyEntityTypeEnum } from "@osdk/maker";
import { describe, expect, it } from "vitest";

import {
  OntologyRidGeneratorImpl,
  ReadableIdGenerator,
} from "./generateRid.js";

const emptyOntology: OntologyDefinition = {
  ACTION_TYPE: {},
  INTERFACE_TYPE: {},
  LINK_TYPE: {},
  OBJECT_TYPE: {},
  SHARED_PROPERTY_TYPE: {},
  VALUE_TYPE: {},
};

describe("imported RIDs", () => {
  const rid = "ri.ontology.main.shared-property.name";
  const name: SharedPropertyType = {
    __type: OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
    apiName: "name",
    nonNameSpacedApiName: "name",
    type: "string",
  };
  const importedTypes = {
    ...emptyOntology,
    SHARED_PROPERTY_TYPE: { name: { ...name, ridHint: rid } },
  };

  it("registers source RIDs in both directions before conversion", () => {
    const generator = new OntologyRidGeneratorImpl(
      { ontology: emptyOntology, importedTypes },
      "salt",
    );
    const ids = generator.getSharedPropertyTypeRids();
    const id = ReadableIdGenerator.getForSpt("name");
    expect(ids.get(id)).toBe(rid);
    expect(ids.inverse().get(rid)).toBe(id);
    expect(generator.generateSptRid("name")).toBe(rid);
  });

  it("ignores the imported hint when the same name is defined locally", () => {
    const ontology = { ...emptyOntology, SHARED_PROPERTY_TYPE: { name } };
    const generator = new OntologyRidGeneratorImpl({ ontology, importedTypes });
    expect(
      generator.getSharedPropertyTypeRids().inverse().get(rid),
    ).toBeUndefined();
    expect(generator.generateSptRid("name")).toMatch(
      /^ri\.ontology-metadata\.temp\.shared-property-type\./u,
    );
  });
});

describe("OntologyRidGeneratorImpl.generateRidForValueType", () => {
  it("gives different value types at the same semantic version distinct version IDs", () => {
    const ridGenerator = new OntologyRidGeneratorImpl({
      ontology: emptyOntology,
      importedTypes: emptyOntology,
    });
    const classification = ridGenerator.generateRidForValueType(
      "classification",
      "1.0.0",
    );
    const countryCode = ridGenerator.generateRidForValueType(
      "countryCode",
      "1.0.0",
    );

    expect(classification.rid).not.toBe(countryCode.rid);
    expect(classification.versionId).not.toBe(countryCode.versionId);
  });
});
