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
import * as path from "node:path";

import type { MarkingType } from "@osdk/client.unstable";
import type {
  FilesDatasourceOutputShape,
  InputShape,
  InputShapeMetadata,
  LocalizedTitleAndDescription,
  MarkingsShape,
  OutputShape,
  SupportedMarkingsTypeV2,
  Void,
} from "@osdk/client.unstable/api";

import type { ReadableId } from "../util/generateRid.js";
import { ReadableIdGenerator } from "../util/generateRid.js";
import { getMediaSetMarkings } from "../util/mediaSetMarkings.js";
import type { BlockGeneratorResult } from "./marketplaceSerialization/BlockGeneratorResult.js";
import { toBlockShapeId } from "./marketplaceSerialization/CodeBlockSpec.js";

const MEDIA_SET_INTERNAL_SHAPE_ID = "media-set-internal-shape-id";

export async function generateBackingMediaSetBlockResult(
  mediaSetName: string,
  buildDir: string,
  randomnessKey?: string,
  markings: Record<string, MarkingType> = {},
): Promise<BlockGeneratorResult> {
  const blockIdentifier = `${mediaSetName}-backing-media-set`;
  const outputReadableId =
    ReadableIdGenerator.getForMediaSetViewOutput(mediaSetName);
  const compassReadableId = `${blockIdentifier}-compass-resource` as ReadableId;
  const outputBlockShapeId = toBlockShapeId(outputReadableId, randomnessKey);
  const compassBlockShapeId = toBlockShapeId(compassReadableId, randomnessKey);
  const mediaSetTemplateId = toBlockShapeId(
    `media-set-template-${mediaSetName}`,
    randomnessKey,
  );
  const blockDataDirectory = path.join(
    buildDir,
    `temp_block_data_${toBlockShapeId(blockIdentifier, randomnessKey)}`,
  );

  await fs.promises.rm(blockDataDirectory, {
    force: true,
    recursive: true,
  });
  await fs.promises.mkdir(blockDataDirectory, { recursive: true });
  await Promise.all([
    fs.promises.writeFile(
      path.join(blockDataDirectory, "metadata.json"),
      JSON.stringify(createMediaSetBlockData(mediaSetTemplateId), null, 2),
    ),
    fs.promises.writeFile(path.join(blockDataDirectory, "VERSION"), '"1"'),
  ]);

  const about = createLocalizedAbout(blockIdentifier);
  const inputs: Record<ReadableId, InputShape> = {
    [compassReadableId]: {
      type: "compassResource",
      compassResource: {
        about,
        allowedTypes: [],
        typeConstraints: [
          {
            type: "compassFolderTypeConstraints",
            compassFolderTypeConstraints: {
              constraints: ["INSTALL_LOCATION"],
            },
          },
        ],
      },
    },
  };
  const inputShapeMetadata: Record<ReadableId, InputShapeMetadata> = {
    [compassReadableId]: {
      isOptional: true,
      reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      isAccessedInReconcile: true,
    },
  };
  const groups = Object.keys(markings).sort();
  if (groups.length > 0) {
    const config = getMediaSetMarkings(markings);
    const readableId =
      `media-set-${mediaSetName}-${config.readableId}` as ReadableId;
    // client.unstable does not yet include Marketplace's resource-marking constraint.
    const markingShape: MarkingsShape & {
      shapeConstraints: { constraints: ["RESOURCE_MARKINGS"] };
    } = {
      about: createLocalizedAbout(`Media set markings ${groups.join(", ")}`),
      operation: "USE",
      affectedShapes: [outputBlockShapeId],
      ...config.shapeTypes,
      // Organization markings are inherited from the project, not applied to a media set directly.
      supportedMarkingsTypesV2: [...new Set(Object.values(markings))]
        .sort()
        .map<SupportedMarkingsTypeV2>((type) =>
          type === "CBAC" ? "CBAC" : "MANDATORY_NOT_ORGANIZATION",
        ),
      stableId: `media-set.${mediaSetName}.${groups.join(",")}`,
      shapeConstraints: { constraints: ["RESOURCE_MARKINGS"] },
    };
    inputs[readableId] = { type: "markings", markings: markingShape };
    inputShapeMetadata[readableId] = {
      isOptional: false,
      isAccessedInReconcile: true,
      reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
    };
  }
  const mediaSetOutput: FilesDatasourceOutputShape = {
    about,
    datasourceType: {
      type: "mediaSet",
      mediaSet: {
        mediaSchema: { type: "any", any: {} as Void },
        mediaSchemaTypeV2: {
          type: "multiModal",
          multiModal: {},
        },
        pathPolicy: {
          type: "pathNotSupported",
          pathNotSupported: {} as Void,
        },
        transactionPolicy: {
          type: "noTransactions",
          noTransactions: {} as Void,
        },
      },
    },
    buildRequirements: { isBuildable: false },
  };
  const outputs: Record<ReadableId, OutputShape> = {
    [outputReadableId]: {
      type: "filesDatasource",
      filesDatasource: mediaSetOutput,
    },
  };

  return {
    block_identifier: blockIdentifier,
    block_data_directory: blockDataDirectory,
    inputs,
    outputs,
    input_mapping_entries: [],
    external_recommendations: [],
    add_on_override: {
      idToBlockShapeId: {
        [MEDIA_SET_INTERNAL_SHAPE_ID]: outputBlockShapeId,
        [mediaSetTemplateId]: outputBlockShapeId,
      },
      idToInputGroupId: {},
      outputToLocationInput: {
        [outputBlockShapeId]: compassBlockShapeId,
      },
    },
    input_shape_metadata: inputShapeMetadata,
    block_type: "MEDIA_SET",
  };
}

function createLocalizedAbout(
  fallbackTitle: string,
): LocalizedTitleAndDescription {
  return {
    fallbackTitle,
    fallbackDescription: "",
    localizedTitle: {},
    localizedDescription: {},
  };
}

function createMediaSetBlockData(mediaSetTemplateId: string): unknown {
  return {
    type: "v1",
    v1: {
      mediaSet: {
        mediaSetRid: mediaSetTemplateId,
        // Important to include this, omission causes an upgrade validation warning.
        additionalAllowedInputSchemas: [],
        mediaSchema: {
          type: "multiModal",
          multiModal: {},
        },
        mediaStoreConfig: {
          type: "native",
          native: {},
        },
        transactionPolicy: {
          type: "noTransactions",
          noTransactions: {},
        },
        pathPolicy: {
          type: "pathNotSupported",
          pathNotSupported: {},
        },
        accessPatterns: {},
        builtInAccessPatternOverrides: {},
        defaultBranchName: {},
      },
      mediaItems: [],
    },
  };
}
