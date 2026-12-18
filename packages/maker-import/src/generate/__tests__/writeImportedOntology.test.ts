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
import { defineOntology, getImportedTypes, type ObjectType } from "@osdk/maker";
import { afterEach, describe, expect, it } from "vitest";

import main from "../../cli/main.js";
import { mapActionParameterType } from "../mapActionParameterType.js";
import { mapPropertyType } from "../mapPropertyType.js";
import {
  resolveVarNames,
  writeImportedOntology,
} from "../writeImportedOntology.js";

const TEST_OUTPUT_DIR = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "test-output",
);

afterEach(() => {
  if (fs.existsSync(TEST_OUTPUT_DIR)) {
    fs.rmSync(TEST_OUTPUT_DIR, { recursive: true, force: true });
  }
});

describe("mapPropertyType", () => {
  it("maps simple types 1:1", () => {
    expect(mapPropertyType({ type: "string" })).toEqual({ type: "string" });
    expect(mapPropertyType({ type: "integer" })).toEqual({ type: "integer" });
    expect(mapPropertyType({ type: "boolean" })).toEqual({ type: "boolean" });
    expect(mapPropertyType({ type: "double" })).toEqual({ type: "double" });
    expect(mapPropertyType({ type: "date" })).toEqual({ type: "date" });
    expect(mapPropertyType({ type: "timestamp" })).toEqual({
      type: "timestamp",
    });
    expect(mapPropertyType({ type: "attachment" })).toEqual({
      type: "attachment",
    });
    expect(mapPropertyType({ type: "geopoint" })).toEqual({
      type: "geopoint",
    });
    expect(mapPropertyType({ type: "geoshape" })).toEqual({
      type: "geoshape",
    });
    expect(mapPropertyType({ type: "mediaReference" })).toEqual({
      type: "mediaReference",
    });
  });

  it.each<{ precision?: number; scale?: number }>([
    {},
    { precision: 12 },
    { scale: 0 },
    { precision: 12, scale: 0 },
  ])("preserves supplied decimal bounds %j", (bounds) => {
    const decimal = { type: "decimal", ...bounds } as const;
    expect(mapPropertyType(decimal)).toEqual({ type: decimal });
    expect(
      mapPropertyType({ type: "array", subType: decimal, reducers: [] }),
    ).toEqual({ type: decimal, array: true });
  });

  it("maps geotimeSeriesReference to geotimeSeries", () => {
    expect(mapPropertyType({ type: "geotimeSeriesReference" })).toEqual({
      type: "geotimeSeries",
    });
  });

  it("maps array types", () => {
    expect(
      mapPropertyType({
        type: "array",
        subType: { type: "string" },
        reducers: [],
      }),
    ).toEqual({ type: "string", array: true });
  });

  it.each(["CBAC", "MANDATORY"] as const)(
    "maps %s marking types when the subtype is known",
    (markingType) => {
      expect(mapPropertyType({ type: "marking", markingType })).toEqual({
        type: {
          type: "marking",
          markingType,
          markingInputGroupName: "not-applicable",
        },
      });
    },
  );

  it("throws for marking types with an unknown subtype", () => {
    expect(() => mapPropertyType({ type: "marking" })).toThrowError(
      'Cannot import marking property because markingType is missing. Expected "CBAC" or "MANDATORY" in the source ontology metadata.',
    );
  });

  it("maps struct fields and main values", () => {
    expect(
      mapPropertyType({
        type: "struct",
        structFieldTypes: [
          {
            apiName: "name",
            rid: "ri.ontology.main.struct-field.name",
            dataType: { type: "string" },
            typeClasses: [],
          },
          {
            apiName: "score",
            rid: "ri.ontology.main.struct-field.score",
            dataType: { type: "double" },
            typeClasses: [],
          },
        ],
        mainValue: {
          fields: ["name"],
          mainValueType: { type: "string" },
        },
      }),
    ).toEqual({
      type: {
        type: "struct",
        structDefinition: {
          name: {
            fieldType: "string",
            displayMetadata: {
              displayName: "name",
              description: undefined,
            },
            typeClasses: [],
          },
          score: {
            fieldType: "double",
            displayMetadata: {
              displayName: "score",
              description: undefined,
            },
            typeClasses: [],
          },
        },
        mainValue: { fields: ["name"], type: "string" },
      },
    });
  });

  it("throws when a struct field is unsupported", () => {
    expect(() =>
      mapPropertyType({
        type: "struct",
        structFieldTypes: [
          {
            apiName: "history",
            rid: "ri.ontology.main.struct-field.history",
            dataType: { type: "timeseries", itemType: { type: "string" } },
            typeClasses: [],
          },
        ],
      }),
    ).toThrowError('Unsupported property type "timeseries"');
  });

  it("throws for unsupported types", () => {
    expect(() =>
      mapPropertyType({ type: "timeseries", itemType: { type: "string" } }),
    ).toThrowError('Unsupported property type "timeseries"');
    expect(() => mapPropertyType({ type: "cipherText" })).toThrowError(
      'Unsupported property type "cipherText"',
    );
  });

  it("throws for vectors without a search configuration", () => {
    expect(() =>
      mapPropertyType({
        type: "vector",
        dimension: 1,
        supportsSearchWith: [],
      }),
    ).toThrowError(
      'Can only map vectors with exactly one "supportsSearchWith", found 0',
    );
  });
});

describe("mapActionParameterType", () => {
  it("maps simple types", () => {
    expect(mapActionParameterType({ type: "string" })).toBe("string");
    expect(mapActionParameterType({ type: "integer" })).toBe("integer");
    expect(mapActionParameterType({ type: "boolean" })).toBe("boolean");
    expect(mapActionParameterType({ type: "double" })).toBe("double");
  });

  it("maps object references", () => {
    expect(
      mapActionParameterType({
        type: "object",
        objectApiName: "employee",
        objectTypeApiName: "Employee",
      }),
    ).toEqual({
      type: "objectReference",
      objectReference: { objectTypeId: "Employee" },
    });
  });

  it("maps objectSet references", () => {
    expect(
      mapActionParameterType({
        type: "objectSet",
        objectTypeApiName: "Employee",
      }),
    ).toEqual({
      type: "objectSetRid",
      objectSetRid: { objectTypeId: "Employee" },
    });
  });

  it("maps array to list variants", () => {
    expect(
      mapActionParameterType({
        type: "array",
        subType: { type: "string" },
      }),
    ).toBe("stringList");
  });

  it("maps array of objects to objectReferenceList", () => {
    expect(
      mapActionParameterType({
        type: "array",
        subType: {
          type: "object",
          objectTypeApiName: "Employee",
          objectApiName: "employee",
        },
      }),
    ).toEqual({
      type: "objectReferenceList",
      objectReferenceList: { objectTypeId: "Employee" },
    });
  });

  it("maps struct parameters", () => {
    expect(
      mapActionParameterType({
        type: "struct",
        fields: [
          { name: "name", fieldType: { type: "string" }, required: true },
          { name: "count", fieldType: { type: "integer" }, required: true },
        ],
      }),
    ).toEqual({
      type: "struct",
      struct: {
        structFieldTypes: {
          name: { type: "string", string: {} },
          count: { type: "integer", integer: {} },
        },
      },
    });
  });

  it("maps array of structs to structList", () => {
    expect(
      mapActionParameterType({
        type: "array",
        subType: {
          type: "struct",
          fields: [
            { name: "key", fieldType: { type: "string" }, required: true },
          ],
        },
      }),
    ).toEqual({
      type: "structList",
      structList: {
        structFieldTypes: {
          key: { type: "string", string: {} },
        },
      },
    });
  });

  it("maps objectType parameters", () => {
    expect(mapActionParameterType({ type: "objectType" })).toBe(
      "objectTypeReference",
    );
  });

  it("throws for unsupported types", () => {
    expect(() =>
      mapActionParameterType({
        type: "vector",
        dimension: 1,
        supportsSearchWith: [],
      }),
    ).toThrowError("Cannot map vector parameter type: no maker equivalent");
  });
});

describe("writeImportedOntology", () => {
  const sampleMetadata: Ontologies.OntologyFullMetadata = {
    ontology: {
      apiName: "test-ontology",
      displayName: "Test",
      description: "",
      rid: "ri.ontology.main.ontology.test",
      defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000000",
    },
    objectTypes: {
      Employee: {
        objectType: {
          apiName: "com.example.Employee",
          displayName: "Employee",
          aliases: [],
          datasources: [],
          description: "An employee",
          primaryKey: "employeeId",
          titleProperty: "fullName",
          status: "ACTIVE",
          properties: {
            employeeId: {
              rid: "ri.ontology.main.property-type.employee-id",
              displayName: "Employee ID",
              dataType: { type: "string" },
              typeClasses: [],
            },
            fullName: {
              rid: "ri.ontology.main.property-type.full-name",
              displayName: "Full Name",
              dataType: { type: "string" },
              typeClasses: [],
            },
            salary: {
              rid: "ri.ontology.main.property-type.salary",
              displayName: "Salary",
              dataType: { type: "double" },
              typeClasses: [],
            },
          },
          pluralDisplayName: "",
          icon: { type: "blueprint", color: "", name: "" },
          rid: "ri.ontology.main.object-type.employee",
        },
        linkTypes: [],
        implementsInterfaces: [],
        implementsInterfaces2: {},
        sharedPropertyTypeMapping: {},
      },
    },
    actionTypes: {
      createEmployee: {
        apiName: "com.example.createEmployee",
        displayName: "Create Employee",
        status: "ACTIVE",
        parameters: {
          name: {
            displayName: "Name",
            dataType: { type: "string" },
            required: true,
            typeClasses: [],
          },
          employee: {
            displayName: "Employee",
            dataType: {
              type: "object",
              objectTypeApiName: "com.example.Employee",
              objectApiName: "com.example.Employee",
            },
            required: true,
            typeClasses: [],
          },
        },
        operations: [
          {
            type: "createObject",
            objectTypeApiName: "com.example.Employee",
          },
        ],
        rid: "ri.actions.main.action-type.create-employee",
      },
    },
    actionTypesFullMetadata: {},
    interfaceTypes: {},
    sharedPropertyTypes: {},
    queryTypes: {},
    valueTypes: {},
  };

  it("generates the same modules from legacy and product imports files", async () => {
    fs.mkdirSync(TEST_OUTPUT_DIR, { recursive: true });
    const legacyInput = path.join(
      TEST_OUTPUT_DIR,
      "ontology-full-metadata.json",
    );
    const productInput = path.join(TEST_OUTPUT_DIR, "imports.json");
    fs.writeFileSync(legacyInput, JSON.stringify(sampleMetadata));
    fs.writeFileSync(
      productInput,
      JSON.stringify({
        schemaVersion: 1,
        importedEntities: [
          ...Object.values(sampleMetadata.objectTypes).map((objectType) => ({
            source: { type: "external", rid: objectType.objectType.rid },
            metadata: {
              type: "objectType",
              objectType: {
                ...objectType,
                ontologyRid: sampleMetadata.ontology.rid,
              },
            },
          })),
          ...Object.values(sampleMetadata.actionTypes).map((actionType) => ({
            source: { type: "external", rid: actionType.rid },
            metadata: {
              type: "actionType",
              actionType: {
                actionType,
                fullLogicRules: [],
                ontologyRid: sampleMetadata.ontology.rid,
              },
            },
          })),
        ],
      }),
    );

    const legacyOutput = path.join(TEST_OUTPUT_DIR, "legacy");
    const productOutput = path.join(TEST_OUTPUT_DIR, "product");
    for (const [input, output] of [
      [legacyInput, legacyOutput],
      [productInput, productOutput],
    ]) {
      await main(["node", "maker-import", "-i", input, "-o", output]);
    }

    const readModules = (directory: string) =>
      Object.fromEntries(
        fs
          .readdirSync(directory, { recursive: true })
          .map(String)
          .filter((file) => file.endsWith(".ts"))
          .map((file) => [
            file,
            fs.readFileSync(path.join(directory, file), "utf-8"),
          ]),
      );
    const expected = readModules(legacyOutput);
    expect(Object.keys(expected)).toHaveLength(3);
    expect(readModules(productOutput)).toEqual(expected);
  });

  it("imports canonical SPT dependencies through generated object proxies", async () => {
    const sptApiName = "com.example.fullName";
    writeImportedOntology(
      {
        ...sampleMetadata,
        objectTypes: {
          Employee: {
            ...sampleMetadata.objectTypes.Employee,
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
      },
      TEST_OUTPUT_DIR,
    );

    await defineOntology(
      "com.local.",
      async () => {
        const { employee }: { employee: ObjectType } = await import(
          pathToFileURL(
            path.join(TEST_OUTPUT_DIR, "codegen/object-types/employee.ts"),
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

  it("generates object type files", () => {
    writeImportedOntology(sampleMetadata, TEST_OUTPUT_DIR);

    const objectFile = fs.readFileSync(
      path.join(TEST_OUTPUT_DIR, "codegen/object-types/employee.ts"),
      "utf-8",
    );
    expect(objectFile).toContain("wrapWithProxy");
    expect(objectFile).toContain("OntologyEntityTypeEnum.OBJECT_TYPE");
    expect(objectFile).toContain('"com.example.Employee"');
    expect(objectFile).toContain('"employeeId"');
    expect(objectFile).toContain("export const employee");
    expect(objectFile).toContain("ri.ontology.main.object-type.employee");
  });

  it("generates action type files", () => {
    writeImportedOntology(sampleMetadata, TEST_OUTPUT_DIR);

    const actionFile = fs.readFileSync(
      path.join(TEST_OUTPUT_DIR, "codegen/action-types/createEmployee.ts"),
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

  it("generates index.ts with re-exports", () => {
    writeImportedOntology(sampleMetadata, TEST_OUTPUT_DIR);

    const indexFile = fs.readFileSync(
      path.join(TEST_OUTPUT_DIR, "index.ts"),
      "utf-8",
    );
    expect(indexFile).toContain("export { employee }");
    expect(indexFile).toContain("export { createEmployee }");
  });

  it("handles empty ontology", () => {
    const emptyMetadata: Ontologies.OntologyFullMetadata = {
      ontology: {
        apiName: "empty",
        displayName: "Empty",
        description: "",
        rid: "ri.empty",
        defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000000",
      },
      objectTypes: {},
      actionTypes: {},
      actionTypesFullMetadata: {},
      interfaceTypes: {},
      sharedPropertyTypes: {},
      queryTypes: {},
      valueTypes: {},
    };

    writeImportedOntology(emptyMetadata, TEST_OUTPUT_DIR);

    // Should not create index.ts for empty ontology
    expect(fs.existsSync(path.join(TEST_OUTPUT_DIR, "index.ts"))).toBe(false);
  });

  it("disambiguates cross-namespace name conflicts within same type", () => {
    const metadata: Ontologies.OntologyFullMetadata = {
      ontology: {
        apiName: "test",
        displayName: "Test",
        description: "",
        rid: "ri.test",
        defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000000",
      },
      objectTypes: {
        "com.a.Foo": {
          objectType: {
            apiName: "com.a.Foo",
            displayName: "Foo A",
            aliases: [],
            datasources: [],
            primaryKey: "id",
            titleProperty: "id",
            status: "ACTIVE",
            properties: {
              id: {
                displayName: "ID",
                dataType: { type: "string" },
                rid: "ri.ontology.main.ontology.1",
                typeClasses: [],
              },
            },
            pluralDisplayName: "",
            icon: { type: "blueprint", color: "", name: "" },
            rid: "ri.ontology.main.ontology.1",
          },
          linkTypes: [],
          implementsInterfaces: [],
          implementsInterfaces2: {},
          sharedPropertyTypeMapping: {},
        },
        "com.b.Foo": {
          objectType: {
            apiName: "com.b.Foo",
            displayName: "Foo B",
            aliases: [],
            datasources: [],
            primaryKey: "id",
            titleProperty: "id",
            status: "ACTIVE",
            properties: {
              id: {
                displayName: "ID",
                dataType: { type: "string" },
                rid: "ri.ontology.main.ontology.1",
                typeClasses: [],
              },
            },
            pluralDisplayName: "",
            icon: { type: "blueprint", color: "", name: "" },
            rid: "ri.ontology.main.ontology.2",
          },
          linkTypes: [],
          implementsInterfaces: [],
          implementsInterfaces2: {},
          sharedPropertyTypeMapping: {},
        },
      },
      actionTypes: {},
      actionTypesFullMetadata: {},
      interfaceTypes: {},
      sharedPropertyTypes: {},
      queryTypes: {},
      valueTypes: {},
    };

    writeImportedOntology(metadata, TEST_OUTPUT_DIR);

    // Both should get unique files using full namespace
    expect(
      fs.existsSync(
        path.join(TEST_OUTPUT_DIR, "codegen/object-types/comAFoo.ts"),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(TEST_OUTPUT_DIR, "codegen/object-types/comBFoo.ts"),
      ),
    ).toBe(true);

    const indexFile = fs.readFileSync(
      path.join(TEST_OUTPUT_DIR, "index.ts"),
      "utf-8",
    );
    expect(indexFile).toContain("export { comAFoo }");
    expect(indexFile).toContain("export { comBFoo }");
    // Should not have a bare "foo" export
    expect(indexFile).not.toContain("export { foo }");
  });

  it("disambiguates cross-type name conflicts", () => {
    const metadata: Ontologies.OntologyFullMetadata = {
      ontology: {
        apiName: "test",
        displayName: "Test",
        description: "",
        rid: "ri.test",
        defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000000",
      },
      objectTypes: {
        Foo: {
          objectType: {
            apiName: "Foo",
            displayName: "Foo",
            aliases: [],
            datasources: [],
            primaryKey: "id",
            titleProperty: "id",
            status: "ACTIVE",
            properties: {
              id: {
                displayName: "ID",
                dataType: { type: "string" },
                rid: "ri.ontology.main.ontology.1",
                typeClasses: [],
              },
            },
            icon: { type: "blueprint", color: "", name: "" },
            rid: "ri.ontology.main.ontology.1",
            pluralDisplayName: "",
          },
          linkTypes: [],
          implementsInterfaces: [],
          implementsInterfaces2: {},
          sharedPropertyTypeMapping: {},
        },
      },
      actionTypes: {},
      actionTypesFullMetadata: {},
      interfaceTypes: {},
      sharedPropertyTypes: {
        Foo: {
          apiName: "Foo",
          displayName: "Foo",
          dataType: { type: "string" },
          rid: "ri.ontology.main.ontology.1",
          typeClasses: [],
        },
      },
      queryTypes: {},
      valueTypes: {},
    };

    writeImportedOntology(metadata, TEST_OUTPUT_DIR);

    const indexFile = fs.readFileSync(
      path.join(TEST_OUTPUT_DIR, "index.ts"),
      "utf-8",
    );
    const exports = indexFile.split("\n").filter((l) => l.includes("export"));
    // Should have exactly 2 exports, both named differently
    expect(exports).toHaveLength(2);
    // Since both are "Foo" (no namespace), fullCamel still gives "foo",
    // so numeric suffix kicks in: "foo" and "foo1"
    expect(indexFile).toContain("export { foo }");
    expect(indexFile).toContain("export { foo1 }");
  });
});

describe("resolveVarNames", () => {
  it("returns short names when no conflicts", () => {
    expect(resolveVarNames(["com.a.Foo", "com.a.Bar"])).toEqual(["foo", "bar"]);
  });

  it("escalates to full camelCase for same-short-name conflicts", () => {
    expect(resolveVarNames(["com.a.Foo", "com.b.Foo"])).toEqual([
      "comAFoo",
      "comBFoo",
    ]);
  });

  it("adds numeric suffix when full names still conflict", () => {
    expect(resolveVarNames(["Foo", "Foo"])).toEqual(["foo", "foo1"]);
  });

  it("handles mix of conflicting and unique names", () => {
    expect(resolveVarNames(["com.a.Foo", "com.b.Foo", "com.a.Bar"])).toEqual([
      "comAFoo",
      "comBFoo",
      "bar",
    ]);
  });
});
