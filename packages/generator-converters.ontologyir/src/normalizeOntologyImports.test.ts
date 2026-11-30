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

import type * as Ontologies from "@osdk/foundry.ontologies";
import { describe, expect, it } from "vitest";
import type { ImportsFile } from "./ImportsFile.js";
import { normalizeOntologyImports } from "./normalizeOntologyImports.js";

const ONTOLOGY_RID = "ri.ontology.main.ontology.external";
type WithOntology<T> = T & { ontologyRid: Ontologies.OntologyRid };

const object: WithOntology<Ontologies.ObjectTypeFullMetadata> = {
  ontologyRid: ONTOLOGY_RID,
  objectType: {
    rid: "ri.ontology.main.object-type.employee",
    apiName: "com.example.Employee",
    displayName: "Employee",
    pluralDisplayName: "Employees",
    status: "ACTIVE",
    aliases: [],
    datasources: [],
    icon: { type: "blueprint", name: "person", color: "blue" },
    properties: {
      id: {
        rid: "ri.ontology.main.property.employee-id",
        dataType: { type: "string" },
        typeClasses: [],
      },
    },
    primaryKey: "id",
    titleProperty: "id",
  },
  linkTypes: [],
  sharedPropertyTypeMapping: {},
  implementsInterfaces: [],
  implementsInterfaces2: {},
};
const action: WithOntology<Ontologies.ActionTypeFullMetadata> = {
  ontologyRid: ONTOLOGY_RID,
  actionType: {
    rid: "ri.ontology.main.action-type.create-employee",
    apiName: "create-employee",
    status: "ACTIVE",
    parameters: {},
    operations: [],
  },
  fullLogicRules: [{
    type: "createObject",
    objectTypeApiName: object.objectType.apiName,
    propertyArguments: { id: { type: "staticValue", value: "employee" } },
    structPropertyArguments: {},
  }],
};
const iface: WithOntology<Ontologies.InterfaceType> = {
  ontologyRid: ONTOLOGY_RID,
  rid: "ri.ontology.main.interface.employee",
  apiName: "com.example.EmployeeInterface",
  displayName: "Employee interface",
  properties: {},
  allProperties: {},
  propertiesV2: {},
  allPropertiesV2: {},
  links: {},
  allLinks: {},
  extendsInterfaces: [],
  allExtendsInterfaces: [],
  implementedByObjectTypes: [],
};
const shared: WithOntology<Ontologies.SharedPropertyType> = {
  ontologyRid: ONTOLOGY_RID,
  rid: "ri.ontology.main.shared-property-type.name",
  apiName: "com.example.name",
  displayName: "Name",
  dataType: { type: "string" },
  typeClasses: [],
};

function legacyMetadata(): Ontologies.OntologyFullMetadata {
  return {
    ontology: {
      rid: ONTOLOGY_RID,
      apiName: "external",
      displayName: "External",
      description: "",
    },
    objectTypes: { [object.objectType.apiName]: object },
    actionTypes: { [action.actionType.apiName]: action.actionType },
    actionTypesFullMetadata: { [action.actionType.apiName]: action },
    interfaceTypes: { [iface.apiName]: iface },
    sharedPropertyTypes: { [shared.apiName]: shared },
    queryTypes: {},
    valueTypes: {},
  };
}

describe("normalizeOntologyImports", () => {
  it("preserves legacy metadata and preset extensions unchanged", () => {
    const legacy = {
      ...legacyMetadata(),
      objectTypeIdsByRid: { [object.objectType.rid]: "employee" },
      actionTypeVersionsByRid: { [action.actionType.rid]: "123" },
      linkTypeIdsByRid: { "link-rid": "employee-department" },
      resolvedShapePresetEntityRids: [object.objectType.rid],
    };

    const normalized = normalizeOntologyImports(legacy);
    expect(normalized.format).toBe("legacy");
    expect(normalized.metadata).toBe(legacy);
  });

  it("collects typed native payloads and retains action rules and owning ontologies", () => {
    const importedEntities: ImportsFile["importedEntities"] = [
      {
        source: { type: "external", rid: object.objectType.rid },
        alias: "employees",
        verbs: ["ONTOLOGIES_READ"],
        metadata: { type: "objectType", objectType: object },
      },
      {
        source: { type: "external", rid: action.actionType.rid },
        metadata: { type: "actionType", actionType: action },
      },
      {
        source: { type: "external", rid: iface.rid },
        metadata: { type: "interfaceType", interfaceType: iface },
      },
      {
        source: { type: "external", rid: shared.rid },
        metadata: { type: "sharedPropertyType", sharedPropertyType: shared },
      },
    ];
    const file = {
      schemaVersion: 1 as const,
      importedEntities,
      functionSettings: { egress: { connections: [] } },
    };
    const original = structuredClone(file);
    const { format, metadata } = normalizeOntologyImports(file);

    expect(format).toBe("imports");
    expect(metadata.objectTypes[object.objectType.apiName]).toEqual(object);
    expect(metadata.actionTypes[action.actionType.apiName]).toEqual(
      action.actionType,
    );
    expect(metadata.actionTypesFullMetadata[action.actionType.apiName]).toEqual(
      action,
    );
    expect(metadata.interfaceTypes[iface.apiName]).toEqual(iface);
    expect(metadata.sharedPropertyTypes[shared.apiName]).toEqual(shared);
    expect(file).toEqual(original);
  });

  const emptyFiles: ImportsFile[] = [
    { schemaVersion: 1 },
    { schemaVersion: 1, importedEntities: [] },
  ];
  it.each(emptyFiles)("accepts an empty versioned imports file: %j", (file) => {
    const { format, metadata } = normalizeOntologyImports(file);
    expect(format).toBe("imports");
    expect(metadata.objectTypes).toEqual({});
    expect(metadata.actionTypes).toEqual({});
  });

  it("uses the legacy path whenever schemaVersion is absent", () => {
    const file = { ...legacyMetadata(), importedEntities: [] };
    const normalized = normalizeOntologyImports(file);
    expect(normalized.format).toBe("legacy");
    expect(normalized.metadata).toBe(file);
  });

  it("uses schemaVersion instead of guessing from other fields", () => {
    const file = {
      ...legacyMetadata(),
      schemaVersion: 1 as const,
      importedEntities: [],
    };
    const normalized = normalizeOntologyImports(file);
    expect(normalized.format).toBe("imports");
    expect(normalized.metadata.objectTypes).toEqual({});
  });

  it.each([0, 2, "1", null])(
    "rejects unsupported schemaVersion %j without falling back to legacy",
    (schemaVersion) => {
      const input: ImportsFile = JSON.parse(JSON.stringify({
        ...legacyMetadata(),
        schemaVersion,
        importedEntities: [],
      }));
      expect(() => normalizeOntologyImports(input)).toThrow(
        `Unsupported imports schema version ${schemaVersion}; supported version is 1`,
      );
    },
  );

  it("ignores as-code settings and imports belonging to other integrations", () => {
    const { metadata } = normalizeOntologyImports({
      schemaVersion: 1,
      importedEntities: [
        {
          source: {
            type: "asCode",
            package: "@example/ontology",
            entityType: "objectType",
            apiName: object.objectType.apiName,
          },
          metadata: { type: "objectType", objectType: object },
        },
        { source: { type: "external", rid: "ri.models.main.model.example" } },
      ],
    });
    expect(metadata.objectTypes).toEqual({});
  });

  it("reports uncached external ontology definitions instead of treating them as empty", () => {
    expect(() =>
      normalizeOntologyImports({
        schemaVersion: 1,
        importedEntities: [{
          source: { type: "external", rid: object.objectType.rid },
        }],
      })
    ).toThrow(`${object.objectType.rid} has no cached metadata`);
  });

  it("rejects a cache whose RID does not match its source", () => {
    expect(() =>
      normalizeOntologyImports({
        schemaVersion: 1,
        importedEntities: [{
          source: {
            type: "external",
            rid: "ri.ontology.main.object-type.other",
          },
          metadata: { type: "objectType", objectType: object },
        }],
      })
    ).toThrow("does not match external import");
  });

  it("rejects API-name collisions across different external identities", () => {
    const other: WithOntology<Ontologies.ObjectTypeFullMetadata> = {
      ...object,
      ontologyRid: "ri.ontology.main.ontology.other",
      objectType: {
        ...object.objectType,
        rid: "ri.ontology.main.object-type.other",
      },
    };
    expect(() =>
      normalizeOntologyImports({
        schemaVersion: 1,
        importedEntities: [object, other].map((objectType) => ({
          source: { type: "external", rid: objectType.objectType.rid },
          metadata: { type: "objectType", objectType },
        })),
      })
    ).toThrow("Ambiguous imported objectType API name com.example.Employee");
  });
});
