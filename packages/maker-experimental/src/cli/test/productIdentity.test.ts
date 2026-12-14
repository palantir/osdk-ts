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

import { consola } from "consola";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import main from "../main.js";
import type { BlockGeneratorResult } from "../marketplaceSerialization/BlockGeneratorResult.js";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));

// Include a nested API name: ownership must come from the generated exports,
// not from dropping the last segment of an API name.
const UPSTREAM_SOURCE = `
  import { defineCreateObjectAction, defineInterface, defineLink, defineObject, defineValueType } from "@osdk/maker";
  defineInterface({ apiName: "other.namespace.Person", properties: { name: { type: "string" } } });
  const employee = defineObject({
    apiName: "Employee",
    displayName: "Employee",
    pluralDisplayName: "Employees",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "id",
    properties: { id: { type: "string" } },
  });
  defineCreateObjectAction({ objectType: employee });
  defineLink({
    apiName: "employeeManager",
    one: { object: employee, metadata: { apiName: "manager" } },
    toMany: { object: employee, metadata: { apiName: "reports" } },
    manyForeignKeyProperty: "id",
  });
  defineValueType({ apiName: "Text", displayName: "Text", type: { type: "string" }, version: "1.0.0" });
`;
const DOWNSTREAM_SOURCE = `
  import { defineObject } from "@osdk/maker";
  import { employee, person, createObjectEmployee, employeeManager, textValueType } from "../upstream/index.js";
  [employee, person, createObjectEmployee, employeeManager].forEach(entity => entity.apiName);
  defineObject({
    apiName: "Order",
    displayName: "Order",
    pluralDisplayName: "Orders",
    primaryKeyPropertyApiName: "id",
    titlePropertyApiName: "id",
    properties: { id: { type: "string", valueType: textValueType } },
  });
`;

describe("maker-experimental CLI product identity", () => {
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

  async function generate(product: string, source: string, flags: string[]) {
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
    return JSON.parse(
      await fs.readFile(path.join(root, "build", "blocks.json"), "utf8"),
    ) as BlockGeneratorResult[];
  }

  it.each([
    ["with explicit identity", ["--mavenCoordinate", "com.example:intermediate-product"]],
    ["without explicit identity", []],
  ])(
    "preserves ownership of embedded references through an intermediate package %s",
    async (_label, intermediateFlags) => {
      await generate(
        "upstream",
        `
      import { defineSharedPropertyType } from "@osdk/maker";
      defineSharedPropertyType({ apiName: "Label", type: "string" });
    `,
        ["--mavenCoordinate", "com.example:upstream-product"],
      );
      await generate(
        "intermediate",
        `
      import { defineObject } from "@osdk/maker";
      import { label } from "../upstream/index.js";
      defineObject({
        apiName: "Employee", displayName: "Employee", pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "id", titlePropertyApiName: "id",
        properties: { id: { type: "string" }, label: { type: "string", sharedPropertyType: label } },
      });
    `,
        intermediateFlags,
      );
      const blocks = await generate(
        "downstream",
        `
      import { employee } from "../intermediate/index.js";
      employee.apiName;
    `,
        ["--mavenCoordinate", "com.example:downstream-product"],
      );
      const recommendations = blocks.flatMap(
        (block) => block.external_recommendations,
      );
      expect(recommendations).toContainEqual({
        upstreamPackageName: "com.example:upstream-product",
        upstreamVersionCompatibility: { from: "0.0.0", until: "x.x.x" },
        mappings: [
          {
            targetInputReadableId:
              "shared-property-type-com.example.upstream.Label",
            upstreamOutputReadableId:
              "shared-property-type-com.example.upstream.Label",
          },
        ],
      });
    },
  );

  it("keeps ownership and Maven dependencies separate for multiple upstream products", async () => {
    await generate("upstream", UPSTREAM_SOURCE, [
      "--mavenCoordinate",
      "com.example:upstream-product",
      "--packageName",
      "legacy.upstream",
    ]);
    await generate(
      "another",
      UPSTREAM_SOURCE.replace("employeeManager", "anotherEmployeeManager"),
      ["--mavenCoordinate", "com.example:another-product"],
    );
    const blocks = await generate(
      "downstream",
      DOWNSTREAM_SOURCE +
        `
      import { employee as otherEmployee } from "../another/index.js";
      otherEmployee.apiName;
    `,
      ["--mavenCoordinate", "com.example:downstream-product"],
    );
    const recommendations = blocks.flatMap(
      (block) => block.external_recommendations,
    );
    expect(
      new Set(recommendations.map((rec) => rec.upstreamPackageName)),
    ).toEqual(new Set(["legacy.upstream", "com.example:another-product"]));
    const otherObject = recommendations.find((rec) =>
      rec.mappings.some(
        (mapping) =>
          mapping.targetInputReadableId ===
          "object-type-com.example.another.Employee",
      ),
    );
    expect(otherObject?.upstreamPackageName).toBe(
      "com.example:another-product",
    );
    expect(
      JSON.parse(
        await fs.readFile(
          path.join(workDir, "downstream", "build", "dependencies.json"),
          "utf8",
        ),
      ),
    ).toEqual({
      "com.example:upstream-product": "1.2.3",
      "com.example:another-product": "1.2.3",
    });
  });

  it.each([
    {
      flags: ["--mavenCoordinate", "com.example:upstream-product"],
      expectedPackage: "com.example:upstream-product",
    },
    {
      flags: [
        "--mavenCoordinate",
        "com.example:upstream-product",
        "--packageName",
        "legacy.upstream",
      ],
      expectedPackage: "legacy.upstream",
    },
  ])(
    "preserves upstream ownership with $expectedPackage",
    async ({ flags, expectedPackage }) => {
      await generate("upstream", UPSTREAM_SOURCE, flags);
      const blocks = await generate("downstream", DOWNSTREAM_SOURCE, [
        "--mavenCoordinate",
        "com.example:downstream-product",
      ]);
      const recommendations = blocks.flatMap(
        (block) => block.external_recommendations,
      );
      expect(recommendations.length).toBeGreaterThan(0);
      expect(
        new Set(recommendations.map((rec) => rec.upstreamPackageName)),
      ).toEqual(new Set([expectedPackage]));
      const mappings = recommendations.flatMap((rec) => rec.mappings);
      for (const readableId of [
        "object-type-com.example.upstream.Employee",
        "com.example.upstream.Employee-property-type-id",
        "interface-com.example.upstream.other.namespace.Person",
        "interface-property-type-com.example.upstream.other.namespace.Person-name",
        "action-type-com.example.upstream.create-object-employee",
        "action-com.example.upstream.create-object-employee-parameter-id",
        "link-type-employee-manager",
      ]) {
        expect(mappings).toContainEqual({
          targetInputReadableId: readableId,
          upstreamOutputReadableId: readableId,
        });
      }
      expect(mappings).toContainEqual({
        targetInputReadableId: "consumed-value-type-Text-1.0.0",
        upstreamOutputReadableId: "produced-value-type-Text-1.0.0",
      });
      expect(
        JSON.parse(
          await fs.readFile(
            path.join(workDir, "downstream", "build", "dependencies.json"),
            "utf8",
          ),
        ),
      ).toEqual({
        "com.example:upstream-product": "1.2.3",
      });
    },
  );
});
