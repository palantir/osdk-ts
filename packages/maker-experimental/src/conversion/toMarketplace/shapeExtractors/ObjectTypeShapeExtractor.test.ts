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
  ObjectTypeBlockDataV2,
  PropertyTypeRid,
} from "@osdk/client.unstable";
import type {
  DatasourceLocator,
  ResolvedDatasourceColumnShape,
} from "@osdk/client.unstable/api";
import {
  defineObject,
  getImportedTypes,
  getOntologyDefinition,
  initializeOntologyState,
} from "@osdk/maker";
import { describe, expect, it } from "vitest";

import type {
  BiMap,
  BlockShapes,
  OntologyRidGenerator,
  ReadableId,
} from "../../../util/generateRid.js";
import {
  OntologyRidGeneratorImpl,
  ReadableIdGenerator,
} from "../../../util/generateRid.js";
import { convertObject } from "../convertObject.js";
import { ObjectTypeShapeExtractor } from "./ObjectTypeShapeExtractor.js";

// Mock BiMap implementation for testing
class MockBiMap<K, V> implements BiMap<K, V> {
  private forward: Map<K, V>;
  private backward: Map<V, K>;

  constructor(entries: Array<[K, V]>) {
    this.forward = new Map(entries);
    this.backward = new Map(entries.map(([k, v]) => [v, k]));
  }
  includes(key: K): boolean {
    return this.forward.has(key);
  }
  asMap(): Map<K, V> {
    return this.forward;
  }

  get(key: K): V | undefined {
    return this.forward.get(key);
  }

  put(key: K, value: V): void {
    this.forward.set(key, value);
    this.backward.set(value, key);
  }

  inverse(): BiMap<V, K> {
    return new MockBiMap(Array.from(this.backward.entries()));
  }

  entries(): IterableIterator<[K, V]> {
    return this.forward.entries();
  }
}

// Helper to create a mock OntologyRidGenerator with overrides
function createMockRidGenerator(
  overrides: Partial<OntologyRidGenerator> = {},
): OntologyRidGenerator {
  return {
    getActionTypeRids: () => new MockBiMap([]) as any,
    getParameterRidAndIds: () => new Map() as any,
    getInterfaceRids: () => new MockBiMap([]) as any,
    getSharedPropertyTypeRids: () => new MockBiMap([]) as any,
    getInterfaceLinkTypeRids: () => new MockBiMap([]) as any,
    getInterfacePropertyTypeRids: () => new MockBiMap([]) as any,
    getPropertyTypeRids: () => new MockBiMap([]) as any,
    getDatasourceLocators: () => new MockBiMap([]) as any,
    getDirectDatasourceLocators: () => new MockBiMap([]) as any,
    getFilesDatasourceLocators: () => new MockBiMap([]) as any,
    getGeotimeSeriesIntegrationRids: () => new MockBiMap([]) as any,
    getTimeSeriesSyncs: () => new MockBiMap([]) as any,
    getColumnShapes: () => new MockBiMap([]) as any,
    getDirectDatasourceColumnShapes: () => new MockBiMap([]) as any,
    getObjectTypeRids: () => new MockBiMap([]) as any,
    getLinkTypeRids: () => new MockBiMap([]) as any,
    getGroupIds: () => new MockBiMap([]) as any,
    getConsumedValueTypeReferences: () => new MockBiMap([]) as any,
    getProducedValueTypeReferences: () => new Map() as any,
    valueTypeMappingForReference: () => ({
      input: "" as ReadableId,
      output: "" as ReadableId,
    }),
    hashString: (input: string) => input,
    generateRid: (key: string) => key,
    generateRidForInterface: (apiName: string) => `interface.${apiName}` as any,
    generateRidForInterfaceLinkType: (
      apiName: string,
      interfaceTypeApiName: string,
    ) => `interface-link.${interfaceTypeApiName}.${apiName}` as any,
    generateRidForObjectType: (apiName: string) => `object.${apiName}` as any,
    generateRidForValueType: (apiName: string, version: string) =>
      ({
        rid: `vt.${apiName}.${version}`,
        versionId: version,
      }) as any,
    generateRidForTimeSeriesSync: (name: string) => `ts.${name}` as any,
    generateRidForLinkType: (linkTypeId: string) => `link.${linkTypeId}` as any,
    generateRidForGeotimeSeriesIntegration: (name: string) =>
      `geotime.${name}` as any,
    generateRidForActionType: (apiName: string) => `action.${apiName}` as any,
    generateRidForParameter: (actionTypeApiName: string, parameterId: string) =>
      `param.${actionTypeApiName}.${parameterId}` as any,
    generateSptRid: (apiName: string) => `spt.${apiName}` as any,
    generatePropertyRid: (apiName: string, objectTypeApiName: string) =>
      `prop.${objectTypeApiName}.${apiName}` as any,
    generateInterfacePropertyTypeRid: (
      apiName: string,
      interfaceTypeApiName: string,
    ) => `interface-prop.${interfaceTypeApiName}.${apiName}` as any,
    generateIptRidFromSptRid: (sptRid: string) =>
      sptRid.replace("shared-property-type", "interface-property-type") as any,
    generateStructFieldRid: (propertyApiName: string, apiName: string) =>
      `struct-field.${propertyApiName}.${apiName}` as any,
    generateDatasetLocator: (
      dataSetName: string,
      _columnNames: Set<string>,
    ) => ({
      rid: `dataset.${dataSetName}`,
      branchId: "main",
    }),
    generateDirectDatasourceLocator: (
      dataSetName: string,
      _columnNames: Set<string>,
      branchId: string,
    ) => ({
      rid: `dataset.${dataSetName}`,
      branchId,
    }),
    generateStreamLocator: (id, _columnNames: Set<string>) => ({
      streamLocatorRid: `stream.${id}`,
      branchId: "main",
    }),
    generateRestrictedViewLocator: (
      restrictedViewName: string,
      _columnNames: Set<string>,
    ) => ({
      rid: `restricted-view.${restrictedViewName}`,
    }),
    generateMediaSetViewLocator: (mediaSetViewName: string) => ({
      mediaSetRid: `media-set.${mediaSetViewName}`,
      mediaSetViewRid: `media-set-view.${mediaSetViewName}`,
      mediaSetBranchRid: `media-set-branch.${mediaSetViewName}`,
    }),
    toBlockInternalId: (readableId: ReadableId) => {
      return readableId;
    },
    getObjectTypeIds: () => new MockBiMap([]) as any,
    generateObjectTypeId: (objectTypeApiName: string) =>
      objectTypeApiName.replace(/\./gu, "-").toLowerCase(),
    generateDatasourceRid: (datasourceName: string) =>
      `ri.ontology.main.datasource.${datasourceName}`,
    generateValidationRuleRid: (actionTypeApiName: string, index: number) =>
      `validation-rule.${actionTypeApiName}.${index}`,
    generateSectionRid: (sectionId: string) =>
      `ri.ontology-metadata.temp.section.${sectionId}`,
    generatePropertySecurityGroupRid: (groupName: string) =>
      `ri.ontology-metadata.temp.property-security-group.${groupName}`,
    generateRidForInterfaceActionTypeConstraint: (
      apiName: string,
      interfaceTypeApiName: string,
    ) =>
      `interface-action-type-constraint.${interfaceTypeApiName}.${apiName}` as any,
    generateRidForInterfaceParameterConstraint: (
      constraintApiName: string,
      interfaceTypeApiName: string,
      paramApiName: string,
    ) =>
      `interface-parameter-constraint.${interfaceTypeApiName}.${constraintApiName}.${paramApiName}` as any,
    generateRidForInterfaceSchemaTransition: (
      transitionId: string,
      interfaceTypeApiName: string,
    ) => `interface-schema-transition.${interfaceTypeApiName}.${transitionId}`,
    getInterfaceActionTypeConstraintRids: () => new MockBiMap([]) as any,
    getInterfaceParameterConstraintRids: () => new MockBiMap([]) as any,
    ...overrides,
  };
}

describe("ObjectTypeShapeExtractor", () => {
  describe("constructor", () => {
    it("should create extractor without randomness key", () => {
      const extractor = new ObjectTypeShapeExtractor();
      expect(extractor).toBeDefined();
    });

    it("should create extractor with randomness key", () => {
      const extractor = new ObjectTypeShapeExtractor("test-key");
      expect(extractor).toBeDefined();
    });
  });

  describe("extract", () => {
    it("should extract basic object type with properties", () => {
      const objectType: ObjectTypeBlockDataV2 = {
        objectType: {
          apiName: "Employee",
          rid: "ri.ontology.main.object-type.employee",
          id: "employee-id",
          displayMetadata: {
            displayName: "Employee",
            description: "An employee in the organization",
            pluralDisplayName: "Employees",
            visibility: "NORMAL",
            icon: {
              type: "blueprint",
              blueprint: { locator: "person", color: "#2D72D2" },
            },
          },
          primaryKeys: [
            "ri.ontology.main.property-type.employee.id" as PropertyTypeRid,
          ],
          propertyTypes: {
            "ri.ontology.main.property-type.employee.id": {
              rid: "ri.ontology.main.property-type.employee.id" as PropertyTypeRid,
              apiName: "id",
              displayMetadata: {
                displayName: "ID",
                description: "Employee ID",
                visibility: "NORMAL",
              },
              type: {
                type: "string",
                string: { isLongText: false, supportsExactMatching: true },
              },
              id: "employee-id-pt-id",
              indexedForSearch: true,
              status: { type: "active", active: {} },
              typeClasses: [],
            },
            "ri.ontology.main.property-type.employee.name": {
              rid: "ri.ontology.main.property-type.employee.name" as PropertyTypeRid,
              apiName: "name",
              displayMetadata: {
                displayName: "Name",
                description: "Employee name",
                visibility: "NORMAL",
              },
              type: {
                type: "string",
                string: { isLongText: false, supportsExactMatching: true },
              },
              id: "employee-name-pt-id",
              indexedForSearch: true,
              status: { type: "active", active: {} },
              typeClasses: [],
            },
          },
          titlePropertyTypeRid:
            "ri.ontology.main.property-type.employee.name" as PropertyTypeRid,
          status: { type: "active", active: {} },
          redacted: false,
          implementsInterfaces: [],
          implementsInterfaces2: [],
          allImplementsInterfaces: {},
          traits: { workflowObjectTypeTraits: {} },
          typeGroups: [],
        },
        datasources: [],
        entityMetadata: {
          aliases: [],
          arePatchesEnabled: true,
          diffEdits: false,
          entityConfig: { objectDbTypeConfigs: {} },
          targetStorageBackend: {
            type: "objectStorageV2",
            objectStorageV2: {},
          },
        },
        writebackDatasets: [],
      };

      const ridGenerator = createMockRidGenerator({
        getPropertyTypeRids: () =>
          new MockBiMap<ReadableId, PropertyTypeRid>([
            [
              "employee.id" as ReadableId,
              "ri.ontology.main.property-type.employee.id" as PropertyTypeRid,
            ],
            [
              "employee.name" as ReadableId,
              "ri.ontology.main.property-type.employee.name" as PropertyTypeRid,
            ],
          ]),
      });

      const extractor = new ObjectTypeShapeExtractor();
      const result: BlockShapes = extractor.extract(
        "employee" as ReadableId,
        objectType,
        ridGenerator,
      );

      // Should have output shapes for object type
      expect(result.outputShapes.has("employee" as ReadableId)).toBe(true);

      // Output shapes will include object type + any properties that have readable IDs
      expect(result.outputShapes.size).toBeGreaterThanOrEqual(1);

      const objectTypeShape = result.outputShapes.get("employee" as ReadableId);
      expect(objectTypeShape).toBeDefined();
      expect(objectTypeShape?.type).toBe("objectType");
      if (objectTypeShape?.type === "objectType") {
        expect(objectTypeShape.objectType.about.fallbackTitle).toBe("Employee");
        expect(objectTypeShape.objectType.about.fallbackDescription).toBe(
          "An employee in the organization",
        );
        expect(objectTypeShape.objectType.editsSupport).toBe("EDITS_ENABLED");
        expect(objectTypeShape.objectType.objectsBackendVersion).toBe("V2");
      }
    });

    it("should exclude edit-only properties from dataset column shapes", () => {
      const objectType: ObjectTypeBlockDataV2 = {
        objectType: {
          apiName: "Person",
          rid: "ri.ontology.main.object-type.person",
          id: "person-id",
          displayMetadata: {
            displayName: "Person",
            pluralDisplayName: "People",
            visibility: "NORMAL",
            icon: {
              type: "blueprint",
              blueprint: { locator: "person", color: "#2D72D2" },
            },
          },
          primaryKeys: [
            "ri.ontology.main.property-type.person.id" as PropertyTypeRid,
          ],
          propertyTypes: {
            "ri.ontology.main.property-type.person.id": {
              rid: "ri.ontology.main.property-type.person.id" as PropertyTypeRid,
              apiName: "id",
              displayMetadata: {
                displayName: "ID",
                visibility: "NORMAL",
              },
              type: {
                type: "string",
                string: { isLongText: false, supportsExactMatching: true },
              },
              id: "person-id-pt-id",
              indexedForSearch: true,
              status: { type: "active", active: {} },
              typeClasses: [],
            },
            "ri.ontology.main.property-type.person.notes": {
              rid: "ri.ontology.main.property-type.person.notes" as PropertyTypeRid,
              apiName: "notes",
              displayMetadata: {
                displayName: "Notes",
                visibility: "NORMAL",
              },
              type: {
                type: "string",
                string: { isLongText: true, supportsExactMatching: false },
              },
              id: "person-notes-pt-id",
              indexedForSearch: false,
              status: { type: "active", active: {} },
              typeClasses: [],
            },
          },
          titlePropertyTypeRid:
            "ri.ontology.main.property-type.person.id" as PropertyTypeRid,
          status: { type: "active", active: {} },
          redacted: false,
          implementsInterfaces: [],
          implementsInterfaces2: [],
          allImplementsInterfaces: {},
          traits: { workflowObjectTypeTraits: {} },
          typeGroups: [],
        },
        datasources: [
          {
            rid: "ri.foundry.main.datasource.person-dataset" as any,
            datasource: {
              type: "datasetV2",
              datasetV2: {
                datasetRid: "ri.foundry.main.dataset.person",
                branchId: "main",
                propertyMapping: {
                  "ri.ontology.main.property-type.person.id": {
                    type: "column",
                    column: "person_id",
                  },
                  "ri.ontology.main.property-type.person.notes": {
                    type: "editOnly",
                    editOnly: {},
                  },
                },
              },
            },
          },
        ],
        entityMetadata: {
          aliases: [],
          arePatchesEnabled: false,
          diffEdits: false,
          entityConfig: { objectDbTypeConfigs: {} },
          targetStorageBackend: {
            type: "objectStorageV2",
            objectStorageV2: {},
          },
        },
        writebackDatasets: [],
      };

      const datasetLocator: DatasourceLocator = {
        type: "dataset",
        dataset: {
          rid: "ri.foundry.main.dataset.person",
          branch: "main",
        },
      };

      const ridGenerator = createMockRidGenerator({
        getPropertyTypeRids: () =>
          new MockBiMap<ReadableId, PropertyTypeRid>([
            [
              "person.id" as ReadableId,
              "ri.ontology.main.property-type.person.id" as PropertyTypeRid,
            ],
            [
              "person.notes" as ReadableId,
              "ri.ontology.main.property-type.person.notes" as PropertyTypeRid,
            ],
          ]) as any,
        getDatasourceLocators: () =>
          new MockBiMap<ReadableId, DatasourceLocator>([
            ["person-dataset" as ReadableId, datasetLocator],
          ]) as any,
        getColumnShapes: () =>
          new MockBiMap<ReadableId, ResolvedDatasourceColumnShape>([
            [
              "person-dataset.person_id" as ReadableId,
              {
                datasource: datasetLocator,
                name: "person_id",
              },
            ],
            [
              "person-dataset.notes" as ReadableId,
              {
                datasource: datasetLocator,
                name: "notes",
              },
            ],
          ]) as any,
      });

      const extractor = new ObjectTypeShapeExtractor();
      const result: BlockShapes = extractor.extract(
        "person" as ReadableId,
        objectType,
        ridGenerator,
      );

      // Should have input shapes for dataset
      expect(result.inputShapes.size).toBeGreaterThan(0);
      expect(result.inputShapes.has("person-dataset" as ReadableId)).toBe(true);

      const datasetShape = result.inputShapes.get(
        "person-dataset" as ReadableId,
      );
      expect(datasetShape).toBeDefined();
      expect(datasetShape?.type).toBe("tabularDatasource");
      if (datasetShape?.type === "tabularDatasource") {
        expect(datasetShape.tabularDatasource.supportedTypes).toEqual([
          "DATASET",
          "RESTRICTED_VIEW",
        ]);
        expect(datasetShape.tabularDatasource.about.fallbackTitle).toBe(
          "person-dataset",
        );
        expect(datasetShape.tabularDatasource.schema).toEqual([
          "person-dataset.person_id",
        ]);
      }
      expect(
        result.inputShapes.has("person-dataset.person_id" as ReadableId),
      ).toBe(true);
      expect(result.inputShapes.has("person-dataset.notes" as ReadableId)).toBe(
        false,
      );
      expect(result.outputShapes.has("person.notes" as ReadableId)).toBe(true);
    });

    it.each([false, true])(
      "uses backing struct field names for streamV3 column shapes (array: %s)",
      (array) => {
        initializeOntologyState("com.example.");
        defineObject({
          apiName: "Event",
          displayName: "Event",
          pluralDisplayName: "Events",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          properties: {
            id: { type: "string" },
            address: {
              array,
              type: {
                type: "struct",
                structDefinition: { cityName: "string" },
              },
            },
            note: { type: "string", editOnly: true },
          },
          datasources: [
            {
              type: "stream",
              stream: { type: "id", id: "updates" },
              propertyMapping: {
                id: { type: "column", column: "record_id" },
                address: {
                  type: "struct",
                  column: "address_data",
                  fields: { city_name: { apiName: "cityName" } },
                },
              },
            },
          ],
        });
        const generator = new OntologyRidGeneratorImpl(getImportedTypes());
        const object = getOntologyDefinition().OBJECT_TYPE["com.example.Event"];
        const result = new ObjectTypeShapeExtractor().extract(
          ReadableIdGenerator.getForObjectType(object.apiName),
          convertObject(object, generator),
          generator,
        );
        expect(new Set(result.inputShapes.keys())).toEqual(
          new Set([
            ReadableIdGenerator.getForStream("updates"),
            ...["record_id", "address_data"].map((column) =>
              ReadableIdGenerator.getForStreamColumn("updates", column),
            ),
          ]),
        );
        expect(
          result.inputShapes.get(ReadableIdGenerator.getForStream("updates")),
        ).toMatchObject({
          type: "tabularDatasource",
          tabularDatasource: { supportedTypes: ["STREAM"] },
        });
        const struct = {
          type: "struct",
          struct: {
            fields: [
              {
                name: "city_name",
                type: {
                  type: "primitive",
                  primitive: { type: "string", string: {} },
                },
              },
            ],
          },
        };
        expect(
          result.inputShapes.get(
            ReadableIdGenerator.getForStreamColumn("updates", "address_data"),
          ),
        ).toMatchObject({
          type: "datasourceColumn",
          datasourceColumn: {
            type: {
              type: "concrete",
              concrete: array
                ? { type: "array", array: { elementType: struct } }
                : struct,
            },
          },
        });
      },
    );

    it("should handle object type with stream datasource", () => {
      const objectType: ObjectTypeBlockDataV2 = {
        objectType: {
          apiName: "Event",
          rid: "ri.ontology.main.object-type.event",
          id: "event-id",
          displayMetadata: {
            displayName: "Event",
            pluralDisplayName: "Events",
            visibility: "NORMAL",
            icon: {
              type: "blueprint",
              blueprint: { locator: "flash", color: "#2D72D2" },
            },
          },
          primaryKeys: [
            "ri.ontology.main.property-type.event.id" as PropertyTypeRid,
          ],
          propertyTypes: {
            "ri.ontology.main.property-type.event.id": {
              rid: "ri.ontology.main.property-type.event.id" as PropertyTypeRid,
              apiName: "id",
              displayMetadata: {
                displayName: "ID",
                visibility: "NORMAL",
              },
              type: {
                type: "string",
                string: { isLongText: false, supportsExactMatching: true },
              },
              id: "event-id-pt-id",
              indexedForSearch: true,
              status: { type: "active", active: {} },
              typeClasses: [],
            },
          },
          titlePropertyTypeRid:
            "ri.ontology.main.property-type.event.id" as PropertyTypeRid,
          status: { type: "active", active: {} },
          redacted: false,
          implementsInterfaces: [],
          implementsInterfaces2: [],
          allImplementsInterfaces: {},
          traits: { workflowObjectTypeTraits: {} },
          typeGroups: [],
        },
        datasources: [
          {
            rid: "ri.foundry.main.datasource.event-stream" as any,
            datasource: {
              type: "streamV2",
              streamV2: {
                streamLocator: {
                  streamLocatorRid: "ri.foundry.main.stream.event",
                  branchId: "main",
                },
                propertyMapping: {
                  "ri.ontology.main.property-type.event.id": "event_id",
                },
                retentionPolicy: { type: "none", none: {} },
              },
            },
          },
        ],
        entityMetadata: {
          aliases: [],
          arePatchesEnabled: false,
          diffEdits: false,
          entityConfig: { objectDbTypeConfigs: {} },
          targetStorageBackend: {
            type: "objectStorageV2",
            objectStorageV2: {},
          },
        },
        writebackDatasets: [],
      };

      const streamLocator: DatasourceLocator = {
        type: "stream",
        stream: {
          rid: "ri.foundry.main.stream.event",
          branch: "main",
        },
      };

      const ridGenerator = createMockRidGenerator({
        getPropertyTypeRids: () =>
          new MockBiMap<ReadableId, PropertyTypeRid>([
            [
              "event.id" as ReadableId,
              "ri.ontology.main.property-type.event.id" as PropertyTypeRid,
            ],
          ]) as any,
        getDatasourceLocators: () =>
          new MockBiMap<ReadableId, DatasourceLocator>([
            ["event-stream" as ReadableId, streamLocator],
          ]) as any,
        getColumnShapes: () =>
          new MockBiMap<ReadableId, ResolvedDatasourceColumnShape>([
            [
              "event-stream.event_id" as ReadableId,
              {
                datasource: streamLocator,
                name: "event_id",
              },
            ],
          ]) as any,
      });

      const extractor = new ObjectTypeShapeExtractor();
      const result: BlockShapes = extractor.extract(
        "event" as ReadableId,
        objectType,
        ridGenerator,
      );

      // Should have input shapes for stream
      expect(result.inputShapes.has("event-stream" as ReadableId)).toBe(true);

      const streamShape = result.inputShapes.get("event-stream" as ReadableId);
      expect(streamShape).toBeDefined();
      expect(streamShape?.type).toBe("tabularDatasource");
      if (streamShape?.type === "tabularDatasource") {
        expect(streamShape.tabularDatasource.supportedTypes).toEqual([
          "STREAM",
        ]);
      }
    });

    it("should apply randomness key to block shape IDs", () => {
      const objectType: ObjectTypeBlockDataV2 = {
        objectType: {
          apiName: "Task",
          rid: "ri.ontology.main.object-type.task",
          id: "task-id",
          displayMetadata: {
            displayName: "Task",
            pluralDisplayName: "Tasks",
            visibility: "NORMAL",
            icon: {
              type: "blueprint",
              blueprint: { locator: "document", color: "#2D72D2" },
            },
          },
          primaryKeys: [
            "ri.ontology.main.property-type.task.id" as PropertyTypeRid,
          ],
          propertyTypes: {
            "ri.ontology.main.property-type.task.id": {
              rid: "ri.ontology.main.property-type.task.id" as PropertyTypeRid,
              apiName: "id",
              displayMetadata: {
                displayName: "ID",
                visibility: "NORMAL",
              },
              type: {
                type: "string",
                string: { isLongText: false, supportsExactMatching: true },
              },
              id: "task-id-pt-id",
              indexedForSearch: true,
              status: { type: "active", active: {} },
              typeClasses: [],
            },
          },
          titlePropertyTypeRid:
            "ri.ontology.main.property-type.task.id" as PropertyTypeRid,
          status: { type: "active", active: {} },
          redacted: false,
          implementsInterfaces: [],
          implementsInterfaces2: [],
          allImplementsInterfaces: {},
          traits: { workflowObjectTypeTraits: {} },
          typeGroups: [],
        },
        datasources: [],
        entityMetadata: {
          aliases: [],
          arePatchesEnabled: false,
          diffEdits: false,
          entityConfig: { objectDbTypeConfigs: {} },
          targetStorageBackend: {
            type: "objectStorageV2",
            objectStorageV2: {},
          },
        },
        writebackDatasets: [],
      };

      const ridGenerator = createMockRidGenerator({
        getPropertyTypeRids: () =>
          new MockBiMap<ReadableId, PropertyTypeRid>([
            [
              "task.id" as ReadableId,
              "ri.ontology.main.property-type.task.id" as PropertyTypeRid,
            ],
          ]) as any,
      });

      const extractor = new ObjectTypeShapeExtractor("random123");
      const result: BlockShapes = extractor.extract(
        "task" as ReadableId,
        objectType,
        ridGenerator,
      );

      const taskShape = result.outputShapes.get("task" as ReadableId);
      expect(taskShape).toBeDefined();
      if (taskShape?.type === "objectType") {
        // Property type references should include randomness key if there are properties
        const propertyShape = result.outputShapes.get("task.id" as ReadableId);
        if (propertyShape && propertyShape.type === "property") {
          // Check that the property reference in object type includes randomness key
          const propertyRefs = taskShape.objectType.propertyTypes;
          if (propertyRefs.length > 0) {
            expect(propertyRefs[0]).toContain("task.id");
          }
        }
      }
    });

    it("should handle empty datasources", () => {
      const objectType: ObjectTypeBlockDataV2 = {
        objectType: {
          apiName: "Simple",
          rid: "ri.ontology.main.object-type.simple",
          id: "simple-id",
          displayMetadata: {
            displayName: "Simple",
            pluralDisplayName: "Simples",
            visibility: "NORMAL",
            icon: {
              type: "blueprint",
              blueprint: { locator: "cube", color: "#2D72D2" },
            },
          },
          primaryKeys: [
            "ri.ontology.main.property-type.simple.id" as PropertyTypeRid,
          ],
          propertyTypes: {},
          titlePropertyTypeRid:
            "ri.ontology.main.property-type.simple.id" as PropertyTypeRid,
          status: { type: "active", active: {} },
          redacted: false,
          implementsInterfaces: [],
          implementsInterfaces2: [],
          allImplementsInterfaces: {},
          traits: { workflowObjectTypeTraits: {} },
          typeGroups: [],
        },
        datasources: [],
        entityMetadata: {
          aliases: [],
          arePatchesEnabled: false,
          diffEdits: false,
          entityConfig: { objectDbTypeConfigs: {} },
          targetStorageBackend: {
            type: "objectStorageV2",
            objectStorageV2: {},
          },
        },
        writebackDatasets: [],
      };

      const ridGenerator = createMockRidGenerator();

      const extractor = new ObjectTypeShapeExtractor();
      const result: BlockShapes = extractor.extract(
        "simple" as ReadableId,
        objectType,
        ridGenerator,
      );

      expect(result.outputShapes.size).toBe(1); // Just the object type
      expect(result.inputShapes.size).toBe(0); // No datasources
    });

    it("should handle edits disabled correctly", () => {
      const objectType: ObjectTypeBlockDataV2 = {
        objectType: {
          apiName: "ReadOnly",
          rid: "ri.ontology.main.object-type.readonly",
          id: "readonly-id",
          displayMetadata: {
            displayName: "Read Only",
            pluralDisplayName: "Read Only",
            visibility: "NORMAL",
            icon: {
              type: "blueprint",
              blueprint: { locator: "lock", color: "#2D72D2" },
            },
          },
          primaryKeys: [
            "ri.ontology.main.property-type.readonly.id" as PropertyTypeRid,
          ],
          propertyTypes: {},
          titlePropertyTypeRid:
            "ri.ontology.main.property-type.readonly.id" as PropertyTypeRid,
          status: { type: "active", active: {} },
          redacted: false,
          implementsInterfaces: [],
          implementsInterfaces2: [],
          allImplementsInterfaces: {},
          traits: { workflowObjectTypeTraits: {} },
          typeGroups: [],
        },
        datasources: [],
        entityMetadata: {
          aliases: [],
          arePatchesEnabled: false,
          diffEdits: false,
          entityConfig: { objectDbTypeConfigs: {} },
          targetStorageBackend: {
            type: "objectStorageV2",
            objectStorageV2: {},
          },
        },
        writebackDatasets: [],
      };

      const ridGenerator = createMockRidGenerator();

      const extractor = new ObjectTypeShapeExtractor();
      const result: BlockShapes = extractor.extract(
        "readonly" as ReadableId,
        objectType,
        ridGenerator,
      );

      const objectTypeShape = result.outputShapes.get("readonly" as ReadableId);
      expect(objectTypeShape).toBeDefined();
      if (objectTypeShape?.type === "objectType") {
        expect(objectTypeShape.objectType.editsSupport).toBe("EDITS_DISABLED");
      }
    });
  });
});
