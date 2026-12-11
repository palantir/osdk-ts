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

import type { MarkingType } from "@osdk/client.unstable";
import type { InputPreset } from "@osdk/client.unstable/api";
import type { IDiscoveredFunction } from "@osdk/generator-converters.ontologyir";
import type {
  LinkType,
  ObjectType,
  OntologyDefinition,
  OntologyContext,
  ResolvedStreamDefinition,
} from "@osdk/maker";
import {
  getFolderDefinitions,
  getImportedTypes,
  getImportedStreams,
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
import type {
  BlockShapes,
  ReadableId,
  ShapeSpec,
} from "../util/generateRid.js";
import {
  OntologyRidGeneratorImpl,
  ReadableIdGenerator,
} from "../util/generateRid.js";
import { getMediaSetMarkings } from "../util/mediaSetMarkings.js";
import type { OntologyIrV2 } from "./OntologyIrV2.js";

export interface OntologyPackagingOptions {
  // EDGE packages datasource definitions for both cloud and edge. Defaults to CLOUD.
  targetEnvironment?: "CLOUD" | "EDGE";
  // The imports file uses the schemaVersion 1 imports.json format.
  isImportsV1?: boolean;
}

export interface OntologyV2Result {
  ontologyIr: OntologyIrV2;
  importedTypes: OntologyDefinition;
  shapes: BlockShapes;
  blockDataAddOn: BlockDataAddOn;
  importedInputPresets: Map<ReadableId, InputPreset>;
  // Set when `isImportsV1` is enabled.
  shapeSpec: ShapeSpec | undefined;
  backingDatasourceApiNames: string[];
  backingDatasourceLinkApiNames: string[];
  backingMediaSetNames: string[];
  backingMediaSetMarkings: Record<string, Record<string, MarkingType>>;
  folders: OntologyFolder[];
  streams: ResolvedStreamDefinition[];
}

export interface FunctionsIr {
  discoveredFunctions: Array<IDiscoveredFunction>;
}

let currentFunctionsIr: FunctionsIr | undefined;

export function getFunctionsIr(): FunctionsIr | undefined {
  return currentFunctionsIr;
}

export function setFunctionsIr(functionsIr: FunctionsIr | undefined): void {
  currentFunctionsIr = functionsIr;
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
  beforeWrite?: (context: OntologyContext) => void | Promise<void>,
): Promise<OntologyV2Result> {
  initializeOntologyState(ns);
  const functionsIr: FunctionsIr | undefined = functionsIrFile
    ? JSON.parse(fs.readFileSync(functionsIrFile, "utf-8"))
    : undefined;
  setFunctionsIr(functionsIr);

  try {
    await body();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(
      "Unexpected error while processing the body of the ontology",
      e,
    );
    throw e;
  } finally {
    setFunctionsIr(undefined);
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
  const context = { ontology: ontologyDefinition, importedTypes };

  const folderDefinitions = resolveFolderDefinitions(
    getFolderDefinitions(),
    ontologyDefinition,
  );
  const streams = resolveStreams(Object.values(ontologyDefinition.OBJECT_TYPE));

  const ridGenerator = new OntologyRidGeneratorImpl(
    importedTypes,
    randomnessKey,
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
    // Edge stacks can lag far behind and may not support OntologySchemaMigrationInputs yet,
    // so we'll avoid packaging until the fleet upgrades or we have a use case to pipe the flag
    // through SuperRepo
    packagingOptions.targetEnvironment !== "EDGE",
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
    packagingOptions.isImportsV1,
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

  for (const stream of [...streams, ...getImportedStreams()]) {
    const mappings = [
      {
        input: ReadableIdGenerator.getForStream(stream.id),
        output: ReadableIdGenerator.getForStreamOutput(stream.id),
      },
      ...stream.schema.fields.map((field) => ({
        input: ReadableIdGenerator.getForStreamColumn(stream.id, field.name),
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

  const backingMediaSetMarkings = Object.fromEntries(
    Object.values(
      ontologyDefinition[OntologyEntityTypeEnum.OBJECT_TYPE],
    ).flatMap((ontologyEntity) => {
      const objectType = ontologyEntity as ObjectType;
      return (objectType.properties ?? [])
        .filter(
          ({ includeEmptyBackingMediaSet }) =>
            includeEmptyBackingMediaSet === true,
        )
        .map(
          ({ apiName, backingMediaSetMarkings }) =>
            [
              `${objectType.apiName}.${apiName}`,
              backingMediaSetMarkings ?? {},
            ] as const,
        );
    }),
  );
  const backingMediaSetNames = Object.keys(backingMediaSetMarkings);

  for (const object of Object.values(
    ontologyDefinition[OntologyEntityTypeEnum.OBJECT_TYPE],
  )) {
    for (const property of (object as ObjectType).properties ?? []) {
      const markings = property.backingMediaSetMarkings ?? {};
      const groups = Object.keys(markings).sort();
      if (groups.length > 0) {
        const { readableId, shapeTypes } = getMediaSetMarkings(markings);
        const existing = shapes.inputShapes.get(readableId);
        const affectedShape = ridGenerator.toBlockInternalId(
          ReadableIdGenerator.getForObjectProperty(
            (object as ObjectType).apiName,
            property.apiName,
          ),
        );
        shapes.inputShapes.set(readableId, {
          type: "markings",
          markings: {
            ...(existing?.type === "markings"
              ? existing.markings
              : {
                  about: {
                    fallbackTitle: `Assumed media markings ${groups.join(", ")}`,
                    fallbackDescription: "",
                    localizedTitle: {},
                    localizedDescription: {},
                  },
                  ...shapeTypes,
                  stableId: groups.join(","),
                }),
            operation: "DECLASSIFY",
            affectedShapes: [
              ...new Set([
                ...(existing?.type === "markings"
                  ? existing.markings.affectedShapes
                  : []),
                affectedShape,
              ]),
            ],
          },
        });
      }
    }
  }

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
  await beforeWrite?.(context);

  if (outputDir) {
    writeStaticObjects(outputDir, streams);
  }
  if (dependencyFile) {
    writeDependencyFile(dependencyFile);
  }

  const readableIds = new Set([
    ...shapes.inputShapes.keys(),
    ...(importedShapes.shapeSpec?.inputs.keys() ?? []),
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
    shapeSpec: importedShapes.shapeSpec,
    backingDatasourceApiNames,
    backingDatasourceLinkApiNames,
    backingMediaSetNames,
    backingMediaSetMarkings,
    folders,
    streams,
  };
}
