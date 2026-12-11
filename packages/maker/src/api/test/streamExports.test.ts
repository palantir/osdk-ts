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

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defineObject } from "../defineObject.js";
import { defineOntology } from "../defineOntology.js";
import {
  defineStream,
  type ResolvedStreamSnapshot,
} from "../stream/defineStream.js";
import { wrapWithProxy } from "../wrapWithProxy.js";
import { streamField } from "./streamTestUtils.js";

describe("stream codegen", () => {
  let directory: string;
  beforeEach(async () => {
    directory = await fs.mkdtemp(
      path.join(os.tmpdir(), "maker-stream-exports-"),
    );
  });
  afterEach(async () => {
    await fs.rm(directory, { recursive: true, force: true });
  });

  it("exports stream-only packages with safe module names and removes stale exports on rebuild", async () => {
    await defineOntology(
      "com.example.",
      () => {
        defineStream({
          id: "../event-updates",
          apiName: "metadataOnly",
          schema: { fields: [streamField("id")] },
        });
      },
      directory,
    );
    expect(
      await fs.readdir(path.join(directory, "codegen", "streams")),
    ).toEqual(["streamEventUpdates.ts"]);
    expect({
      "index.ts": await fs.readFile(path.join(directory, "index.ts"), "utf8"),
      "codegen/streams/streamEventUpdates.ts": await fs.readFile(
        path.join(directory, "codegen", "streams", "streamEventUpdates.ts"),
        "utf8",
      ),
    }).toMatchSnapshot();
    await defineOntology("com.example.", () => {}, directory);
    expect(
      await fs.readdir(path.join(directory, "codegen", "streams")),
    ).toEqual([]);
    expect(
      await fs.readFile(path.join(directory, "index.ts"), "utf8"),
    ).not.toContain("codegen/streams");
  });

  it("rejects redeclaring a dependency's stream as a local resource", async () => {
    const imported = wrapWithProxy({
      locator: { type: "id", id: "updates" },
      apiName: "updates",
      schema: { fields: [streamField("id")] },
    } satisfies ResolvedStreamSnapshot);
    await expect(
      defineOntology(
        "com.example.",
        () => {
          defineStream({
            id: "updates",
            schema: { fields: [streamField("id")] },
          });
          defineObject({
            apiName: "Event",
            displayName: "Event",
            pluralDisplayName: "Events",
            primaryKeyPropertyApiName: "id",
            titlePropertyApiName: "id",
            properties: { id: { type: "string" } },
            datasources: [
              {
                type: "stream",
                stream: imported,
                propertyMapping: { id: { type: "column", column: "id" } },
              },
            ],
          });
        },
        undefined,
      ),
    ).rejects.toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({ code: "conflicting_stream_definition" }),
      ]),
    });
  });

  it("rejects stable IDs that normalize to the same module name", async () => {
    await expect(
      defineOntology(
        "com.example.",
        () => {
          for (const id of ["event-updates", "event_updates"]) {
            defineStream({ id, schema: { fields: [streamField("id")] } });
          }
        },
        directory,
      ),
    ).rejects.toThrow('export name "streamEventUpdates" that is already used');
  });
});
