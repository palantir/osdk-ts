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

import { fileURLToPath } from "node:url";

import type { InputShape } from "@osdk/client.unstable/api";
import type { ActionType, InterfaceType } from "@osdk/maker";
import {
  addDependency,
  defineInterface,
  defineObject,
  defineOntology,
  defineValueType,
  getImportedTypes,
  getValueTypeReferenceKey,
  importOntologyEntity,
  importSharedPropertyType,
  initializeOntologyState,
  OntologyEntityTypeEnum,
} from "@osdk/maker";
import { beforeEach, describe, expect, it } from "vitest";

import { defineOntologyV2 } from "../../api/defineOntologyV2.js";
import { ReadableIdGenerator } from "../../util/generateRid.js";
import {
  getExternalRecommendations,
  getInheritedInterfaceRecommendations,
  getValueTypeExternalRecommendations,
} from "./RecommendationUtils.js";

function callGetExternalRecommendations(
  result: Awaited<ReturnType<typeof defineOntologyV2>>,
) {
  return getExternalRecommendations({
    importedOntology: result.ontologyIr.importedOntology,
    producedValueTypes: result.ontologyIr.valueTypes.map(
      ({ blockData }) => blockData,
    ),
    importedTypes: result.importedTypes,
    inputShapes: result.shapes.inputShapes,
    importedProductMetadata: result.importedProductMetadata,
  });
}

describe("RecommendationUtils", () => {
  beforeEach(async () => {
    await defineOntology("com.palantir.", () => {}, undefined);
  });

  it("returns empty array when no imported entities", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      defineObject({
        apiName: "Foo",
        displayName: "Foo",
        pluralDisplayName: "Foos",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);
    expect(recs).toEqual([]);
  });

  it("generates recs for inherited interfaces without a recorded owner", async () => {
    initializeOntologyState("com.external.");
    const parent = defineInterface({
      apiName: "Parent",
      properties: { name: { type: "string" } },
    });
    const child = defineInterface({
      apiName: "Child",
      extends: parent,
    });
    const result = await defineOntologyV2("com.palantir.", () => {
      importOntologyEntity(child);
    });

    const recs = getInheritedInterfaceRecommendations(
      {
        producedValueTypes: [],
        importedTypes: result.importedTypes,
        inputShapes: result.shapes.inputShapes,
        importedProductMetadata: {
          packageNames: new Map(),
          randomnessKeys: new Map(),
          strict: true,
        },
      },
      result.ontologyIr.inheritedOntology,
    );

    expect(
      recs.map(({ upstreamPackageName, mappings }) => [
        upstreamPackageName,
        mappings.map(({ targetInputReadableId }) => targetInputReadableId),
      ]),
    ).toEqual([
      [
        "com.external",
        [ReadableIdGenerator.getForInterface("com.external.Parent")],
      ],
      [
        "com.external",
        [
          ReadableIdGenerator.getForInterfaceProperty(
            "com.external.Parent",
            "name",
          ),
        ],
      ],
    ]);
  });

  it("generates external recs for imported SPTs", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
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
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);
    const allMappings = recs.flatMap((r) => r.mappings);

    const sptReadableId = ReadableIdGenerator.getForSpt(
      "com.external.pkg.externalId",
    );
    expect(allMappings).toContainEqual({
      targetInputReadableId: sptReadableId,
      upstreamOutputReadableId: sptReadableId,
    });
  });

  it("generates external recs for imported object types with properties", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      importOntologyEntity({
        __type: OntologyEntityTypeEnum.OBJECT_TYPE,
        apiName: "ImportedObj",
        displayName: "ImportedObj",
        pluralDisplayName: "ImportedObjs",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: [
          { apiName: "id", displayName: "Id", type: "string" },
          { apiName: "name", displayName: "Name", type: "string" },
        ],
      });

      defineObject({
        apiName: "localObj",
        displayName: "Local Obj",
        pluralDisplayName: "Local Objs",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);
    const allMappings = recs.flatMap((r) => r.mappings);

    // Object type external rec
    const objReadableId = ReadableIdGenerator.getForObjectType("ImportedObj");
    expect(allMappings).toContainEqual({
      targetInputReadableId: objReadableId,
      upstreamOutputReadableId: objReadableId,
    });

    // Property external recs
    const propReadableId = ReadableIdGenerator.getForObjectProperty(
      "ImportedObj",
      "id",
    );
    expect(allMappings).toContainEqual({
      targetInputReadableId: propReadableId,
      upstreamOutputReadableId: propReadableId,
    });
  });

  it("generates external recs for imported interfaces", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      const importedInterface: InterfaceType = {
        apiName: "ImportedIface",
        displayMetadata: {
          displayName: "Imported Interface",
          description: "An imported interface",
        },
        extendsInterfaces: [],
        links: [],
        actionTypeConstraints: [],
        status: { type: "active", active: {} },
        propertiesV2: {},
        propertiesV3: {},
        searchable: true,
        __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
      };
      importOntologyEntity(importedInterface);

      defineObject({
        apiName: "localObj",
        displayName: "Local Obj",
        pluralDisplayName: "Local Objs",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);
    const allMappings = recs.flatMap((r) => r.mappings);

    const ifaceReadableId =
      ReadableIdGenerator.getForInterface("ImportedIface");
    expect(allMappings).toContainEqual({
      targetInputReadableId: ifaceReadableId,
      upstreamOutputReadableId: ifaceReadableId,
    });
  });

  it("generates external recs for imported interface-defined properties", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      const importedInterface: InterfaceType = {
        apiName: "com.external.pkg.ImportedIface",
        displayMetadata: {
          displayName: "Imported Interface",
          description: "An imported interface",
        },
        extendsInterfaces: [],
        links: [],
        actionTypeConstraints: [],
        status: { type: "active", active: {} },
        propertiesV2: {},
        propertiesV3: {
          interfaceProperty: {
            type: "string",
            required: false,
          },
        },
        searchable: true,
        __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
      };
      importOntologyEntity(importedInterface);

      defineObject({
        apiName: "localObj",
        displayName: "Local Obj",
        pluralDisplayName: "Local Objs",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);
    const propertyReadableId = ReadableIdGenerator.getForInterfaceProperty(
      "com.external.pkg.ImportedIface",
      "interfaceProperty",
    );

    expect(recs).toContainEqual({
      upstreamPackageName: "com.external.pkg",
      upstreamVersionCompatibility: {
        from: "0.0.0",
        until: "x.x.x",
      },
      mappings: [
        {
          targetInputReadableId: propertyReadableId,
          upstreamOutputReadableId: propertyReadableId,
        },
      ],
    });
  });

  it("generates external recs for imported interface action and parameter constraints", async () => {
    const packageNames = ["com.external.pkg", "other.pkg"];
    const result = await defineOntologyV2("com.palantir.", () => {
      for (const packageName of packageNames) {
        const importedInterface: InterfaceType = {
          apiName: `${packageName}.ImportedIface`,
          displayMetadata: { displayName: "Imported Interface" },
          extendsInterfaces: [],
          links: [],
          actionTypeConstraints: [
            {
              metadata: {
                apiName: "update",
                displayName: "Update",
                description: "Update the object",
              },
              parameters: {
                enabled: {
                  displayMetadata: {
                    apiName: "enabled",
                    displayName: "Enabled",
                  },
                  type: { type: "boolean", boolean: {} },
                  requireImplementation: true,
                },
                name: {
                  displayMetadata: { apiName: "name", displayName: "Name" },
                  type: { type: "string", string: {} },
                  requireImplementation: false,
                },
              },
              requireImplementation: true,
            },
            {
              metadata: {
                apiName: "delete",
                displayName: "Delete",
                description: "Delete the object",
              },
              parameters: {},
              requireImplementation: false,
            },
          ],
          status: { type: "active", active: {} },
          propertiesV2: {},
          propertiesV3: {},
          __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
        };
        importOntologyEntity(importedInterface);
      }
    });

    const recs = callGetExternalRecommendations(result);

    for (const packageName of packageNames) {
      const interfaceApiName = `${packageName}.ImportedIface`;
      const readableIds = [
        ReadableIdGenerator.getForInterface(interfaceApiName),
        ReadableIdGenerator.getForInterfaceActionTypeConstraint(
          interfaceApiName,
          "update",
        ),
        ReadableIdGenerator.getForInterfaceActionTypeConstraint(
          interfaceApiName,
          "delete",
        ),
        ReadableIdGenerator.getForInterfaceParameterConstraint(
          interfaceApiName,
          "update",
          "enabled",
        ),
        ReadableIdGenerator.getForInterfaceParameterConstraint(
          interfaceApiName,
          "update",
          "name",
        ),
      ];
      const packageRecs = recs.filter(
        (rec) => rec.upstreamPackageName === packageName,
      );
      const mappings = packageRecs.flatMap((rec) => rec.mappings);

      expect(mappings).toHaveLength(readableIds.length);
      for (const readableId of readableIds) {
        expect(result.shapes.inputShapes.has(readableId)).toBe(true);
        expect(mappings).toContainEqual({
          targetInputReadableId: readableId,
          upstreamOutputReadableId: readableId,
        });
      }
      for (const rec of packageRecs) {
        expect(rec.upstreamVersionCompatibility).toEqual({
          from: "0.0.0",
          until: "x.x.x",
        });
      }
    }
  });

  it("generates external recs for imported action types", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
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
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);
    const allMappings = recs.flatMap((r) => r.mappings);

    const actionReadableId =
      ReadableIdGenerator.getForActionType("importedAction");
    expect(allMappings).toContainEqual({
      targetInputReadableId: actionReadableId,
      upstreamOutputReadableId: actionReadableId,
    });
  });

  it("groups external recs by package name", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      importSharedPropertyType({
        apiName: "propA",
        packageName: "ext.pkg",
        typeHint: "string",
      });
      importSharedPropertyType({
        apiName: "propB",
        packageName: "ext.pkg",
        typeHint: "integer",
      });
      importSharedPropertyType({
        apiName: "propC",
        packageName: "other.pkg",
        typeHint: "boolean",
      });

      defineObject({
        apiName: "localObj",
        displayName: "Local Obj",
        pluralDisplayName: "Local Objs",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);

    // SPTs from "ext.pkg" should be grouped together
    const extPkgRec = recs.find((r) => r.upstreamPackageName === "ext.pkg");
    expect(extPkgRec).toBeDefined();
    expect(extPkgRec!.mappings).toHaveLength(2);

    // SPT from "other.pkg" should be in its own group
    const otherPkgRec = recs.find((r) => r.upstreamPackageName === "other.pkg");
    expect(otherPkgRec).toBeDefined();
    expect(otherPkgRec!.mappings).toHaveLength(1);
  });

  it("uses captured ownership and salt after another ontology is registered", async () => {
    const originalSalt = "11111111-1111-1111-1111-111111111111";
    const result = await defineOntologyV2("local.", () => {
      importSharedPropertyType({
        apiName: "com.example.Label",
        typeHint: "string",
      });
      addDependency("com.example", fileURLToPath(import.meta.url), {
        dependencyKey: "com.example",
        packageNames: {
          SHARED_PROPERTY_TYPE: { "com.example.Label": "original-package" },
        },
        randomnessKeys: { "original-package": originalSalt },
        incompletePackageMetadata: false,
      });
    });

    await defineOntologyV2("next.", () => {
      addDependency("com.example", fileURLToPath(import.meta.url), {
        dependencyKey: "com.example",
        packageNames: {
          SHARED_PROPERTY_TYPE: { "com.example.Label": "replacement-package" },
        },
        randomnessKeys: { "replacement-package": null },
        incompletePackageMetadata: false,
      });
    });

    expect(
      callGetExternalRecommendations(result).map(
        ({ upstreamPackageName, upstreamRandomnessKey }) => ({
          upstreamPackageName,
          upstreamRandomnessKey,
        }),
      ),
    ).toEqual([
      {
        upstreamPackageName: "original-package",
        upstreamRandomnessKey: originalSalt,
      },
    ]);
  });

  it("fails fast when strict metadata is missing an entity owner or randomnessKey", async () => {
    const result = await defineOntologyV2("local.", () => {
      importSharedPropertyType({
        apiName: "com.example.Label",
        typeHint: "string",
      });
      addDependency("com.example", fileURLToPath(import.meta.url), {
        dependencyKey: "com.example",
        packageNames: {},
        randomnessKeys: {},
        incompletePackageMetadata: false,
      });
    });

    expect(() => callGetExternalRecommendations(result)).toThrow(
      /Missing Marketplace package name for SHARED_PROPERTY_TYPE "com\.example\.Label"/u,
    );

    expect(() =>
      getExternalRecommendations({
        importedOntology: result.ontologyIr.importedOntology,
        producedValueTypes: [],
        importedTypes: result.importedTypes,
        inputShapes: result.shapes.inputShapes,
        importedProductMetadata: {
          packageNames: new Map([
            [
              OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
              new Map([["com.example.Label", "pkg"]]),
            ],
          ]),
          randomnessKeys: new Map(),
          strict: true,
        },
      }),
    ).toThrow(/Missing randomnessKeys entry for Marketplace package "pkg"/u);
  });

  it("resolves value-type ownership per version with legacy namespace fallback", () => {
    const values = ["1.0.0", "2.0.0"].map((version) =>
      defineValueType({
        apiName: "Text",
        displayName: "Text",
        type: { type: "string" },
        version,
      }),
    );
    const valueTypeShape: InputShape = {
      type: "valueType",
      valueType: {
        about: {
          fallbackTitle: "Text",
          fallbackDescription: "",
          localizedTitle: {},
          localizedDescription: {},
        },
        baseType: {
          type: "primitive",
          primitive: { type: "string", string: {} },
        },
      },
    };
    const inputShapes = new Map(
      values.map(({ version }) => [
        ReadableIdGenerator.getForConsumedValueType("Text", version),
        valueTypeShape,
      ]),
    );
    const productMetadata = {
      packageNames: new Map([
        [
          OntologyEntityTypeEnum.VALUE_TYPE,
          new Map([
            [getValueTypeReferenceKey("Text", "1.0.0"), "marketplace-product"],
          ]),
        ],
      ]),
      randomnessKeys: new Map<string, string | null>([
        ["marketplace-product", null],
      ]),
      strict: false,
    };

    const recommendations = getValueTypeExternalRecommendations(
      [],
      { ...getImportedTypes(), VALUE_TYPE: { Text: values } },
      inputShapes,
      productMetadata,
    );

    expect(
      recommendations.map(
        ({ upstreamPackageName, upstreamRandomnessKey, mappings }) => [
          upstreamPackageName,
          upstreamRandomnessKey,
          mappings.map(({ targetInputReadableId }) => targetInputReadableId),
        ],
      ),
    ).toEqual([
      ["marketplace-product", undefined, ["consumed-value-type-Text-1.0.0"]],
      ["com.palantir", undefined, ["consumed-value-type-Text-2.0.0"]],
    ]);
  });

  it("all external recs have version range from 0.0.0 to x.x.x", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      importSharedPropertyType({
        apiName: "prop",
        packageName: "ext.pkg",
        typeHint: "string",
      });

      defineObject({
        apiName: "localObj",
        displayName: "Local Obj",
        pluralDisplayName: "Local Objs",
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    const recs = callGetExternalRecommendations(result);

    for (const rec of recs) {
      expect(rec.upstreamVersionCompatibility).toEqual({
        from: "0.0.0",
        until: "x.x.x",
      });
    }
  });
});
