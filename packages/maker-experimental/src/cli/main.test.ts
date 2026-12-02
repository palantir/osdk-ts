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
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import type { StreamDefinition } from "@osdk/maker";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import main from "./main.js";
import type { BlockGeneratorResult } from "./marketplaceSerialization/BlockGeneratorResult.js";

const configuration: StreamDefinition = {
  id: "plan-updates",
  apiName: "planUpdates",
  streamType: "HIGH_THROUGHPUT",
  partitionsCount: 4,
  compressed: true,
  schema: {
    fields: [
      {
        name: "id",
        schema: {
          nullable: false,
          dataType: { type: "string" },
          customMetadata: {
            description: "Record key",
            includeInPartitioning: false,
          },
        },
      },
      {
        name: "updatedAt",
        schema: { nullable: true, dataType: { type: "timestamp" } },
      },
      {
        name: "deleted",
        schema: { nullable: true, dataType: { type: "boolean" } },
      },
      {
        name: "unused",
        schema: { nullable: true, dataType: { type: "binary" } },
      },
    ],
    keyFieldNames: ["id"],
    changeDataCapture: {
      type: "fullRow",
      deletionFieldName: "deleted",
      orderingFieldName: "updatedAt",
    },
  },
};
const independent: StreamDefinition = {
  id: "independent",
  schema: {
    fields: [
      {
        name: "amount",
        schema: {
          nullable: false,
          dataType: { type: "decimal", precision: 18, scale: 2 },
          customMetadata: { unit: "USD" },
        },
      },
      {
        name: "rows",
        schema: {
          nullable: true,
          dataType: {
            type: "array",
            itemsSchema: {
              nullable: false,
              customMetadata: { description: "Row" },
              dataType: {
                type: "struct",
                subFields: [
                  {
                    name: "value",
                    schema: {
                      nullable: false,
                      dataType: { type: "binary" },
                      customMetadata: { encoding: "raw" },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        name: "metadata",
        schema: {
          nullable: true,
          dataType: {
            type: "map",
            keySchema: { nullable: false, dataType: { type: "string" } },
            valueSchema: { nullable: true, dataType: { type: "long" } },
          },
        },
      },
    ],
  },
};

describe("main resource-definition handoff", () => {
  let inputDir: string;
  let buildDir: string;
  let evaluation: number;
  beforeEach(async () => {
    inputDir = await fs.mkdtemp(
      path.join(path.dirname(fileURLToPath(import.meta.url)), ".tmp-main-"),
    );
    buildDir = await fs.mkdtemp(
      path.join(os.tmpdir(), "maker-resource-handoff-"),
    );
    evaluation = 0;
  });
  afterEach(async () => {
    await fs.rm(inputDir, { recursive: true, force: true });
    await fs.rm(buildDir, { recursive: true, force: true });
  });

  async function run(
    source: string,
    targetEnvironment: "CLOUD" | "EDGE" = "CLOUD",
  ): Promise<BlockGeneratorResult[]> {
    const input = path.join(inputDir, `ontology-${evaluation++}.ts`);
    await fs.writeFile(
      input,
      `import { defineObject, defineStream } from "@osdk/maker";\n${source}`,
    );
    const output = path.join(buildDir, "ontology_block_generator_result.json");
    await main([
      "node",
      "maker-experimental",
      "-i",
      input,
      "-o",
      output,
      "-b",
      buildDir,
      "-c",
      path.join(buildDir, "codegen"),
      "--valueTypesOutput",
      path.join(buildDir, "values.json"),
      "--targetEnvironment",
      targetEnvironment,
    ]);
    return JSON.parse(await fs.readFile(output, "utf8"));
  }

  it.each([
    ["CLOUD", true],
    ["CLOUD", false],
    ["EDGE", true],
    ["EDGE", false],
  ] as const)(
    "hands resolved public definitions to the CLI on %s (explicit: %s)",
    async (environment, explicit) => {
      const apiName = explicit
        ? (configuration.apiName ?? configuration.id)
        : configuration.id;
      const blocks = await run(
        `
      const stream = defineStream(${JSON.stringify(explicit ? configuration : { id: configuration.id })});
      defineObject({
        apiName: "Plan", displayName: "Plan", pluralDisplayName: "Plans",
        primaryKeyPropertyApiName: "id", titlePropertyApiName: "id",
        properties: {
          id: { type: "string", nullability: { noNulls: true, noEmptyCollections: false } },
          updatedAt: { type: "timestamp" }, deleted: { type: "boolean" }, note: { type: "string", editOnly: true },
        },
        datasources: [{ type: "stream", stream, propertyMapping: ${JSON.stringify(
          explicit
            ? {
                id: { type: "column", column: "id" },
                updatedAt: { type: "column", column: "updatedAt" },
                deleted: { type: "column", column: "deleted" },
              }
            : undefined,
        )} }],
      });
      defineStream(${JSON.stringify(independent)});
    `,
        environment,
      );
      const resources: unknown = JSON.parse(
        await fs.readFile(
          path.join(buildDir, "maker-resource-definitions.json"),
          "utf8",
        ),
      );
      expect(resources).toEqual({
        streams: [
          explicit
            ? configuration
            : {
                id: configuration.id,
                apiName,
                schema: {
                  fields: [
                    {
                      name: "id",
                      schema: { nullable: false, dataType: { type: "string" } },
                    },
                    {
                      name: "updatedAt",
                      schema: {
                        nullable: true,
                        dataType: { type: "timestamp" },
                      },
                    },
                    {
                      name: "deleted",
                      schema: { nullable: true, dataType: { type: "boolean" } },
                    },
                  ],
                },
              },
          { ...independent, apiName: independent.id },
        ],
      });
      expect(blocks.map((block) => block.block_type)).toEqual(["ONTOLOGY"]);
      const [ontology] = blocks;
      expect(ontology.inputs).toHaveProperty(
        [`stream-datasource-${configuration.id}`, "type"],
        "tabularDatasource",
      );
      for (const column of ["id", "updatedAt", "deleted"]) {
        expect(ontology.inputs).toHaveProperty(
          [`stream-datasource-column-${configuration.id}-${column}`, "type"],
          "datasourceColumn",
        );
      }
      expect(ontology.inputs).not.toHaveProperty([
        `stream-datasource-column-${configuration.id}-unused`,
      ]);
      expect(ontology.input_mapping_entries).toEqual([
        {
          input: `stream-datasource-${configuration.id}`,
          output: "produced-stream-plan-updates",
        },
        ...["id", "updatedAt", "deleted"].map((column) => ({
          input: `stream-datasource-column-${configuration.id}-${column}`,
          output: `produced-stream-column-plan-updates-${column}`,
        })),
      ]);
      expect(await fs.readdir(buildDir)).not.toContainEqual(
        expect.stringMatching(/^temp_stream_/u),
      );
      await expect(
        fs.access(
          path.join(buildDir, "datasource_block_generator_result.json"),
        ),
      ).rejects.toThrow();
    },
  );

  it("overwrites stale definitions with an empty collection and leaves native results to the CLI", async () => {
    await run(`defineStream(${JSON.stringify(independent)});`);
    const nativeResults = path.join(
      buildDir,
      "datasource_block_generator_result.json",
    );
    await fs.writeFile(nativeResults, "CLI-owned results");
    await run("");
    expect(
      JSON.parse(
        await fs.readFile(
          path.join(buildDir, "maker-resource-definitions.json"),
          "utf8",
        ),
      ),
    ).toEqual({ streams: [] });
    expect(await fs.readFile(nativeResults, "utf8")).toBe("CLI-owned results");
  });

  it("does not publish unresolved definitions when schema resolution fails", async () => {
    await expect(run('defineStream({ id: "unresolved" });')).rejects.toThrow(
      "needs an explicit schema",
    );
    await expect(
      fs.access(path.join(buildDir, "maker-resource-definitions.json")),
    ).rejects.toThrow();
  });
});
