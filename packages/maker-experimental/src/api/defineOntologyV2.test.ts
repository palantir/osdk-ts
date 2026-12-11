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

import type { ObjectTypeDefinition } from "@osdk/maker";
import { defineObject, defineStream } from "@osdk/maker";
import { describe, expect, it } from "vitest";

import { toBlockShapeId } from "../cli/marketplaceSerialization/CodeBlockSpec.js";
import { ReadableIdGenerator } from "../util/generateRid.js";
import { defineOntologyV2 } from "./defineOntologyV2.js";

const definition: ObjectTypeDefinition = {
  apiName: "Plan",
  displayName: "Plan",
  pluralDisplayName: "Plans",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: { type: "string" },
    updatedAt: { type: "timestamp" },
    note: { type: "string", editOnly: true },
  },
};

describe("defineOntologyV2 stream inputs", () => {
  it.each(["snapshot", "id"] as const)(
    "preserves all shapes and RIDs across API-name changes (%s)",
    async (reference) => {
      let previous: Awaited<ReturnType<typeof defineOntologyV2>> | undefined;
      for (const apiName of ["original", "renamed"]) {
        const result = await defineOntologyV2(
          "com.example.",
          () => {
            const stream =
              reference === "snapshot"
                ? defineStream({ id: "stable-id", apiName })
                : { type: "id" as const, id: "stable-id" };
            defineObject({
              ...definition,
              datasources: [{ type: "stream", stream }],
            });
            if (reference === "id") defineStream({ id: "stable-id", apiName });
          },
          undefined,
          undefined,
          undefined,
          "stable-key",
        );
        expect(result.shapes.inputMappings).toEqual([
          {
            input: "stream-datasource-stable-id",
            output: "produced-stream-stable-id",
          },
          ...["id", "updatedAt"].map((column) => ({
            input: `stream-datasource-column-stable-id-${column}`,
            output: `produced-stream-column-stable-id-${column}`,
          })),
        ]);
        if (previous) {
          expect(result.shapes).toEqual(previous.shapes);
          expect(result.ontologyIr).toEqual(previous.ontologyIr);
          expect(result.blockDataAddOn).toEqual(previous.blockDataAddOn);
        }
        previous = result;
      }
    },
  );

  it("maps only consumed stream outputs and registers their block shape IDs", async () => {
    const result = await defineOntologyV2(
      "com.example.",
      () => {
        const stream = defineStream({
          id: "updates",
          schema: {
            fields: ["record_id", "unused"].map((name) => ({
              name,
              schema: { nullable: true, dataType: { type: "string" } },
            })),
          },
        });
        defineStream({ id: "unbound", schema: { fields: [] } });
        defineObject({
          ...definition,
          properties: { id: { type: "string" } },
          datasources: [
            {
              type: "stream",
              stream,
              propertyMapping: { id: { type: "column", column: "record_id" } },
            },
          ],
        });
      },
      undefined,
      undefined,
      undefined,
      "stable-key",
    );
    expect(result.streams.map((stream) => stream.id)).toEqual([
      "updates",
      "unbound",
    ]);
    expect(result.shapes.inputMappings).toEqual([
      { input: "stream-datasource-updates", output: "produced-stream-updates" },
      {
        input: "stream-datasource-column-updates-record_id",
        output: "produced-stream-column-updates-record_id",
      },
    ]);
    const column = "stream-datasource-column-updates-record_id";
    const shapeId = toBlockShapeId(column, "stable-key");
    expect(
      result.ontologyIr.ontology.knownIdentifiers.datasourceColumns[shapeId],
    ).toMatchObject({
      name: "record_id",
      datasource: { type: "stream" },
    });
    expect(result.blockDataAddOn.idToBlockShapeId[column]).toBe(shapeId);
  });

  it.each(["CLOUD", "EDGE"] as const)(
    "preserves implicit installation inputs on %s without declaring a stream",
    async (targetEnvironment) => {
      const result = await defineOntologyV2(
        "com.example.",
        () => {
          defineObject({ ...definition, datasources: [{ type: "stream" }] });
        },
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { targetEnvironment },
      );
      expect(result.streams).toEqual([]);
      const reference = "com.example.Plan";
      for (const input of [
        ReadableIdGenerator.getForStream(reference),
        ReadableIdGenerator.getForStreamColumn(reference, "id"),
      ]) {
        expect(result.shapes.inputShapes.has(input)).toBe(true);
        expect(
          result.shapes.inputMappings.some(
            (mapping) => mapping.input === input,
          ),
        ).toBe(false);
        expect(result.importedInputPresets.has(input)).toBe(false);
      }
    },
  );
});
