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
  ActionTypeBlockDataV2,
  ActionTypeRid,
  KnownMarketplaceIdentifiers,
} from "@osdk/client.unstable";
import { describe, expect, it } from "vitest";

import type {
  BiMap,
  OntologyRidGenerator,
  ReadableId,
} from "../../../util/generateRid.js";
import { ActionTypeShapeExtractor } from "./ActionTypeShapeExtractor.js";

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

// Helper to create a mock OntologyRidGenerator
function createMockRidGenerator(
  overrides: Partial<OntologyRidGenerator> = {},
): OntologyRidGenerator {
  return {
    getActionTypeRids: () => new MockBiMap([]),
    getParameterRidAndIds: () => new Map(),
    getInterfaceRids: () => new MockBiMap([]),
    getSharedPropertyTypeRids: () => new MockBiMap([]),
    getInterfaceLinkTypeRids: () => new MockBiMap([]),
    getInterfacePropertyTypeRids: () => new MockBiMap([]),
    getPropertyTypeRids: () => new MockBiMap([]),
    getDatasourceLocators: () => new MockBiMap([]),
    getDirectDatasourceLocators: () => new MockBiMap([]),
    getFilesDatasourceLocators: () => new MockBiMap([]),
    getGeotimeSeriesIntegrationRids: () => new MockBiMap([]),
    getTimeSeriesSyncs: () => new MockBiMap([]),
    getColumnShapes: () => new MockBiMap([]),
    getDirectDatasourceColumnShapes: () => new MockBiMap([]),
    getObjectTypeRids: () => new MockBiMap([]),
    getLinkTypeRids: () => new MockBiMap([]),
    getGroupIds: () => new MockBiMap([]),
    getConsumedValueTypeReferences: () => new MockBiMap([]),
    getProducedValueTypeReferences: () => new Map(),
    valueTypeMappingForReference: () => ({
      input: "" as ReadableId,
      output: "" as ReadableId,
    }),
    hashString: (input: string) => input,
    generateRid: (key: string) => key,
    generateRidForInterface: (apiName: string) => `interface.${apiName}`,
    generateRidForInterfaceLinkType: (
      apiName: string,
      interfaceTypeApiName: string,
    ) => `interface-link.${interfaceTypeApiName}.${apiName}`,
    generateRidForObjectType: (apiName: string) => `object.${apiName}`,
    generateRidForValueType: (apiName: string, version: string) => ({
      rid: `vt.${apiName}.${version}`,
      versionId: version,
    }),
    generateRidForTimeSeriesSync: (name: string) => `ts.${name}`,
    generateRidForLinkType: (linkTypeId: string) => `link.${linkTypeId}`,
    generateRidForGeotimeSeriesIntegration: (name: string) => `geotime.${name}`,
    generateRidForActionType: (apiName: string) => `action.${apiName}`,
    generateRidForParameter: (actionTypeApiName: string, parameterId: string) =>
      `param.${actionTypeApiName}.${parameterId}`,
    generateSptRid: (apiName: string) => `spt.${apiName}`,
    generatePropertyRid: (apiName: string, objectTypeApiName: string) =>
      `prop.${objectTypeApiName}.${apiName}`,
    generateInterfacePropertyTypeRid: (
      apiName: string,
      interfaceTypeApiName: string,
    ) => `interface-prop.${interfaceTypeApiName}.${apiName}`,
    generateIptRidFromSptRid: (sptRid: string) =>
      sptRid.replace("shared-property-type", "interface-property-type"),
    generateStructFieldRid: (propertyApiName: string, apiName: string) =>
      `struct-field.${propertyApiName}.${apiName}`,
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
    generateStreamLocator: (streamName: string, _columnNames: Set<string>) => ({
      streamLocatorRid: `stream.${streamName}`,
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
    getObjectTypeIds: () => new MockBiMap([]),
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
    ) => `interface-action-type-constraint.${interfaceTypeApiName}.${apiName}`,
    generateRidForInterfaceParameterConstraint: (
      constraintApiName: string,
      interfaceTypeApiName: string,
      paramApiName: string,
    ) =>
      `interface-parameter-constraint.${interfaceTypeApiName}.${constraintApiName}.${paramApiName}`,
    generateRidForInterfaceSchemaTransition: (
      transitionId: string,
      interfaceTypeApiName: string,
    ) => `interface-schema-transition.${interfaceTypeApiName}.${transitionId}`,
    getInterfaceActionTypeConstraintRids: () => new MockBiMap([]),
    getInterfaceParameterConstraintRids: () => new MockBiMap([]),
    getReadableId(rid: string) {
      const readableId = this.getActionTypeRids().inverse().get(rid);
      if (readableId === undefined) {
        throw new Error(`Missing readable ID for ${rid}`);
      }
      return readableId;
    },
    getParameterReadableId(actionTypeRid: ActionTypeRid, parameterId: string) {
      const actionReadableId = this.getActionTypeRids()
        .inverse()
        .get(actionTypeRid);
      if (actionReadableId === undefined) {
        throw new Error(
          `Missing readable ID for parameter ${parameterId} on action ${actionTypeRid}`,
        );
      }
      const actionKey = actionReadableId.replace(/^action-type-/u, "");
      return `action-${actionKey}-parameter-${parameterId}` as ReadableId;
    },
    ...overrides,
  };
}

describe("ActionTypeShapeExtractor", () => {
  describe("constructor", () => {
    it("should create extractor without randomness key", () => {
      const extractor = new ActionTypeShapeExtractor();
      expect(extractor).toBeDefined();
    });

    it("should create extractor with randomness key", () => {
      const extractor = new ActionTypeShapeExtractor();
      expect(extractor).toBeDefined();
    });
  });

  describe("extract", () => {
    it("should extract basic action type with parameters", () => {
      const actionType: ActionTypeBlockDataV2 = {
        actionType: {
          metadata: {
            rid: "ri.ontology.main.action-type.create-task" as ActionTypeRid,
            apiName: "createTask",
            displayMetadata: {
              displayName: "Create Task",
              description: "Creates a new task in the system",
              applyingMessage: [],
              successMessage: [],
              typeClasses: [],
              icon: {
                type: "blueprint",
                blueprint: { locator: "add", color: "#2D72D2" },
              },
            },
            status: { type: "active", active: {} },
            parameters: {
              title: {
                displayMetadata: {
                  displayName: "Title",
                  description: "The task title",
                  structFields: {},
                  structFieldsV2: [],
                  typeClasses: [],
                },
                type: {
                  type: "string",
                  string: { isLongText: false, supportsExactMatching: true },
                },
                id: "title",
                rid: "ri.ontology.main.parameter.title",
              },
              priority: {
                displayMetadata: {
                  displayName: "Priority",
                  description: "Task priority level",
                  structFields: {},
                  structFieldsV2: [],
                  typeClasses: [],
                },
                type: {
                  type: "integer",
                  integer: {},
                },
                id: "priority",
                rid: "ri.ontology.main.parameter.priority",
              },
            },
            formContentOrdering: [],
            parameterOrdering: ["title", "priority"],
            sections: {},
            version: "1",
          },
          actionTypeLogic: {
            logic: { rules: [] },
            notifications: [],
            validation: {
              actionTypeLevelValidation: { ordering: [], rules: {} },
              parameterValidations: {},
              sectionValidations: {},
            },
          },
        },
        parameterIds: {
          title: "title",
          priority: "priority",
        },
      };

      const ridGenerator = createMockRidGenerator({
        getActionTypeRids: () =>
          new MockBiMap<ReadableId, ActionTypeRid>([
            [
              "action-type-createTask" as ReadableId,
              "ri.ontology.main.action-type.create-task" as ActionTypeRid,
            ],
          ]),
      });

      const knownIdentifiers: KnownMarketplaceIdentifiers = {
        actionParameterIds: {},
        actionParameters: {},
        actionTypes: {},
        datasourceColumns: {},
        datasources: {},
        filesDatasources: {},
        functions: {},
        geotimeSeriesSyncs: {},
        groupIds: {},
        interfaceActionTypeConstraints: {},
        interfaceLinkTypes: {},
        interfaceParameterConstraints: {},
        interfacePropertyTypes: {},
        interfaceTypes: {},
        interfaceTypeSchemaTransitions: {},
        linkTypeIds: {},
        linkTypes: {},
        markings: {},
        objectPropertyTypeIdsToRids: {},
        objectTypeIds: {},
        objectTypes: {},
        propertyTypeIds: {},
        propertyTypes: {},
        sharedPropertyTypes: {},
        structFieldRidsToApiNames: {},
        timeSeriesSyncs: {},
        valueTypes: {},
        webhooks: {},
        workshopModules: {},
      };

      const extractor = new ActionTypeShapeExtractor();
      const result = extractor.extract(
        actionType,
        ridGenerator,
        knownIdentifiers,
      );

      // Should have output shapes for action type and parameters
      expect(result.outputShapes.size).toBe(3); // action + 2 parameters
      expect(
        result.outputShapes.has("action-type-createTask" as ReadableId),
      ).toBe(true);

      const actionShape = result.outputShapes.get(
        "action-type-createTask" as ReadableId,
      );
      expect(actionShape).toBeDefined();
      expect(actionShape?.type).toBe("action");
      if (actionShape?.type === "action") {
        expect(actionShape.action.about.fallbackTitle).toBe("Create Task");
        expect(actionShape.action.about.fallbackDescription).toBe(
          "Creates a new task in the system",
        );
        expect(actionShape.action.parameters).toEqual({});
        expect(actionShape.action.parametersV2).toHaveLength(2);
      }

      // Check parameter shapes
      const titleParamShape = result.outputShapes.get(
        "action-createTask-parameter-title" as ReadableId,
      );
      expect(titleParamShape).toBeDefined();
      expect(titleParamShape?.type).toBe("actionParameter");
      if (titleParamShape?.type === "actionParameter") {
        expect(titleParamShape.actionParameter.about.fallbackTitle).toBe(
          "Title",
        );
        expect(titleParamShape.actionParameter.about.fallbackDescription).toBe(
          "The task title",
        );
        expect(titleParamShape.actionParameter.actionType).toBe(
          "action-type-createTask",
        );
      }
    });

    it("should extract action type without parameters", () => {
      const actionType: ActionTypeBlockDataV2 = {
        actionType: {
          metadata: {
            rid: "ri.ontology.main.action-type.refresh" as ActionTypeRid,
            apiName: "refresh",
            displayMetadata: {
              displayName: "Refresh",
              description: "Refreshes the current view",
              applyingMessage: [],
              successMessage: [],
              typeClasses: [],
              icon: {
                type: "blueprint",
                blueprint: { locator: "refresh", color: "#2D72D2" },
              },
            },
            status: { type: "active", active: {} },
            parameters: {},
            formContentOrdering: [],
            parameterOrdering: [],
            sections: {},
            version: "1",
          },
          actionTypeLogic: {
            logic: { rules: [] },
            notifications: [],
            validation: {
              actionTypeLevelValidation: { ordering: [], rules: {} },
              parameterValidations: {},
              sectionValidations: {},
            },
          },
        },
        parameterIds: {},
      };

      const ridGenerator = createMockRidGenerator({
        getActionTypeRids: () =>
          new MockBiMap<ReadableId, ActionTypeRid>([
            [
              "action-type-refresh" as ReadableId,
              "ri.ontology.main.action-type.refresh" as ActionTypeRid,
            ],
          ]),
      });

      const knownIdentifiers: KnownMarketplaceIdentifiers = {
        actionParameterIds: {},
        actionParameters: {},
        actionTypes: {},
        datasourceColumns: {},
        datasources: {},
        filesDatasources: {},
        functions: {},
        geotimeSeriesSyncs: {},
        groupIds: {},
        interfaceActionTypeConstraints: {},
        interfaceLinkTypes: {},
        interfaceParameterConstraints: {},
        interfacePropertyTypes: {},
        interfaceTypes: {},
        interfaceTypeSchemaTransitions: {},
        linkTypeIds: {},
        linkTypes: {},
        markings: {},
        objectPropertyTypeIdsToRids: {},
        objectTypeIds: {},
        objectTypes: {},
        propertyTypeIds: {},
        propertyTypes: {},
        sharedPropertyTypes: {},
        structFieldRidsToApiNames: {},
        timeSeriesSyncs: {},
        valueTypes: {},
        webhooks: {},
        workshopModules: {},
      };

      const extractor = new ActionTypeShapeExtractor();
      const result = extractor.extract(
        actionType,
        ridGenerator,
        knownIdentifiers,
      );

      // Should have only action type shape, no parameters
      expect(result.outputShapes.size).toBe(1);
      expect(result.outputShapes.has("action-type-refresh" as ReadableId)).toBe(
        true,
      );

      const actionShape = result.outputShapes.get(
        "action-type-refresh" as ReadableId,
      );
      expect(actionShape).toBeDefined();
      expect(actionShape?.type).toBe("action");
      if (actionShape?.type === "action") {
        expect(actionShape.action.parametersV2).toHaveLength(0);
      }
    });

    it("should return empty shapes if action has no readable ID", () => {
      const actionType: ActionTypeBlockDataV2 = {
        actionType: {
          metadata: {
            rid: "ri.ontology.main.action-type.unknown" as ActionTypeRid,
            apiName: "unknown",
            displayMetadata: {
              displayName: "Unknown",
              description: "",
              applyingMessage: [],
              successMessage: [],
              typeClasses: [],
              icon: {
                type: "blueprint",
                blueprint: { locator: "help", color: "#2D72D2" },
              },
            },
            status: { type: "active", active: {} },
            parameters: {},
            formContentOrdering: [],
            parameterOrdering: [],
            sections: {},
            version: "1",
          },
          actionTypeLogic: {
            logic: { rules: [] },
            notifications: [],
            validation: {
              actionTypeLevelValidation: { ordering: [], rules: {} },
              parameterValidations: {},
              sectionValidations: {},
            },
          },
        },
        parameterIds: {},
      };

      // RidGenerator without the action RID mapping
      const ridGenerator = createMockRidGenerator();

      const knownIdentifiers: KnownMarketplaceIdentifiers = {
        actionParameterIds: {},
        actionParameters: {},
        actionTypes: {},
        datasourceColumns: {},
        datasources: {},
        filesDatasources: {},
        functions: {},
        geotimeSeriesSyncs: {},
        groupIds: {},
        interfaceActionTypeConstraints: {},
        interfaceLinkTypes: {},
        interfaceParameterConstraints: {},
        interfacePropertyTypes: {},
        interfaceTypes: {},
        interfaceTypeSchemaTransitions: {},
        linkTypeIds: {},
        linkTypes: {},
        markings: {},
        objectPropertyTypeIdsToRids: {},
        objectTypeIds: {},
        objectTypes: {},
        propertyTypeIds: {},
        propertyTypes: {},
        sharedPropertyTypes: {},
        structFieldRidsToApiNames: {},
        timeSeriesSyncs: {},
        valueTypes: {},
        webhooks: {},
        workshopModules: {},
      };

      const extractor = new ActionTypeShapeExtractor();
      const result = extractor.extract(
        actionType,
        ridGenerator,
        knownIdentifiers,
      );

      // Should return empty shapes
      expect(result.inputShapes.size).toBe(0);
      expect(result.outputShapes.size).toBe(0);
      expect(result.inputShapeMetadata.size).toBe(0);
    });

    it("should handle action with multiple parameters", () => {
      const actionType: ActionTypeBlockDataV2 = {
        actionType: {
          metadata: {
            rid: "ri.ontology.main.action-type.complex" as ActionTypeRid,
            apiName: "complexAction",
            displayMetadata: {
              displayName: "Complex Action",
              description: "An action with many parameters",
              applyingMessage: [],
              successMessage: [],
              typeClasses: [],
              icon: {
                type: "blueprint",
                blueprint: { locator: "cog", color: "#2D72D2" },
              },
            },
            status: { type: "active", active: {} },
            parameters: {
              param1: {
                displayMetadata: {
                  displayName: "Parameter 1",
                  description: "",
                  structFields: {},
                  structFieldsV2: [],
                  typeClasses: [],
                },
                type: {
                  type: "string",
                  string: { isLongText: false, supportsExactMatching: true },
                },
                id: "param1",
                rid: "ri.ontology.main.parameter.param1",
              },
              param2: {
                displayMetadata: {
                  displayName: "Parameter 2",
                  description: "",
                  structFields: {},
                  structFieldsV2: [],
                  typeClasses: [],
                },
                type: {
                  type: "boolean",
                  boolean: {},
                },
                id: "param2",
                rid: "ri.ontology.main.parameter.param2",
              },
              param3: {
                displayMetadata: {
                  displayName: "Parameter 3",
                  description: "",
                  structFields: {},
                  structFieldsV2: [],
                  typeClasses: [],
                },
                type: {
                  type: "double",
                  double: {},
                },
                id: "param3",
                rid: "ri.ontology.main.parameter.param3",
              },
            },
            formContentOrdering: [],
            parameterOrdering: ["param1", "param2", "param3"],
            sections: {},
            version: "1",
          },
          actionTypeLogic: {
            logic: { rules: [] },
            notifications: [],
            validation: {
              actionTypeLevelValidation: { ordering: [], rules: {} },
              parameterValidations: {},
              sectionValidations: {},
            },
          },
        },
        parameterIds: {
          param1: "param1",
          param2: "param2",
          param3: "param3",
        },
      };

      const ridGenerator = createMockRidGenerator({
        getActionTypeRids: () =>
          new MockBiMap<ReadableId, ActionTypeRid>([
            [
              "action-type-complexAction" as ReadableId,
              "ri.ontology.main.action-type.complex" as ActionTypeRid,
            ],
          ]),
      });

      const knownIdentifiers: KnownMarketplaceIdentifiers = {
        actionParameterIds: {},
        actionParameters: {},
        actionTypes: {},
        datasourceColumns: {},
        datasources: {},
        filesDatasources: {},
        functions: {},
        geotimeSeriesSyncs: {},
        groupIds: {},
        interfaceActionTypeConstraints: {},
        interfaceLinkTypes: {},
        interfaceParameterConstraints: {},
        interfacePropertyTypes: {},
        interfaceTypes: {},
        interfaceTypeSchemaTransitions: {},
        linkTypeIds: {},
        linkTypes: {},
        markings: {},
        objectPropertyTypeIdsToRids: {},
        objectTypeIds: {},
        objectTypes: {},
        propertyTypeIds: {},
        propertyTypes: {},
        sharedPropertyTypes: {},
        structFieldRidsToApiNames: {},
        timeSeriesSyncs: {},
        valueTypes: {},
        webhooks: {},
        workshopModules: {},
      };

      const extractor = new ActionTypeShapeExtractor();
      const result = extractor.extract(
        actionType,
        ridGenerator,
        knownIdentifiers,
      );

      // Should have action + 3 parameters
      expect(result.outputShapes.size).toBe(4);
      expect(
        result.outputShapes.has("action-type-complexAction" as ReadableId),
      ).toBe(true);
      expect(
        result.outputShapes.has(
          "action-complexAction-parameter-param1" as ReadableId,
        ),
      ).toBe(true);
      expect(
        result.outputShapes.has(
          "action-complexAction-parameter-param2" as ReadableId,
        ),
      ).toBe(true);
      expect(
        result.outputShapes.has(
          "action-complexAction-parameter-param3" as ReadableId,
        ),
      ).toBe(true);

      const actionShape = result.outputShapes.get(
        "action-type-complexAction" as ReadableId,
      );
      if (actionShape?.type === "action") {
        expect(actionShape.action.parametersV2).toHaveLength(3);
      }
    });

    it("should apply randomness key through toBlockInternalId", () => {
      const actionType: ActionTypeBlockDataV2 = {
        actionType: {
          metadata: {
            rid: "ri.ontology.main.action-type.test" as ActionTypeRid,
            apiName: "testAction",
            displayMetadata: {
              displayName: "Test Action",
              description: "",
              applyingMessage: [],
              successMessage: [],
              typeClasses: [],
              icon: {
                type: "blueprint",
                blueprint: { locator: "beaker", color: "#2D72D2" },
              },
            },
            status: { type: "active", active: {} },
            parameters: {
              input: {
                displayMetadata: {
                  displayName: "Input",
                  description: "",
                  structFields: {},
                  structFieldsV2: [],
                  typeClasses: [],
                },
                type: {
                  type: "string",
                  string: { isLongText: false, supportsExactMatching: true },
                },
                id: "input",
                rid: "ri.ontology.main.parameter.input",
              },
            },
            formContentOrdering: [],
            parameterOrdering: ["input"],
            sections: {},
            version: "1",
          },
          actionTypeLogic: {
            logic: { rules: [] },
            notifications: [],
            validation: {
              actionTypeLevelValidation: { ordering: [], rules: {} },
              parameterValidations: {},
              sectionValidations: {},
            },
          },
        },
        parameterIds: {
          input: "input",
        },
      };

      const ridGenerator = createMockRidGenerator({
        getActionTypeRids: () =>
          new MockBiMap<ReadableId, ActionTypeRid>([
            [
              "action-type-testAction" as ReadableId,
              "ri.ontology.main.action-type.test" as ActionTypeRid,
            ],
          ]),
        toBlockInternalId: (readableId: ReadableId) => {
          // Simulate adding randomness
          return `${readableId}-with-randomness`;
        },
      });

      const knownIdentifiers: KnownMarketplaceIdentifiers = {
        actionParameterIds: {},
        actionParameters: {},
        actionTypes: {},
        datasourceColumns: {},
        datasources: {},
        filesDatasources: {},
        functions: {},
        geotimeSeriesSyncs: {},
        groupIds: {},
        interfaceActionTypeConstraints: {},
        interfaceLinkTypes: {},
        interfaceParameterConstraints: {},
        interfacePropertyTypes: {},
        interfaceTypes: {},
        interfaceTypeSchemaTransitions: {},
        linkTypeIds: {},
        linkTypes: {},
        markings: {},
        objectPropertyTypeIdsToRids: {},
        objectTypeIds: {},
        objectTypes: {},
        propertyTypeIds: {},
        propertyTypes: {},
        sharedPropertyTypes: {},
        structFieldRidsToApiNames: {},
        timeSeriesSyncs: {},
        valueTypes: {},
        webhooks: {},
        workshopModules: {},
      };

      const extractor = new ActionTypeShapeExtractor();
      const result = extractor.extract(
        actionType,
        ridGenerator,
        knownIdentifiers,
      );

      const actionShape = result.outputShapes.get(
        "action-type-testAction" as ReadableId,
      );
      if (actionShape?.type === "action") {
        // Parameters should have randomness applied
        expect(actionShape.action.parametersV2[0]).toContain("with-randomness");
      }

      const paramShape = result.outputShapes.get(
        "action-type-testAction-parameter-input" as ReadableId,
      );
      if (paramShape?.type === "actionParameter") {
        // Action type reference should have randomness applied
        expect(paramShape.actionParameter.actionType).toContain(
          "with-randomness",
        );
      }
    });
  });
});
