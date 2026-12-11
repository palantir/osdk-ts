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
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  defineObject,
  defineStream,
  type ResolvedStreamSnapshot,
} from "@osdk/maker";
import * as ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defineOntologyV2 } from "./defineOntologyV2.js";

const object = {
  apiName: "Event",
  displayName: "Event",
  pluralDisplayName: "Events",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: { type: "string" as const },
    updatedAt: { type: "timestamp" as const },
  },
};

describe("published stream exports", () => {
  let directory: string;
  beforeEach(async () => {
    directory = await fs.mkdtemp(
      path.join(
        path.dirname(fileURLToPath(import.meta.url)),
        ".tmp-stream-exports-",
      ),
    );
    await fs.writeFile(
      path.join(directory, "package.json"),
      JSON.stringify({
        name: "@example/stream-dependency",
        type: "module",
        version: "1.2.3",
      }),
    );
  });
  afterEach(async () => {
    await fs.rm(directory, { recursive: true, force: true });
  });

  it.each(["snapshot", "locator"] as const)(
    "compiles exports and consumes a %s as a product dependency without creating another stream",
    async (reference) => {
      const output = path.join(directory, "upstream");
      const upstream = await defineOntologyV2(
        "com.upstream.",
        () => {
          defineObject({
            ...object,
            datasources: [
              {
                type: "stream",
                stream: defineStream({
                  id: "event-updates",
                  apiName: "metadata",
                }),
              },
            ],
          });
          defineStream({
            id: "independent",
            schema: {
              fields: [
                {
                  name: "id",
                  schema: { nullable: true, dataType: { type: "string" } },
                },
              ],
            },
          });
        },
        output,
      );

      for (const relative of await fs.readdir(output, { recursive: true })) {
        if (!relative.endsWith(".ts")) continue;
        const source = path.join(output, relative);
        const compiled = ts.transpileModule(await fs.readFile(source, "utf8"), {
          compilerOptions: {
            module: ts.ModuleKind.ESNext,
            target: ts.ScriptTarget.ES2022,
          },
          reportDiagnostics: true,
        });
        expect(compiled.diagnostics).toEqual([]);
        await fs.writeFile(
          source.replace(/\.ts$/u, ".js"),
          compiled.outputText,
        );
      }

      const dependencies = path.join(directory, "dependencies.json");
      const downstreamOutput = path.join(directory, "downstream");
      let published: ResolvedStreamSnapshot | undefined;
      const downstream = await defineOntologyV2(
        "com.downstream.",
        async () => {
          const exports: { streamEventUpdates: ResolvedStreamSnapshot } =
            await import(pathToFileURL(path.join(output, "index.js")).href);
          published = exports.streamEventUpdates;
          defineObject({
            ...object,
            datasources: [
              {
                type: "stream",
                stream:
                  reference === "snapshot" ? published : published.locator,
                propertyMapping: {
                  id: { type: "column", column: "id" },
                  updatedAt: { type: "column", column: "updatedAt" },
                },
              },
            ],
          });
        },
        downstreamOutput,
        dependencies,
      );

      expect(published?.schema).toEqual(upstream.streams[0].schema);
      expect(JSON.parse(await fs.readFile(dependencies, "utf8"))).toEqual({
        "com.upstream": "1.2.3",
      });
      expect(downstream.streams).toEqual([]);
      expect(downstream.shapes.inputMappings).toEqual([
        {
          input: "stream-datasource-event-updates",
          output: "produced-stream-event-updates",
        },
        ...["id", "updatedAt"].map((column) => ({
          input: `stream-datasource-column-event-updates-${column}`,
          output: `produced-stream-column-event-updates-${column}`,
        })),
      ]);
      expect(
        await fs.readdir(path.join(downstreamOutput, "codegen", "streams")),
      ).toEqual([]);
      expect(
        await fs.readFile(path.join(downstreamOutput, "index.ts"), "utf8"),
      ).not.toContain("codegen/streams");

      // The same cached package export must import into each build's fresh registries.
      const rebuilt = await defineOntologyV2("com.rebuilt.", () => {
        defineObject({
          ...object,
          datasources: [
            {
              type: "stream",
              stream: published,
              propertyMapping: {
                id: { type: "column", column: "id" },
                updatedAt: { type: "column", column: "updatedAt" },
              },
            },
          ],
        });
      });
      expect(rebuilt.streams).toEqual([]);
      expect(rebuilt.shapes.inputMappings).toEqual(
        downstream.shapes.inputMappings,
      );
    },
  );
});
