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
import * as path from "node:path";
import { pathToFileURL } from "node:url";

import type * as Ontologies from "@osdk/foundry.ontologies";
import {
  type ActionType,
  defineOntology,
  getImportedTypes,
  type ObjectType,
} from "@osdk/maker";
import { describe, expect } from "vitest";

import main from "../../cli/main.js";
import {
  convertOntologyFullMetadata,
  writeImportedOntology,
} from "../writeImportedOntology.js";
import {
  createActionType,
  createMetadata,
  createObjectType,
  createProperty,
  createSampleMetadata,
  it,
} from "./testUtils.js";

describe("convertOntologyFullMetadata", () => {
  it.each([
    ["ACTIVE", "active"],
    ["EXPERIMENTAL", "experimental"],
    ["ENDORSED", "active"],
    ["DEPRECATED", "active"],
  ] as const)(
    "maps %s object and action statuses to %s",
    (status, expected) => {
      const converted = convertOntologyFullMetadata(
        createMetadata({
          objectTypes: { Employee: createObjectType({ status }) },
          actionTypes: { createEmployee: createActionType({ status }) },
        }),
      );
      expect(converted.OBJECT_TYPE["com.example.Employee"].status).toBe(
        expected,
      );
      expect(converted.ACTION_TYPE["com.example.createEmployee"].status).toBe(
        expected,
      );
    },
  );

  it("rejects unknown object statuses and names the status", () => {
    const metadata = createSampleMetadata();
    // Platform metadata can contain statuses newer than the installed SDK.
    (metadata.objectTypes.Employee.objectType as { status: string }).status =
      "FUTURE_STATUS";

    expect(() => convertOntologyFullMetadata(metadata)).toThrowError(
      "Unknown object status: FUTURE_STATUS",
    );
  });

  it("rejects unknown action statuses and names the status", () => {
    const metadata = createSampleMetadata();
    // Platform metadata can contain statuses newer than the installed SDK.
    (metadata.actionTypes.createEmployee as { status: string }).status =
      "FUTURE_STATUS";

    expect(() => convertOntologyFullMetadata(metadata)).toThrowError(
      "Unknown action status: FUTURE_STATUS",
    );
  });

  it("preserves decimal types and infers numeric allowed values", () => {
    const converted = convertOntologyFullMetadata(createDecimalMetadata());
    const properties = converted.OBJECT_TYPE["com.example.Employee"].properties;
    expect(properties).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          apiName: "bonus",
          type: { type: "decimal", precision: 3, scale: 2 },
        }),
        expect.objectContaining({
          apiName: "rating",
          type: { type: "decimal" },
        }),
      ]),
    );
    expect(converted.ACTION_TYPE["com.example.setBonus"].parameters).toEqual([
      expect.objectContaining({
        id: "bonus",
        type: { type: "decimal", decimal: { precision: 3, scale: 2 } },
        validation: { allowedValues: { type: "range" }, required: true },
      }),
    ]);
  });
});

describe("writeImportedOntology", () => {
  it("generates the same modules from legacy and product imports files", async ({
    outputDir,
  }) => {
    const metadata = createSampleMetadata();
    const legacyInput = path.join(outputDir, "ontology-full-metadata.json");
    const productInput = path.join(outputDir, "imports.json");
    fs.writeFileSync(legacyInput, JSON.stringify(metadata));
    fs.writeFileSync(
      productInput,
      JSON.stringify({
        schemaVersion: 1,
        importedEntities: [
          ...Object.values(metadata.objectTypes).map((objectType) => ({
            source: { type: "external", rid: objectType.objectType.rid },
            metadata: {
              type: "objectType",
              objectType: { ...objectType, ontologyRid: metadata.ontology.rid },
            },
          })),
          ...Object.values(metadata.actionTypes).map((actionType) => ({
            source: { type: "external", rid: actionType.rid },
            metadata: {
              type: "actionType",
              actionType: {
                actionType,
                fullLogicRules: [],
                ontologyRid: metadata.ontology.rid,
              },
            },
          })),
        ],
      }),
    );

    const legacyOutput = path.join(outputDir, "legacy");
    const productOutput = path.join(outputDir, "product");
    for (const [input, output] of [
      [legacyInput, legacyOutput],
      [productInput, productOutput],
    ]) {
      await main(["node", "maker-import", "-i", input, "-o", output]);
    }

    const expected = readModules(legacyOutput);
    expect(Object.keys(expected)).toHaveLength(3);
    expect(readModules(productOutput)).toEqual(expected);
  });

  it("imports canonical SPT dependencies through generated object proxies", async ({
    outputDir,
  }) => {
    const sptApiName = "com.example.fullName";
    writeImportedOntology(
      createMetadata({
        objectTypes: {
          Employee: {
            ...createObjectType(),
            sharedPropertyTypeMapping: { [sptApiName]: "fullName" },
          },
        },
        sharedPropertyTypes: {
          [sptApiName]: {
            apiName: sptApiName,
            rid: "ri.ontology.main.shared-property.full-name",
            displayName: "Canonical Full Name",
            description: "Canonical description",
            dataType: {
              type: "array",
              subType: { type: "string" },
              reducers: [],
            },
            typeClasses: [],
          },
        },
      }),
      outputDir,
    );

    await defineOntology(
      "com.local.",
      async () => {
        const { employee }: { employee: ObjectType } = await import(
          pathToFileURL(
            path.join(outputDir, "codegen/object-types/employee.ts"),
          ).href
        );
        expect(employee.apiName).toBe("com.example.Employee");
      },
      undefined,
    );

    expect(getImportedTypes().SHARED_PROPERTY_TYPE).toEqual({
      [sptApiName]: {
        __type: "SHARED_PROPERTY_TYPE",
        apiName: sptApiName,
        ridHint: "ri.ontology.main.shared-property.full-name",
        nonNameSpacedApiName: "fullName",
        displayName: "Canonical Full Name",
        description: "Canonical description",
        type: "string",
        array: true,
      },
    });
  });

  it("generates object type files", ({ outputDir }) => {
    writeImportedOntology(createSampleMetadata(), outputDir);

    const objectFile = fs.readFileSync(
      path.join(outputDir, "codegen/object-types/employee.ts"),
      "utf-8",
    );
    expect(objectFile).toContain("wrapWithProxy");
    expect(objectFile).toContain("OntologyEntityTypeEnum.OBJECT_TYPE");
    expect(objectFile).toContain('"com.example.Employee"');
    expect(objectFile).toContain('"employeeId"');
    expect(objectFile).toContain("export const employee");
    expect(objectFile).toContain(
      "ri.ontology.main.object-type.com.example.Employee",
    );
  });

  it("generates action type files", ({ outputDir }) => {
    writeImportedOntology(createSampleMetadata(), outputDir);

    const actionFile = fs.readFileSync(
      path.join(outputDir, "codegen/action-types/createEmployee.ts"),
      "utf-8",
    );
    expect(actionFile).toContain("wrapWithProxy");
    expect(actionFile).toContain("OntologyEntityTypeEnum.ACTION_TYPE");
    expect(actionFile).toContain('"com.example.createEmployee"');
    expect(actionFile).toContain(
      '"ridHint": "ri.actions.main.action-type.create-employee"',
    );
    expect(actionFile).toContain('"objectReference"');
    expect(actionFile).toContain("export const createEmployee");
  });

  it("preserves decimal bounds on the generated property and parameter", async ({
    outputDir,
  }) => {
    writeImportedOntology(createDecimalMetadata(), outputDir);

    await defineOntology(
      "com.local.",
      async () => {
        const { employee }: { employee: ObjectType } = await import(
          pathToFileURL(
            path.join(outputDir, "codegen/object-types/employee.ts"),
          ).href
        );
        const { setBonus }: { setBonus: ActionType } = await import(
          pathToFileURL(
            path.join(outputDir, "codegen/action-types/setBonus.ts"),
          ).href
        );
        expect(
          employee.properties?.find((property) => property.apiName === "bonus")
            ?.type,
        ).toStrictEqual({
          type: "decimal",
          precision: 3,
          scale: 2,
        });
        expect(
          employee.properties?.find((property) => property.apiName === "rating")
            ?.type,
        ).toStrictEqual({ type: "decimal" });
        expect(
          setBonus.parameters?.find((parameter) => parameter.id === "bonus")
            ?.type,
        ).toStrictEqual({
          type: "decimal",
          decimal: { precision: 3, scale: 2 },
        });
      },
      undefined,
    );
  });

  it("generates index.ts with re-exports", ({ outputDir }) => {
    writeImportedOntology(createSampleMetadata(), outputDir);

    const indexFile = fs.readFileSync(
      path.join(outputDir, "index.ts"),
      "utf-8",
    );
    expect(indexFile).toContain("export { employee }");
    expect(indexFile).toContain("export { createEmployee }");
  });

  it("does not generate an index for an empty ontology", ({ outputDir }) => {
    writeImportedOntology(createMetadata(), outputDir);

    expect(fs.existsSync(path.join(outputDir, "index.ts"))).toBe(false);
  });

  it("disambiguates cross-namespace name conflicts within the same type", ({
    outputDir,
  }) => {
    const metadata = createMetadata({
      objectTypes: {
        "com.a.Foo": createObjectType({
          apiName: "com.a.Foo",
          displayName: "Foo A",
        }),
        "com.b.Foo": createObjectType({
          apiName: "com.b.Foo",
          displayName: "Foo B",
        }),
      },
    });
    writeImportedOntology(metadata, outputDir);

    expect(
      fs.existsSync(path.join(outputDir, "codegen/object-types/comAFoo.ts")),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(outputDir, "codegen/object-types/comBFoo.ts")),
    ).toBe(true);
    const indexFile = fs.readFileSync(
      path.join(outputDir, "index.ts"),
      "utf-8",
    );
    expect(indexFile).toContain("export { comAFoo }");
    expect(indexFile).toContain("export { comBFoo }");
    expect(indexFile).not.toContain("export { foo }");
  });

  it("disambiguates cross-type name conflicts", ({ outputDir }) => {
    const metadata = createMetadata({
      objectTypes: {
        Foo: createObjectType({ apiName: "Foo", displayName: "Foo" }),
      },
      sharedPropertyTypes: {
        Foo: {
          apiName: "Foo",
          displayName: "Foo",
          dataType: { type: "string" },
          rid: "ri.ontology.main.shared-property.foo",
          typeClasses: [],
        },
      },
    });
    writeImportedOntology(metadata, outputDir);

    const indexFile = fs.readFileSync(
      path.join(outputDir, "index.ts"),
      "utf-8",
    );
    const exports = indexFile
      .split("\n")
      .filter((line) => line.includes("export"));
    expect(exports).toHaveLength(2);
    expect(indexFile).toContain("export { foo }");
    expect(indexFile).toContain("export { foo1 }");
  });
});

function createDecimalMetadata(): Ontologies.OntologyFullMetadata {
  return createMetadata({
    objectTypes: {
      Employee: createObjectType({
        titleProperty: "employeeId",
        properties: {
          employeeId: createProperty("employeeId", { type: "string" }),
          bonus: createProperty("bonus", {
            type: "decimal",
            precision: 3,
            scale: 2,
          }),
          rating: createProperty("rating", { type: "decimal" }),
        },
      }),
    },
    actionTypes: {
      setBonus: createActionType({
        apiName: "com.example.setBonus",
        displayName: "Set Bonus",
        parameters: {
          bonus: {
            displayName: "Bonus",
            dataType: { type: "decimal", precision: 3, scale: 2 },
            required: true,
            typeClasses: [],
          },
        },
        operations: [],
      }),
    },
  });
}

function readModules(directory: string): Record<string, string> {
  return Object.fromEntries(
    fs
      .readdirSync(directory, { recursive: true })
      .map(String)
      .filter((file) => file.endsWith(".ts"))
      .map((file) => [
        file,
        fs.readFileSync(path.join(directory, file), "utf-8"),
      ]),
  );
}
