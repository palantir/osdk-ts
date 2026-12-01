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

import * as fs from "fs";

import type { InputPreset } from "@osdk/client.unstable/api";
import type { IDiscoveredFunction } from "@osdk/generator-converters.ontologyir";
import type {
  LinkType,
  ObjectType,
  OntologyDefinition,
  ResolvedStreamDefinition,
} from "@osdk/maker";
import {
  getFolderDefinitions,
  getImportedTypes,
  getOntologyDefinition,
  importOntologyEntity,
  initializeOntologyState,
  OntologyEntityTypeEnum,
  resolveStreams,
  writeDependencyFile,
  writeStaticObjects,
} from "@osdk/maker";
import { convertOntologyFullMetadata } from "@osdk/maker-import";

import type { BlockDataAddOn } from "../cli/marketplaceSerialization/BlockGeneratorResult.js";
import { convertOntologyDefinition } from "../conversion/toMarketplace/convertOntologyDefinition.js";
import {
  type ExternalImportedOntologyMetadata,
  getImportedShapes,
  type LinkTypeIdsByApiName,
} from "../conversion/toMarketplace/shapeExtractors/ImportedShapeExtractor.js";
import {
  getFolderLocationInputs,
  getOntologyFolders,
  type OntologyFolder,
  resolveFolderDefinitions,
} from "../util/foldersUtil.js";

export type { ExternalImportedOntologyMetadata } from "../conversion/toMarketplace/shapeExtractors/ImportedShapeExtractor.js";
import { getShapes } from "../conversion/toMarketplace/shapeExtractors/IrShapeExtractor.js";
import type { BlockShapes, ReadableId } from "../util/generateRid.js";
import {
  OntologyRidGeneratorImpl,
  ReadableIdGenerator,
} from "../util/generateRid.js";
import type { OntologyIrV2 } from "./OntologyIrV2.js";

export interface OntologyPackagingOptions {
  // EDGE packages datasource definitions for both cloud and edge. Defaults to CLOUD.
  targetEnvironment?: "CLOUD" | "EDGE";
}

export interface OntologyV2Result {
  ontologyIr: OntologyIrV2;
  importedTypes: OntologyDefinition;
  shapes: BlockShapes;
  blockDataAddOn: BlockDataAddOn;
  importedInputPresets: Map<ReadableId, InputPreset>;
  backingDatasourceApiNames: string[];
  backingDatasourceLinkApiNames: string[];
  backingMediaSetNames: string[];
  folders: OntologyFolder[];
  streams: ResolvedStreamDefinition[];
}

export interface FunctionsIr {
  discoveredFunctions: Array<IDiscoveredFunction>;
}

export async function defineOntologyV2(
  ns: string,
  body: () => void | Promise<void>,
  outputDir?: string,
  dependencyFile?: string,
  functionsIrFile?: string,
  randomnessKey?: string,
  importedLinkTypeIdsByApiName?: LinkTypeIdsByApiName,
  externalImportedMetadata?: ExternalImportedOntologyMetadata,
  packagingOptions: OntologyPackagingOptions = {},
  /** Runs once the ontology is fully converted, but before any block data is written to disk. */
  beforeWrite?: (ontology: OntologyDefinition) => void | Promise<void>,
): Promise<OntologyV2Result> {
  initializeOntologyState(ns);

  try {
    await body();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(
      "Unexpected error while processing the body of the ontology",
      e,
    );
    throw e;
  }

  if (externalImportedMetadata) {
    const importedOntology = convertOntologyFullMetadata(
      externalImportedMetadata,
    );
    for (const entityType of [
      OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
      OntologyEntityTypeEnum.INTERFACE_TYPE,
      OntologyEntityTypeEnum.OBJECT_TYPE,
      OntologyEntityTypeEnum.ACTION_TYPE,
    ] as const) {
      for (const entity of Object.values(importedOntology[entityType])) {
        importOntologyEntity(entity);
      }
    }
  }

  const ontologyDefinition = getOntologyDefinition();
  const importedTypes = getImportedTypes();
  const folderDefinitions = resolveFolderDefinitions(
    getFolderDefinitions(),
    ontologyDefinition,
  );
  const streams = resolveStreams(Object.values(ontologyDefinition.OBJECT_TYPE));

  let functionsIr: FunctionsIr | undefined;
  if (functionsIrFile) {
    functionsIr = JSON.parse(fs.readFileSync(functionsIrFile, "utf-8"));
  }

  const ridGenerator = new OntologyRidGeneratorImpl(
    importedTypes,
    randomnessKey,
    new Map(streams.map((stream) => [stream.id, stream.apiName])),
  );
  const ontologyIr = convertOntologyDefinition(
    ontologyDefinition,
    ridGenerator,
    functionsIr,
    randomnessKey,
    packagingOptions.targetEnvironment === "EDGE",
  );

  const shapes = await getShapes(
    ontologyIr.ontology,
    ridGenerator,
    functionsIr,
    randomnessKey,
  );
  const folders = getOntologyFolders(folderDefinitions, shapes.outputShapes);
  const folderLocations = getFolderLocationInputs(folders);
  for (const [id, input] of folderLocations.inputShapes) {
    shapes.inputShapes.set(id, input);
  }
  for (const [id, metadata] of folderLocations.inputShapeMetadata) {
    shapes.inputShapeMetadata.set(id, metadata);
  }
  shapes.inputMappings.push(...folderLocations.inputMappings);
  ontologyIr.ontology.blockOutputCompassLocations = Object.fromEntries(
    Array.from(folderLocations.outputToLocationInput, ([output, input]) => [
      ridGenerator.toBlockInternalId(output),
      ridGenerator.toBlockInternalId(input),
    ]),
  );

  // Generate input shapes for imported entities and merge into main shapes
  const importedShapes = getImportedShapes(
    ontologyIr.importedOntology,
    ridGenerator,
    importedLinkTypeIdsByApiName,
    externalImportedMetadata,
  );
  for (const [key, value] of importedShapes.inputShapes) {
    shapes.inputShapes.set(key, value);
  }
  for (const [key, value] of importedShapes.inputShapeMetadata) {
    shapes.inputShapeMetadata.set(key, value);
  }

  const backingDatasourceApiNames = Object.entries(
    ontologyDefinition[OntologyEntityTypeEnum.OBJECT_TYPE],
  )
    .filter(
      ([_, obj]) => (obj as ObjectType).includeEmptyBackingDatasource === true,
    )
    .map(([apiName]) => apiName);

  for (const stream of streams) {
    const mappings = [
      {
        input: ReadableIdGenerator.getForStream(stream.apiName),
        output: ReadableIdGenerator.getForStreamOutput(stream.id),
      },
      ...stream.schema.fields.map((field) => ({
        input: ReadableIdGenerator.getForStreamColumn(
          stream.apiName,
          field.name,
        ),
        output: ReadableIdGenerator.getForStreamColumnOutput(
          stream.id,
          field.name,
        ),
      })),
    ];
    for (const mapping of mappings) {
      if (shapes.inputShapes.has(mapping.input)) {
        shapes.inputMappings.push(mapping);
      }
    }
  }

  const backingDatasourceLinkApiNames = Object.entries(
    ontologyDefinition[OntologyEntityTypeEnum.LINK_TYPE],
  )
    .filter(([_, link]) => {
      const lt = link as LinkType;
      return (
        "many" in lt &&
        !("intermediaryObjectType" in lt) &&
        (lt as LinkType & { includeEmptyBackingDatasource?: boolean })
          .includeEmptyBackingDatasource === true
      );
    })
    .map(([apiName]) => apiName);

  const backingMediaSetNames = Object.values(
    ontologyDefinition[OntologyEntityTypeEnum.OBJECT_TYPE],
  ).flatMap((ontologyEntity) => {
    const objectType = ontologyEntity as ObjectType;
    return (objectType.properties ?? [])
      .filter(
        ({ includeEmptyBackingMediaSet }) =>
          includeEmptyBackingMediaSet === true,
      )
      .map(({ apiName }) => `${objectType.apiName}.${apiName}`);
  });

  const explicitMediaSetNames = Object.values(
    ontologyDefinition[OntologyEntityTypeEnum.OBJECT_TYPE],
  ).flatMap((object) =>
    (object.properties ?? []).flatMap(
      (property) =>
        property.reference?.sources.flatMap((source) =>
          source.type === "apiName" ? [source.apiName] : [],
        ) ?? [],
    ),
  );

  for (const mediaSetName of [
    ...backingMediaSetNames,
    ...explicitMediaSetNames,
  ]) {
    shapes.inputShapeMetadata.set(
      ReadableIdGenerator.getForMediaSetView(mediaSetName),
      {
        isOptional: false,
        isAccessedInReconcile: true,
        reconcileAccessRequirements: "RESOURCE_EXISTENCE_REQUIRED",
      },
    );
  }

  // Runs last so that an ontology which fails conversion can't have already updated the lockfile.
  await beforeWrite?.(ontologyDefinition);

  if (outputDir) {
    writeStaticObjects(outputDir);
  }
  if (dependencyFile) {
    writeDependencyFile(dependencyFile);
  }

  const readableIds = new Set([
    ...shapes.inputShapes.keys(),
    ...shapes.outputShapes.keys(),
  ]);
  const blockDataAddOn: BlockDataAddOn = {
    idToBlockShapeId: Object.fromEntries(
      Array.from(readableIds, (readableId) => [
        readableId,
        ridGenerator.toBlockInternalId(readableId),
      ]),
    ),
    idToInputGroupId: {},
    outputToLocationInput: Object.fromEntries(
      Array.from(folderLocations.outputToLocationInput, ([output, input]) => [
        ridGenerator.toBlockInternalId(output),
        input,
      ]),
    ),
  };

  return {
    ontologyIr,
    importedTypes,
    shapes,
    blockDataAddOn,
    importedInputPresets: new Map([
      ...importedShapes.inputPresets,
      ...(shapes.inputPresets ?? []),
    ]),
    backingDatasourceApiNames,
    backingDatasourceLinkApiNames,
    backingMediaSetNames,
    folders,
    streams,
  };
}
