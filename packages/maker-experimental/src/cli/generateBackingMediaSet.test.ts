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

import type { ReadableId } from "../util/generateRid.js";
import { ReadableIdGenerator } from "../util/generateRid.js";
import { generateBackingMediaSetBlockResult } from "./generateBackingMediaSet.js";
import { toBlockShapeId } from "./marketplaceSerialization/CodeBlockSpec.js";

describe("generateBackingMediaSetBlockResult", () => {
  let buildDir: string;

  beforeEach(async () => {
    buildDir = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), "backing-media-set-test-"),
    );
  });

  afterEach(async () => {
    await fs.promises.rm(buildDir, { recursive: true, force: true });
  });

  it("generates an empty multimodal Media Set block", async () => {
    const mediaSetName = "com.palantir.Document.file";
    const result = await generateBackingMediaSetBlockResult(
      mediaSetName,
      buildDir,
    );

    expect(result.block_identifier).toBe(`${mediaSetName}-backing-media-set`);
    expect(result.block_type).toBe("MEDIA_SET");
    expect(result.input_mapping_entries).toEqual([]);

    const outputReadableId =
      ReadableIdGenerator.getForMediaSetViewOutput(mediaSetName);
    expect(outputReadableId).toBe(`media-set-view-output-${mediaSetName}`);
    const output = result.outputs[outputReadableId];
    expect(output?.type).toBe("filesDatasource");
    if (output?.type !== "filesDatasource") {
      throw new Error("Expected a files datasource output");
    }
    expect(output.filesDatasource).toMatchObject({
      buildRequirements: { isBuildable: false },
      datasourceType: {
        type: "mediaSet",
        mediaSet: {
          mediaSchemaTypeV2: { type: "multiModal", multiModal: {} },
          pathPolicy: { type: "pathNotSupported", pathNotSupported: {} },
          transactionPolicy: { type: "noTransactions", noTransactions: {} },
        },
      },
    });

    const compassReadableId =
      `${mediaSetName}-backing-media-set-compass-resource` as ReadableId;
    expect(result.inputs[compassReadableId]?.type).toBe("compassResource");
    expect(result.input_shape_metadata[compassReadableId]).toEqual({
      isOptional: true,
      reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      isAccessedInReconcile: true,
    });

    const outputBlockShapeId = toBlockShapeId(outputReadableId);
    const override = result.add_on_override as {
      idToBlockShapeId: Record<string, string>;
      idToInputGroupId: Record<string, string>;
      outputToLocationInput: Record<string, string>;
    };
    expect(override.idToBlockShapeId["media-set-internal-shape-id"]).toBe(
      outputBlockShapeId,
    );
    expect(override.idToInputGroupId).toEqual({});
    expect(override.outputToLocationInput[outputBlockShapeId]).toBe(
      toBlockShapeId(compassReadableId),
    );

    const metadata = JSON.parse(
      await fs.promises.readFile(
        path.join(result.block_data_directory, "metadata.json"),
        "utf-8",
      ),
    ) as {
      type: string;
      v1: {
        mediaItems: unknown[];
        mediaSet: {
          mediaSchema: { type: string };
          additionalAllowedInputSchemas: unknown[];
          mediaSetRid: string;
        };
      };
    };
    expect(metadata.type).toBe("v1");
    expect(metadata.v1.mediaItems).toEqual([]);
    expect(metadata.v1.mediaSet.mediaSchema.type).toBe("multiModal");
    expect(metadata.v1.mediaSet.additionalAllowedInputSchemas).toEqual([]);
    expect(metadata.v1.mediaSet.mediaSetRid).toBe(
      toBlockShapeId(`media-set-template-${mediaSetName}`),
    );

    expect(
      await fs.promises.readFile(
        path.join(result.block_data_directory, "VERSION"),
        "utf-8",
      ),
    ).toBe('"1"');
  });
  it("requires resource-marking inputs for the generated media set", async () => {
    const name = "com.palantir.Document.file";
    const result = await generateBackingMediaSetBlockResult(
      name,
      buildDir,
      "salt",
      {
        maxClassification: "CBAC",
        mandatoryMarkings: "MANDATORY",
      },
    );
    const output = toBlockShapeId(
      ReadableIdGenerator.getForMediaSetViewOutput(name),
      "salt",
    );
    const id = `media-set-${name}-${ReadableIdGenerator.getForMarkingSet({
      mandatoryMarkings: "MANDATORY",
      maxClassification: "CBAC",
    })}` as ReadableId;
    expect(
      Object.values(result.inputs).filter((shape) => shape.type === "markings"),
    ).toHaveLength(1);
    expect(result.inputs[id]).toMatchObject({
      type: "markings",
      markings: {
        operation: "USE",
        supportedMarkingsType: "MANDATORY",
        supportedMarkingsTypesV2: ["CBAC", "MANDATORY_NOT_ORGANIZATION"],
        affectedShapes: [output],
        shapeConstraints: { constraints: ["RESOURCE_MARKINGS"] },
      },
    });
    expect(result.input_shape_metadata[id].isOptional).toBe(false);
  });

  it("keeps resource inputs separate for media sets using the same marking groups", async () => {
    const results = await Promise.all(
      ["com.palantir.Document.file", "com.palantir.Attachment.file"].map(
        (name) =>
          generateBackingMediaSetBlockResult(name, buildDir, undefined, {
            maxClassification: "CBAC",
            mandatoryMarkings: "MANDATORY",
          }),
      ),
    );
    const inputs = results.map((result) =>
      Object.entries(result.inputs).find(
        ([, shape]) => shape.type === "markings",
      ),
    );
    expect(inputs[0]?.[0]).toBeDefined();
    expect(inputs[1]?.[0]).toBeDefined();
    expect(inputs[0]?.[0]).not.toBe(inputs[1]?.[0]);
    const shapes = inputs.map((entry) => entry?.[1]);
    if (shapes[0]?.type !== "markings" || shapes[1]?.type !== "markings") {
      throw new Error("Expected resource marking inputs");
    }
    expect(shapes[0].markings.stableId).not.toBe(shapes[1].markings.stableId);
  });

  it("excludes organization markings from mandatory resource inputs", async () => {
    const result = await generateBackingMediaSetBlockResult(
      "com.palantir.Document.file",
      buildDir,
      undefined,
      { mandatoryMarkings: "MANDATORY" },
    );
    const input = Object.values(result.inputs).find(
      (shape) => shape.type === "markings",
    );
    expect(input).toMatchObject({
      markings: {
        supportedMarkingsType: "MANDATORY",
        supportedMarkingsTypesV2: ["MANDATORY_NOT_ORGANIZATION"],
      },
    });
  });
});
