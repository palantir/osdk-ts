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

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { addDependency } from "../addDependency.js";
import { OntologyEntityTypeEnum } from "../common/OntologyEntityTypeEnum.js";
import { defineLink } from "../defineLink.js";
import { defineObject } from "../defineObject.js";
import {
  dependencies,
  getImportedPackageName,
  getProductIdentity,
  initializeOntologyState,
  writeStaticObjects,
} from "../defineOntology.js";
import { defineValueType } from "../defineValueType.js";

describe("product identity", () => {
  let packageDir: string;

  beforeEach(() => {
    initializeOntologyState("com.example.local.");
    packageDir = fs.mkdtempSync(path.join(os.tmpdir(), "maker-product-"));
    fs.writeFileSync(
      path.join(packageDir, "package.json"),
      JSON.stringify({ version: "1.2.3" }),
    );
  });

  afterEach(() => {
    fs.rmSync(packageDir, { recursive: true, force: true });
  });

  it("keeps Marketplace ownership separate from Maven dependencies and API names", () => {
    addDependency("com.example.upstream", path.join(packageDir, "index.js"), {
      packageName: "legacy.upstream",
      mavenCoordinate: "com.example:upstream-product",
      apiNames: {
        OBJECT_TYPE: [
          "com.example.upstream.Employee",
          "another.namespace.Person",
        ],
      },
    });
    expect(dependencies).toEqual({ "com.example:upstream-product": "1.2.3" });
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.OBJECT_TYPE,
        "com.example.upstream.Employee",
      ),
    ).toBe("legacy.upstream");
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.OBJECT_TYPE,
        "another.namespace.Person",
      ),
    ).toBe("legacy.upstream");
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.OBJECT_TYPE,
        "com.example.upstream.Unregistered",
      ),
    ).toBeUndefined();

    addDependency("another.namespace", path.join(packageDir, "index.js"), {
      mavenCoordinate: "com.example:interfaces",
      apiNames: { INTERFACE_TYPE: ["com.example.upstream.Employee"] },
    });
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.INTERFACE_TYPE,
        "com.example.upstream.Employee",
      ),
    ).toBe("com.example:interfaces");
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.OBJECT_TYPE,
        "com.example.upstream.Employee",
      ),
    ).toBe("legacy.upstream");

    initializeOntologyState("com.example.next.");
    expect(dependencies).toEqual({});
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.OBJECT_TYPE,
        "com.example.upstream.Employee",
      ),
    ).toBeUndefined();
  });

  it("preserves namespace dependencies from older generated packages", () => {
    addDependency("com.example.upstream", path.join(packageDir, "index.js"));
    expect(dependencies).toEqual({ "com.example.upstream": "1.2.3" });
    expect(
      getImportedPackageName(
        OntologyEntityTypeEnum.OBJECT_TYPE,
        "com.example.upstream.Employee",
      ),
    ).toBeUndefined();
  });

  it.each([
    [{}, "com.example.local"],
    [
      { mavenCoordinate: "com.example:local-product" },
      "com.example:local-product",
    ],
    [
      {
        packageName: "legacy.local",
        mavenCoordinate: "com.example:local-product",
      },
      "legacy.local",
    ],
  ])(
    "uses the configured Marketplace package name for value types: %j",
    (identity, expected) => {
      initializeOntologyState("com.example.local.", identity);
      const value = defineValueType({
        apiName: "Text",
        displayName: "Text",
        version: "1.0.0",
        type: { type: "string" },
      });
      expect(value.apiName).toBe("Text");
      expect(value.packageNamespace).toBe(expected);
      expect(getProductIdentity().packageName).toBe(expected);
    },
  );

  it.each([
    { packageName: "" },
    { mavenCoordinate: "not-a-coordinate" },
    { mavenCoordinate: "group:artifact:version" },
    { mavenCoordinate: ":artifact" },
    { mavenCoordinate: "group:" },
    { mavenCoordinate: "com.example: product" },
    { mavenCoordinate: " : " },
  ])("rejects invalid product identity: %j", (identity) => {
    expect(() =>
      initializeOntologyState("com.example.local.", identity),
    ).toThrow();
  });

  it("emits dependency injection in generated index.ts", () => {
    initializeOntologyState("com.example.local.", {
      packageName: "legacy.local",
      mavenCoordinate: "com.example:local-product",
    });
    addDependency("com.example.upstream", path.join(packageDir, "index.js"), {
      mavenCoordinate: "com.example:upstream-product",
      apiNames: {
        SHARED_PROPERTY_TYPE: ["com.example.upstream.Label"],
      },
    });
    const employee = defineObject({
      apiName: "Employee",
      displayName: "Employee",
      pluralDisplayName: "Employees",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: { id: { type: "string" } },
    });
    defineLink({
      apiName: "employeeManager",
      one: { object: employee, metadata: { apiName: "manager" } },
      toMany: { object: employee, metadata: { apiName: "reports" } },
      manyForeignKeyProperty: "id",
    });
    defineValueType({
      apiName: "Text",
      displayName: "Text",
      version: "1.0.0",
      type: { type: "string" },
    });

    const explicitOut = path.join(packageDir, "explicit");
    writeStaticObjects(explicitOut);
    expect(
      fs.readFileSync(path.join(explicitOut, "index.ts"), "utf-8"),
    ).toMatchSnapshot();

    initializeOntologyState("com.example.legacy.");
    defineObject({
      apiName: "Widget",
      displayName: "Widget",
      pluralDisplayName: "Widgets",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: { id: { type: "string" } },
    });

    const legacyOut = path.join(packageDir, "legacy");
    writeStaticObjects(legacyOut);
    expect(
      fs.readFileSync(path.join(legacyOut, "index.ts"), "utf-8"),
    ).toMatchSnapshot();
  });
});
