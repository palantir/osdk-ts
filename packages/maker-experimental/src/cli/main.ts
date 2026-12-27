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

import * as fs from "node:fs";
import * as path from "node:path";
import { pathToFileURL } from "node:url";

import type {
  LinkTypeBlockDataV2,
  ObjectTypeBlockDataV2,
} from "@osdk/client.unstable";
import {
  OntologyBlockDataToFullMetadataConverter,
  OntologyIrToFullMetadataConverter,
  normalizeOntologyImports,
} from "@osdk/generator-converters.ontologyir";
import { PreviewOntologyIrConverter } from "@osdk/generator-converters.preview";
import type { OntologyContext } from "@osdk/maker";
import {
  cleanAndValidateLinkTypeId,
  DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME,
  reconcileOntologySchemaLockfile,
} from "@osdk/maker";
import type { LogLevel } from "consola";
import { consola, LogLevels } from "consola";
import invariant from "tiny-invariant";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import {
  defineOntologyV2,
  type OntologyPackagingOptions,
} from "../api/defineOntologyV2.js";
import {
  getExternalRecommendations,
  getInheritedInterfaceRecommendations,
} from "../conversion/toMarketplace/RecommendationUtils.js";
import type {
  ExternalImportedOntologyMetadata,
  LinkTypeIdsByApiName,
} from "../conversion/toMarketplace/shapeExtractors/ImportedShapeExtractor.js";
import { generateFolderBlockResults } from "../util/foldersUtil.js";
import { ReadableIdGenerator, type ShapeSpec } from "../util/generateRid.js";
import {
  generateBackingDatasetBlockResult,
  generateBackingDatasetBlockResultForLink,
  getBackingDatasetProperties,
} from "./generateBackingDataset.js";
import { generateBackingMediaSetBlockResult } from "./generateBackingMediaSet.js";
import { generateDirectDatasourceBlockResult } from "./generateDirectDatasource.js";
import {
  generateValueTypeBlockResults,
  getValueTypeInternalMappings,
} from "./generateValueTypeBlockResults.js";
import type {
  BlockGeneratorResult,
  SuperRepoShapeSpec,
} from "./marketplaceSerialization/BlockGeneratorResult.js";
import type { InputMappingEntry } from "./marketplaceSerialization/supportingTypes.js";
import {
  writeAtomic,
  writeOntologyBuildMetadata,
} from "./writeOntologyBuildMetadata.js";

const apiNamespaceRegex = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.$/u;
const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

export default async function main(
  args: string[] = process.argv,
): Promise<void> {
  consola.log("Generating BlockGeneratorResult for ontology...");

  const commandLineOpts: {
    input: string;
    output: string;
    valueTypesOutput: string;
    apiNamespace: string;
    packageName?: string;
    mavenCoordinate?: string;
    buildDir: string;
    codegenDir?: string;
    temporaryBlockDataFile?: string;
    functionsDir?: string;
    nodeModulesDir?: string;
    functionsIrOutputFile?: string;
    randomnessKey?: string;
    importJson?: string;
    importedBlockDataOutput?: string;
    targetEnvironment: "CLOUD" | "EDGE";
    lockfile?: string;
    writeLocks?: boolean;
    yes?: boolean;
    verbose: number;
  } = await yargs(hideBin(args))
    .version(process.env.PACKAGE_VERSION ?? "")
    .wrap(Math.min(150, yargs().terminalWidth()))
    .strict()
    .help()
    .options({
      input: {
        alias: "i",
        describe: "Input file",
        type: "string",
        default: ".ontology/ontology.ts",
        coerce: path.resolve,
      },
      output: {
        alias: "o",
        describe: "Output file for ontology BlockGeneratorResult JSON",
        type: "string",
        default: "build/block_generator_result.json",
        coerce: path.resolve,
      },
      valueTypesOutput: {
        describe: "Output file for value types BlockGeneratorResult JSON",
        type: "string",
        default: "build/value_types_block_generator_result.json",
        coerce: path.resolve,
      },
      apiNamespace: {
        describe: "Api name prefix for namespaced ontology types",
        type: "string",
        default: "",
      },
      packageName: {
        describe:
          "Marketplace package name (defaults to mavenCoordinate, then apiNamespace)",
        type: "string",
        requiresArg: true,
      },
      mavenCoordinate: {
        describe:
          "Maven product ID (group:artifact) for downstream product dependencies",
        type: "string",
        requiresArg: true,
      },
      targetEnvironment: {
        describe: "Package for CLOUD, or for both cloud and edge with EDGE",
        choices: ["CLOUD", "EDGE"] as const,
        default: "CLOUD" as const,
      },
      buildDir: {
        alias: "b",
        describe: "Directory for build files",
        type: "string",
        default: "build/",
        coerce: path.resolve,
      },
      codegenDir: {
        alias: "c",
        describe:
          "Output directory for generated TypeScript files (defaults to the parent of the input file's directory)",
        type: "string",
        coerce: path.resolve,
      },
      temporaryBlockDataFile: {
        alias: "f",
        describe:
          "Path to a previously generated block data file. Supplying this field indicates that function backed actions should be generated",
        type: "string",
        coerce: path.resolve,
      },
      functionsDir: {
        type: "string",
        coerce: path.resolve,
      },
      nodeModulesDir: {
        type: "string",
        coerce: path.resolve,
      },
      functionsIrOutputFile: {
        type: "string",
        coerce: path.resolve,
      },
      randomnessKey: {
        describe: "Value used to assure uniqueness of entities",
        type: "string",
      },
      "import-json": {
        describe:
          "Path to imports.json or legacy ontology metadata produced by 'foundry import ontology'",
        type: "string",
        coerce: path.resolve,
      },
      importedBlockDataOutput: {
        describe:
          "Output file for a versioned snapshot of native imported ontology build metadata",
        type: "string",
        coerce: path.resolve,
        requiresArg: true,
      },
      lockfile: {
        describe: `Ontology schema lockfile path (default: ${DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME} beside --input)`,
        type: "string",
        // No `default`: it depends on --input, which `coerce` cannot see. Resolved after parsing.
        coerce: path.resolve,
      },
      writeLocks: {
        describe:
          "Update the ontology schema lockfile instead of failing when it is out of date",
        type: "boolean",
        // NB: no default since "implied" below
      },
      yes: {
        alias: "y",
        describe:
          "Accept detected ontology schema migration finalizations/deletions without prompting",
        type: "boolean",
        // NB: no default since "implied" below
      },
      verbose: {
        alias: "v",
        describe:
          "Enable verbose logging: -v for debug, including stack traces on failure, -vv for trace",
        type: "boolean",
        count: true,
      },
    })
    .middleware(({ verbose }) => {
      consola.level = logLevelFor(verbose);
    }, true)
    // --yes only answers the prompt that --write-locks can raise, so on its own it does nothing.
    .implies("yes", "writeLocks")
    // Without this, the usage error that `implies` raises calls `process.exit` from inside the
    // library, which takes the whole host process with it.
    .fail((msg, err, usage) => {
      if (err) {
        throw err;
      }

      // Registering a failure handler suppresses yargs' showHelpOnFail behavior, so reinstate it.
      usage.showHelp("error");
      throw new Error(msg);
    })
    .parseAsync();

  let apiNamespace = "";
  if (commandLineOpts.apiNamespace.length !== 0) {
    apiNamespace =
      commandLineOpts.apiNamespace.slice(-1) !== "."
        ? commandLineOpts.apiNamespace + "."
        : commandLineOpts.apiNamespace;
    invariant(apiNamespace.length < 1024, "API namespace is too long.");
    invariant(
      apiNamespaceRegex.test(apiNamespace),
      "API namespace is invalid! It is expected to conform to ^[a-z0-9-]+(\.[a-z0-9-]+)*\.$",
    );
  }
  consola.info(`Loading ontology from ${commandLineOpts.input}`);

  if (commandLineOpts.randomnessKey !== undefined) {
    invariant(
      uuidRegex.test(commandLineOpts.randomnessKey),
      "Supplied randomness key is not a uuid and shouldn't be used as a uniqueness guarantee",
    );
  }

  const lockfilePath =
    commandLineOpts.lockfile ??
    path.join(
      path.dirname(commandLineOpts.input),
      DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME,
    );

  const ontologyImports =
    commandLineOpts.importJson && fs.existsSync(commandLineOpts.importJson)
      ? normalizeOntologyImports(
          JSON.parse(
            await fs.promises.readFile(commandLineOpts.importJson, "utf-8"),
          ),
        )
      : undefined;
  const externalImportedMetadata: ExternalImportedOntologyMetadata | undefined =
    ontologyImports?.metadata;
  // Foundry CLI only writes v1 imports files once it can materialize shape specs.
  const isImportsV1 = ontologyImports?.format === "imports";

  let functionsIrFile;
  if (commandLineOpts.temporaryBlockDataFile) {
    consola.info(
      `Loading temporary block data from ${commandLineOpts.temporaryBlockDataFile}`,
    );
    const fileContent = await fs.promises.readFile(
      commandLineOpts.temporaryBlockDataFile,
      "utf-8",
    );
    let blockDataJson: unknown;
    try {
      blockDataJson = JSON.parse(fileContent);
    } catch {
      consola.error(
        `Failed to parse JSON from ${commandLineOpts.temporaryBlockDataFile}`,
      );
      process.exit(1);
    }
    const previewMetadata =
      PreviewOntologyIrConverter.getPreviewFullMetadataFromBlockData(
        blockDataJson as Parameters<
          typeof PreviewOntologyIrConverter.getPreviewFullMetadataFromBlockData
        >[0],
        externalImportedMetadata,
      );
    invariant(
      commandLineOpts.functionsDir && commandLineOpts.nodeModulesDir,
      "functionsDir and nodeModulesDir must be supplied when using temporaryBlockDataFile",
    );
    await OntologyIrToFullMetadataConverter.discoverTypeScriptFunctions(
      commandLineOpts.functionsDir,
      commandLineOpts.nodeModulesDir,
      commandLineOpts.functionsIrOutputFile,
      previewMetadata,
    );
    functionsIrFile = commandLineOpts.functionsIrOutputFile;
    consola.info(
      `Discovered functions during block data generation at ${commandLineOpts.functionsIrOutputFile}`,
    );
  }

  // Default the codegen output directory to the parent of the input file's directory.
  const codegenDir =
    commandLineOpts.codegenDir ??
    path.dirname(path.dirname(commandLineOpts.input));

  const dependencyFile = path.join(
    commandLineOpts.buildDir,
    "dependencies.json",
  );
  if (!fs.existsSync(dependencyFile)) {
    await fs.promises.mkdir(commandLineOpts.buildDir, { recursive: true });
  }

  const importedLinkTypeIdsByApiName = externalImportedMetadata
    ? getImportedLinkTypeIdsByApiName(externalImportedMetadata)
    : undefined;

  const {
    ontologyIr,
    importedTypes,
    importedProductMetadata,
    shapes,
    blockDataAddOn,
    importedInputPresets,
    shapeSpec,
    backingDatasourceApiNames,
    backingDatasourceLinkApiNames,
    backingMediaSetNames,
    backingMediaSetMarkings,
    folders,
  } = await loadOntology(
    commandLineOpts.input,
    apiNamespace,
    codegenDir,
    dependencyFile,
    functionsIrFile,
    commandLineOpts.randomnessKey,
    importedLinkTypeIdsByApiName,
    externalImportedMetadata,
    {
      targetEnvironment: commandLineOpts.targetEnvironment,
      packageName: commandLineOpts.packageName,
      mavenCoordinate: commandLineOpts.mavenCoordinate,
      isImportsV1,
    },
    // An ontology that fails lockfile checks would fail at installation-time, so its block data
    // should never reach disk at all.
    (context) =>
      reconcileOntologySchemaLockfile({
        context,
        lockfilePath,
        writeLocks: commandLineOpts.writeLocks ?? false,
        assumeYes: commandLineOpts.yes ?? false,
      }),
  );

  // Create temp directory for block data
  const blockDataDir = path.join(commandLineOpts.buildDir, "temp_block_data");
  if (!fs.existsSync(blockDataDir)) {
    await fs.promises.mkdir(blockDataDir, { recursive: true });
  }

  // Write ontology.json to the block data directory
  const ontologyJsonPath = path.join(blockDataDir, "ontology.json");
  const ontologyJson = JSON.stringify(ontologyIr.ontology, null, 2);
  await fs.promises.writeFile(ontologyJsonPath, ontologyJson);
  consola.info(`Wrote ontology.json to ${ontologyJsonPath}`);

  const importedMetadata =
    OntologyBlockDataToFullMetadataConverter.getFullMetadataFromBlockData(
      ontologyIr.importedOntology,
      undefined,
      ontologyIr.transitiveImportedOntology,
    );
  const directlyImportedInterfaceTypes = Object.values(
    ontologyIr.importedOntology.interfaceTypes,
  ).map(({ interfaceType }) => interfaceType.apiName);
  const importedMetadataPath = path.join(
    commandLineOpts.buildDir,
    "oac-imported-metadata.json",
  );
  const folderResults = await generateFolderBlockResults(
    folders,
    commandLineOpts.buildDir,
    commandLineOpts.randomnessKey,
  );
  const outputFolders = new Map(
    folders.flatMap((folder) =>
      folder.outputIds.map((outputId) => [outputId, folder] as const),
    ),
  );

  let valueTypeResults: BlockGeneratorResult[] = [];
  if (ontologyIr.valueTypes.length > 0) {
    valueTypeResults = await generateValueTypeBlockResults(
      ontologyIr.valueTypes,
      commandLineOpts.buildDir,
      commandLineOpts.randomnessKey,
      importedProductMetadata,
    );
  }

  const directDatasourceGeneratorResults = (
    await Promise.all(
      Object.values(ontologyIr.ontology.objectTypes).map((objectType) =>
        generateDirectDatasourceBlockResult(
          objectType,
          commandLineOpts.buildDir,
          commandLineOpts.randomnessKey,
        ),
      ),
    )
  ).filter((result): result is BlockGeneratorResult => result !== undefined);

  // Collect input_mapping_entries for the ontology block
  // These map ontology inputs to datasource block outputs for objects with includeEmptyBackingDatasource
  const ontologyInputMappingEntries: InputMappingEntry[] = shapes.inputMappings;

  for (const apiName of backingDatasourceApiNames) {
    const objectTypeBlockData = findObjectTypeByApiName(
      ontologyIr.ontology.objectTypes,
      apiName,
    );
    if (!objectTypeBlockData) continue;

    const backingProperties = getBackingDatasetProperties(objectTypeBlockData);

    // The ontology block has inputs with these readable IDs (from shape extraction)
    // Map them to the datasource block's outputs (which use the same readable IDs)
    const inputDatasetReadableId = ReadableIdGenerator.getForDataset(apiName);
    const outputDatasetReadableId =
      ReadableIdGenerator.getForDatasetOutput(apiName);
    if (shapes.inputShapes.has(inputDatasetReadableId)) {
      ontologyInputMappingEntries.push({
        input: inputDatasetReadableId,
        output: outputDatasetReadableId,
      });
    }

    for (const prop of backingProperties) {
      const colInputReadableId = ReadableIdGenerator.getForDatasetColumn(
        apiName,
        prop.apiName!,
      );
      const getForDatasetColumnOutput =
        ReadableIdGenerator.getForDatasetColumnOutput(apiName, prop.apiName!);
      if (shapes.inputShapes.has(colInputReadableId)) {
        ontologyInputMappingEntries.push({
          input: colInputReadableId,
          output: getForDatasetColumnOutput,
        });
      }
    }
  }

  // Collect input_mapping_entries for link types with includeEmptyBackingDatasource
  for (const linkApiName of backingDatasourceLinkApiNames) {
    const linkTypeBlockData = findLinkTypeByApiName(
      ontologyIr.ontology.linkTypes,
      linkApiName,
    );
    if (!linkTypeBlockData) continue;

    const datasetName = `link.${linkApiName}`;

    // Map tabularDatasource
    const inputDsId = ReadableIdGenerator.getForDataset(datasetName);
    const outputDsId = ReadableIdGenerator.getForDatasetOutput(datasetName);
    if (shapes.inputShapes.has(inputDsId)) {
      ontologyInputMappingEntries.push({
        input: inputDsId,
        output: outputDsId,
      });
    }

    // Map columns from the datasource
    const ds = linkTypeBlockData.datasources[0]?.datasource;
    if (ds?.type === "dataset") {
      const columnNames = [
        ...Object.values(ds.dataset.objectTypeAPrimaryKeyMapping).map(String),
        ...Object.values(ds.dataset.objectTypeBPrimaryKeyMapping).map(String),
      ];
      for (const colName of columnNames) {
        const colInputId = ReadableIdGenerator.getForDatasetColumn(
          datasetName,
          colName,
        );
        const colOutputId = ReadableIdGenerator.getForDatasetColumnOutput(
          datasetName,
          colName,
        );
        if (shapes.inputShapes.has(colInputId)) {
          ontologyInputMappingEntries.push({
            input: colInputId,
            output: colOutputId,
          });
        }
      }
    }
  }

  for (const mediaSetName of backingMediaSetNames) {
    const inputReadableId =
      ReadableIdGenerator.getForMediaSetView(mediaSetName);
    if (shapes.inputShapes.has(inputReadableId)) {
      ontologyInputMappingEntries.push({
        input: inputReadableId,
        output: ReadableIdGenerator.getForMediaSetViewOutput(mediaSetName),
      });
    }
  }

  const producedValueTypes = ontologyIr.valueTypes.map(
    ({ blockData }) => blockData,
  );
  ontologyInputMappingEntries.push(
    ...getValueTypeInternalMappings(producedValueTypes, shapes.inputShapes),
  );

  // Generate backing datasource BlockGeneratorResults for objects with includeEmptyBackingDatasource
  const backingDsGeneratorResults = await Promise.all(
    backingDatasourceApiNames
      .filter((apiName) => {
        const objectTypeBlockData = findObjectTypeByApiName(
          ontologyIr.ontology.objectTypes,
          apiName,
        );
        return objectTypeBlockData !== undefined;
      })
      .map(async (apiName) => {
        const objectTypeBlockData = findObjectTypeByApiName(
          ontologyIr.ontology.objectTypes,
          apiName,
        );
        consola.info(
          `Generating backing datasource BlockGeneratorResult for ${apiName}...`,
        );

        return await generateBackingDatasetBlockResult(
          objectTypeBlockData!,
          commandLineOpts.buildDir,
          commandLineOpts.randomnessKey,
          outputFolders.get(ReadableIdGenerator.getForObjectType(apiName)),
        );
      }),
  );

  // Generate backing datasource BlockGeneratorResults for link types with includeEmptyBackingDatasource
  const backingDsLinkGeneratorResults = await Promise.all(
    backingDatasourceLinkApiNames
      .map((linkApiName) => {
        const linkTypeBlockData = findLinkTypeByApiName(
          ontologyIr.ontology.linkTypes,
          linkApiName,
        );
        if (!linkTypeBlockData) return undefined;
        consola.info(
          `Generating backing datasource BlockGeneratorResult for link ${linkApiName}...`,
        );
        return generateBackingDatasetBlockResultForLink(
          linkTypeBlockData,
          linkApiName,
          ontologyIr.ontology.objectTypes,
          commandLineOpts.buildDir,
          commandLineOpts.randomnessKey,
          outputFolders.get(
            ReadableIdGenerator.getForLinkType(
              cleanAndValidateLinkTypeId(linkApiName),
            ),
          ),
        );
      })
      .filter((p): p is Promise<BlockGeneratorResult> => p !== undefined),
  );

  const backingMediaSetGeneratorResults = await Promise.all(
    backingMediaSetNames.map((mediaSetName) => {
      consola.info(
        `Generating backing Media Set BlockGeneratorResult for ${mediaSetName}...`,
      );
      return generateBackingMediaSetBlockResult(
        mediaSetName,
        commandLineOpts.buildDir,
        commandLineOpts.randomnessKey,
        backingMediaSetMarkings[mediaSetName],
      );
    }),
  );

  const recommendationContext = {
    producedValueTypes,
    importedTypes,
    inputShapes: shapes.inputShapes,
    importedProductMetadata,
    shapeSpec,
  };

  // Create BlockGeneratorResult
  const blockGeneratorResult: BlockGeneratorResult = {
    block_identifier: "ontology",
    block_data_directory: blockDataDir,
    oci_block_data_metadata: undefined,
    maven_block_data_metadata: undefined,
    shape_spec: toShapeSpec(shapeSpec),
    inputs: Object.fromEntries(shapes.inputShapes),
    // The CLI owns preset generation for product imports files, deriving presets for external
    // imports from the shape spec.
    input_presets: isImportsV1
      ? undefined
      : Object.fromEntries(importedInputPresets),
    outputs: Object.fromEntries(shapes.outputShapes),
    input_mapping_entries: ontologyInputMappingEntries,
    external_recommendations: [
      ...getExternalRecommendations({
        ...recommendationContext,
        importedOntology: ontologyIr.importedOntology,
      }),
      ...getInheritedInterfaceRecommendations(
        recommendationContext,
        ontologyIr.inheritedOntology,
      ),
    ],
    add_on_override: blockDataAddOn,
    input_shape_metadata: Object.fromEntries(shapes.inputShapeMetadata),
    block_type: "ONTOLOGY",
  };

  // Write BlockGeneratorResult to output file
  const blockGeneratorResultJson = JSON.stringify(
    [
      blockGeneratorResult,
      ...folderResults,
      ...directDatasourceGeneratorResults,
      ...backingDsGeneratorResults,
      ...backingDsLinkGeneratorResults,
      ...backingMediaSetGeneratorResults,
      ...valueTypeResults,
    ],
    null,
    2,
  );
  await fs.promises.writeFile(commandLineOpts.output, blockGeneratorResultJson);
  consola.success(`BlockGeneratorResult written to ${commandLineOpts.output}`);
  consola.info(`Block data directory: ${blockDataDir}`);

  if (valueTypeResults.length > 0) {
    const valueTypeResultsJson = JSON.stringify(valueTypeResults, null, 2);
    await fs.promises.writeFile(
      commandLineOpts.valueTypesOutput,
      valueTypeResultsJson,
    );
    consola.success(
      `Value type BlockGeneratorResult written to ${commandLineOpts.valueTypesOutput}`,
    );
  }

  // Publish only after conversion, lockfile validation, and all other outputs succeed.
  if (commandLineOpts.importedBlockDataOutput !== undefined) {
    await writeOntologyBuildMetadata(
      commandLineOpts.importedBlockDataOutput,
      ontologyIr,
    );
    consola.success(
      `Ontology build metadata written to ${commandLineOpts.importedBlockDataOutput}`,
    );
  }

  // Publish SDK imports last. Failed evaluations leave the previous successful imports intact.
  await writeAtomic(importedMetadataPath, {
    ...importedMetadata,
    directlyImportedInterfaceTypes,
  });
  consola.info(`Wrote oac-imported-metadata.json to ${importedMetadataPath}`);
}

function toShapeSpec(
  spec: ShapeSpec | undefined,
): SuperRepoShapeSpec | undefined {
  if (spec === undefined || spec.inputs.size === 0) {
    return undefined;
  }
  return {
    inputs: Object.fromEntries(spec.inputs),
    outputs: {},
    inputShapeMetadata: Object.fromEntries(spec.inputShapeMetadata),
  };
}

function logLevelFor(verbosity: number): LogLevel {
  if (verbosity === 0) return LogLevels.info;
  if (verbosity === 1) return LogLevels.debug;
  return LogLevels.trace;
}

async function loadOntology(
  input: string,
  apiNamespace: string,
  outputDir: string | undefined,
  dependencyFile: string | undefined,
  functionsIrFile: string | undefined,
  randomnessKey: string | undefined,
  importedLinkTypeIdsByApiName: LinkTypeIdsByApiName | undefined,
  externalImportedMetadata: ExternalImportedOntologyMetadata | undefined,
  packagingOptions: OntologyPackagingOptions,
  beforeWrite: (context: OntologyContext) => Promise<void>,
) {
  const result = await defineOntologyV2(
    apiNamespace,
    async () => await import(pathToFileURL(input).href),
    outputDir,
    dependencyFile,
    functionsIrFile,
    randomnessKey,
    importedLinkTypeIdsByApiName,
    externalImportedMetadata,
    packagingOptions,
    beforeWrite,
  );
  return result;
}

function getImportedLinkTypeIdsByApiName(
  metadata: ExternalImportedOntologyMetadata,
): LinkTypeIdsByApiName {
  const result: Record<string, string> = {};
  for (const objectType of Object.values(metadata.objectTypes)) {
    for (const linkType of objectType.linkTypes) {
      const linkTypeId = metadata.linkTypeIdsByRid?.[linkType.linkTypeRid];
      if (linkTypeId !== undefined) {
        result[cleanAndValidateLinkTypeId(linkType.apiName)] = linkTypeId;
      }
    }
  }
  return result;
}

/**
 * Find an ObjectTypeBlockDataV2 by apiName within the ontology block data.
 */
function findObjectTypeByApiName(
  objectTypes: Record<string, ObjectTypeBlockDataV2>,
  apiName: string,
): ObjectTypeBlockDataV2 | undefined {
  return Object.values(objectTypes).find(
    (objectTypeBlockData) => objectTypeBlockData.objectType.apiName === apiName,
  );
}

/**
 * Find a LinkTypeBlockDataV2 by apiName within the ontology block data.
 */
function findLinkTypeByApiName(
  linkTypes: Record<string, LinkTypeBlockDataV2>,
  apiName: string,
): LinkTypeBlockDataV2 | undefined {
  const linkTypeId = cleanAndValidateLinkTypeId(apiName);
  return Object.values(linkTypes).find((lt) => lt.linkType.id === linkTypeId);
}
