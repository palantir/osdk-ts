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

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import type {
  FunctionDiscovery,
  OntologyIrSecurityGroupGranularCondition,
  SecurityGroupComparisonValue,
} from "@osdk/client.unstable";
import type {
  BaseParameterConstraintType,
  ResolvedBlockSetInputShape,
} from "@osdk/client.unstable/api";
import { PreviewOntologyIrConverter } from "@osdk/generator-converters.preview";
import type {
  ActionType,
  InterfaceType,
  ObjectPropertyType,
  ObjectType,
  ObjectTypeDatasourceMarkingConstraints,
  PropertyTypeType,
  PropertyTypeTypeVector,
  SecurityConditionDefinition,
} from "@osdk/maker";
import {
  addDependency,
  convertToDisplayName,
  convertToPluralDisplayName,
  defineCreateInterfaceObjectAction,
  defineCreateObjectAction,
  defineInterface,
  defineInterfaceActionTypeConstraint,
  defineInterfaceLinkConstraint,
  defineLink,
  defineObject,
  defineOntology,
  defineSharedPropertyType,
  defineValueType,
  dumpOntologyFullMetadata,
  getOntologyDefinition,
  importOntologyEntity,
  importSharedPropertyType,
  OntologyEntityTypeEnum,
  withoutNamespace,
} from "@osdk/maker";
import { convertOntologyFullMetadata } from "@osdk/maker-import";
import invariant from "tiny-invariant";
import { beforeEach, describe, expect, it } from "vitest";

import { getExternalRecommendations } from "../conversion/toMarketplace/RecommendationUtils.js";
import type { ExternalImportedOntologyMetadata } from "../conversion/toMarketplace/shapeExtractors/ImportedShapeExtractor.js";
import type { ReadableId } from "../util/generateRid.js";
import { ReadableIdGenerator } from "../util/generateRid.js";
import { defineFunctionBackedAction } from "./defineFunctionBackedAction.js";
import type {
  FunctionsIr,
  OntologyPackagingOptions,
} from "./defineOntologyV2.js";
import { defineOntologyV2 } from "./defineOntologyV2.js";

function importTestObject(objectDef: {
  apiName: string;
  properties: Record<
    string,
    {
      type: PropertyTypeType;
      displayName?: string;
      description?: string;
    }
  >;
  displayName?: string;
  description?: string;
}): ObjectType {
  const properties: Array<ObjectPropertyType> = Object.entries(
    objectDef.properties,
  ).map(([apiName, property]) => ({
    apiName,
    displayName: property.displayName ?? convertToDisplayName(apiName),
    description: property.description,
    type: property.type,
  }));
  const objectType: ObjectType = {
    __type: OntologyEntityTypeEnum.OBJECT_TYPE,
    apiName: objectDef.apiName,
    properties,
    displayName:
      objectDef.displayName ?? convertToDisplayName(objectDef.apiName),
    description: objectDef.description,
    pluralDisplayName: convertToPluralDisplayName(objectDef.apiName),
    primaryKeyPropertyApiName: properties[0]?.apiName,
    titlePropertyApiName: properties[0]?.apiName,
  };
  importOntologyEntity(objectType);
  return objectType;
}

function defineTestOntology(
  body: Parameters<typeof defineOntologyV2>[1],
  {
    dependencyFile,
    functionsIrFile,
    randomnessKey,
    externalImportedMetadata,
    packagingOptions,
  }: {
    dependencyFile?: string;
    functionsIrFile?: string;
    randomnessKey?: string;
    externalImportedMetadata?: ExternalImportedOntologyMetadata;
    packagingOptions?: OntologyPackagingOptions;
  } = {},
) {
  return defineOntologyV2(
    "com.palantir.",
    body,
    undefined,
    dependencyFile,
    functionsIrFile,
    randomnessKey,
    undefined,
    externalImportedMetadata,
    packagingOptions,
  );
}

function apiNamePreset(apiName: string) {
  return {
    value: {
      type: "fromSource",
      fromSource: {
        resolver: {
          type: "apiNameResolver",
          apiNameResolver: { apiName },
        },
      },
    },
    exportCompatibility: "COMPATIBLE",
    enforcement: "SUGGESTED",
    isDefault: false,
  };
}

function resolvedShapePreset(resolvedShape: ResolvedBlockSetInputShape) {
  return {
    value: {
      type: "fromSource",
      fromSource: {
        resolver: {
          type: "resolvedShapeResolver",
          resolvedShapeResolver: resolvedShape,
        },
      },
    },
    exportCompatibility: "INCOMPATIBLE",
    enforcement: "SUGGESTED",
    isDefault: false,
  };
}

async function withFunctionsIr<T>(
  inputs: FunctionsIr["discoveredFunctions"][number]["inputs"],
  run: (functionsIrFile: string) => Promise<T>,
): Promise<T> {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "maker-fba-"));
  const functionsIrFile = path.join(outputDir, "functions-ir.json");
  const functionsIr: FunctionsIr = {
    discoveredFunctions: [
      {
        locator: {
          type: "typescript",
          typescript: { functionName: "updateTags" },
        },
        inputs,
        output: { type: "void" },
        customTypes: {},
        ontologyProvenance: {
          editedObjects: { "com.palantir.TaggedObject": {} },
          editedLinks: {},
          editedInterfaces: {},
        },
      },
    ],
  };
  try {
    fs.writeFileSync(functionsIrFile, JSON.stringify(functionsIr));
    return await run(functionsIrFile);
  } finally {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
}

describe("Experimental Test Suite", () => {
  beforeEach(async () => {
    await defineOntology("com.palantir.", () => {}, undefined);
  });

  describe("Function-backed action parameter requirements", () => {
    const stringList: FunctionDiscovery.DataType = {
      type: "list",
      list: { elementsType: { type: "string", string: {} } },
    };
    const objectList: FunctionDiscovery.DataType = {
      type: "list",
      list: {
        elementsType: {
          type: "object",
          object: { objectTypeId: "com.palantir.TaggedObject" },
        },
      },
    };
    const optionalStringList: FunctionDiscovery.DataType = {
      type: "optionalType",
      optionalType: { wrappedType: stringList },
    };
    const geoPointList: FunctionDiscovery.DataType = {
      type: "list",
      list: {
        elementsType: {
          type: "geoShape",
          geoShape: { subType: { type: "geoPoint", geoPoint: {} } },
        },
      },
    };

    it.each([
      ["string", { type: "string", string: {} }, true, "required"],
      ["string", { type: "string", string: {} }, false, "notRequired"],
      ["stringList", stringList, true, "listLengthValidation"],
      ["stringList", stringList, false, "listLengthValidation"],
      ["stringList", stringList, undefined, "listLengthValidation"],
      ["stringList", optionalStringList, false, "listLengthValidation"],
      ["objectReferenceList", objectList, true, "listLengthValidation"],
      ["geohashList", geoPointList, true, "listLengthValidation"],
    ] as const)(
      "uses %s-compatible requirements for %j with required=%s",
      async (parameterType, dataType, required, requirementType) => {
        const result = await withFunctionsIr(
          [{ name: "tags", dataType, required }],
          (functionsIrFile) =>
            defineTestOntology(
              () => {
                defineObject({
                  apiName: "TaggedObject",
                  displayName: "Tagged object",
                  pluralDisplayName: "Tagged objects",
                  titlePropertyApiName: "id",
                  primaryKeyPropertyApiName: "id",
                  properties: {
                    id: { type: "string" },
                    tags: { type: "string", array: true },
                  },
                });
                defineFunctionBackedAction({ functionApiName: "updateTags" });
              },
              { functionsIrFile },
            ),
        );
        const actions = Object.values(result.ontologyIr.ontology.actionTypes);
        expect(actions).toHaveLength(1);
        const action = actions[0].actionType;
        expect(action.metadata.parameters.tags.type.type).toBe(parameterType);
        expect(
          action.actionTypeLogic.validation.parameterValidations.tags
            .defaultValidation.validation.required,
        ).toEqual({ type: requirementType, [requirementType]: {} });
      },
    );
  });

  describe("Function-backed action configuration", () => {
    it("passes display, permission and isolation settings through", async () => {
      const result = await withFunctionsIr(
        [{ name: "tag", dataType: { type: "string", string: {} } }],
        (functionsIrFile) =>
          defineTestOntology(
            () => {
              defineObject({
                apiName: "TaggedObject",
                displayName: "Tagged object",
                pluralDisplayName: "Tagged objects",
                titlePropertyApiName: "id",
                primaryKeyPropertyApiName: "id",
                properties: { id: { type: "string" } },
              });
              defineFunctionBackedAction({
                functionApiName: "updateTags",
                isolationSettings: {
                  isolationMode: {
                    type: "snapshotIsolation",
                    snapshotIsolation: {},
                  },
                  retrySettings: { type: "default", default: {} },
                },
                defaultFormat: "TABLE",
                enableLayoutSwitch: true,
                submissionMetadata: {
                  successMessage: "Tags updated",
                  undoButtonConfiguration: true,
                },
                permission: "publicProject",
                icon: { locator: "tag", color: "#2D72D2" },
              });
            },
            { functionsIrFile },
          ),
      );
      const [[actionRid, { actionType }]] = Object.entries(
        result.ontologyIr.ontology.actionTypes,
      );
      const { displayMetadata } = actionType.metadata;
      expect(actionType.metadata.isolationSettings).toEqual({
        isolationMode: { type: "snapshotIsolation", snapshotIsolation: {} },
        retrySettings: { type: "default", default: {} },
      });
      expect(displayMetadata.configuration).toMatchObject({
        defaultLayout: "TABLE",
        enableLayoutUserSwitch: true,
      });
      expect(displayMetadata.icon).toEqual({
        type: "blueprint",
        blueprint: { locator: "tag", color: "#2D72D2" },
      });
      expect(displayMetadata.successMessage).toEqual([
        { type: "message", message: "Tags updated" },
      ]);
      expect(displayMetadata.undoButtonConfiguration).toBe(true);
      expect(
        result.ontologyIr.ontology.blockPermissionInformation?.actionTypes[
          actionRid
        ],
      ).toMatchInlineSnapshot(`
        {
          "restrictionStatus": {
            "hasRolesApplied": true,
            "ontologyPackageRid": null,
            "publicProject": true,
          },
        }
      `);
    });
  });

  describe("Function-backed action input configuration", () => {
    const defineTaggedObject = () =>
      defineObject({
        apiName: "TaggedObject",
        displayName: "Tagged object",
        pluralDisplayName: "Tagged objects",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    const inputs: FunctionsIr["discoveredFunctions"][number]["inputs"] = [
      { name: "tag", dataType: { type: "string", string: {} } },
      { name: "note", dataType: { type: "string", string: {} } },
      { name: "editor", dataType: { type: "string", string: {} } },
    ];

    it("applies parameter, mapping, form and validation settings", async () => {
      const result = await withFunctionsIr(inputs, (functionsIrFile) =>
        defineTestOntology(
          () => {
            defineTaggedObject();
            defineFunctionBackedAction({
              functionApiName: "updateTags",
              parameterConfiguration: {
                tag: {
                  displayName: "Tag name",
                  description: "The tag to apply",
                  required: false,
                },
              },
              nonParameterMappings: { editor: { type: "currentUser" } },
              parameterOrdering: ["note", "tag"],
              sections: [
                { id: "details", displayName: "Details", parameters: ["tag"] },
              ],
              actionLevelValidation: [
                {
                  condition: {
                    type: "parameter",
                    parameterId: "tag",
                    matches: {
                      type: "staticValue",
                      staticValue: { type: "string", string: "valid" },
                    },
                  },
                  displayMetadata: {
                    failureMessage: "Tag must be valid",
                    typeClasses: [],
                  },
                },
              ],
            });
          },
          { functionsIrFile },
        ),
      );
      const [{ actionType }] = Object.values(
        result.ontologyIr.ontology.actionTypes,
      );
      const rule = actionType.actionTypeLogic.logic.rules[0];
      expect(
        rule.type === "functionRule" && rule.functionRule.functionInputValues,
      ).toEqual({
        tag: { type: "parameterId", parameterId: "tag" },
        note: { type: "parameterId", parameterId: "note" },
        editor: { type: "currentUser", currentUser: {} },
      });
      expect(Object.keys(actionType.metadata.parameters)).toEqual([
        "tag",
        "note",
      ]);
      expect(actionType.metadata.parameterOrdering).toEqual(["note", "tag"]);
      expect(actionType.metadata.parameters.tag.displayMetadata).toMatchObject({
        displayName: "Tag name",
        description: "The tag to apply",
      });
      expect(
        actionType.actionTypeLogic.validation.parameterValidations.tag
          .defaultValidation.validation.required,
      ).toEqual({ type: "notRequired", notRequired: {} });
      expect(Object.keys(actionType.metadata.sections)).toEqual(["details"]);
      expect(JSON.stringify(actionType.actionTypeLogic.validation)).toContain(
        "Tag must be valid",
      );
    });

    it("rejects settings for inputs the function does not have", async () => {
      await expect(
        withFunctionsIr(inputs, (functionsIrFile) =>
          defineTestOntology(
            () => {
              defineTaggedObject();
              defineFunctionBackedAction({
                functionApiName: "updateTags",
                parameterConfiguration: { missing: { displayName: "Missing" } },
              });
            },
            { functionsIrFile },
          ),
        ),
      ).rejects.toThrow(
        "missing, which is not an input of function updateTags",
      );
    });

    it("keeps generated validations for struct fields left out of the configuration", async () => {
      const result = await withFunctionsIr(
        [
          {
            name: "address",
            dataType: {
              type: "anonymousCustomType",
              anonymousCustomType: {
                fields: {
                  street: { type: "string", string: {} },
                  city: { type: "string", string: {} },
                },
              },
            },
          },
        ],
        (functionsIrFile) =>
          defineTestOntology(
            () => {
              defineTaggedObject();
              defineFunctionBackedAction({
                functionApiName: "updateTags",
                parameterConfiguration: {
                  address: {
                    structFieldValidations: {
                      street: { defaultVisibility: "hidden" },
                    },
                  },
                },
              });
            },
            { functionsIrFile },
          ),
      );
      const [{ actionType }] = Object.values(
        result.ontologyIr.ontology.actionTypes,
      );
      const fields =
        actionType.actionTypeLogic.validation.parameterValidations.address
          .structFieldValidations;
      expect(fields.street.defaultValidation).toMatchObject({
        display: { visibility: { type: "hidden", hidden: {} } },
        validation: { required: { type: "required", required: {} } },
      });
      expect(fields.city.defaultValidation.validation.required).toEqual({
        type: "required",
        required: {},
      });
    });

    it("rejects mappings that reference undefined parameters", async () => {
      await expect(
        withFunctionsIr(inputs, (functionsIrFile) =>
          defineTestOntology(
            () => {
              defineTaggedObject();
              defineFunctionBackedAction({
                functionApiName: "updateTags",
                nonParameterMappings: {
                  note: { type: "parameterId", parameterId: "missing" },
                },
              });
            },
            { functionsIrFile },
          ),
        ),
      ).rejects.toThrow(
        'Parameters ["missing"] were referenced but not defined',
      );
    });

    it("ignores input settings before functions are discovered", async () => {
      const result = await defineTestOntology(() => {
        defineTaggedObject();
        defineFunctionBackedAction({
          functionApiName: "updateTags",
          parameterConfiguration: { tag: { displayName: "Tag name" } },
          sections: [
            { id: "details", displayName: "Details", parameters: ["tag"] },
          ],
        });
      });
      expect(result.ontologyIr.ontology.actionTypes).toEqual({});
    });
  });

  describe("Empty backing Media Sets", () => {
    it("requires opted-in Media Sets to exist before reconciliation", async () => {
      const result = await defineTestOntology(() => {
        defineObject({
          apiName: "Document",
          displayName: "Document",
          pluralDisplayName: "Documents",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
            file: {
              type: "mediaReference",
              includeEmptyBackingMediaSet: true,
            },
          },
        });
      });

      const mediaSetName = "com.palantir.Document.file";
      const inputReadableId =
        ReadableIdGenerator.getForMediaSetView(mediaSetName);
      expect(result.backingMediaSetNames).toEqual([mediaSetName]);
      expect(result.shapes.inputShapes.get(inputReadableId)?.type).toBe(
        "filesDatasource",
      );
      expect(result.shapes.inputShapeMetadata.get(inputReadableId)).toEqual({
        isOptional: false,
        isAccessedInReconcile: true,
        reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      });

      const document = Object.values(result.ontologyIr.ontology.objectTypes)[0];
      const fileProperty = Object.values(
        document.objectType.propertyTypes,
      ).find((property) => property.apiName === "file");
      invariant(fileProperty != null, "File property is missing");
      expect(document.datasources[0]?.datasource).toMatchObject({
        type: "mediaSetView",
        mediaSetView: {
          properties: [fileProperty.rid],
          uploadProperties: [fileProperty.rid],
        },
      });
    });
  });

  describe("Markings", () => {
    it.each(["CBAC", "MANDATORY"] as const)(
      "registers the combined %s datasource marking group as a known identifier",
      async (markingType) => {
        const result = await defineTestOntology(() => {
          defineObject({
            apiName: "document",
            displayName: "Document",
            pluralDisplayName: "Documents",
            titlePropertyApiName: "id",
            primaryKeyPropertyApiName: "id",
            properties: {
              id: { type: "string" },
              maximumClassification: {
                type: {
                  type: "marking",
                  markingType,
                  markingInputGroupName: "classification",
                },
              },
              minimumClassification: {
                type: {
                  type: "marking",
                  markingType,
                  markingInputGroupName: "referenceClassification",
                },
              },
              // Sharing a group adds no second entry to the combined group.
              copiedClassification: {
                type: {
                  type: "marking",
                  markingType,
                  markingInputGroupName: "classification",
                },
              },
            },
          });
        });

        const combinedMarkingId = "classification/referenceClassification";
        expect(
          result.shapes.inputShapes.get(
            ReadableIdGenerator.getForMarking(combinedMarkingId, markingType),
          ),
        ).toMatchObject({
          type: "markings",
          markings: { stableId: combinedMarkingId },
        });
        expect(
          Object.values(result.ontologyIr.ontology.knownIdentifiers.markings),
        ).toEqual([[combinedMarkingId]]);
      },
    );

    describe("datasource markingConstraints allowEmptyMarkings", () => {
      function defineDocument(
        markingConstraints: ObjectTypeDatasourceMarkingConstraints | undefined,
        markingTypes: Array<"CBAC" | "MANDATORY"> = ["CBAC", "MANDATORY"],
      ) {
        return defineObject({
          apiName: "document",
          displayName: "Document",
          pluralDisplayName: "Documents",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
            ...(markingTypes.includes("CBAC") && {
              classification: {
                type: {
                  type: "marking",
                  markingType: "CBAC",
                  markingInputGroupName: "classificationGroup",
                },
              },
            }),
            ...(markingTypes.includes("MANDATORY") && {
              mandatory: {
                type: {
                  type: "marking",
                  markingType: "MANDATORY",
                  markingInputGroupName: "mandatoryGroup",
                },
              },
            }),
          },
          datasources: [{ type: "dataset", markingConstraints }],
        });
      }

      async function getDataSecurity(
        markingConstraints: ObjectTypeDatasourceMarkingConstraints | undefined,
      ) {
        const result = await defineTestOntology(() => {
          defineDocument(markingConstraints);
        });
        const document = Object.values(
          result.ontologyIr.ontology.objectTypes,
        )[0];
        const datasources = document.datasources;
        expect(datasources).toHaveLength(1);
        return datasources[0].dataSecurity;
      }

      it("emits allowEmptyMarkings on the mandatory constraint", async () => {
        expect(
          await getDataSecurity({ mandatory: { allowEmptyMarkings: true } }),
        ).toEqual({
          classificationConstraint: { markings: ["classificationGroup"] },
          markingConstraint: {
            markingIds: ["mandatoryGroup"],
            allowEmptyMarkings: true,
          },
        });
      });

      it("emits allowEmptyMarkings on the classification constraint", async () => {
        expect(
          await getDataSecurity({ cbac: { allowEmptyMarkings: true } }),
        ).toEqual({
          classificationConstraint: {
            markings: ["classificationGroup"],
            allowEmptyMarkings: true,
          },
          markingConstraint: { markingIds: ["mandatoryGroup"] },
        });
      });

      it("emits allowEmptyMarkings on both constraints independently", async () => {
        expect(
          await getDataSecurity({
            mandatory: { allowEmptyMarkings: true },
            cbac: { allowEmptyMarkings: false },
          }),
        ).toEqual({
          classificationConstraint: {
            markings: ["classificationGroup"],
            allowEmptyMarkings: false,
          },
          markingConstraint: {
            markingIds: ["mandatoryGroup"],
            allowEmptyMarkings: true,
          },
        });
      });

      it("emits an explicit false", async () => {
        const dataSecurity = await getDataSecurity({
          mandatory: { allowEmptyMarkings: false },
          cbac: { allowEmptyMarkings: false },
        });
        expect(dataSecurity?.markingConstraint).toHaveProperty(
          "allowEmptyMarkings",
          false,
        );
        expect(dataSecurity?.classificationConstraint).toHaveProperty(
          "allowEmptyMarkings",
          false,
        );
      });

      it.each([
        ["no markingConstraints", undefined],
        ["empty markingConstraints", {}],
        ["empty constraint settings", { mandatory: {}, cbac: {} }],
      ])("leaves allowEmptyMarkings unset with %s", async (_, input) => {
        const dataSecurity = await getDataSecurity(input);
        expect(dataSecurity).toEqual({
          classificationConstraint: { markings: ["classificationGroup"] },
          markingConstraint: { markingIds: ["mandatoryGroup"] },
        });
        expect(
          dataSecurity?.markingConstraint?.allowEmptyMarkings,
        ).toBeUndefined();
        expect(
          dataSecurity?.classificationConstraint?.allowEmptyMarkings,
        ).toBeUndefined();
      });

      it("throws when markingConstraints.mandatory is set without a MANDATORY marking property", async () => {
        await defineTestOntology(() => {
          expect(() =>
            defineDocument({ mandatory: { allowEmptyMarkings: true } }, [
              "CBAC",
            ]),
          ).toThrowErrorMatchingInlineSnapshot(
            `[MakerValidationError: [validation_error] Object "document" sets datasource markingConstraints.mandatory but has no MANDATORY marking property. Add a MANDATORY marking property or remove markingConstraints.mandatory.]`,
          );
        });
      });

      it("throws when markingConstraints.cbac is set without a CBAC marking property", async () => {
        await defineTestOntology(() => {
          expect(() =>
            defineDocument({ cbac: { allowEmptyMarkings: true } }, [
              "MANDATORY",
            ]),
          ).toThrowErrorMatchingInlineSnapshot(
            `[MakerValidationError: [validation_error] Object "document" sets datasource markingConstraints.cbac but has no CBAC marking property. Add a CBAC marking property or remove markingConstraints.cbac.]`,
          );
        });
      });
    });
  });

  describe("Security group dependencies", () => {
    const groupId = "00000000-0000-0000-0000-000000000001";
    const otherGroupId = "00000000-0000-0000-0000-000000000002";
    const userGroups: SecurityGroupComparisonValue = {
      type: "userProperty",
      userProperty: { type: "groupIds", groupIds: {} },
    };
    const groupConstant: SecurityGroupComparisonValue = {
      type: "constant",
      constant: { type: "strings", strings: [groupId, otherGroupId] },
    };
    const scalarConstant: SecurityGroupComparisonValue = {
      type: "constant",
      constant: { type: "string", string: groupId },
    };

    function comparison(
      left: SecurityGroupComparisonValue,
      right: SecurityGroupComparisonValue,
    ): OntologyIrSecurityGroupGranularCondition {
      return {
        type: "comparison",
        comparison: { operator: "INTERSECTS", left, right },
      };
    }

    const rawCondition = comparison(userGroups, groupConstant);
    const cases: Array<{
      name: string;
      condition: SecurityConditionDefinition;
      groups: string[];
    }> = [
      {
        name: "shorthand",
        condition: { type: "group", name: groupId },
        groups: [groupId],
      },
      {
        name: "string set",
        condition: rawCondition,
        groups: [groupId, otherGroupId],
      },
      {
        name: "scalar",
        condition: comparison(userGroups, scalarConstant),
        groups: [groupId],
      },
      {
        name: "reversed string set",
        condition: comparison(groupConstant, userGroups),
        groups: [groupId, otherGroupId],
      },
      {
        name: "reversed scalar",
        condition: comparison(scalarConstant, userGroups),
        groups: [groupId],
      },
      {
        name: "nested conditions",
        condition: {
          type: "and",
          and: {
            conditions: [
              {
                type: "not",
                not: {
                  condition: { type: "or", or: { conditions: [rawCondition] } },
                },
              },
            ],
          },
        },
        groups: [groupId, otherGroupId],
      },
      {
        name: "authored union containing raw comparisons",
        condition: { type: "or", conditions: [rawCondition, rawCondition] },
        groups: [groupId, otherGroupId],
      },
      {
        name: "non-group constant",
        condition: comparison(
          { type: "property", property: "private" },
          scalarConstant,
        ),
        groups: [],
      },
      {
        name: "user ID constant",
        condition: comparison(
          {
            type: "userProperty",
            userProperty: { type: "userId", userId: {} },
          },
          scalarConstant,
        ),
        groups: [],
      },
    ];

    describe.each(["object", "property"] as const)("%s policy", (placement) => {
      function compilePolicy(granularPolicy: SecurityConditionDefinition) {
        return defineTestOntology(() => {
          defineObject({
            apiName: "document",
            displayName: "Document",
            pluralDisplayName: "Documents",
            titlePropertyApiName: "id",
            primaryKeyPropertyApiName: "id",
            properties: { id: { type: "string" }, private: { type: "string" } },
            datasources: [
              {
                type: "dataset",
                objectSecurityPolicy:
                  placement === "object"
                    ? { name: "restricted", granularPolicy }
                    : undefined,
                propertySecurityGroups:
                  placement === "property"
                    ? [
                        {
                          name: "restricted",
                          properties: ["private"],
                          granularPolicy,
                        },
                      ]
                    : undefined,
              },
            ],
          });
        });
      }

      it.each(cases)(
        "packages group dependencies for $name",
        async ({ condition, groups }) => {
          const result = await compilePolicy(condition);
          expect(
            Object.keys(result.ontologyIr.ontology.knownIdentifiers.groupIds),
          ).toEqual(groups);
          const groupInputs = [...result.shapes.inputShapes.entries()].filter(
            ([, shape]) => shape.type === "multipassGroup",
          );
          expect(groupInputs.map(([readableId]) => readableId)).toEqual(
            groups.map((id) => `group-${id}`),
          );
          expect(
            Object.values(result.ontologyIr.ontology.knownIdentifiers.groupIds),
          ).toEqual(groups.map(() => expect.any(String)));
        },
      );

      it("packages equivalent shorthand and raw policies identically", async () => {
        const shorthand = await compilePolicy({ type: "group", name: groupId });
        const raw = await compilePolicy(
          comparison(userGroups, {
            type: "constant",
            constant: { type: "strings", strings: [groupId] },
          }),
        );
        expect(raw.ontologyIr).toStrictEqual(shorthand.ontologyIr);
        expect(raw.shapes).toStrictEqual(shorthand.shapes);
      });
    });
  });

  describe("Dependencies", () => {
    it("writes dependencies to the configured file", async () => {
      const outputDir = fs.mkdtempSync(
        path.join(os.tmpdir(), "maker-experimental-dependencies-"),
      );
      const dependencyFile = path.join(outputDir, "dependencies.json");

      try {
        await defineTestOntology(
          () => {
            addDependency("com.palantir", fileURLToPath(import.meta.url));
          },
          { dependencyFile },
        );

        const packageJson = JSON.parse(
          fs.readFileSync(
            new URL("../../package.json", import.meta.url),
            "utf8",
          ),
        );
        expect(JSON.parse(fs.readFileSync(dependencyFile, "utf8"))).toEqual({
          "com.palantir": packageJson.version,
        });
      } finally {
        fs.rmSync(outputDir, { recursive: true, force: true });
      }
    });
  });

  describe("Imports", () => {
    it("Imported object types as action parameters are properly defined", () => {
      const importedObject = importTestObject({
        apiName: "myImport",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
        },
      });
      const foo = defineObject({
        apiName: "foo",
        displayName: "Foo",
        pluralDisplayName: "Foos",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: {
          id: { type: "string" },
          date: { type: "date" },
          team: { type: "string" },
        },
      });
      defineCreateObjectAction({
        objectType: foo,
        parameterOrdering: ["ref", "team", "id", "date"],
        parameterConfiguration: {
          ref: {
            customParameterType: {
              type: "objectReference",
              objectReference: {
                objectTypeId: importedObject.apiName,
              },
            },
          },
          team: {
            defaultValue: {
              type: "objectParameterPropertyValue",
              objectParameterPropertyValue: {
                parameterId: "ref",
                propertyTypeId: "foo",
              },
            },
          },
        },
      });
      expect(dumpOntologyFullMetadata().ontology).toMatchSnapshot();
      expect(dumpOntologyFullMetadata().importedOntology).toMatchSnapshot();
    });
  });

  it("writes configurable descriptions to V2 block data", async () => {
    const result = await defineTestOntology(() => {
      importTestObject({
        apiName: "importedEmployee",
        displayName: "Imported Employee",
        description: "An employee supplied by another ontology",
        properties: {
          id: {
            type: "string",
            displayName: "Employee ID",
            description: "The imported employee identifier",
          },
        },
      });

      const department = defineObject({
        apiName: "department",
        displayName: "Department",
        pluralDisplayName: "Departments",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
      const employee = defineObject({
        apiName: "employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: {
          id: { type: "string" },
          departmentId: { type: "string" },
        },
      });

      defineLink({
        apiName: "department-employees",
        description: "Employees belonging to a department",
        one: {
          object: department,
          metadata: { apiName: "department" },
        },
        toMany: {
          object: employee,
          metadata: { apiName: "employees" },
        },
        manyForeignKeyProperty: "departmentId",
      });
      defineCreateObjectAction({
        objectType: employee,
        description: "Create an employee",
      });
    });

    const link = Object.values(result.ontologyIr.ontology.linkTypes)[0];
    expect(link.linkType.description).toBe(
      "Employees belonging to a department",
    );

    const action = Object.values(result.ontologyIr.ontology.actionTypes)[0];
    expect(action.actionType.metadata.displayMetadata.description).toBe(
      "Create an employee",
    );

    const importedObject = Object.values(
      result.ontologyIr.importedOntology.objectTypes,
    )[0].objectType;
    expect(importedObject.displayMetadata.description).toBe(
      "An employee supplied by another ontology",
    );
    expect(
      Object.values(importedObject.propertyTypes)[0].displayMetadata
        .description,
    ).toBe("The imported employee identifier");
  });

  it("materializes value type references in struct field constraints", async () => {
    const result = await defineTestOntology(() => {
      const classification = defineValueType({
        apiName: "classification",
        displayName: "Classification",
        type: { type: "string" },
        version: "1.0.0",
      });

      defineValueType({
        apiName: "classifiedRecord",
        displayName: "Classified Record",
        type: {
          type: {
            type: "struct",
            fields: [{ identifier: "classification", baseType: "string" }],
          },
          constraints: [
            {
              constraint: {
                elementConstraints: { classification },
              },
            },
          ],
        },
        version: "1.0.0",
      });
    });

    const classifiedRecord = result.ontologyIr.valueTypes.find(
      ({ blockData }) => blockData.metadata.apiName === "classifiedRecord",
    );
    const constraint =
      classifiedRecord?.blockData.versions[0].constraints[0]?.constraint
        .constraint;
    invariant(
      constraint?.type === "structV2",
      "Struct value type constraint is missing",
    );

    expect(constraint.structV2.elementConstraints.classification).toEqual({
      rid: expect.any(String),
      versionId: expect.any(String),
    });

    expect(classifiedRecord?.dependencies).toMatchObject([
      {
        reference: constraint.structV2.elementConstraints.classification,
        target: { apiName: "classification", version: "1.0.0" },
        baseType: { type: "string" },
      },
    ]);
  });

  it("materializes value type references in array struct constraints", async () => {
    const result = await defineTestOntology(() => {
      const classification = defineValueType({
        apiName: "classification",
        displayName: "Classification",
        type: { type: "string" },
        version: "1.0.0",
      });

      defineValueType({
        apiName: "classifiedRecords",
        displayName: "Classified Records",
        type: {
          type: {
            type: "array",
            elementType: {
              type: "struct",
              fields: [{ identifier: "classification", baseType: "string" }],
            },
          },
          constraints: [
            {
              constraint: {
                size: undefined,
                elementsUnique: undefined,
                elementsConstraint: {
                  type: "structV2",
                  structV2: {
                    elementConstraints: { classification },
                  },
                },
              },
            },
          ],
        },
        version: "1.0.0",
      });
    });

    const classifiedRecords = result.ontologyIr.valueTypes.find(
      ({ blockData }) => blockData.metadata.apiName === "classifiedRecords",
    );
    const constraint =
      classifiedRecords?.blockData.versions[0].constraints[0]?.constraint
        .constraint;
    invariant(
      constraint?.type === "array" &&
        constraint.array.elementsConstraint?.type === "structV2",
      "Array struct value type constraint is missing",
    );

    expect(
      constraint.array.elementsConstraint.structV2.elementConstraints
        .classification,
    ).toEqual({
      rid: expect.any(String),
      versionId: expect.any(String),
    });
  });

  it.each([undefined, "123e4567-e89b-12d3-a456-426614174000"])(
    "materializes consumed value type identities with randomness key %s",
    async (randomnessKey) => {
      const result = await defineTestOntology(
        () => {
          const classification = defineValueType({
            apiName: "classification",
            displayName: "Classification",
            type: { type: "string" },
            version: "1.0.0",
          });

          defineObject({
            apiName: "classifiedObject",
            displayName: "Classified Object",
            pluralDisplayName: "Classified Objects",
            titlePropertyApiName: "id",
            primaryKeyPropertyApiName: "id",
            properties: {
              id: { type: "string" },
              classification: {
                type: "string",
                valueType: classification,
              },
            },
          });
        },
        { randomnessKey },
      );

      const objectType = Object.values(
        result.ontologyIr.ontology.objectTypes,
      )[0].objectType;
      const classificationProperty = Object.values(
        objectType.propertyTypes,
      ).find((property) => property.apiName === "classification");
      invariant(
        classificationProperty?.valueType != null,
        "Classification value type reference is missing",
      );
      const { rid, versionId } = classificationProperty.valueType;
      const internalId =
        result.ontologyIr.ontology.knownIdentifiers.valueTypes[rid]?.[
          versionId
        ];
      const consumedId = ReadableIdGenerator.getForConsumedValueType(
        "classification",
        "1.0.0",
      );

      expect(internalId).toBeDefined();
      expect(result.blockDataAddOn.idToBlockShapeId[consumedId]).toBe(
        internalId,
      );
    },
  );

  it("preserves required nullability for value-typed object properties", async () => {
    const result = await defineTestOntology(() => {
      const classification = defineValueType({
        apiName: "classification",
        displayName: "Classification",
        type: { type: "string" },
        version: "1.0.0",
      });

      defineObject({
        apiName: "classifiedObject",
        displayName: "Classified Object",
        pluralDisplayName: "Classified Objects",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: {
          id: { type: "string" },
          classification: {
            type: "string",
            valueType: classification,
            nullability: {
              noNulls: true,
              noEmptyCollections: true,
            },
          },
        },
      });
    });

    const objectType = Object.values(result.ontologyIr.ontology.objectTypes)[0]
      .objectType;
    const classification = Object.values(objectType.propertyTypes).find(
      (property) => property.apiName === "classification",
    );

    expect(classification?.dataConstraints).toEqual({
      propertyTypeConstraints: [],
      nullability: undefined,
      nullabilityV2: {
        noNulls: true,
        noEmptyCollections: true,
      },
    });
  });

  describe("defineOntologyV2 import shapes", () => {
    type ImportedInterface =
      ExternalImportedOntologyMetadata["interfaceTypes"][string];

    function createImportedInterfaceMetadata(
      interfaceType: Pick<ImportedInterface, "apiName" | "rid" | "displayName">,
      properties: Record<string, "inline" | "shared"> = {},
    ): ExternalImportedOntologyMetadata {
      const propertiesV2: ImportedInterface["propertiesV2"] = {};
      const allPropertiesV2: ImportedInterface["allPropertiesV2"] = {};
      for (const [apiName, kind] of Object.entries(properties)) {
        const id = withoutNamespace(apiName);
        const property = {
          apiName,
          displayName: id,
          dataType: { type: "string" } as const,
        };
        allPropertiesV2[apiName] = {
          ...property,
          rid: `ri.ontology.main.interface-property.${id}`,
          requireImplementation: true,
        };
        propertiesV2[apiName] =
          kind === "shared"
            ? {
                ...property,
                type: "interfaceSharedPropertyType",
                rid: `ri.ontology.main.shared-property.${id}`,
                required: true,
                typeClasses: [],
              }
            : {
                ...allPropertiesV2[apiName],
                type: "interfaceDefinedPropertyType",
                typeClasses: [],
              };
      }
      return {
        ontology: {
          apiName: "source",
          defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000001",
          displayName: "Source",
          description: "",
          rid: "ri.ontology.main.ontology.source",
        },
        interfaceTypes: {
          [interfaceType.apiName]: {
            ...interfaceType,
            allExtendsInterfaces: [],
            extendsInterfaces: [],
            implementedByObjectTypes: [],
            allLinks: {},
            links: {},
            allProperties: {},
            properties: {},
            allPropertiesV2,
            propertiesV2,
          },
        },
        objectTypes: {},
        actionTypes: {},
        actionTypesFullMetadata: {},
        queryTypes: {},
        sharedPropertyTypes: {},
        valueTypes: {},
      };
    }

    it("generates input shapes for imported object types", async () => {
      const result = await defineTestOntology(() => {
        importTestObject({
          apiName: "importedFoo",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
          },
        });
        defineObject({
          apiName: "localBar",
          displayName: "Local Bar",
          pluralDisplayName: "Local Bars",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
          },
        });
      });

      // Imported object should have an input shape
      const objectInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "objectType");
      expect(objectInputShapes).toHaveLength(1);
      expect(objectInputShapes[0][1]).toMatchObject({
        type: "objectType",
        objectType: {
          about: { fallbackTitle: "ImportedFoo" },
          editsSupport: "ANY",
          objectsBackendVersion: "V2",
        },
      });

      // Imported object properties should have input shapes
      const propertyInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(
        ([key, shape]) =>
          shape.type === "property" && key.includes("importedFoo"),
      );
      expect(propertyInputShapes).toHaveLength(2);
      expect(result.importedInputPresets).toEqual(
        new Map([
          ["object-type-importedFoo", apiNamePreset("importedFoo")],
          ["importedFoo-property-type-id", apiNamePreset("id")],
          ["importedFoo-property-type-name", apiNamePreset("name")],
        ]),
      );

      // Local object should have an output shape, not input
      const objectOutputShapes = Array.from(
        result.shapes.outputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "objectType");
      expect(objectOutputShapes.length).toBeGreaterThanOrEqual(1);
    });

    it("preserves marking and struct properties from external imported metadata", async () => {
      const externalImportedMetadata = {
        actionTypes: {},
        interfaceTypes: {},
        objectTypes: {
          TestObject: {
            implementsInterfaces: [],
            implementsInterfaces2: {},
            linkTypes: [],
            objectType: {
              apiName: "TestObject",
              description: "",
              displayName: "Test Object",
              icon: { type: "blueprint", color: "#4C90F0", name: "cube" },
              pluralDisplayName: "Test Objects",
              primaryKey: "id",
              properties: {
                id: {
                  dataType: { type: "string" },
                  displayName: "Id",
                  rid: "ri.ontology.main.property.00000000-0000-0000-0000-000000000003",
                  status: { type: "experimental" },
                  typeClasses: [],
                  visibility: "NORMAL",
                },
                value: {
                  dataType: { type: "marking", markingType: "CBAC" },
                  displayName: "Value",
                  rid: "ri.ontology.main.property.00000000-0000-0000-0000-000000000004",
                  status: { type: "experimental" },
                  typeClasses: [],
                  visibility: "NORMAL",
                },
                details: {
                  dataType: {
                    type: "struct",
                    structFieldTypes: [
                      {
                        apiName: "name",
                        dataType: { type: "string" },
                        rid: "ri.ontology.main.struct-field.00000000-0000-0000-0000-000000000005",
                        typeClasses: [],
                      },
                      {
                        apiName: "count",
                        dataType: { type: "integer" },
                        rid: "ri.ontology.main.struct-field.00000000-0000-0000-0000-000000000006",
                        typeClasses: [],
                      },
                    ],
                  },
                  displayName: "Details",
                  rid: "ri.ontology.main.property.00000000-0000-0000-0000-000000000007",
                  status: { type: "experimental" },
                  typeClasses: [],
                  visibility: "NORMAL",
                },
              },
              rid: "ri.ontology.main.object-type.00000000-0000-0000-0000-000000000002",
              status: "EXPERIMENTAL",
              titleProperty: "id",
              visibility: "NORMAL",
            },
            sharedPropertyTypeMapping: {},
          },
        },
        ontology: {
          apiName: "test",
          description: "",
          displayName: "Test",
          rid: "ri.ontology.main.ontology.test",
        },
        queryTypes: {},
        sharedPropertyTypes: {},
        valueTypes: {},
      } as unknown as ExternalImportedOntologyMetadata;

      const result = await defineTestOntology(() => {}, {
        randomnessKey: "00000000-0000-0000-0000-00000000002a",
        externalImportedMetadata,
      });

      const objectReadableId =
        ReadableIdGenerator.getForObjectType("TestObject");
      const idReadableId = ReadableIdGenerator.getForObjectProperty(
        "TestObject",
        "id",
      );
      const valueReadableId = ReadableIdGenerator.getForObjectProperty(
        "TestObject",
        "value",
      );
      const detailsReadableId = ReadableIdGenerator.getForObjectProperty(
        "TestObject",
        "details",
      );
      expect(result.shapes.inputShapes.get(idReadableId)).toMatchObject({
        type: "property",
        property: {
          type: {
            type: "objectPropertyType",
            objectPropertyType: {
              type: "primitive",
              primitive: { type: "stringType" },
            },
          },
        },
      });
      expect
        .soft(result.shapes.inputShapes.get(valueReadableId))
        .toMatchObject({
          type: "property",
          property: {
            about: { fallbackTitle: "Value" },
            type: {
              type: "objectPropertyType",
              objectPropertyType: {
                type: "primitive",
                primitive: { type: "markingType" },
              },
            },
          },
        });
      expect
        .soft(result.shapes.inputShapes.get(detailsReadableId))
        .toMatchObject({
          type: "property",
          property: {
            about: { fallbackTitle: "Details" },
            type: {
              type: "objectPropertyType",
              objectPropertyType: {
                type: "primitive",
                primitive: {
                  type: "structType",
                  structType: {
                    structFieldTypes: [
                      {
                        type: "primitive",
                        primitive: { type: "stringType" },
                      },
                      {
                        type: "primitive",
                        primitive: { type: "integerType" },
                      },
                    ],
                  },
                },
              },
            },
          },
        });
      expect
        .soft(result.shapes.inputShapes.get(objectReadableId))
        .toMatchObject({
          type: "objectType",
          objectType: {
            propertyTypes: [
              "824f0620-f826-372b-aedb-201a0482f3b0",
              "22a321b3-ab42-35bc-917c-e64a9982f7d9",
              "55039f50-087f-3feb-a44b-4da71c530dd7",
            ],
          },
        });

      expect(result.importedInputPresets.get(valueReadableId)).toEqual(
        apiNamePreset("value"),
      );
      expect(result.shapes.inputShapeMetadata.has(valueReadableId)).toBe(true);
      expect(result.blockDataAddOn.idToBlockShapeId).toMatchObject({
        [objectReadableId]: "2208f50a-baaf-39f6-b054-bf332136365e",
        [idReadableId]: "824f0620-f826-372b-aedb-201a0482f3b0",
        [valueReadableId]: "22a321b3-ab42-35bc-917c-e64a9982f7d9",
        [detailsReadableId]: "55039f50-087f-3feb-a44b-4da71c530dd7",
      });
    });

    it("uses resolved presets for externally imported parent shapes", async () => {
      const objectTypeRid = "ri.ontology.main.object-type.imported-foo";
      const propertyTypeRid = "ri.ontology.main.property.imported-foo-name";
      const actionTypeRid = "ri.ontology.main.action-type.imported-action";
      const interfaceTypeRid =
        "ri.ontology.main.interface-type.imported-interface";
      const sharedPropertyTypeRid =
        "ri.ontology.main.shared-property-type.imported-name";
      const ontologyRid = "ri.ontology.main.ontology.source";
      const objectTypeId = "source-object-type-id";
      const actionTypeVersion = "7";
      const externalImportedMetadata = {
        ...createImportedInterfaceMetadata({
          apiName: "importedInterface",
          displayName: "Imported Interface",
          rid: interfaceTypeRid,
        }),
        actionTypes: {
          importedAction: {
            apiName: "importedAction",
            description: "",
            displayName: "Imported Action",
            operations: [],
            parameters: {},
            rid: actionTypeRid,
            status: "ACTIVE",
          },
        },
        objectTypes: {
          importedFoo: {
            implementsInterfaces: [],
            implementsInterfaces2: {},
            linkTypes: [],
            objectType: {
              apiName: "importedFoo",
              description: "",
              displayName: "Imported Foo",
              icon: { type: "blueprint", color: "#4C90F0", name: "cube" },
              pluralDisplayName: "Imported Foos",
              primaryKey: "name",
              properties: {
                name: {
                  dataType: { type: "string" },
                  displayName: "Name",
                  rid: propertyTypeRid,
                  status: { type: "experimental" },
                  typeClasses: [],
                  visibility: "NORMAL",
                },
              },
              rid: objectTypeRid,
              status: "EXPERIMENTAL",
              titleProperty: "name",
              visibility: "NORMAL",
            },
            sharedPropertyTypeMapping: {},
          },
        },
        sharedPropertyTypes: {
          importedName: {
            apiName: "importedName",
            dataType: { type: "string" },
            displayName: "Imported Name",
            rid: sharedPropertyTypeRid,
            typeClasses: [],
          },
        },
        actionTypeVersionsByRid: {
          [actionTypeRid]: actionTypeVersion,
        },
        objectTypeIdsByRid: { [objectTypeRid]: objectTypeId },
        resolvedShapePresetEntityRids: [
          objectTypeRid,
          actionTypeRid,
          interfaceTypeRid,
          sharedPropertyTypeRid,
        ],
      } as unknown as ExternalImportedOntologyMetadata;
      const result = await defineTestOntology(() => {}, {
        externalImportedMetadata,
      });

      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForObjectType("importedFoo"),
        ),
      ).toEqual(
        resolvedShapePreset({
          type: "objectType",
          objectType: {
            apiName: "importedFoo",
            id: objectTypeId,
            ontologyRid,
            rid: objectTypeRid,
          },
        }),
      );
      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForObjectProperty("importedFoo", "name"),
        ),
      ).toEqual(apiNamePreset("name"));
      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForInterface("importedInterface"),
        ),
      ).toEqual(
        resolvedShapePreset({
          type: "interfaceType",
          interfaceType: {
            apiName: "importedInterface",
            ontologyRid,
            rid: interfaceTypeRid,
          },
        }),
      );
      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForSpt("importedName"),
        ),
      ).toEqual(
        resolvedShapePreset({
          type: "sharedPropertyType",
          sharedPropertyType: {
            apiName: "importedName",
            ontologyRid,
            rid: sharedPropertyTypeRid,
            structFieldRids: {},
          },
        }),
      );
      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForActionType("importedAction"),
        ),
      ).toEqual(
        resolvedShapePreset({
          type: "action",
          action: {
            apiName: "importedAction",
            ontologyRid,
            parameters: {},
            rid: actionTypeRid,
            version: actionTypeVersion,
          },
        }),
      );

      const ineligibleResult = await defineTestOntology(() => {}, {
        externalImportedMetadata: {
          ...externalImportedMetadata,
          resolvedShapePresetEntityRids: [],
        },
      });
      for (const [readableId, apiName] of [
        [ReadableIdGenerator.getForObjectType("importedFoo"), "importedFoo"],
        [
          ReadableIdGenerator.getForInterface("importedInterface"),
          "importedInterface",
        ],
        [ReadableIdGenerator.getForSpt("importedName"), "importedName"],
        [
          ReadableIdGenerator.getForActionType("importedAction"),
          "importedAction",
        ],
      ] as const) {
        expect(ineligibleResult.importedInputPresets.get(readableId)).toEqual(
          apiNamePreset(apiName),
        );
      }

      const missingEnrichmentResult = await defineTestOntology(() => {}, {
        externalImportedMetadata: {
          ...externalImportedMetadata,
          actionTypeVersionsByRid: {},
          objectTypeIdsByRid: {},
        },
      });
      expect(
        missingEnrichmentResult.importedInputPresets.get(
          ReadableIdGenerator.getForObjectType("importedFoo"),
        ),
      ).toEqual(apiNamePreset("importedFoo"));
      expect(
        missingEnrichmentResult.importedInputPresets.get(
          ReadableIdGenerator.getForActionType("importedAction"),
        ),
      ).toEqual(apiNamePreset("importedAction"));
    });

    it("declares external imports in a shape spec by their source identities", async () => {
      const objectTypeRid = "ri.ontology.main.object-type.employee";
      const propertyTypeRid = "ri.ontology.main.property.employee-id";
      const interfaceTypeRid = "ri.ontology.main.interface-type.worker";
      const nameSptRid = "ri.ontology.main.shared-property-type.name";
      const levelSptRid = "ri.ontology.main.shared-property-type.level";
      const titlePropertyRid = "ri.ontology.main.interface-property-type.title";
      const managerLinkRid = "ri.ontology.main.interface-link-type.manager";
      const actionTypeRid = "ri.ontology.main.action-type.promote";
      const workerMetadata = createImportedInterfaceMetadata({
        apiName: "com.source.Worker",
        displayName: "Worker",
        rid: interfaceTypeRid,
      });
      const propertiesV2 = {
        "com.source.name": {
          type: "interfaceSharedPropertyType",
          apiName: "com.source.name",
          dataType: { type: "string" },
          displayName: "Name",
          required: true,
          rid: nameSptRid,
          typeClasses: [],
        },
        "com.source.title": {
          type: "interfaceDefinedPropertyType",
          apiName: "com.source.title",
          dataType: { type: "string" },
          displayName: "Title",
          requireImplementation: false,
          rid: titlePropertyRid,
          typeClasses: [],
        },
      };
      const links = {
        manager: {
          apiName: "manager",
          cardinality: "ONE",
          displayName: "Manager",
          linkedEntityApiName: {
            type: "interfaceTypeApiName",
            apiName: "com.source.Worker",
          },
          required: false,
          rid: managerLinkRid,
        },
      };
      const externalImportedMetadata = {
        ...workerMetadata,
        interfaceTypes: {
          "com.source.Worker": {
            ...workerMetadata.interfaceTypes["com.source.Worker"],
            allLinks: links,
            allPropertiesV2: propertiesV2,
            links,
            propertiesV2,
          },
        },
        actionTypes: {
          "com.source.promote": {
            apiName: "com.source.promote",
            description: "",
            displayName: "Promote",
            operations: [],
            parameters: {
              employee: {
                dataType: { type: "string" },
                displayName: "Employee",
                required: true,
                typeClasses: [],
              },
            },
            rid: actionTypeRid,
            status: "ACTIVE",
          },
        },
        objectTypes: {
          "com.source.Employee": {
            implementsInterfaces: [],
            implementsInterfaces2: {},
            linkTypes: [],
            objectType: {
              apiName: "com.source.Employee",
              description: "",
              displayName: "Employee",
              icon: { type: "blueprint", color: "#4C90F0", name: "cube" },
              pluralDisplayName: "Employees",
              primaryKey: "employeeId",
              properties: {
                employeeId: {
                  dataType: { type: "string" },
                  displayName: "Employee ID",
                  rid: propertyTypeRid,
                  status: { type: "experimental" },
                  typeClasses: [],
                  visibility: "NORMAL",
                },
              },
              rid: objectTypeRid,
              status: "EXPERIMENTAL",
              titleProperty: "employeeId",
              visibility: "NORMAL",
            },
            sharedPropertyTypeMapping: {},
          },
        },
        sharedPropertyTypes: {
          "com.source.level": {
            apiName: "com.source.level",
            dataType: { type: "string" },
            displayName: "Level",
            rid: levelSptRid,
            typeClasses: [],
          },
        },
      } as unknown as ExternalImportedOntologyMetadata;
      // As-code imports install with the block set, so they keep their input shapes.
      const body = () => {
        importTestObject({
          apiName: "external.Office",
          properties: { id: { type: "string" } },
        });
      };

      const legacy = await defineTestOntology(body, {
        externalImportedMetadata,
      });
      const result = await defineTestOntology(body, {
        externalImportedMetadata,
        packagingOptions: { isImportsV1: true },
      });

      const { importedOntology } = result.ontologyIr;
      expect(
        importedOntology.objectTypes[objectTypeRid].objectType.apiName,
      ).toBe("com.source.Employee");
      expect(Object.keys(importedOntology.actionTypes)).toEqual([
        actionTypeRid,
      ]);
      expect(Object.keys(importedOntology.sharedPropertyTypes)).toEqual([
        levelSptRid,
      ]);
      expect(
        importedOntology.interfaceTypes[interfaceTypeRid].interfaceType,
      ).toMatchObject({
        rid: interfaceTypeRid,
        propertiesV2: {
          [nameSptRid]: { sharedPropertyType: { rid: nameSptRid } },
        },
      });

      const objectId = ReadableIdGenerator.getForObjectType(
        "com.source.Employee",
      );
      const objectIdentifier = { type: "rid", rid: objectTypeRid };
      const interfaceIdentifier = { type: "rid", rid: interfaceTypeRid };
      const actionIdentifier = {
        type: "ridWithoutNestedParameters",
        ridWithoutNestedParameters: actionTypeRid,
      };
      const titleId = Array.from(legacy.shapes.inputShapes).find(
        ([, shape]) => shape.type === "interfacePropertyType",
      )?.[0];
      invariant(titleId !== undefined, "Expected the interface-defined input");
      const expectedInputs = {
        [objectId]: {
          type: "objectType",
          objectType: {
            identifier: objectIdentifier,
            editsSupport: "ANY",
            objectsBackendVersion: "V2",
          },
        },
        [ReadableIdGenerator.getForObjectProperty(
          "com.source.Employee",
          "employeeId",
        )]: {
          type: "property",
          property: {
            type: "propertyAndObject",
            propertyAndObject: {
              objectTypeIdentifier: objectIdentifier,
              propertyKey: { type: "rid", rid: propertyTypeRid },
            },
          },
        },
        [ReadableIdGenerator.getForInterface("com.source.Worker")]: {
          type: "interfaceType",
          interfaceType: interfaceIdentifier,
        },
        [ReadableIdGenerator.getForSpt("com.source.name")]: {
          type: "sharedPropertyType",
          sharedPropertyType: { type: "rid", rid: nameSptRid },
        },
        [ReadableIdGenerator.getForSpt("com.source.level")]: {
          type: "sharedPropertyType",
          sharedPropertyType: { type: "rid", rid: levelSptRid },
        },
        [titleId]: {
          type: "interfacePropertyType",
          interfacePropertyType: {
            interfacePropertyTypeKey: titlePropertyRid,
            interfaceTypeIdentifier: interfaceIdentifier,
          },
        },
        [ReadableIdGenerator.getForInterfaceLinkType(
          "com.source.Worker",
          "manager",
        )]: {
          type: "interfaceLinkType",
          interfaceLinkType: {
            interfaceLinkTypeKey: managerLinkRid,
            interfaceTypeIdentifier: interfaceIdentifier,
          },
        },
        [ReadableIdGenerator.getForActionType("com.source.promote")]: {
          type: "action",
          action: actionIdentifier,
        },
        [ReadableIdGenerator.getForParameter("com.source.promote", "employee")]:
          {
            type: "actionParameter",
            actionParameter: {
              type: "parameterAndAction",
              parameterAndAction: {
                actionTypeIdentifier: actionIdentifier,
                parameterKey: { type: "id", id: "employee" },
              },
            },
          },
      };
      const specIds = Object.keys(expectedInputs) as ReadableId[];
      expect(Object.fromEntries(result.shapeSpec!.inputs)).toEqual(
        expectedInputs,
      );
      expect(
        getExternalRecommendations({
          importedOntology: result.ontologyIr.importedOntology,
          producedValueTypes: [],
          importedTypes: result.importedTypes,
          inputShapes: result.shapes.inputShapes,
          importedProductMetadata: result.importedProductMetadata,
          shapeSpec: result.shapeSpec,
        }).flatMap((recommendation) => recommendation.mappings),
      ).toContainEqual({
        targetInputReadableId: ReadableIdGenerator.getForInterfaceLinkType(
          "com.source.Worker",
          "manager",
        ),
        upstreamOutputReadableId: ReadableIdGenerator.getForInterfaceLinkType(
          "com.source.Worker",
          "manager",
        ),
      });
      // Spec inputs replace the input shapes that would otherwise describe them.
      expect(
        specIds.filter((id) => !legacy.shapes.inputShapes.has(id)),
      ).toEqual([]);
      const legacyMetadata = specIds.flatMap((id) => {
        const metadata = legacy.shapes.inputShapeMetadata.get(id);
        return metadata ? [[id, metadata] as const] : [];
      });
      expect(legacyMetadata).not.toEqual([]);
      expect(Object.fromEntries(result.shapeSpec!.inputShapeMetadata)).toEqual(
        Object.fromEntries(legacyMetadata),
      );
      for (const id of specIds) {
        expect(result.shapes.inputShapes.has(id)).toBe(false);
        expect(result.shapes.inputShapeMetadata.has(id)).toBe(false);
        expect(result.importedInputPresets.has(id)).toBe(false);
        expect(result.blockDataAddOn.idToBlockShapeId[id]).toBe(
          legacy.blockDataAddOn.idToBlockShapeId[id],
        );
      }
      expect(Array.from(result.shapes.inputShapes.keys()).sort()).toEqual(
        Array.from(legacy.shapes.inputShapes.keys())
          .filter((id) => !specIds.includes(id))
          .sort(),
      );
      expect(
        result.shapes.inputShapes.has(
          ReadableIdGenerator.getForObjectType("external.Office"),
        ),
      ).toBe(true);
      expect(legacy.shapeSpec).toBeUndefined();
    });

    it.each(["unreferenced", "linked"] as const)(
      "preserves identifiers for %s imported objects",
      async (reference) => {
        const result = await defineTestOntology(() => {
          for (const apiName of ["external.Employee", "external.Office"]) {
            importTestObject({
              apiName,
              properties: {
                id: { type: "string" },
                name: { type: "string" },
              },
            });
          }

          if (reference === "linked") {
            const team = defineObject({
              apiName: "team",
              displayName: "Local Team",
              pluralDisplayName: "Local Teams",
              titlePropertyApiName: "id",
              primaryKeyPropertyApiName: "id",
              properties: {
                id: { type: "string" },
                employeeId: { type: "string" },
              },
            });
            defineLink({
              apiName: "employee-to-team",
              one: {
                object: "external.Employee",
                metadata: { apiName: "teams", displayName: "Teams" },
              },
              toMany: {
                object: team,
                metadata: { apiName: "employee", displayName: "Employee" },
              },
              manyForeignKeyProperty: "employeeId",
            });
          }
        });

        const knownIds = result.ontologyIr.ontology.knownIdentifiers;
        // Only the local team contributes a dataset and its two columns.
        expect
          .soft(Object.keys(knownIds.datasources))
          .toHaveLength(reference === "linked" ? 1 : 0);
        expect(Object.keys(knownIds.datasourceColumns)).toHaveLength(
          reference === "linked" ? 2 : 0,
        );
        const expectedObjectIds = ["external-employee", "external-office"];
        if (reference === "linked") {
          expectedObjectIds.push("com-palantir-team");
        }
        for (const mapping of [
          knownIds.objectTypeIds,
          knownIds.propertyTypeIds,
          knownIds.objectPropertyTypeIdsToRids,
        ]) {
          expect(Object.keys(mapping).sort()).toEqual(expectedObjectIds.sort());
        }

        for (const { objectType } of Object.values(
          result.ontologyIr.importedOntology.objectTypes,
        )) {
          invariant(
            objectType.apiName != null,
            "Imported object API name is missing",
          );
          const objectReadableId = ReadableIdGenerator.getForObjectType(
            objectType.apiName,
          );
          expect(result.shapes.inputShapes.get(objectReadableId)?.type).toBe(
            "objectType",
          );
          expect(knownIds.objectTypeIds[objectType.id]).toBe(
            result.blockDataAddOn.idToBlockShapeId[objectReadableId],
          );

          for (const [propertyRid, property] of Object.entries(
            objectType.propertyTypes,
          )) {
            invariant(
              property.apiName != null,
              "Imported property API name is missing",
            );
            const propertyReadableId = ReadableIdGenerator.getForObjectProperty(
              objectType.apiName,
              property.apiName,
            );
            expect(
              result.shapes.inputShapes.get(propertyReadableId)?.type,
            ).toBe("property");
            expect(knownIds.propertyTypeIds[objectType.id][property.id]).toBe(
              result.blockDataAddOn.idToBlockShapeId[propertyReadableId],
            );
            expect(
              knownIds.objectPropertyTypeIdsToRids[objectType.id][property.id],
            ).toBe(propertyRid);
          }
        }
      },
    );

    it("handles local links referencing imported objects", async () => {
      const result = await defineTestOntology(() => {
        const importedObj = importTestObject({
          apiName: "importedEmployee",
          properties: {
            empId: { type: "string" },
            name: { type: "string" },
          },
        });
        const localObj = defineObject({
          apiName: "team",
          displayName: "Local Team",
          pluralDisplayName: "Local Teams",
          titlePropertyApiName: "teamId",
          primaryKeyPropertyApiName: "teamId",
          properties: {
            teamId: { type: "string" },
            empId: { type: "string" },
          },
        });
        defineLink({
          apiName: "emp-to-team",
          one: {
            object: importedObj.apiName,
            metadata: {
              apiName: "team",
              displayName: "Team",
            },
          },
          toMany: {
            object: localObj,
            metadata: {
              apiName: "employees",
              displayName: "Employees",
            },
          },
          manyForeignKeyProperty: "empId",
        });
      });

      // The link should have an output shape
      const linkOutputShapes = Array.from(
        result.shapes.outputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "linkType");
      expect(linkOutputShapes).toHaveLength(1);

      // The imported object should have an input shape
      const objectInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "objectType");
      expect(objectInputShapes).toHaveLength(1);
      expect(objectInputShapes[0][1]).toMatchObject({
        type: "objectType",
        objectType: {
          about: { fallbackTitle: "ImportedEmployee" },
        },
      });
    });

    it("resolves an imported parent and its inherited properties in preview metadata", async () => {
      const apiName = "com.source.Named";
      const rid = "ri.ontology.main.interface-type.named";
      const metadata = createImportedInterfaceMetadata(
        { apiName, rid, displayName: "Named" },
        { name: "inline" },
      );
      const parent =
        convertOntologyFullMetadata(metadata).INTERFACE_TYPE[apiName];
      const { ontologyIr } = await defineTestOntology(
        () => {
          defineInterface({ apiName: "NamedChild", extends: parent });
        },
        { externalImportedMetadata: metadata },
      );

      const preview =
        PreviewOntologyIrConverter.getPreviewFullMetadataFromBlockData(
          ontologyIr.ontology,
          metadata,
        );
      expect(preview.interfaceTypes["com.palantir.NamedChild"]).toMatchObject({
        extendsInterfaces: [apiName],
        allExtendsInterfaces: [apiName],
        allPropertiesV2: {
          name: { rid: "ri.ontology.main.interface-property.name" },
        },
      });
      expect(
        ontologyIr.importedOntology.interfaceTypes[rid].interfaceType,
      ).not.toHaveProperty("ridHint");
    });

    it("maps inline and shared properties of an imported interface to local SDK properties", async () => {
      const apiName = "com.source.Worker";
      const metadata = createImportedInterfaceMetadata(
        {
          apiName,
          rid: "ri.ontology.main.interface.worker",
          displayName: "Worker",
        },
        { name: "inline", employeeId: "shared" },
      );
      const imported =
        convertOntologyFullMetadata(metadata).INTERFACE_TYPE[apiName];
      const { ontologyIr } = await defineTestOntology(
        () => {
          defineObject({
            apiName: "Employee",
            displayName: "Employee",
            pluralDisplayName: "Employees",
            primaryKeyPropertyApiName: "id",
            titlePropertyApiName: "fullName",
            properties: {
              id: { type: "string" },
              fullName: { type: "string" },
            },
            implementsInterfaces: [
              {
                implements: imported,
                propertyMapping: [
                  { interfaceProperty: "employeeId", mapsTo: "id" },
                  { interfaceProperty: "name", mapsTo: "fullName" },
                ],
              },
            ],
          });
        },
        { externalImportedMetadata: metadata },
      );

      const preview =
        PreviewOntologyIrConverter.getPreviewFullMetadataFromBlockData(
          ontologyIr.ontology,
          metadata,
        );
      expect(
        preview.objectTypes["com.palantir.Employee"].implementsInterfaces2[
          apiName
        ].propertiesV2,
      ).toEqual({
        name: {
          type: "localPropertyImplementation",
          propertyApiName: "fullName",
        },
        employeeId: {
          type: "localPropertyImplementation",
          propertyApiName: "id",
        },
      });
    });

    it("maps short and qualified shared property names in actions on imported interfaces", async () => {
      const apiName = "Worker";
      const rid = "ri.ontology.main.interface.worker";
      const metadata = createImportedInterfaceMetadata(
        { apiName, rid, displayName: "Worker" },
        { name: "shared", "com.source.title": "shared" },
      );
      const interfaceType =
        convertOntologyFullMetadata(metadata).INTERFACE_TYPE[apiName];
      const { ontologyIr } = await defineTestOntology(() => {
        importOntologyEntity(interfaceType);
        defineCreateInterfaceObjectAction({ interfaceType });
      });
      const [action] = Object.values(ontologyIr.ontology.actionTypes);
      expect(action.actionType.actionTypeLogic.logic.rules).toMatchObject([
        {
          addInterfaceRule: {
            interfaceTypeRid: rid,
            interfacePropertyValues: {
              "ri.ontology.main.interface-property.name": {
                logicRuleValue: { parameterId: "name" },
              },
              "ri.ontology.main.interface-property.title": {
                logicRuleValue: { parameterId: "com.source.title" },
              },
            },
          },
        },
      ]);
    });

    it("resolves imported interfaces in function-backed action parameters and function shapes", async () => {
      const apiName = "intelligenceSubject";
      const sourceRid = "ri.ontology.main.interface.imported-subject";
      const importedMetadata = createImportedInterfaceMetadata({
        apiName,
        rid: sourceRid,
        displayName: "Intelligence Subject",
      });
      const result = await withFunctionsIr(
        [
          {
            name: "assessedEntity",
            dataType: {
              type: "interface",
              interface: { interfaceTypeRid: sourceRid },
            },
            required: true,
          },
        ],
        (functionsIrFile) =>
          defineTestOntology(
            () => {
              defineFunctionBackedAction({
                apiName: "assess-entity",
                functionApiName: "updateTags",
              });
            },
            { functionsIrFile, externalImportedMetadata: importedMetadata },
          ),
      );

      const interfaceShapeId =
        result.blockDataAddOn.idToBlockShapeId[
          ReadableIdGenerator.getForInterface(apiName)
        ];
      expect(interfaceShapeId).toBeDefined();
      expect
        .soft(
          result.shapes.outputShapes.get(
            ReadableIdGenerator.getForParameter(
              "com.palantir.assess-entity",
              "assessedEntity",
            ),
          ),
        )
        .toHaveProperty(
          "actionParameter.type.interfaceReference.interfaceTypeRid",
          interfaceShapeId,
        );
      expect(
        result.shapes.inputShapes.get(
          ReadableIdGenerator.getForConsumedFunction("updateTags"),
        ),
      ).toHaveProperty(
        "function.inputs.0.dataType.interface.interfaceTypeReference",
        interfaceShapeId,
      );
    });

    it("resolves imported objects in action parameter knownIdentifiers", async () => {
      const result = await defineTestOntology(() => {
        const importedObj = importTestObject({
          apiName: "imported",
          properties: {
            id: { type: "string" },
          },
        });
        const localObj = defineObject({
          apiName: "localObj",
          displayName: "Local Obj",
          pluralDisplayName: "Local Objs",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
          },
        });
        defineCreateObjectAction({
          objectType: localObj,
          parameterOrdering: ["ref", "id"],
          parameterConfiguration: {
            ref: {
              customParameterType: {
                type: "objectReference",
                objectReference: {
                  objectTypeId: importedObj.apiName,
                },
              },
            },
          },
        });
      });

      // The main ontology's knownIdentifiers should include the imported
      // object type in objectTypeIds
      const knownIds = result.ontologyIr.ontology.knownIdentifiers;
      const importedObjId = Object.keys(knownIds.objectTypeIds ?? {}).find(
        (id) => id === "imported",
      );
      expect(importedObjId).toBeDefined();

      // The action output shape should exist
      const actionShapes = Array.from(
        result.shapes.outputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "action");
      expect(actionShapes).toHaveLength(1);
    });

    it("generates input shapes for imported SPTs", async () => {
      const result = await defineTestOntology(() => {
        importSharedPropertyType({
          apiName: "externalId",
          packageName: "com.external.pkg",
          typeHint: "string",
        });
        defineObject({
          apiName: "localObj",
          displayName: "Local Obj",
          pluralDisplayName: "Local Objs",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
          },
        });
      });

      // The imported SPT should have an input shape
      const sptInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "sharedPropertyType");
      expect(sptInputShapes).toHaveLength(1);
      expect(sptInputShapes[0][1]).toMatchObject({
        type: "sharedPropertyType",
        sharedPropertyType: {
          about: { fallbackTitle: "com.external.pkg.externalId" },
        },
      });
      expect(result.importedInputPresets.get(sptInputShapes[0][0])).toEqual(
        apiNamePreset("com.external.pkg.externalId"),
      );
    });

    it("generates input shapes for imported action types", async () => {
      const result = await defineTestOntology(() => {
        const importedAction: ActionType = {
          apiName: "importedAction",
          displayName: "Imported Action",
          rules: [],
          status: "active",
          __type: OntologyEntityTypeEnum.ACTION_TYPE,
        };
        importOntologyEntity(importedAction);

        defineObject({
          apiName: "localObj",
          displayName: "Local Obj",
          pluralDisplayName: "Local Objs",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
          },
        });
      });

      // The imported action should have an input shape
      const actionInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "action");
      expect(actionInputShapes).toHaveLength(1);
      expect(actionInputShapes[0][1]).toMatchObject({
        type: "action",
        action: {
          about: { fallbackTitle: "Imported Action" },
        },
      });
      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForActionType("importedAction"),
        ),
      ).toEqual(apiNamePreset("importedAction"));

      // No parameters on this action, so no parameter input shapes
      const paramInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "actionParameter");
      expect(paramInputShapes).toHaveLength(0);
    });

    it("generates input shapes for imported interface types", async () => {
      const result = await defineTestOntology(() => {
        const spt = defineSharedPropertyType({
          apiName: "sharedName",
          type: "string",
        });

        const importedInterface: InterfaceType = {
          apiName: "importedInterface",
          displayMetadata: {
            displayName: "Imported Interface",
            description: "An imported interface",
          },
          propertiesV2: {
            sharedName: {
              sharedPropertyType: spt,
              required: false,
            },
          },
          propertiesV3: {
            sharedName: {
              sharedPropertyType: spt,
              required: false,
            },
          },
          extendsInterfaces: [],
          actionTypeConstraints: [],
          status: { type: "active", active: {} },
          links: [],
          __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
        };
        importOntologyEntity(importedInterface);

        defineObject({
          apiName: "localObj",
          displayName: "Local Obj",
          pluralDisplayName: "Local Objs",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
          },
        });
      });

      // The imported interface should have an input shape
      const interfaceInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "interfaceType");
      expect(interfaceInputShapes).toHaveLength(1);
      expect(interfaceInputShapes[0][1]).toMatchObject({
        type: "interfaceType",
        interfaceType: {
          about: { fallbackTitle: "Imported Interface" },
        },
      });
      expect(
        result.importedInputPresets.get(
          ReadableIdGenerator.getForInterface("importedInterface"),
        ),
      ).toEqual(apiNamePreset("importedInterface"));
    });

    it("omits imported interface links whose targets have no declared shape", async () => {
      await defineOntology(
        "com.palantir.",
        () => {
          const source = defineInterface({ apiName: "Source" });
          const importedTarget = defineInterface({ apiName: "ImportedTarget" });
          const localTarget = defineInterface({ apiName: "LocalTarget" });
          const missingTarget = defineInterface({ apiName: "MissingTarget" });
          defineInterfaceLinkConstraint({
            apiName: "toImported",
            from: source,
            toMany: importedTarget,
          });
          defineInterfaceLinkConstraint({
            apiName: "toLocal",
            from: source,
            toOne: localTarget,
          });
          defineInterfaceLinkConstraint({
            apiName: "toMissing",
            from: source,
            toMany: missingTarget,
          });
        },
        undefined,
      );
      const upstream = getOntologyDefinition().INTERFACE_TYPE;

      const result = await defineTestOntology(() => {
        importOntologyEntity(upstream["com.palantir.Source"]);
        importOntologyEntity(upstream["com.palantir.ImportedTarget"]);
        defineInterface({ apiName: "LocalTarget" });
      });

      const sourceId = ReadableIdGenerator.getForInterface(
        "com.palantir.Source",
      );
      const importedLinkId = ReadableIdGenerator.getForInterfaceLinkType(
        "com.palantir.Source",
        "com.palantir.toImported",
      );
      const localLinkId = ReadableIdGenerator.getForInterfaceLinkType(
        "com.palantir.Source",
        "com.palantir.toLocal",
      );
      const missingLinkId = ReadableIdGenerator.getForInterfaceLinkType(
        "com.palantir.Source",
        "com.palantir.toMissing",
      );
      const shapeIds = result.blockDataAddOn.idToBlockShapeId;

      expect(result.shapes.inputShapes.get(sourceId)).toMatchObject({
        type: "interfaceType",
        interfaceType: {
          links: [shapeIds[importedLinkId], shapeIds[localLinkId]],
        },
      });
      expect(
        Array.from(result.shapes.inputShapes)
          .filter(([, shape]) => shape.type === "interfaceLinkType")
          .map(([id]) => id),
      ).toEqual([importedLinkId, localLinkId]);
      expect(result.importedInputPresets.has(missingLinkId)).toBe(false);
      expect(result.shapes.inputShapeMetadata.has(missingLinkId)).toBe(false);
      expect(shapeIds[missingLinkId]).toBeUndefined();
      expect(
        getExternalRecommendations({
          importedOntology: result.ontologyIr.importedOntology,
          producedValueTypes: [],
          importedTypes: result.importedTypes,
          inputShapes: result.shapes.inputShapes,
          importedProductMetadata: result.importedProductMetadata,
        })
          .flatMap((recommendation) => recommendation.mappings)
          .filter(({ targetInputReadableId }) =>
            targetInputReadableId.startsWith("interface-link-type-"),
          ),
      ).toEqual([
        {
          targetInputReadableId: importedLinkId,
          upstreamOutputReadableId: importedLinkId,
        },
        {
          targetInputReadableId: localLinkId,
          upstreamOutputReadableId: localLinkId,
        },
      ]);
    });

    it("keeps local RIDs when imports have the same API names", async () => {
      const defineLocalTypes = () => {
        defineInterface({
          apiName: "Worker",
          properties: { name: { type: "string" } },
        });
        const employee = defineObject({
          apiName: "Employee",
          displayName: "Employee",
          pluralDisplayName: "Employees",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          properties: { id: { type: "string" } },
        });
        defineCreateObjectAction({ objectType: employee, apiName: "hire" });
      };
      const local = await defineTestOntology(defineLocalTypes);
      const { ontologyIr } = await defineTestOntology(() => {
        defineLocalTypes();
        const ontology = getOntologyDefinition();
        importOntologyEntity({
          ...ontology.OBJECT_TYPE["com.palantir.Employee"],
          ridHint: "ri.ontology.main.object-type.employee",
        });
        importOntologyEntity({
          ...ontology.ACTION_TYPE["com.palantir.hire"],
          ridHint: "ri.actions.main.action-type.hire",
        });
        importOntologyEntity({
          ...ontology.INTERFACE_TYPE["com.palantir.Worker"],
          ridHint: "ri.ontology.main.interface.worker",
          propertiesV3: {
            name: {
              type: "string",
              ridHint: "ri.ontology.main.interface-property.name",
            },
          },
        } satisfies InterfaceType);
      });

      const expected = local.ontologyIr.ontology.knownIdentifiers;
      const actual = ontologyIr.ontology.knownIdentifiers;
      expect.soft(actual.objectTypes).toEqual(expected.objectTypes);
      expect.soft(actual.actionTypes).toEqual(expected.actionTypes);
      expect.soft(actual.interfaceTypes).toEqual(expected.interfaceTypes);
      expect(actual.interfacePropertyTypes).toEqual(
        expected.interfacePropertyTypes,
      );
    });

    it("keeps the local shared property RID when an imported interface also references it", async () => {
      const apiName = "com.source.Worker";
      const rid = "ri.ontology.main.interface-type.worker";
      const metadata = createImportedInterfaceMetadata(
        { apiName, rid, displayName: "Worker" },
        { "com.palantir.name": "shared" },
      );
      const body = () => {
        defineSharedPropertyType({ apiName: "name", type: "string" });
      };
      const local = await defineTestOntology(body);
      const [localRid] = Object.keys(
        local.ontologyIr.ontology.sharedPropertyTypes,
      );
      const { ontologyIr } = await defineTestOntology(body, {
        externalImportedMetadata: metadata,
      });

      expect(Object.keys(ontologyIr.ontology.sharedPropertyTypes)).toEqual([
        localRid,
      ]);
      expect(
        Object.keys(
          ontologyIr.importedOntology.interfaceTypes[rid].interfaceType
            .propertiesV2,
        ),
      ).toEqual([localRid]);
    });

    it("declares inputs for every interface an imported interface extends", async () => {
      await defineOntology(
        "com.palantir.",
        () => {
          const root = defineInterface({
            apiName: "Root",
            properties: {
              rootInline: { type: "string" },
              rootShared: defineSharedPropertyType({
                apiName: "rootShared",
                type: "string",
              }),
            },
          });
          const unrelated = defineInterface({ apiName: "Unrelated" });
          defineInterfaceLinkConstraint({
            apiName: "toRoot",
            from: root,
            toOne: root,
          });
          defineInterfaceLinkConstraint({
            apiName: "toUnrelated",
            from: root,
            toOne: unrelated,
          });
          defineInterfaceActionTypeConstraint({
            interfaceType: root,
            apiName: "archive",
            displayName: "Archive",
            description: "Archive",
            requireImplementation: false,
            parameters: [],
          });
          const left = defineInterface({ apiName: "Left", extends: root });
          const right = defineInterface({ apiName: "Right", extends: root });
          const bottom = defineInterface({
            apiName: "Bottom",
            extends: [left, right],
          });
          defineInterfaceLinkConstraint({
            apiName: "toRight",
            from: bottom,
            toOne: right,
          });
        },
        undefined,
      );
      const upstream = getOntologyDefinition().INTERFACE_TYPE;

      const { ontologyIr, shapes, blockDataAddOn } = await defineTestOntology(
        () => {
          importOntologyEntity(upstream["com.palantir.Bottom"]);
        },
      );

      expect(Array.from(shapes.inputShapes.keys()).sort()).toEqual(
        [
          "migration-input",
          ...["Bottom", "Left", "Right", "Root"].map((name) =>
            ReadableIdGenerator.getForInterface(`com.palantir.${name}`),
          ),
          ReadableIdGenerator.getForInterfaceProperty(
            "com.palantir.Root",
            "rootInline",
          ),
          ReadableIdGenerator.getForSpt("com.palantir.rootShared"),
          ReadableIdGenerator.getForInterfaceLinkType(
            "com.palantir.Root",
            "com.palantir.toRoot",
          ),
          ReadableIdGenerator.getForInterfaceLinkType(
            "com.palantir.Bottom",
            "com.palantir.toRight",
          ),
          ReadableIdGenerator.getForInterfaceActionTypeConstraint(
            "com.palantir.Root",
            "com.palantir.archive",
          ),
        ].sort(),
      );
      expect(
        shapes.inputShapes.get(
          ReadableIdGenerator.getForInterface("com.palantir.Root"),
        ),
      ).toMatchObject({
        interfaceType: {
          actionTypeConstraints: [
            blockDataAddOn.idToBlockShapeId[
              ReadableIdGenerator.getForInterfaceActionTypeConstraint(
                "com.palantir.Root",
                "com.palantir.archive",
              )
            ],
          ],
        },
      });
      expect(
        Object.values(ontologyIr.importedOntology.interfaceTypes).map(
          ({ interfaceType }) => interfaceType.apiName,
        ),
      ).toEqual(["com.palantir.Bottom"]);
    });

    it("does not declare an input for an imported interface's parent that is defined locally", async () => {
      await defineOntology(
        "com.palantir.",
        () => {
          const grandparent = defineInterface({ apiName: "Grandparent" });
          const parent = defineInterface({
            apiName: "Parent",
            extends: grandparent,
          });
          defineInterface({ apiName: "Child", extends: parent });
        },
        undefined,
      );
      const upstream = getOntologyDefinition().INTERFACE_TYPE;

      const { shapes } = await defineTestOntology(() => {
        importOntologyEntity(upstream["com.palantir.Child"]);
        defineInterface({ apiName: "Parent" });
      });

      const parentId = ReadableIdGenerator.getForInterface(
        "com.palantir.Parent",
      );
      expect(shapes.outputShapes.has(parentId)).toBe(true);
      expect(Array.from(shapes.inputShapes.keys())).toEqual([
        "migration-input",
        ReadableIdGenerator.getForInterface("com.palantir.Child"),
      ]);
    });

    it("maps imported SPT-backed interface properties using the SPT API name", async () => {
      const interfaceApiName =
        "com.palantir.core.ontology.types.sourceSystemMetadata";
      const sptApiName =
        "com.palantir.core.ontology.types.sourceSystemMetadataList";
      const result = await defineTestOntology(() => {
        const spt = importSharedPropertyType({
          apiName: "sourceSystemMetadataList",
          packageName: "com.palantir.core.ontology.types",
          typeHint: "string",
        });
        const importedInterface: InterfaceType = {
          apiName: interfaceApiName,
          displayMetadata: {
            displayName: "Source System Metadata",
          },
          propertiesV2: {
            [spt.apiName]: {
              sharedPropertyType: spt,
              required: true,
            },
          },
          propertiesV3: {
            sourceSystemMetadataList: {
              sharedPropertyType: spt,
              required: true,
            },
          },
          extendsInterfaces: [],
          actionTypeConstraints: [],
          status: { type: "active", active: {} },
          links: [],
          __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
        };
        importOntologyEntity(importedInterface);

        defineObject({
          apiName: "country",
          displayName: "Country",
          pluralDisplayName: "Countries",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
            sourceSystemMetadataList: { type: "string" },
          },
          implementsInterfaces: [
            {
              implements: importedInterface,
              propertyMapping: [
                {
                  interfaceProperty: spt.apiName,
                  mapsTo: "sourceSystemMetadataList",
                },
              ],
            },
          ],
        });
      });

      const country = Object.values(
        result.ontologyIr.ontology.objectTypes,
      ).find(
        (objectType) =>
          objectType.objectType.apiName === "com.palantir.country",
      );
      const sptRid = Object.keys(
        result.ontologyIr.importedOntology.sharedPropertyTypes,
      )[0];
      expect(
        Object.keys(country!.objectType.implementsInterfaces2[0].propertiesV2),
      ).toEqual([
        sptRid.replace("shared-property-type", "interface-property-type"),
      ]);
      expect(country!.objectType.implementsInterfaces2[0].properties).toEqual(
        {},
      );

      const interfaceReadableId =
        ReadableIdGenerator.getForInterface(interfaceApiName);
      const interfacePropertyReadableId =
        ReadableIdGenerator.getForSptBackedInterfaceProperty(
          interfaceApiName,
          sptApiName,
        );
      const sptReadableId = ReadableIdGenerator.getForSpt(sptApiName);
      const interfaceShape = result.shapes.inputShapes.get(interfaceReadableId);
      const interfacePropertyShape = result.shapes.inputShapes.get(
        interfacePropertyReadableId,
      );
      const sptShape = result.shapes.inputShapes.get(sptReadableId);
      expect(interfaceShape).toMatchObject({
        type: "interfaceType",
        interfaceType: {
          properties: [expect.any(String)],
          propertiesV2: [],
        },
      });
      expect(interfacePropertyShape).toBeUndefined();
      expect(sptShape).toMatchObject({
        type: "sharedPropertyType",
        sharedPropertyType: {
          about: { fallbackTitle: sptApiName },
        },
      });
      expect(result.importedInputPresets.get(sptReadableId)).toEqual(
        apiNamePreset(sptApiName),
      );
    });
  });

  describe("Action Type Constraints", () => {
    it("includes SPT-backed properties in both interface output reference lists", async () => {
      const result = await defineTestOntology(() => {
        const sharedName = defineSharedPropertyType({
          apiName: "sharedName",
          type: "string",
        });
        defineInterface({
          apiName: "sharedPropertyInterface",
          properties: {
            sharedName: {
              sharedPropertyType: sharedName,
              required: true,
            },
          },
        });
      });

      const interfaceShape = result.shapes.outputShapes.get(
        ReadableIdGenerator.getForInterface(
          "com.palantir.sharedPropertyInterface",
        ),
      );
      expect(interfaceShape).toMatchObject({
        type: "interfaceType",
        interfaceType: {
          properties: [expect.any(String)],
          propertiesV2: [expect.any(String)],
        },
      });
    });

    it.each([
      {
        state: "absent",
        parameterRequirement: {},
        requireImplementation: true,
        expected: undefined,
      },
      {
        state: "false",
        parameterRequirement: { isRequiredParameterOnConcreteAction: false },
        requireImplementation: true,
        expected: false,
      },
      {
        state: "true",
        parameterRequirement: { isRequiredParameterOnConcreteAction: true },
        requireImplementation: false,
        expected: true,
      },
    ])(
      "preserves $state concrete-parameter requirement in output shapes and block data independently of implementation",
      async ({ parameterRequirement, requireImplementation, expected }) => {
        const result = await defineTestOntology(() => {
          const iface = defineInterface({ apiName: "MyInterface" });

          defineInterfaceActionTypeConstraint({
            interfaceType: iface,
            apiName: "myConstraint",
            displayName: "My Constraint",
            description: "A constraint",
            requireImplementation: false,
            parameters: [
              {
                apiName: "boolParam",
                displayName: "Bool Param",
                type: { type: "boolean", boolean: {} },
                requireImplementation,
                ...parameterRequirement,
              },
            ],
          });
        });

        const constraintOutputShapes = Array.from(
          result.shapes.outputShapes.entries(),
        ).filter(
          ([_, shape]) => shape.type === "interfaceActionTypeConstraint",
        );
        expect(constraintOutputShapes).toHaveLength(1);
        expect(constraintOutputShapes[0][1]).toMatchObject({
          type: "interfaceActionTypeConstraint",
          interfaceActionTypeConstraint: {
            about: { fallbackTitle: "My Constraint" },
            requireImplementation: false,
          },
        });

        const paramOutputShapes = Array.from(
          result.shapes.outputShapes.entries(),
        ).filter(([_, shape]) => shape.type === "interfaceParameterConstraint");
        expect(paramOutputShapes).toHaveLength(1);
        const paramShape = paramOutputShapes[0][1];
        expect(paramShape).toMatchObject({
          type: "interfaceParameterConstraint",
          interfaceParameterConstraint: {
            about: { fallbackTitle: "Bool Param" },
            requireImplementation,
          },
        });
        invariant(paramShape.type === "interfaceParameterConstraint");
        expect(
          paramShape.interfaceParameterConstraint
            .isRequiredParameterOnConcreteAction,
        ).toBe(expected);

        const interfaceBlockData = Object.values(
          result.ontologyIr.ontology.interfaceTypes,
        )[0];
        const blockParameters = Object.values(
          interfaceBlockData.interfaceType.actionTypeConstraints[0].parameters,
        );
        expect(blockParameters).toEqual([
          {
            displayMetadata: {
              displayName: "Bool Param",
              apiName: "boolParam",
            },
            type: { type: "boolean", boolean: {} },
            requireImplementation,
            isRequiredParameterOnConcreteAction: expected,
          },
        ]);
      },
    );

    it.each([
      {
        state: "absent",
        parameterRequirement: {},
        requireImplementation: true,
        expected: undefined,
      },
      {
        state: "false",
        parameterRequirement: { isRequiredParameterOnConcreteAction: false },
        requireImplementation: true,
        expected: false,
      },
      {
        state: "true",
        parameterRequirement: { isRequiredParameterOnConcreteAction: true },
        requireImplementation: false,
        expected: true,
      },
    ])(
      "preserves $state concrete-parameter requirement in imported input shapes independently of implementation",
      async ({ parameterRequirement, requireImplementation, expected }) => {
        const result = await defineTestOntology(() => {
          const importedInterface: InterfaceType = {
            apiName: "importedInterface",
            displayMetadata: {
              displayName: "Imported Interface",
              description: "An imported interface",
            },
            propertiesV2: {},
            propertiesV3: {},
            extendsInterfaces: [],
            actionTypeConstraints: [
              {
                metadata: {
                  apiName: "importedConstraint",
                  displayName: "Imported Constraint",
                  description: "An imported constraint",
                },
                parameters: {
                  boolParam: {
                    displayMetadata: {
                      displayName: "Bool Param",
                      apiName: "boolParam",
                    },
                    type: { type: "boolean", boolean: {} },
                    requireImplementation,
                    ...parameterRequirement,
                  },
                },
                requireImplementation: false,
              },
            ],
            status: { type: "active", active: {} },
            links: [],
            __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
          };
          importOntologyEntity(importedInterface);

          defineObject({
            apiName: "localObj",
            displayName: "Local Obj",
            pluralDisplayName: "Local Objs",
            titlePropertyApiName: "id",
            primaryKeyPropertyApiName: "id",
            properties: {
              id: { type: "string" },
            },
          });
        });

        const constraintInputShapes = Array.from(
          result.shapes.inputShapes.entries(),
        ).filter(
          ([_, shape]) => shape.type === "interfaceActionTypeConstraint",
        );
        expect(constraintInputShapes).toHaveLength(1);
        expect(constraintInputShapes[0][1]).toMatchObject({
          type: "interfaceActionTypeConstraint",
          interfaceActionTypeConstraint: {
            about: { fallbackTitle: "Imported Constraint" },
            requireImplementation: false,
          },
        });

        const paramInputShapes = Array.from(
          result.shapes.inputShapes.entries(),
        ).filter(([_, shape]) => shape.type === "interfaceParameterConstraint");
        expect(paramInputShapes).toHaveLength(1);
        const paramShape = paramInputShapes[0][1];
        expect(paramShape).toMatchObject({
          type: "interfaceParameterConstraint",
          interfaceParameterConstraint: {
            about: { fallbackTitle: "Bool Param" },
            requireImplementation,
          },
        });
        invariant(paramShape.type === "interfaceParameterConstraint");
        expect(
          paramShape.interfaceParameterConstraint
            .isRequiredParameterOnConcreteAction,
        ).toBe(expected);
      },
    );

    it("preserves implementing-object markers through block data and output shapes", async () => {
      const result = await defineTestOntology(() => {
        const iface = defineInterface({ apiName: "MyInterface" });

        defineInterfaceActionTypeConstraint({
          interfaceType: iface,
          apiName: "myConstraint",
          displayName: "My Constraint",
          description: "A constraint",
          requireImplementation: false,
          parameters: [
            {
              apiName: "boolParam",
              displayName: "Bool Param",
              type: { type: "boolean", boolean: {} },
              requireImplementation: false,
            },
            {
              apiName: "objectParam",
              displayName: "Object Param",
              type: {
                type: "implementingObjectReference",
                implementingObjectReference: {},
              },
              requireImplementation: false,
            },
            {
              apiName: "objectsParam",
              displayName: "Objects Param",
              type: {
                type: "implementingObjectReferenceList",
                implementingObjectReferenceList: {},
              },
              requireImplementation: false,
            },
          ],
        });
      });

      const constraintOutputShapes = Array.from(
        result.shapes.outputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "interfaceActionTypeConstraint");
      expect(constraintOutputShapes).toHaveLength(1);
      expect(constraintOutputShapes[0][1]).toMatchObject({
        type: "interfaceActionTypeConstraint",
        interfaceActionTypeConstraint: {
          about: { fallbackTitle: "My Constraint" },
          requireImplementation: false,
        },
      });

      const paramOutputShapes = Array.from(
        result.shapes.outputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "interfaceParameterConstraint");
      expect(paramOutputShapes).toHaveLength(3);
      expect(paramOutputShapes[0][1]).toMatchObject({
        type: "interfaceParameterConstraint",
        interfaceParameterConstraint: {
          about: { fallbackTitle: "Bool Param" },
          requireImplementation: false,
        },
      });

      const expectedMarkerTypes: Record<string, BaseParameterConstraintType> = {
        objectParam: {
          type: "implementingObjectReference",
          implementingObjectReference: {},
        },
        objectsParam: {
          type: "implementingObjectReferenceList",
          implementingObjectReferenceList: {},
        },
      };
      const blockInterface = Object.values(
        result.ontologyIr.ontology.interfaceTypes,
      )[0].interfaceType;
      const blockParameters = Object.values(
        blockInterface.actionTypeConstraints[0].parameters,
      );
      for (const [apiName, expectedType] of Object.entries(
        expectedMarkerTypes,
      )) {
        expect(
          blockParameters.find(
            (param) => param.displayMetadata.apiName === apiName,
          )?.type,
        ).toStrictEqual(expectedType);
        const shape = result.shapes.outputShapes.get(
          ReadableIdGenerator.getForInterfaceParameterConstraint(
            "com.palantir.MyInterface",
            "com.palantir.myConstraint",
            apiName,
          ),
        );
        invariant(shape?.type === "interfaceParameterConstraint");
        expect(shape.interfaceParameterConstraint.type).toStrictEqual(
          expectedType,
        );
      }
    });

    it("preserves implementing-object markers in imported interface input shapes", async () => {
      const result = await defineTestOntology(() => {
        const importedInterface: InterfaceType = {
          apiName: "importedInterface",
          displayMetadata: {
            displayName: "Imported Interface",
            description: "An imported interface",
          },
          propertiesV2: {},
          propertiesV3: {},
          extendsInterfaces: [],
          actionTypeConstraints: [
            {
              metadata: {
                apiName: "importedConstraint",
                displayName: "Imported Constraint",
                description: "An imported constraint",
              },
              parameters: {
                boolParam: {
                  displayMetadata: {
                    displayName: "Bool Param",
                    apiName: "boolParam",
                  },
                  type: { type: "boolean", boolean: {} },
                  requireImplementation: false,
                },
                objectParam: {
                  displayMetadata: {
                    displayName: "Object Param",
                    apiName: "objectParam",
                  },
                  type: {
                    type: "implementingObjectReference",
                    implementingObjectReference: {},
                  },
                  requireImplementation: false,
                },
                objectsParam: {
                  displayMetadata: {
                    displayName: "Objects Param",
                    apiName: "objectsParam",
                  },
                  type: {
                    type: "implementingObjectReferenceList",
                    implementingObjectReferenceList: {},
                  },
                  requireImplementation: false,
                },
              },
              requireImplementation: false,
            },
          ],
          status: { type: "active", active: {} },
          links: [],
          __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
        };
        importOntologyEntity(importedInterface);

        defineObject({
          apiName: "localObj",
          displayName: "Local Obj",
          pluralDisplayName: "Local Objs",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: {
            id: { type: "string" },
          },
        });
      });

      const constraintInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "interfaceActionTypeConstraint");
      expect(constraintInputShapes).toHaveLength(1);
      expect(constraintInputShapes[0][1]).toMatchObject({
        type: "interfaceActionTypeConstraint",
        interfaceActionTypeConstraint: {
          about: { fallbackTitle: "Imported Constraint" },
          requireImplementation: false,
        },
      });

      const paramInputShapes = Array.from(
        result.shapes.inputShapes.entries(),
      ).filter(([_, shape]) => shape.type === "interfaceParameterConstraint");
      expect(paramInputShapes).toHaveLength(3);
      expect(paramInputShapes[0][1]).toMatchObject({
        type: "interfaceParameterConstraint",
        interfaceParameterConstraint: {
          about: { fallbackTitle: "Bool Param" },
          requireImplementation: false,
        },
      });

      const expectedMarkerTypes: Record<string, BaseParameterConstraintType> = {
        objectParam: {
          type: "implementingObjectReference",
          implementingObjectReference: {},
        },
        objectsParam: {
          type: "implementingObjectReferenceList",
          implementingObjectReferenceList: {},
        },
      };
      for (const [apiName, expectedType] of Object.entries(
        expectedMarkerTypes,
      )) {
        const shape = result.shapes.inputShapes.get(
          ReadableIdGenerator.getForInterfaceParameterConstraint(
            "importedInterface",
            "importedConstraint",
            apiName,
          ),
        );
        invariant(shape?.type === "interfaceParameterConstraint");
        expect(shape.interfaceParameterConstraint.type).toStrictEqual(
          expectedType,
        );
      }
    });
  });

  it("Fails if a derived datasource added after defineObject maps a property not on the object", async () => {
    await expect(
      defineTestOntology(() => {
        const passenger = defineObject({
          displayName: "Passenger",
          pluralDisplayName: "Passengers",
          apiName: "passenger",
          primaryKeyPropertyApiName: "name",
          titlePropertyApiName: "name",
          editsEnabled: true,
          properties: {
            name: { type: "string", displayName: "Name" },
            flight_id: { type: "string", displayName: "Flight ID" },
          },
        });
        const flightToPassengers = defineLink({
          apiName: "flightToPassengersLink",
          one: {
            object: "com.palantir.flight",
            metadata: { apiName: "flightFromPassengers" },
          },
          toMany: {
            object: passenger.apiName,
            metadata: { apiName: "passengersFromFlight" },
          },
          manyForeignKeyProperty: "flight_id",
        });
        const flight = defineObject({
          displayName: "Flight",
          pluralDisplayName: "Flights",
          apiName: "flight",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          editsEnabled: true,
          properties: {
            id: { type: "string", displayName: "ID" },
            passengersList: {
              type: "string",
              array: true,
              displayName: "Passengers",
            },
          },
          datasources: [{ type: "dataset" }],
        });
        // Pushed AFTER defineObject() returns, mirroring the real factory
        // pattern that bypasses defineObject's own validation.
        flight.datasources!.push({
          type: "derived",
          linkDefinition: [{ linkType: flightToPassengers }],
          propertyMapping: {
            ghostProperty: {
              type: "collectList",
              property: "name",
              limit: 100,
            },
          },
        });
      }),
    ).rejects.toThrow(
      /Property 'ghostProperty' used in derived datasource .* is not (defined|a property)/u,
    );
  });

  describe("Vector properties", () => {
    const vector: PropertyTypeTypeVector = {
      type: "vector",
      dimension: 1536,
      supportsSearchWith: "COSINE_SIMILARITY",
      embeddingModel: {
        type: "text",
        text: { type: "lms", lms: "OPENAI_TEXT_EMBEDDING_ADA_002" },
      },
      quantization: "BYTE",
    };

    const expectedIr = {
      type: "vector",
      vector: {
        dimension: 1536,
        supportsSearchWith: ["COSINE_SIMILARITY"],
        embeddingModel: {
          type: "text",
          text: { type: "lms", lms: "OPENAI_TEXT_EMBEDDING_ADA_002" },
        },
        quantization: "BYTE",
      },
    };

    it("converts a vector object property", async () => {
      const result = await defineTestOntology(() => {
        defineObject({
          apiName: "foo",
          displayName: "Foo",
          pluralDisplayName: "Foos",
          titlePropertyApiName: "bar",
          primaryKeyPropertyApiName: "bar",
          properties: {
            bar: { type: "string" },
            embedding: { type: vector },
          },
        });
      });

      const objectType = Object.values(
        result.ontologyIr.ontology.objectTypes,
      )[0].objectType;
      const embedding = Object.values(objectType.propertyTypes).find(
        (p) => p.apiName === "embedding",
      )!;
      expect(embedding.type).toEqual(expectedIr);
      expect(embedding.indexedForSearch).toBe(true);
    });

    it("converts a vector shared property type", async () => {
      const result = await defineTestOntology(() => {
        defineSharedPropertyType({ apiName: "embedding", type: vector });
      });

      const spt = Object.values(
        result.ontologyIr.ontology.sharedPropertyTypes,
      )[0].sharedPropertyType;
      expect(spt.type).toEqual(expectedIr);
      expect(spt.indexedForSearch).toBe(true);
    });

    it("converts a vector interface-defined property", async () => {
      const result = await defineTestOntology(() => {
        defineInterface({
          apiName: "bar",
          displayName: "Bar",
          properties: { embedding: { type: vector } },
        });
      });

      const interfaceType = Object.values(
        result.ontologyIr.ontology.interfaceTypes,
      )[0].interfaceType;
      const prop = Object.values(interfaceType.propertiesV3)[0];
      invariant(prop.type === "interfaceDefinedPropertyType");
      expect(prop.interfaceDefinedPropertyType.type).toEqual(expectedIr);
      expect(
        prop.interfaceDefinedPropertyType.constraints.indexedForSearch,
      ).toBe(true);
    });

    it("rejects a vector object property declared as an array", async () => {
      await expect(
        defineTestOntology(() => {
          defineObject({
            apiName: "foo",
            displayName: "Foo",
            pluralDisplayName: "Foos",
            titlePropertyApiName: "bar",
            primaryKeyPropertyApiName: "bar",
            properties: {
              bar: { type: "string" },
              embedding: { type: vector, array: true },
            },
          });
        }),
      ).rejects.toThrow(
        "Vector property 'com.palantir.embedding' cannot be an array",
      );
    });

    it("rejects a vector shared property type with a non-positive dimension", async () => {
      await expect(
        defineTestOntology(() => {
          defineSharedPropertyType({
            apiName: "embedding",
            type: { ...vector, dimension: 0 },
          });
        }),
      ).rejects.toThrow(
        "Vector property 'com.palantir.embedding' must have an integer 'dimension' of at least 1, but got 0",
      );
    });
  });

  describe("Decimal properties", () => {
    const defaultedIr = {
      type: "decimal",
      decimal: { precision: 5, scale: 2 },
    };

    it("defaults precision and scale on an object property", async () => {
      const result = await defineTestOntology(() => {
        defineObject({
          apiName: "foo",
          displayName: "Foo",
          pluralDisplayName: "Foos",
          titlePropertyApiName: "bar",
          primaryKeyPropertyApiName: "bar",
          properties: {
            bar: { type: "string" },
            amount: { type: "decimal" },
          },
        });
      });

      const objectType = Object.values(
        result.ontologyIr.ontology.objectTypes,
      )[0].objectType;
      const amount = Object.values(objectType.propertyTypes).find(
        (p) => p.apiName === "amount",
      )!;
      expect(amount.type).toEqual(defaultedIr);
    });

    it("defaults only the missing field on a shared property type", async () => {
      const result = await defineTestOntology(() => {
        defineSharedPropertyType({
          apiName: "amount",
          type: { type: "decimal", precision: 10 },
        });
      });

      const spt = Object.values(
        result.ontologyIr.ontology.sharedPropertyTypes,
      )[0].sharedPropertyType;
      expect(spt.type).toEqual({
        type: "decimal",
        decimal: { precision: 10, scale: 2 },
      });
    });

    it("defaults precision and scale on an interface-defined property", async () => {
      const result = await defineTestOntology(() => {
        defineInterface({
          apiName: "bar",
          displayName: "Bar",
          properties: { amount: { type: { type: "decimal" } } },
        });
      });

      const interfaceType = Object.values(
        result.ontologyIr.ontology.interfaceTypes,
      )[0].interfaceType;
      const prop = Object.values(interfaceType.propertiesV3)[0];
      invariant(prop.type === "interfaceDefinedPropertyType");
      expect(prop.interfaceDefinedPropertyType.type).toEqual(defaultedIr);
    });
  });
});
