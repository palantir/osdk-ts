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

import type { ObjectTypeBlockDataV2 } from "@osdk/client.unstable";
import {
  defineLink,
  defineObject,
  type ObjectTypeDefinition,
} from "@osdk/maker";
import invariant from "tiny-invariant";
import { describe, expect, it } from "vitest";

import { generateDirectDatasourceBlockResult } from "../cli/generateDirectDatasource.js";
import { ReadableIdGenerator } from "../util/generateRid.js";
import {
  defineOntologyV2,
  type OntologyPackagingOptions,
  type OntologyV2Result,
} from "./defineOntologyV2.js";

function defineTestOntology(
  body: Parameters<typeof defineOntologyV2>[1],
  packagingOptions?: OntologyPackagingOptions,
): Promise<OntologyV2Result> {
  return defineOntologyV2(
    "com.palantir.",
    body,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    packagingOptions,
  );
}

function getObjectTypeBlock(
  result: OntologyV2Result,
  apiName: string,
): ObjectTypeBlockDataV2 {
  const objectBlock = Object.values(
    result.ontologyIr.ontology.objectTypes,
  ).find((ot) => ot.objectType.apiName === apiName);
  invariant(objectBlock, `Expected object type block "${apiName}" to exist`);
  return objectBlock;
}

function getPropertyRidsByApiName(
  objectBlock: ObjectTypeBlockDataV2,
): Record<string, string> {
  return Object.fromEntries(
    Object.values(objectBlock.objectType.propertyTypes).map((prop) => {
      invariant(prop.apiName, `Expected property ${prop.rid} to have apiName`);
      return [prop.apiName, prop.rid];
    }),
  );
}

function getInputShapeTypes(result: OntologyV2Result): Array<string> {
  return [...result.shapes.inputShapes.values()].map((shape) => shape.type);
}

function createTaskDefinition(
  overrides: Partial<ObjectTypeDefinition> = {},
): ObjectTypeDefinition {
  return {
    apiName: "task",
    displayName: "Task",
    pluralDisplayName: "Tasks",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "title",
    properties: {
      id: { type: "string" },
      title: { type: "string" },
      privateNotes: { type: "string" },
    },
    ...overrides,
  };
}

describe("Object type datasources", () => {
  describe("direct datasources", () => {
    it("converts direct datasources into marketplace inputs and mappings", async () => {
      const result = await defineTestOntology(() => {
        defineObject({
          apiName: "directObject",
          displayName: "Direct Object",
          pluralDisplayName: "Direct Objects",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string", displayName: "ID" },
            count: { type: "integer", displayName: "Count" },
          },
          datasources: [{ type: "direct" }],
        });
      });

      const apiName = "com.palantir.directObject";
      const datasourceReadableId = ReadableIdGenerator.getForDataset(apiName);
      const idColumnReadableId = ReadableIdGenerator.getForDatasetColumn(
        apiName,
        "id",
      );

      expect(result.shapes.inputShapes.get(datasourceReadableId)).toMatchObject(
        {
          type: "tabularDatasource",
          tabularDatasource: {
            supportedTypes: ["DATASET", "RESTRICTED_VIEW", "VIRTUAL_TABLE"],
          },
        },
      );
      expect(result.shapes.inputShapes.get(idColumnReadableId)?.type).toBe(
        "datasourceColumn",
      );
      expect(result.shapes.inputMappings).toContainEqual({
        input: datasourceReadableId,
        output: ReadableIdGenerator.getProducedReadableId(datasourceReadableId),
      });
      expect(result.shapes.inputMappings).toContainEqual({
        input: idColumnReadableId,
        output: ReadableIdGenerator.getProducedReadableId(idColumnReadableId),
      });

      const objectType = getObjectTypeBlock(result, apiName);
      const directDatasource = objectType.datasources.find(
        ({ datasource }) => datasource.type === "direct",
      );
      expect(directDatasource?.datasource).toMatchObject({
        type: "direct",
        direct: {
          directSourceRid: expect.stringMatching(
            /^ri\.ontology-metadata\.temp\.dataset\./u,
          ),
        },
      });
      invariant(
        directDatasource?.datasource.type === "direct",
        "Expected a direct datasource",
      );
      const directDatasourceLocator = {
        type: "dataset" as const,
        dataset: {
          rid: directDatasource.datasource.direct.directSourceRid,
          branch: "master",
        },
      };
      expect(
        Object.values(result.ontologyIr.ontology.knownIdentifiers.datasources),
      ).toContainEqual(directDatasourceLocator);
      expect(
        Object.values(
          result.ontologyIr.ontology.knownIdentifiers.datasourceColumns,
        ),
      ).toContainEqual({
        datasource: directDatasourceLocator,
        name: "id",
      });
    });
  });

  describe("editsOnly datasources", () => {
    function createEditsOnlyTaskDefinition(
      overrides: Partial<ObjectTypeDefinition> = {},
    ): ObjectTypeDefinition {
      return createTaskDefinition({
        permission: "publicProject",
        datasources: [{ type: "editsOnly" }],
        ...overrides,
      });
    }

    it("emits editsOnly metadata with no backing datasource inputs or locators", async () => {
      const result = await defineTestOntology(() => {
        defineObject(createEditsOnlyTaskDefinition());
      });

      const objectBlock = getObjectTypeBlock(result, "com.palantir.task");
      const rids = getPropertyRidsByApiName(objectBlock);

      expect(
        result.ontologyIr.ontology.blockPermissionInformation?.objectTypes[
          objectBlock.objectType.rid
        ].restrictionStatus,
      ).toMatchObject({ publicProject: true });
      expect(objectBlock.entityMetadata?.arePatchesEnabled).toBe(true);
      expect(objectBlock.entityMetadata?.editsResolutionStrategies).toEqual({
        strategies: {},
      });
      expect(objectBlock.datasources).toHaveLength(1);
      expect(objectBlock.datasources[0].datasource).toEqual({
        type: "editsOnly",
        editsOnly: {
          properties: [rids.id, rids.title, rids.privateNotes],
          propertySecurityGroups: {
            groups: [
              {
                rid: expect.stringContaining("property-security-group"),
                properties: [rids.id, rids.title, rids.privateNotes],
                type: { type: "primaryKey", primaryKey: {} },
                security: {
                  type: "granular",
                  granular: {
                    viewPolicy: {
                      granularPolicyCondition: {
                        type: "and",
                        and: { conditions: [] },
                      },
                      additionalMandatory: {
                        markings: [],
                        assumedMarkings: [],
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      });

      expect(getInputShapeTypes(result)).toEqual([
        "allowOntologySchemaMigrations",
      ]);
      expect(result.ontologyIr.ontology.knownIdentifiers.datasources).toEqual(
        {},
      );
      expect(
        result.ontologyIr.ontology.knownIdentifiers.datasourceColumns,
      ).toEqual({});
      expect(result.backingDatasourceApiNames).toEqual([]);
      expect(
        await generateDirectDatasourceBlockResult(objectBlock, "/tmp"),
      ).toBeUndefined();
    });

    it("serializes objectSecurityPolicy and propertySecurityGroups with property RIDs and markings", async () => {
      const result = await defineTestOntology(() => {
        defineObject(
          createEditsOnlyTaskDefinition({
            datasources: [
              {
                type: "editsOnly",
                objectSecurityPolicy: {
                  name: "taskReaders",
                  granularPolicy: { type: "group", name: "taskReaders" },
                  appliedMarkings: { readerMarking: "CBAC" },
                },
                propertySecurityGroups: [
                  {
                    name: "privateNotes",
                    properties: ["privateNotes"],
                    granularPolicy: {
                      type: "group",
                      name: "taskPrivilegedReaders",
                    },
                    appliedMarkings: { secretMarking: "CBAC" },
                  },
                ],
              },
            ],
          }),
        );
      });

      const objectBlock = getObjectTypeBlock(result, "com.palantir.task");
      const rids = getPropertyRidsByApiName(objectBlock);
      const ds = objectBlock.datasources[0].datasource;
      invariant(ds.type === "editsOnly", "Expected editsOnly datasource");

      expect(ds.editsOnly.properties).toEqual([
        rids.id,
        rids.title,
        rids.privateNotes,
      ]);

      const pkGroup = ds.editsOnly.propertySecurityGroups.groups.find(
        (group) => group.type?.type === "primaryKey",
      );
      const notesGroup = ds.editsOnly.propertySecurityGroups.groups.find(
        (group) => group.type?.type === "property",
      );

      expect(pkGroup).toMatchObject({
        properties: [rids.id, rids.title],
        type: { type: "primaryKey", primaryKey: {} },
        security: {
          type: "granular",
          granular: {
            viewPolicy: {
              granularPolicyCondition: {
                type: "comparison",
                comparison: {
                  operator: "INTERSECTS",
                  right: {
                    type: "constant",
                    constant: { type: "strings", strings: ["taskReaders"] },
                  },
                },
              },
              additionalMandatory: {
                markings: ["readerMarking"],
                assumedMarkings: [],
              },
            },
          },
        },
      });
      expect(notesGroup).toMatchObject({
        properties: [rids.privateNotes],
        type: { type: "property", property: { name: "privateNotes" } },
        security: {
          type: "granular",
          granular: {
            viewPolicy: {
              granularPolicyCondition: {
                type: "comparison",
                comparison: {
                  operator: "INTERSECTS",
                  right: {
                    type: "constant",
                    constant: {
                      type: "strings",
                      strings: ["taskPrivilegedReaders"],
                    },
                  },
                },
              },
              additionalMandatory: {
                markings: ["secretMarking"],
                assumedMarkings: [],
              },
            },
          },
        },
      });

      expect(getInputShapeTypes(result)).toEqual([
        "multipassGroup",
        "multipassGroup",
        "allowOntologySchemaMigrations",
        "markings",
        "markings",
      ]);
      expect(
        Object.values(result.ontologyIr.ontology.knownIdentifiers.markings),
      ).toEqual(expect.arrayContaining([["readerMarking"], ["secretMarking"]]));
      expect(result.ontologyIr.ontology.knownIdentifiers.datasources).toEqual(
        {},
      );
    });

    it("extracts marking shapes for marking properties on an editsOnly object", async () => {
      const result = await defineTestOntology(() => {
        defineObject(
          createEditsOnlyTaskDefinition({
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              classification: {
                type: {
                  type: "marking",
                  markingType: "CBAC",
                  markingInputGroupName: "taskClassification",
                },
              },
            },
            datasources: [
              {
                type: "editsOnly",
                markingConstraints: { cbac: { allowEmptyMarkings: true } },
              },
            ],
          }),
        );
      });

      const objectBlock = getObjectTypeBlock(result, "com.palantir.task");
      expect(
        objectBlock.datasources[0].dataSecurity?.classificationConstraint,
      ).toEqual({
        markings: ["taskClassification"],
        allowEmptyMarkings: true,
      });
      const markingInputs = [...result.shapes.inputShapes.values()].filter(
        (shape) => shape.type === "markings",
      );
      expect(
        markingInputs.some(
          (shape) =>
            shape.type === "markings" &&
            shape.markings.stableId === "taskClassification" &&
            shape.markings.affectedShapes.length === 1,
        ),
      ).toBe(true);
      expect(result.ontologyIr.ontology.knownIdentifiers.datasources).toEqual(
        {},
      );
    });

    it("keeps derived properties separate from editsOnly properties", async () => {
      const result = await defineTestOntology(() => {
        const project = defineObject({
          apiName: "project",
          displayName: "Project",
          pluralDisplayName: "Projects",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "name",
          properties: { id: { type: "string" }, name: { type: "string" } },
        });
        const projectTasks = defineLink({
          apiName: "projectTasks",
          one: { object: project, metadata: { apiName: "project" } },
          toMany: {
            object: "com.palantir.task",
            metadata: { apiName: "tasks" },
          },
          manyForeignKeyProperty: "projectId",
        });

        defineObject(
          createEditsOnlyTaskDefinition({
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              projectId: { type: "string" },
              projectName: { type: "string" },
            },
            datasources: [
              { type: "editsOnly" },
              {
                type: "derived",
                linkDefinition: [{ linkType: projectTasks }],
                propertyMapping: { projectName: "name" },
              },
            ],
          }),
        );
      });

      const taskBlock = getObjectTypeBlock(result, "com.palantir.task");
      const rids = getPropertyRidsByApiName(taskBlock);

      const editsOnlyDs = taskBlock.datasources.find(
        (ds) => ds.datasource.type === "editsOnly",
      );
      const derivedDs = taskBlock.datasources.find(
        (ds) => ds.datasource.type === "derived",
      );
      invariant(
        editsOnlyDs?.datasource.type === "editsOnly",
        "Expected editsOnly datasource",
      );
      expect(editsOnlyDs.datasource.editsOnly.properties).toEqual([
        rids.id,
        rids.title,
        rids.projectId,
      ]);
      expect(editsOnlyDs.datasource.editsOnly.properties).not.toContain(
        rids.projectName,
      );
      expect(derivedDs).toBeDefined();
    });

    it("preserves editsOnly datasource when packaging for edge", async () => {
      const result = await defineTestOntology(
        () => {
          defineObject(createEditsOnlyTaskDefinition());
        },
        { targetEnvironment: "EDGE" },
      );

      const objectBlock = getObjectTypeBlock(result, "com.palantir.task");
      expect(objectBlock.datasources.map((ds) => ds.datasource.type)).toEqual([
        "editsOnly",
      ]);
      expect(
        objectBlock.mappedEdgeOnlyDatasources?.map((ds) => ds.datasource.type),
      ).toEqual(["editsOnly"]);
    });
  });

  describe("implicit dataset backing", () => {
    it("preserves implicit dataset backing when datasources is omitted", async () => {
      const result = await defineTestOntology(() => {
        defineObject(createTaskDefinition());
      });

      const objectBlock = getObjectTypeBlock(result, "com.palantir.task");
      expect(objectBlock.datasources[0].datasource.type).toBe("datasetV2");
      expect(
        Object.keys(result.ontologyIr.ontology.knownIdentifiers.datasources),
      ).toHaveLength(1);
    });

    it("preserves implicit dataset backing when datasources is empty", async () => {
      const result = await defineTestOntology(() => {
        defineObject(createTaskDefinition({ datasources: [] }));
      });

      const objectBlock = getObjectTypeBlock(result, "com.palantir.task");
      expect(objectBlock.datasources[0].datasource.type).toBe("datasetV2");
      expect(
        Object.keys(result.ontologyIr.ontology.knownIdentifiers.datasources),
      ).toHaveLength(1);
    });
  });
});
