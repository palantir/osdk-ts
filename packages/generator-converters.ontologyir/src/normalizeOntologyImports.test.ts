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
import {
  mergeOntologyImports,
  normalizeOntologyImports,
} from "./normalizeOntologyImports.js";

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
        rid: "ri.ontology.main.property-type.employee-id",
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
    rid: "ri.actions.main.action-type.create-employee",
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
const query: WithOntology<Ontologies.QueryTypeV2> = {
  ontologyRid: ONTOLOGY_RID,
  rid: "ri.function-registry.main.function.find-employees",
  apiName: "com.example.findEmployees",
  version: "1.2.3",
  displayName: "Find employees",
  parameters: {
    name: { required: true, dataType: { type: "string" } },
    limit: { required: false, dataType: { type: "integer" } },
  },
  output: { type: "typeReference", typeId: "Employee" },
  typeReferences: {
    Employee: {
      type: "struct",
      fields: [
        { name: "name", fieldType: { type: "string" } },
        {
          name: "reports",
          fieldType: {
            type: "array",
            subType: { type: "typeReference", typeId: "Employee" },
          },
        },
      ],
    },
  },
};
const queryImport = {
  source: { type: "external", rid: query.rid },
  metadata: {
    type: "queryType",
    queryType: query,
    functionSpec: { rid: query.rid, version: query.version },
  },
} satisfies NonNullable<ImportsFile["importedEntities"]>[number];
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
  rid: "ri.ontology.main.shared-property.name",
  apiName: "com.example.name",
  displayName: "Name",
  dataType: { type: "string" },
  typeClasses: [],
};

function legacyMetadata(): Ontologies.OntologyFullMetadata {
  return {
    ontology: {
      rid: ONTOLOGY_RID,
      defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000001",
      apiName: "external",
      displayName: "External",
      description: "",
    },
    objectTypes: { [object.objectType.apiName]: object },
    actionTypes: { [action.actionType.apiName]: action.actionType },
    actionTypesFullMetadata: { [action.actionType.apiName]: action },
    interfaceTypes: { [iface.apiName]: iface },
    sharedPropertyTypes: { [shared.apiName]: shared },
    queryTypes: { [query.apiName]: query },
    valueTypes: {},
  };
}

describe("normalizeOntologyImports", () => {
  it("combines import files and keeps the first entry for repeated API names", () => {
    const updated = { ...iface, displayName: "Original Gateway metadata" };
    const product: ImportsFile = {
      schemaVersion: 1,
      importedEntities: [{
        source: { type: "external", rid: updated.rid },
        metadata: { type: "interfaceType", interfaceType: updated },
      }],
    };
    const maker = {
      ...legacyMetadata(),
      interfaceTypes: {
        [iface.apiName]: {
          ...iface,
          rid: "ri.ontology-metadata.temp.interface-type.employee",
        },
      },
    };
    const merged = mergeOntologyImports([product, legacyMetadata(), maker]);
    expect(merged?.objectTypes).toEqual(legacyMetadata().objectTypes);
    expect(merged?.interfaceTypes).toEqual({ [iface.apiName]: updated });
    expect(mergeOntologyImports([maker, product])?.interfaceTypes).toEqual(
      maker.interfaceTypes,
    );
  });

  it("rejects conflicting external RIDs even after a temporary Maker entry", () => {
    const metadata = legacyMetadata();
    const maker = {
      ...metadata,
      interfaceTypes: {
        [iface.apiName]: {
          ...iface,
          rid: "ri.ontology-metadata.temp.interface-type.employee",
        },
      },
    };
    const conflicting = {
      ...metadata,
      interfaceTypes: {
        [iface.apiName]: { ...iface, rid: "ri.ontology.main.interface.other" },
      },
    };
    expect(() => mergeOntologyImports([maker, metadata, conflicting])).toThrow(
      `Ambiguous imported interfaceType API name ${iface.apiName}: ${iface.rid} and ri.ontology.main.interface.other`,
    );
  });

  it("preserves legacy metadata and preset extensions unchanged", () => {
    const legacy = {
      ...legacyMetadata(),
      objectTypeIdsByRid: { [object.objectType.rid]: "employee" },
      actionTypeVersionsByRid: { [action.actionType.rid]: "123" },
      linkTypeIdsByRid: {
        "ri.ontology.main.relation.employee-department": "employee-department",
      },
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
      queryImport,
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
    expect(metadata.queryTypes).toEqual(legacyMetadata().queryTypes);
    expect(file).toEqual(original);
  });

  it("drops cached links to object types that are not imported", () => {
    function link(
      target: string,
    ): Ontologies.LinkTypeSideV2 {
      return {
        apiName: target,
        displayName: target,
        status: "ACTIVE",
        objectTypeApiName: target,
        cardinality: "MANY",
        linkTypeRid: `ri.ontology.main.relation.${target}`,
      };
    }
    const department: WithOntology<Ontologies.ObjectTypeFullMetadata> = {
      ...object,
      objectType: {
        ...object.objectType,
        rid: "ri.ontology.main.object-type.department",
        apiName: "com.example.Department",
      },
      linkTypes: [link(object.objectType.apiName)],
    };
    const employee: WithOntology<Ontologies.ObjectTypeFullMetadata> = {
      ...object,
      linkTypes: [
        link(department.objectType.apiName),
        link(object.objectType.apiName),
        link("com.example.Project"),
      ],
    };
    const file: ImportsFile = {
      schemaVersion: 1,
      importedEntities: [employee, department].map((objectType) => ({
        source: { type: "external", rid: objectType.objectType.rid },
        metadata: { type: "objectType", objectType },
      })),
    };
    const original = structuredClone(file);

    const { metadata } = normalizeOntologyImports(file);

    expect(metadata.objectTypes[employee.objectType.apiName]).toEqual({
      ...employee,
      linkTypes: employee.linkTypes.slice(0, 2),
    });
    expect(metadata.objectTypes[department.objectType.apiName]).toEqual(
      department,
    );
    expect(file).toEqual(original);
  });

  it.each(
    [
      { type: "exact", value: "1.2.3" },
      { type: "range", value: "^1.2.0" },
    ] as const,
  )("accepts query-only imports with a $type version selector", (version) => {
    const { metadata } = normalizeOntologyImports({
      schemaVersion: 1,
      importedEntities: [{
        ...queryImport,
        source: { ...queryImport.source, version },
      }],
    });

    expect(metadata.queryTypes).toEqual(legacyMetadata().queryTypes);
    expect(metadata.objectTypes).toEqual({});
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
        {
          source: {
            type: "asCode",
            package: "@example/functions",
            entityType: "queryType",
            apiName: query.apiName,
          },
          metadata: queryImport.metadata,
        },
        { source: { type: "external", rid: "ri.models.main.model.example" } },
        {
          source: {
            type: "external",
            rid: "ri.function-registry.main.repository.example",
          },
        },
      ],
    });
    expect(metadata.objectTypes).toEqual({});
    expect(metadata.queryTypes).toEqual({});
  });

  it.each([
    object.objectType.rid,
    action.actionType.rid,
    query.rid,
    iface.rid,
    shared.rid,
  ])(
    "reports uncached external definitions: %s",
    (rid) => {
      expect(() =>
        normalizeOntologyImports({
          schemaVersion: 1,
          importedEntities: [{
            source: { type: "external", rid },
          }],
        })
      ).toThrow(`${rid} has no cached metadata`);
    },
  );

  it.each(
    [
      {
        source: {
          type: "external",
          rid: "ri.ontology.main.object-type.other",
        },
        metadata: { type: "objectType", objectType: object },
      },
      {
        ...queryImport,
        source: {
          type: "external",
          rid: "ri.function-registry.main.function.other",
        },
      },
    ] satisfies NonNullable<ImportsFile["importedEntities"]>,
  )(
    "rejects a $metadata.type cache whose RID does not match its source",
    (importedEntity) => {
      expect(() =>
        normalizeOntologyImports({
          schemaVersion: 1,
          importedEntities: [importedEntity],
        })
      ).toThrow("does not match external import");
    },
  );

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
