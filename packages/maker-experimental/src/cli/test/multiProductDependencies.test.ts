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

import * as fs from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import type { OntologyBlockDataV2 } from "@osdk/client.unstable";
import { consola } from "consola";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import main from "../main.js";
import type {
  BlockDataAddOn,
  BlockGeneratorResult,
} from "../marketplaceSerialization/BlockGeneratorResult.js";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const PRODUCT_A_SALT = "b35a33b7-ab4e-4571-bc2a-832a11e45ae3";

// Three-product chain (a -> b -> c) exercising ValueTypes (direct & nested),
// SharedPropertyTypes, Interfaces (including a nested API name), ObjectTypes,
// LinkTypes, and ActionTypes flowing both directly and transitively.
const PRODUCT_A_SOURCE = `
  import {
    defineCreateObjectAction,
    defineInterface,
    defineLink,
    defineObject,
    defineSharedPropertyType,
    defineValueType,
  } from "@osdk/maker";

  const text = defineValueType({
    apiName: "Text",
    displayName: "Text",
    type: { type: "string" },
    version: "1.0.0",
  });
  const label = defineSharedPropertyType({
    apiName: "Label",
    type: "string",
    valueType: text,
  });
  defineInterface({
    apiName: "other.namespace.Named",
    properties: {
      name: { type: "string" },
      Label: label,
    },
  });
  const department = defineObject({
    apiName: "Department",
    displayName: "Department",
    pluralDisplayName: "Departments",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "id",
    properties: {
      id: { type: "string" },
      label: { type: "string", sharedPropertyType: label },
    },
  });
  defineCreateObjectAction({ objectType: department });
  defineLink({
    apiName: "departmentParent",
    one: { object: department, metadata: { apiName: "parent" } },
    toMany: { object: department, metadata: { apiName: "children" } },
    manyForeignKeyProperty: "id",
  });
`;

const PRODUCT_B_SOURCE = `
  import {
    defineCreateObjectAction,
    defineInterface,
    defineLink,
    defineObject,
    defineValueType,
  } from "@osdk/maker";
  import { department, label, named, textValueType } from "../a/index.js";

  const wrappedText = defineValueType({
    apiName: "WrappedText",
    displayName: "Wrapped Text",
    type: {
      type: {
        type: "struct",
        fields: [{ identifier: "text", baseType: "string" }],
      },
      constraints: [
        {
          constraint: {
            elementConstraints: { text: textValueType },
          },
        },
      ],
    },
    version: "1.0.0",
  });
  const person = defineInterface({
    apiName: "Person",
    extendsInterfaces: [named],
    properties: {
      role: { type: "string" },
    },
  });
  const employee = defineObject({
    apiName: "Employee",
    displayName: "Employee",
    pluralDisplayName: "Employees",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "id",
    implementsInterfaces: [
      {
        implements: named,
        propertyMapping: [
          { interfaceProperty: "name", mapsTo: "name" },
          { interfaceProperty: "com.example.a.Label", mapsTo: "label" },
        ],
      },
      {
        implements: person,
        propertyMapping: [{ interfaceProperty: "role", mapsTo: "role" }],
      },
    ],
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      role: { type: "string" },
      label: { type: "string", sharedPropertyType: label },
      departmentId: { type: "string" },
    },
  });
  defineCreateObjectAction({ objectType: employee });
  defineLink({
    apiName: "employeeDepartment",
    one: { object: department, metadata: { apiName: "department" } },
    toMany: { object: employee, metadata: { apiName: "employees" } },
    manyForeignKeyProperty: "departmentId",
  });
  defineLink({
    apiName: "employeeManager",
    one: { object: employee, metadata: { apiName: "manager" } },
    toMany: { object: employee, metadata: { apiName: "reports" } },
    manyForeignKeyProperty: "id",
  });
  wrappedText.apiName;
`;

const PRODUCT_C_SOURCE = `
  import { defineObject } from "@osdk/maker";
  import {
    createObjectEmployee,
    employee,
    employeeManager,
    person,
    wrappedTextValueType,
  } from "../b/index.js";

  [employee, person, employeeManager, createObjectEmployee].forEach(
    (entity) => entity.apiName,
  );
  defineObject({
    apiName: "Assignment",
    displayName: "Assignment",
    pluralDisplayName: "Assignments",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "id",
    properties: {
      id: { type: "string" },
      payload: {
        type: {
          type: "struct",
          structDefinition: {
            text: { fieldType: "string" },
          },
        },
        valueType: wrappedTextValueType,
      },
    },
  });
`;

interface GeneratedProduct {
  blocks: BlockGeneratorResult[];
  valueTypes: BlockGeneratorResult[];
  dependencies: Record<string, string>;
  indexTs: string;
}

function extractAddDependencyCall(indexTs: string): string {
  const match = indexTs.match(/addDependency\([\s\S]*?\);/u);
  expect(match).not.toBeNull();
  return match![0];
}

function snapshotOutputs(
  productB: GeneratedProduct,
  productC: GeneratedProduct,
) {
  return {
    bAddDependency: extractAddDependencyCall(productB.indexTs),
    bDependencies: productB.dependencies,
    cDependencies: productC.dependencies,
    bValueTypeRecommendations: productB.valueTypes.flatMap(
      (block) => block.external_recommendations,
    ),
    bRecommendations: productB.blocks.flatMap(
      (block) => block.external_recommendations,
    ),
    cRecommendations: productC.blocks.flatMap(
      (block) => block.external_recommendations,
    ),
  };
}

/** Rewrites generated index.ts to simulate pre-change two-argument addDependency output. */
async function convertToLegacyAddDependency(
  indexPath: string,
): Promise<string> {
  const original = await fs.readFile(indexPath, "utf8");
  const legacy = original.replace(
    /addDependency\(([^,]+),\s*new URL\(import\.meta\.url\)\.pathname,\s*\{[\s\S]*?\n\}\);/u,
    "addDependency($1, new URL(import.meta.url).pathname);",
  );
  expect(legacy).not.toBe(original);
  await fs.writeFile(indexPath, legacy);
  return legacy;
}

describe("maker-experimental CLI multi-product integration", () => {
  let workDir: string;

  beforeEach(async () => {
    vi.spyOn(consola, "log").mockImplementation(() => {});
    vi.spyOn(consola, "info").mockImplementation(() => {});
    vi.spyOn(consola, "success").mockImplementation(() => {});
    // Inputs and generated exports resolve @osdk/maker from this package.
    workDir = await fs.mkdtemp(path.join(TEST_DIR, ".tmp-product-"));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await fs.rm(workDir, { recursive: true, force: true });
  });

  async function generate(
    product: string,
    source: string,
    flags: string[] = [],
  ): Promise<GeneratedProduct> {
    const root = path.join(workDir, product);
    await fs.mkdir(root, { recursive: true });
    await fs.writeFile(
      path.join(root, "package.json"),
      JSON.stringify({ type: "module", version: "1.2.3" }),
    );
    const input = path.join(root, "ontology.ts");
    await fs.writeFile(input, source);
    await main([
      "node",
      "maker-experimental",
      "-i",
      input,
      "-o",
      path.join(root, "build", "blocks.json"),
      "-b",
      path.join(root, "build"),
      "-c",
      root,
      "--valueTypesOutput",
      path.join(root, "build", "value-types.json"),
      "--apiNamespace",
      `com.example.${product}`,
      ...flags,
    ]);
    const [blocksRaw, valueTypesRaw, depsRaw, indexTs] = await Promise.all([
      fs.readFile(path.join(root, "build", "blocks.json"), "utf8"),
      fs
        .readFile(path.join(root, "build", "value-types.json"), "utf8")
        .catch(() => "[]"),
      fs.readFile(path.join(root, "build", "dependencies.json"), "utf8"),
      fs.readFile(path.join(root, "index.ts"), "utf8"),
    ]);
    return {
      blocks: JSON.parse(blocksRaw) as BlockGeneratorResult[],
      valueTypes: JSON.parse(valueTypesRaw) as BlockGeneratorResult[],
      dependencies: JSON.parse(depsRaw) as Record<string, string>,
      indexTs,
    };
  }

  function recommendationsByInputId(blocks: BlockGeneratorResult[]) {
    const byInputId = new Map<
      string,
      {
        upstreamPackageName: string;
        upstreamRandomnessKey?: string;
        upstreamOutputReadableId: string;
      }
    >();
    for (const rec of blocks.flatMap(
      (block) => block.external_recommendations,
    )) {
      for (const mapping of rec.mappings) {
        byInputId.set(mapping.targetInputReadableId, {
          upstreamPackageName: rec.upstreamPackageName,
          upstreamRandomnessKey: rec.upstreamRandomnessKey,
          upstreamOutputReadableId: mapping.upstreamOutputReadableId,
        });
      }
    }
    return byInputId;
  }

  it("propagates explicit identity, dotted package names, and salts across a -> b -> c", async () => {
    const productA = await generate("a", PRODUCT_A_SOURCE, [
      "--mavenCoordinate",
      "com.example:product-a",
      "--packageName",
      "legacy.product.a",
      "--randomnessKey",
      PRODUCT_A_SALT,
    ]);
    const productB = await generate("b", PRODUCT_B_SOURCE, [
      "--mavenCoordinate",
      "com.example:product-b",
    ]);
    const productC = await generate("c", PRODUCT_C_SOURCE, [
      "--mavenCoordinate",
      "com.example:product-c",
    ]);

    // Generated code carries 3-arg addDependency with transitive ownership and salt, and no legacy flag.
    expect(productA.indexTs).toContain(
      '"dependencyKey": "com.example:product-a"',
    );
    expect(productB.indexTs).toContain(
      '"dependencyKey": "com.example:product-b"',
    );
    expect(productB.indexTs).toContain(
      `"legacy.product.a": "${PRODUCT_A_SALT}"`,
    );
    expect(productB.indexTs).toContain('"com.example.product-b": null');
    expect(productB.indexTs).toContain('"incompletePackageMetadata": false');

    // dependencies.json records only direct Maven coordinates.
    expect(productA.dependencies).toEqual({});
    expect(productB.dependencies).toEqual({ "com.example:product-a": "1.2.3" });
    expect(productC.dependencies).toEqual({ "com.example:product-b": "1.2.3" });

    // B's nested value type block recommends A's Text value type with A's packageName and salt.
    const bValueTypeRecs = recommendationsByInputId(productB.valueTypes);
    expect(bValueTypeRecs.get("consumed-value-type-Text-1.0.0")).toEqual({
      upstreamPackageName: "legacy.product.a",
      upstreamRandomnessKey: PRODUCT_A_SALT,
      upstreamOutputReadableId: "produced-value-type-Text-1.0.0",
    });

    // B's ontology block recommends A's direct shapes (including a nested interface API name)
    // with A's packageName and salt.
    const bRecs = recommendationsByInputId(productB.blocks);
    for (const [inputId, outputId] of [
      [
        "object-type-com.example.a.Department",
        "object-type-com.example.a.Department",
      ],
      [
        "interface-com.example.a.other.namespace.Named",
        "interface-com.example.a.other.namespace.Named",
      ],
      [
        "interface-property-type-com.example.a.other.namespace.Named-name",
        "interface-property-type-com.example.a.other.namespace.Named-name",
      ],
    ] as const) {
      expect(bRecs.get(inputId)).toEqual({
        upstreamPackageName: "legacy.product.a",
        upstreamRandomnessKey: PRODUCT_A_SALT,
        upstreamOutputReadableId: outputId,
      });
    }

    // C imports only B, yet transitive shapes from A still resolve to A's packageName and salt,
    // while B's shapes resolve to B's colon-normalized packageName without a salt.
    const cRecs = recommendationsByInputId(productC.blocks);
    for (const [inputId, outputId] of [
      [
        "shared-property-type-com.example.a.Label",
        "shared-property-type-com.example.a.Label",
      ],
      ["consumed-value-type-Text-1.0.0", "produced-value-type-Text-1.0.0"],
    ] as const) {
      expect(cRecs.get(inputId)).toEqual({
        upstreamPackageName: "legacy.product.a",
        upstreamRandomnessKey: PRODUCT_A_SALT,
        upstreamOutputReadableId: outputId,
      });
    }

    for (const [inputId, outputId] of [
      [
        "object-type-com.example.b.Employee",
        "object-type-com.example.b.Employee",
      ],
      [
        "com.example.b.Employee-property-type-id",
        "com.example.b.Employee-property-type-id",
      ],
      ["interface-com.example.b.Person", "interface-com.example.b.Person"],
      [
        "interface-property-type-com.example.b.Person-role",
        "interface-property-type-com.example.b.Person-role",
      ],
      ["link-type-employee-manager", "link-type-employee-manager"],
      [
        "action-type-com.example.b.create-object-employee",
        "action-type-com.example.b.create-object-employee",
      ],
      [
        "consumed-value-type-WrappedText-1.0.0",
        "produced-value-type-WrappedText-1.0.0",
      ],
    ] as const) {
      expect(cRecs.get(inputId)).toEqual({
        upstreamPackageName: "com.example.product-b",
        upstreamRandomnessKey: undefined,
        upstreamOutputReadableId: outputId,
      });
    }
    expect(snapshotOutputs(productB, productC)).toMatchSnapshot();
  });

  it("supports legacy two-argument addDependency across a -> b -> c via namespace fallback", async () => {
    await generate("a", PRODUCT_A_SOURCE);
    const legacyA = await convertToLegacyAddDependency(
      path.join(workDir, "a", "index.ts"),
    );
    expect(legacyA).toContain(
      'addDependency("com.example.a", new URL(import.meta.url).pathname);',
    );

    const productB = await generate("b", PRODUCT_B_SOURCE);
    const legacyB = await convertToLegacyAddDependency(
      path.join(workDir, "b", "index.ts"),
    );
    expect(legacyB).toContain(
      'addDependency("com.example.b", new URL(import.meta.url).pathname);',
    );

    const productC = await generate("c", PRODUCT_C_SOURCE);

    expect(productB.dependencies).toEqual({ "com.example.a": "1.2.3" });
    expect(productC.dependencies).toEqual({ "com.example.b": "1.2.3" });

    // B's nested value type falls back to A's namespace with no salt.
    const bValueTypeRecs = recommendationsByInputId(productB.valueTypes);
    expect(bValueTypeRecs.get("consumed-value-type-Text-1.0.0")).toEqual({
      upstreamPackageName: "com.example.a",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "produced-value-type-Text-1.0.0",
    });

    const bRecs = recommendationsByInputId(productB.blocks);
    expect(bRecs.get("object-type-com.example.a.Department")).toEqual({
      upstreamPackageName: "com.example.a",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "object-type-com.example.a.Department",
    });
    // Under legacy namespace inference, nested API names drop only the last segment.
    expect(bRecs.get("interface-com.example.a.other.namespace.Named")).toEqual({
      upstreamPackageName: "com.example.a.other.namespace",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "interface-com.example.a.other.namespace.Named",
    });

    const cRecs = recommendationsByInputId(productC.blocks);
    expect(cRecs.get("shared-property-type-com.example.a.Label")).toEqual({
      upstreamPackageName: "com.example.a",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "shared-property-type-com.example.a.Label",
    });
    expect(cRecs.get("consumed-value-type-Text-1.0.0")).toEqual({
      upstreamPackageName: "com.example.a",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "produced-value-type-Text-1.0.0",
    });
    expect(cRecs.get("object-type-com.example.b.Employee")).toEqual({
      upstreamPackageName: "com.example.b",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "object-type-com.example.b.Employee",
    });
    expect(cRecs.get("consumed-value-type-WrappedText-1.0.0")).toEqual({
      upstreamPackageName: "com.example.b",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "produced-value-type-WrappedText-1.0.0",
    });
    expect(snapshotOutputs(productB, productC)).toMatchSnapshot();
  });

  it("handles mixed legacy a (2-arg) -> new b (3-arg) -> new c without failing strict checks", async () => {
    await generate("a", PRODUCT_A_SOURCE);
    await convertToLegacyAddDependency(path.join(workDir, "a", "index.ts"));

    const productB = await generate("b", PRODUCT_B_SOURCE, [
      "--mavenCoordinate",
      "com.example:product-b",
    ]);
    expect(productB.indexTs).toContain('"incompletePackageMetadata": true');

    const productC = await generate("c", PRODUCT_C_SOURCE, [
      "--mavenCoordinate",
      "com.example:product-c",
    ]);

    expect(productB.dependencies).toEqual({ "com.example.a": "1.2.3" });
    expect(productC.dependencies).toEqual({ "com.example:product-b": "1.2.3" });

    const cRecs = recommendationsByInputId(productC.blocks);
    // B's entities still get B's explicit package name.
    expect(cRecs.get("object-type-com.example.b.Employee")).toEqual({
      upstreamPackageName: "com.example.product-b",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "object-type-com.example.b.Employee",
    });
    expect(cRecs.get("consumed-value-type-WrappedText-1.0.0")).toEqual({
      upstreamPackageName: "com.example.product-b",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "produced-value-type-WrappedText-1.0.0",
    });
    // A's transitive legacy entities fall back to A's namespace instead of throwing.
    expect(cRecs.get("shared-property-type-com.example.a.Label")).toEqual({
      upstreamPackageName: "com.example.a",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "shared-property-type-com.example.a.Label",
    });
    expect(cRecs.get("consumed-value-type-Text-1.0.0")).toEqual({
      upstreamPackageName: "com.example.a",
      upstreamRandomnessKey: undefined,
      upstreamOutputReadableId: "produced-value-type-Text-1.0.0",
    });
    expect(snapshotOutputs(productB, productC)).toMatchSnapshot();
  });

  it("declares inputs for the interfaces an implemented imported interface extends", async () => {
    await generate(
      "a",
      `
        import { defineInterface, defineInterfaceLinkConstraint } from "@osdk/maker";

        const c = defineInterface({
          apiName: "C",
          properties: { c1: { type: "string" } },
        });
        const b = defineInterface({ apiName: "B" });
        const a = defineInterface({ apiName: "A", extends: c });
        defineInterfaceLinkConstraint({
          apiName: "toB",
          from: a,
          toOne: b,
          required: false,
        });
      `,
      ["--mavenCoordinate", "com.example:product-a"],
    );
    const productB = await generate(
      "b",
      `
        import { defineObject } from "@osdk/maker";
        import { a } from "../a/index.js";

        defineObject({
          apiName: "Thing",
          displayName: "Thing",
          pluralDisplayName: "Things",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          properties: { id: { type: "string" } },
          implementsInterfaces: [
            {
              implements: a,
              propertyMapping: [{ interfaceProperty: "c1", mapsTo: "id" }],
            },
          ],
        });
      `,
      ["--mavenCoordinate", "com.example:product-b"],
    );

    const ontology = productB.blocks.find(
      ({ block_identifier }) => block_identifier === "ontology",
    )!;
    const propertyId = "interface-property-type-com.example.a.C-c1";
    const interfaceInputs = Object.keys(ontology.inputs)
      .filter((id) => id.startsWith("interface-"))
      .sort();
    expect(interfaceInputs).toEqual([
      "interface-com.example.a.A",
      "interface-com.example.a.C",
      propertyId,
    ]);
    const recommendations = recommendationsByInputId(productB.blocks);
    for (const id of interfaceInputs) {
      expect(recommendations.get(id)).toEqual({
        upstreamPackageName: "com.example.product-a",
        upstreamRandomnessKey: undefined,
        upstreamOutputReadableId: id,
      });
    }

    const { objectTypes, knownIdentifiers } = JSON.parse(
      await fs.readFile(
        path.join(ontology.block_data_directory, "ontology.json"),
        "utf8",
      ),
    ) as OntologyBlockDataV2;
    const [implementation] =
      Object.values(objectTypes)[0].objectType.implementsInterfaces2;
    expect(
      Object.keys(implementation.propertiesV2).map(
        (rid) => knownIdentifiers.interfacePropertyTypes[rid],
      ),
    ).toEqual([
      (ontology.add_on_override as BlockDataAddOn).idToBlockShapeId[propertyId],
    ]);
  });
});
