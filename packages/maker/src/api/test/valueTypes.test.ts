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

import * as ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { convertValueTypesToIr } from "../../conversion/toMarketplace/convertValueTypesToIr.js";
import { OntologyEntityTypeEnum } from "../common/OntologyEntityTypeEnum.js";
import { defineObject } from "../defineObject.js";
import {
  defineOntology,
  dumpOntologyFullMetadata,
  dumpValueTypeWireType,
  getOntologyDefinition,
} from "../defineOntology.js";
import { defineValueType } from "../defineValueType.js";
import { expectValidationIssues } from "./testUtils.js";

describe("Value Types", () => {
  beforeEach(async () => {
    await defineOntology("com.palantir.", () => {}, undefined);
  });

  it("collects version and metadata issues before registering a value type", () => {
    expectValidationIssues(
      () =>
        defineValueType({
          apiName: "Example",
          displayName: "Example",
          description: "a".repeat(100_000),
          type: { type: "string" },
          version: "invalid",
        }),
      [
        { code: "invalid_version", path: ["version"] },
        "description must be at most 500",
      ],
    );
    expect(getOntologyDefinition()[OntologyEntityTypeEnum.VALUE_TYPE]).toEqual(
      {},
    );
  });

  it("Fails to define value type with incorrect semver", () => {
    expect(() =>
      defineValueType({
        apiName: "apiName",
        displayName: "displayName",
        type: {
          type: "boolean",
          constraints: [{ constraint: { allowedValues: ["TRUE_VALUE"] } }],
        },
        version: "not a version",
      }),
    ).toThrowError("Version is not a valid semver");
  });

  it("Tests convertProperty function with valueType constraints for string", () => {
    const testStringValueType = defineValueType({
      apiName: "stringWithConstraints",
      displayName: "String With Constraints",
      description: "A string type with additional constraints",
      type: {
        type: "string",
        constraints: [
          {
            constraint: {
              type: "length",
              length: {
                minSize: 5,
                maxSize: 20,
              },
            },
            failureMessage: {
              message: "String must be between 5 and 20 characters",
            },
          },
        ],
      },
      version: "1.0.0",
    });

    const object = defineObject({
      titlePropertyApiName: "constrainedString",
      displayName: "Test Object",
      pluralDisplayName: "Test Objects",
      apiName: "testObject",
      primaryKeyPropertyApiName: "constrainedString",
      properties: {
        constrainedString: {
          type: "string",
          displayName: "Constrained String",
          valueType: testStringValueType,
          nullability: {
            noNulls: true,
            noEmptyCollections: false,
          },
        },
      },
    });

    const ontology = dumpOntologyFullMetadata();
    const objectPropertyType =
      ontology.ontology.objectTypes["com.palantir.testObject"].objectType
        .propertyTypes["constrainedString"];

    expect(objectPropertyType.valueType).toEqual({
      apiName: "stringWithConstraints",
      version: "1.0.0",
      packageNamespace: "com.palantir",
      displayMetadata: {
        displayName: "String With Constraints",
        description: "A string type with additional constraints",
      },
    });

    expect(objectPropertyType.dataConstraints).toBeDefined();
    expect(
      objectPropertyType.dataConstraints?.propertyTypeConstraints,
    ).toHaveLength(1);

    const constraintWrapper =
      objectPropertyType.dataConstraints?.propertyTypeConstraints[0];
    expect(constraintWrapper?.constraints?.type).toBe("string");
    expect(
      (
        constraintWrapper?.constraints as {
          type: "string";
          string: { length: { minSize: number; maxSize: number } };
        }
      ).string.length.minSize,
    ).toBe(5);
    expect(
      (
        constraintWrapper?.constraints as {
          type: "string";
          string: { length: { minSize: number; maxSize: number } };
        }
      ).string.length.maxSize,
    ).toBe(20);
    expect(constraintWrapper?.failureMessage?.message).toBe(
      "String must be between 5 and 20 characters",
    );
    expect(objectPropertyType.dataConstraints?.nullabilityV2).toEqual({
      noNulls: true,
      noEmptyCollections: false,
    });
  });

  it("Preserves nullability for properties with unconstrained value types", () => {
    const valueType = defineValueType({
      apiName: "classification",
      displayName: "Classification",
      type: { type: "string" },
      version: "1.0.0",
    });

    defineObject({
      titlePropertyApiName: "id",
      displayName: "Classified Object",
      pluralDisplayName: "Classified Objects",
      apiName: "classifiedObject",
      primaryKeyPropertyApiName: "id",
      properties: {
        id: { type: "string" },
        classification: {
          type: "string",
          valueType,
          nullability: {
            noNulls: true,
            noEmptyCollections: true,
          },
        },
      },
    });

    const property =
      dumpOntologyFullMetadata().ontology.objectTypes[
        "com.palantir.classifiedObject"
      ].objectType.propertyTypes.classification;

    expect(property.dataConstraints).toEqual({
      propertyTypeConstraints: [],
      nullability: undefined,
      nullabilityV2: {
        noNulls: true,
        noEmptyCollections: true,
      },
    });
  });

  it("Correctly serializes a value type", () => {
    defineValueType({
      apiName: "apiName",
      displayName: "displayName",
      type: {
        type: "boolean",
        constraints: [{ constraint: { allowedValues: ["TRUE_VALUE"] } }],
      },
      version: "0.1.0",
    });
    expect(dumpValueTypeWireType()).toMatchSnapshot();
  });
  it("Correctly sets a status", () => {
    defineValueType({
      apiName: "apiName",
      displayName: "displayName",
      type: {
        type: "boolean",
        constraints: [{ constraint: { allowedValues: ["TRUE_VALUE"] } }],
      },
      status: {
        type: "deprecated",
        deadline: "2026-01-01",
        message: "This value type is deprecated",
      },
      version: "0.1.0",
    });
    expect(dumpValueTypeWireType()).toMatchSnapshot();
  });

  it("Prefixes apiName with namespace when namespacePrefix is true", () => {
    defineValueType({
      apiName: "myValueType",
      displayName: "My Value Type",
      type: {
        type: "string",
      },
      version: "1.0.0",
      namespacePrefix: true,
    });
    expect(dumpValueTypeWireType()).toMatchSnapshot();
  });

  it("Fails to define duplicate value type with same apiName and version", () => {
    defineValueType({
      apiName: "duplicateTest",
      displayName: "First Value Type",
      type: {
        type: "string",
      },
      version: "1.0.0",
    });

    expectValidationIssues(
      () =>
        defineValueType({
          apiName: "duplicateTest",
          displayName: "Second Value Type",
          type: {
            type: "boolean",
          },
          version: "1.0.0",
        }),
      [{ code: "duplicate_definition", path: ["version"] }],
    );
  });

  it("Allows multiple versions of the same value type", () => {
    defineValueType({
      apiName: "multiVersion",
      displayName: "Multi Version Type",
      type: {
        type: "string",
      },
      version: "1.0.0",
    });

    defineValueType({
      apiName: "multiVersion",
      displayName: "Multi Version Type",
      type: {
        type: "string",
      },
      version: "2.0.0",
    });

    const wireType = dumpValueTypeWireType();
    expect(wireType.valueTypes).toHaveLength(1);
    expect(wireType.valueTypes[0].versions).toHaveLength(2);
    expect(wireType.valueTypes[0].versions.map((v) => v.version)).toEqual([
      "1.0.0",
      "2.0.0",
    ]);
  });

  describe("writeStaticObjects", () => {
    let outputDir: string;

    beforeEach(() => {
      outputDir = fs.mkdtempSync(
        path.join(os.tmpdir(), "maker-value-type-static-objects-"),
      );
    });

    afterEach(() => {
      fs.rmSync(outputDir, { recursive: true, force: true });
    });

    function syntaxErrors(fileContent: string): string[] {
      const { diagnostics = [] } = ts.transpileModule(fileContent, {
        compilerOptions: { target: ts.ScriptTarget.ESNext },
        reportDiagnostics: true,
      });
      return diagnostics.map((diagnostic) =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
      );
    }

    function readEmittedValueType(moduleName: string): {
      content: string;
      definition: unknown;
    } {
      const content = fs.readFileSync(
        path.join(outputDir, "codegen", "value-types", `${moduleName}.ts`),
        "utf8",
      );
      expect(syntaxErrors(content)).toEqual([]);

      const prefix = `const ${moduleName}_base: ValueTypeDefinitionVersion = `;
      const suffix = " as unknown as ValueTypeDefinitionVersion;";
      const start = content.indexOf(prefix);
      const end = content.indexOf(suffix, start);
      expect(start).toBeGreaterThan(-1);
      expect(end).toBeGreaterThan(start);

      const serialized = content
        .slice(start + prefix.length, end)
        .replace(
          /OntologyEntityTypeEnum\.VALUE_TYPE/gu,
          `"${OntologyEntityTypeEnum.VALUE_TYPE}"`,
        );
      return { content, definition: JSON.parse(serialized) };
    }

    function readLatestAlias(baseModuleName: string): {
      aliasContent: string;
      targetModuleName: string;
      definition: unknown;
    } {
      const aliasContent = fs.readFileSync(
        path.join(outputDir, "codegen", "value-types", `${baseModuleName}.ts`),
        "utf8",
      );
      expect(syntaxErrors(aliasContent)).toEqual([]);

      const match = aliasContent.match(
        new RegExp(
          `^export \\{ ([\\w]+) as ${baseModuleName} \\} from "\\./([\\w]+)\\.js";\\n$`,
          "u",
        ),
      );
      if (match == null) {
        throw new Error(
          `Expected alias export in ${baseModuleName}.ts, got: ${aliasContent}`,
        );
      }
      expect(match[1]).toBe(match[2]);
      const targetModuleName = match[1];
      const { definition } = readEmittedValueType(targetModuleName);
      return { aliasContent, targetModuleName, definition };
    }

    async function emitVersions(
      apiName: string,
      versions: string[],
    ): Promise<{
      indexContent: string;
      targetModuleName: string;
      definition: unknown;
    }> {
      await defineOntology(
        "com.palantir.",
        () => {
          for (const version of versions) {
            defineValueType({
              apiName,
              displayName: `Version ${version}`,
              type: { type: "string" },
              version,
            });
          }
        },
        outputDir,
      );
      const indexContent = fs.readFileSync(
        path.join(outputDir, "index.ts"),
        "utf8",
      );
      expect(syntaxErrors(indexContent)).toEqual([]);
      const { targetModuleName, definition } = readLatestAlias(
        `${apiName}ValueType`,
      );
      return { indexContent, targetModuleName, definition };
    }

    it("emits versioned and unversioned valid TypeScript for a single value type version", async () => {
      await defineOntology(
        "com.palantir.",
        () => {
          defineValueType({
            apiName: "singleVersion",
            displayName: "Single Version",
            description: "Only version",
            type: { type: "string" },
            version: "1.0.0",
          });
        },
        outputDir,
      );

      const { targetModuleName, definition } = readLatestAlias(
        "singleVersionValueType",
      );
      expect(targetModuleName).toBe("singleVersionValueType_1_0_0");
      expect(definition).toEqual({
        apiName: "singleVersion",
        packageNamespace: "com.palantir",
        displayMetadata: {
          displayName: "Single Version",
          description: "Only version",
        },
        status: { type: "active", active: {} },
        version: "1.0.0",
        baseType: { type: "string", string: {} },
        constraints: [],
        exampleValues: [],
        __type: OntologyEntityTypeEnum.VALUE_TYPE,
      });

      const indexContent = fs.readFileSync(
        path.join(outputDir, "index.ts"),
        "utf8",
      );
      expect(syntaxErrors(indexContent)).toEqual([]);
      expect(indexContent).toContain(
        `export { singleVersionValueType_1_0_0 } from "./codegen/value-types/singleVersionValueType_1_0_0.js";`,
      );
      expect(indexContent).toContain(
        `export { singleVersionValueType } from "./codegen/value-types/singleVersionValueType.js";`,
      );
    });

    it("emits every version and aliases the latest when versions are defined in ascending order", async () => {
      const { indexContent, targetModuleName, definition } = await emitVersions(
        "ascendingVersion",
        ["1.0.0", "1.0.1"],
      );
      expect(targetModuleName).toBe("ascendingVersionValueType_1_0_1");
      expect(definition).toMatchObject({
        apiName: "ascendingVersion",
        version: "1.0.1",
        displayMetadata: { displayName: "Version 1.0.1" },
      });
      expect(
        readEmittedValueType("ascendingVersionValueType_1_0_0").definition,
      ).toMatchObject({
        apiName: "ascendingVersion",
        version: "1.0.0",
        displayMetadata: { displayName: "Version 1.0.0" },
      });
      expect(indexContent).toContain(
        `export { ascendingVersionValueType_1_0_0 } from "./codegen/value-types/ascendingVersionValueType_1_0_0.js";`,
      );
      expect(indexContent).toContain(
        `export { ascendingVersionValueType_1_0_1 } from "./codegen/value-types/ascendingVersionValueType_1_0_1.js";`,
      );
      expect(indexContent).toContain(
        `export { ascendingVersionValueType } from "./codegen/value-types/ascendingVersionValueType.js";`,
      );
    });

    it("aliases the highest version when versions are defined out of order", async () => {
      const { targetModuleName, definition } = await emitVersions(
        "outOfOrderVersion",
        ["1.0.1", "1.0.0"],
      );
      expect(targetModuleName).toBe("outOfOrderVersionValueType_1_0_1");
      expect(definition).toMatchObject({
        apiName: "outOfOrderVersion",
        version: "1.0.1",
        displayMetadata: { displayName: "Version 1.0.1" },
      });
      expect(
        readEmittedValueType("outOfOrderVersionValueType_1_0_0").definition,
      ).toMatchObject({
        apiName: "outOfOrderVersion",
        version: "1.0.0",
      });
    });

    it("compares version numbers numerically instead of lexicographically", async () => {
      const { targetModuleName, definition } = await emitVersions(
        "numericVersion",
        ["1.2.0", "1.10.0", "1.9.0"],
      );
      expect(targetModuleName).toBe("numericVersionValueType_1_10_0");
      expect(definition).toMatchObject({
        apiName: "numericVersion",
        version: "1.10.0",
        displayMetadata: { displayName: "Version 1.10.0" },
      });
    });

    it("ranks a release version above its prerelease versions", async () => {
      const { targetModuleName, definition } = await emitVersions(
        "releaseVsPrerelease",
        ["1.0.0", "1.0.0-rc.1", "1.0.0-alpha.2"],
      );
      expect(targetModuleName).toBe("releaseVsPrereleaseValueType_1_0_0");
      expect(definition).toMatchObject({
        apiName: "releaseVsPrerelease",
        version: "1.0.0",
        displayMetadata: { displayName: "Version 1.0.0" },
      });
      expect(
        readEmittedValueType("releaseVsPrereleaseValueType_1_0_0_rc_1")
          .definition,
      ).toMatchObject({ version: "1.0.0-rc.1" });
    });

    it("compares prerelease identifiers using semver precedence", async () => {
      const { targetModuleName, definition } = await emitVersions(
        "prereleaseOrder",
        ["2.0.0-alpha.2", "2.0.0-alpha.10", "2.0.0-alpha.1"],
      );
      expect(targetModuleName).toBe("prereleaseOrderValueType_2_0_0_alpha_10");
      expect(definition).toMatchObject({
        apiName: "prereleaseOrder",
        version: "2.0.0-alpha.10",
        displayMetadata: { displayName: "Version 2.0.0-alpha.10" },
      });
    });

    it("handles leading zeros in versions accepted by defineValueType", async () => {
      const { targetModuleName, definition } = await emitVersions(
        "leadingZeroVersion",
        ["01.02.00", "01.02.03"],
      );
      expect(targetModuleName).toBe("leadingZeroVersionValueType_01_02_03");
      expect(definition).toMatchObject({
        apiName: "leadingZeroVersion",
        version: "01.02.03",
        displayMetadata: { displayName: "Version 01.02.03" },
      });
    });

    it("disambiguates versions whose sanitized file names collide", async () => {
      const { indexContent } = await emitVersions("collidingVersion", [
        "1.0.0-a.b",
        "1.0.0-a-b",
      ]);
      expect(
        readEmittedValueType("collidingVersionValueType_1_0_0_a_b").definition,
      ).toMatchObject({ version: "1.0.0-a.b" });
      expect(
        readEmittedValueType("collidingVersionValueType_1_0_0_a_b_2")
          .definition,
      ).toMatchObject({ version: "1.0.0-a-b" });
      expect(indexContent).toContain(
        `export { collidingVersionValueType_1_0_0_a_b } from "./codegen/value-types/collidingVersionValueType_1_0_0_a_b.js";`,
      );
      expect(indexContent).toContain(
        `export { collidingVersionValueType_1_0_0_a_b_2 } from "./codegen/value-types/collidingVersionValueType_1_0_0_a_b_2.js";`,
      );
    });
  });

  it("uses displayMetadata and status from the highest semver version when defined in ascending order", () => {
    defineValueType({
      apiName: "currency",
      displayName: "Currency v1",
      description: "Initial currency",
      type: { type: "string" },
      status: "active",
      version: "1.0.0",
    });

    defineValueType({
      apiName: "currency",
      displayName: "Currency v2",
      description: "Updated currency",
      type: { type: "string" },
      status: {
        type: "deprecated",
        deadline: "2027-01-01",
        message: "Use currencyCode instead",
      },
      version: "2.0.0",
    });

    const wireType = dumpValueTypeWireType();
    expect(wireType.valueTypes).toHaveLength(1);
    expect(wireType.valueTypes[0].metadata).toEqual({
      apiName: "currency",
      packageNamespace: "com.palantir",
      displayMetadata: {
        displayName: "Currency v2",
        description: "Updated currency",
      },
      status: {
        type: "deprecated",
        deprecated: {
          deadline: "2027-01-01",
          message: "Use currencyCode instead",
          replacedBy: undefined,
        },
      },
    });
  });

  it("uses displayMetadata and status from the highest semver version when defined out of order with multi-digit segments", () => {
    defineValueType({
      apiName: "regionCode",
      displayName: "Region Code 1.2",
      description: "Version 1.2.0",
      type: { type: "string" },
      status: {
        type: "deprecated",
        deadline: "2027-01-01",
        message: "Old version 1.2.0",
      },
      version: "1.2.0",
    });

    defineValueType({
      apiName: "regionCode",
      displayName: "Region Code 1.10",
      description: "Version 1.10.0",
      type: { type: "string" },
      status: "active",
      version: "1.10.0",
    });

    defineValueType({
      apiName: "regionCode",
      displayName: "Region Code 1.3",
      description: "Version 1.3.0",
      type: { type: "string" },
      status: {
        type: "deprecated",
        deadline: "2027-06-01",
        message: "Old version 1.3.0",
      },
      version: "1.3.0",
    });

    const wireType = dumpValueTypeWireType();
    expect(wireType.valueTypes).toHaveLength(1);
    expect(wireType.valueTypes[0].metadata).toEqual({
      apiName: "regionCode",
      packageNamespace: "com.palantir",
      displayMetadata: {
        displayName: "Region Code 1.10",
        description: "Version 1.10.0",
      },
      status: {
        type: "active",
        active: {},
      },
    });
  });

  it("prefers a final release over prerelease versions for block metadata", () => {
    defineValueType({
      apiName: "releaseType",
      displayName: "Release RC",
      description: "Prerelease rc.1",
      type: { type: "string" },
      status: {
        type: "deprecated",
        deadline: "2027-01-01",
        message: "Prerelease only",
      },
      version: "1.0.0-rc.1",
    });

    defineValueType({
      apiName: "releaseType",
      displayName: "Release Final",
      description: "Final 1.0.0",
      type: { type: "string" },
      status: "active",
      version: "1.0.0",
    });

    defineValueType({
      apiName: "releaseType",
      displayName: "Release Alpha",
      description: "Prerelease alpha.10",
      type: { type: "string" },
      status: {
        type: "deprecated",
        deadline: "2026-12-01",
        message: "Alpha only",
      },
      version: "1.0.0-alpha.10",
    });

    const wireType = dumpValueTypeWireType();
    expect(wireType.valueTypes).toHaveLength(1);
    expect(wireType.valueTypes[0].metadata).toEqual({
      apiName: "releaseType",
      packageNamespace: "com.palantir",
      displayMetadata: {
        displayName: "Release Final",
        description: "Final 1.0.0",
      },
      status: {
        type: "active",
        active: {},
      },
    });
  });

  it("orders prerelease versions numerically when selecting block metadata", () => {
    defineValueType({
      apiName: "alphaType",
      displayName: "Alpha 2",
      description: "Second alpha",
      type: { type: "string" },
      version: "1.0.0-alpha.2",
    });

    defineValueType({
      apiName: "alphaType",
      displayName: "Alpha 10",
      description: "Tenth alpha",
      type: { type: "string" },
      version: "1.0.0-alpha.10",
    });

    defineValueType({
      apiName: "alphaType",
      displayName: "Alpha 1",
      description: "First alpha",
      type: { type: "string" },
      version: "1.0.0-alpha.1",
    });

    const wireType = dumpValueTypeWireType();
    expect(wireType.valueTypes).toHaveLength(1);
    expect(wireType.valueTypes[0].metadata.displayMetadata).toEqual({
      displayName: "Alpha 10",
      description: "Tenth alpha",
    });
  });

  it("throws when converting a value type entry with no versions", () => {
    expect(() => convertValueTypesToIr({ emptyValueType: [] })).toThrowError(
      "Value type must have at least one version",
    );
  });
});
