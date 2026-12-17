#!/usr/bin/env node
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

import { spawnSync } from "node:child_process";
import * as fsSync from "node:fs";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { generatePackage } from "@osdk/foundry-sdk-generator";
import type { OntologyFullMetadata } from "@osdk/foundry.ontologies";
import {
  type ImportsFile,
  mergeOntologyImports,
  OntologyIrToFullMetadataConverter,
} from "@osdk/generator-converters.ontologyir";
import { consola } from "consola";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import {
  type PreviewOntologyFullMetadata,
  PreviewOntologyIrConverter,
} from "../PreviewOntologyIrConverter.js";
import { loadSdkInput } from "./loadSdkInput.js";
import {
  type RuntimePropertyType,
  toRuntimePropertyType,
} from "./toRuntimePropertyType.js";

const PYTHON_SDK_PACKAGE_NAME = "ontology_sdk";

function toSdkMetadata(
  previewMetadata: PreviewOntologyFullMetadata,
): OntologyFullMetadata {
  const actionFunctionRids = new Set(
    Object.values(previewMetadata.actionTypes).flatMap((action) =>
      action.fullLogicRules.flatMap((rule) =>
        rule.type === "function" ? [rule.functionRid] : []
      )
    ),
  );

  return {
    ...previewMetadata,
    actionTypes: Object.fromEntries(
      Object.entries(previewMetadata.actionTypes).map(([key, fullMeta]) => [
        key,
        fullMeta.actionType,
      ]),
    ),
    // Local preview only needs these queries to resolve actions to functions.
    // They should not be exposed via the package.
    queryTypes: Object.fromEntries(
      Object.entries(previewMetadata.queryTypes).filter(
        ([, query]) => !actionFunctionRids.has(query.rid),
      ),
    ),
  };
}

function toPythonSdkMetadata(metadata: OntologyFullMetadata) {
  return {
    ...metadata,
    globalFunctions: { queryTypes: {}, valueTypes: {} },
  };
}

/**
 * Generates the Python SDK package into the conda environment's site-packages
 * so that Python function discovery can resolve ontology type imports.
 */
function generatePythonSdk(
  previewMetadata: PreviewOntologyFullMetadata,
  pythonBinary: string,
): void {
  const pythonMetadata = toPythonSdkMetadata(toSdkMetadata(previewMetadata));

  const objectTypes = Object.keys(previewMetadata.objectTypes ?? {});
  if (objectTypes.length === 0) {
    consola.info("No object types found, skipping Python SDK generation.");
    return;
  }

  const ontologyApiName = previewMetadata.ontology?.apiName ?? "ontology";

  // Discover site-packages from the conda environment
  const siteResult = spawnSync(
    pythonBinary,
    ["-c", "import site; print(site.getsitepackages()[0])"],
    { encoding: "utf-8" },
  );
  if (siteResult.status !== 0 || !siteResult.stdout?.trim()) {
    consola.warn(
      `Could not discover Python site-packages: ${
        siteResult.stderr || siteResult.error
      }`,
    );
    return;
  }
  const sitePackages = siteResult.stdout.trim();
  consola.info(`Python site-packages: ${sitePackages}`);

  // Write metadata to a temp file for the generator
  const tmpDir = fsSync.mkdtempSync(path.join(os.tmpdir(), "python-sdk-"));
  const tmpMetadata = path.join(tmpDir, "metadata.json");
  fsSync.writeFileSync(
    tmpMetadata,
    JSON.stringify(pythonMetadata, null, 2),
    "utf-8",
  );

  // Run the Python SDK generator into the temp directory.
  // The generator creates <output-dir>/ontology_sdk/ which is a project
  // directory containing ontology_sdk/ (the actual Python package), setup.py, etc.
  consola.info("Generating Python SDK...");
  const packageName = PYTHON_SDK_PACKAGE_NAME;
  const genResult = spawnSync(
    pythonBinary,
    [
      "-m",
      "foundry_sdk_generator",
      "generate_package",
      "--output-dir",
      tmpDir,
      "--package-name",
      packageName,
      "--package-version",
      "0.0.0",
      "--ontology",
      ontologyApiName,
      "--object-types",
      ...objectTypes,
      "--cache-path",
      tmpMetadata,
      "--force",
    ],
    { encoding: "utf-8", stdio: "pipe" },
  );

  if (genResult.status !== 0) {
    consola.warn(
      `Python SDK generation failed (non-fatal): ${
        genResult.stderr || genResult.stdout
      }`,
    );
    fsSync.rmSync(tmpDir, { recursive: true, force: true });
    return;
  }

  // The generator creates <tmpDir>/ontology_sdk/ontology_sdk/ (the importable
  // package). Copy just the inner package into site-packages so Python can
  // resolve `import ontology_sdk`.
  const generatedPackage = path.join(tmpDir, packageName, packageName);
  const destPackage = path.join(sitePackages, packageName);

  // Remove any previous version
  fsSync.rmSync(destPackage, { recursive: true, force: true });
  fsSync.cpSync(generatedPackage, destPackage, { recursive: true });

  // Clean up temp directory
  fsSync.rmSync(tmpDir, { recursive: true, force: true });

  consola.info(`Python SDK installed to ${destPackage}`);
}

async function loadSdkImports(
  files: readonly string[] = [],
): Promise<OntologyFullMetadata | undefined> {
  const inputs: (ImportsFile | OntologyFullMetadata)[] = [];
  for (const file of files) {
    inputs.push(JSON.parse(await fs.readFile(file, "utf-8")));
  }
  return mergeOntologyImports(inputs);
}

async function main(): Promise<void> {
  const argv = await yargs(hideBin(process.argv))
    .strict()
    .help()
    .version(false) // so that we can use --version argument for the package version
    .usage(
      "$0 (--input <path> | --block-results-input <path>) --package-name <name> --version <ver> --output-dir <dir>",
    )
    .options({
      input: {
        describe: "Path to the OntologyIR JSON file",
        type: "string",
        coerce: path.resolve,
      },
      "block-results-input": {
        describe: "Path to the block result JSON collection",
        type: "string",
        coerce: (input: string) => path.resolve(input),
      },
      "package-name": {
        describe: "Name for the generated SDK package",
        type: "string",
        demandOption: true,
      },
      version: {
        describe: "Version string for the generated SDK",
        type: "string",
        demandOption: true,
      },
      "output-dir": {
        describe: "Directory where the SDK will be generated",
        type: "string",
        demandOption: true,
        coerce: path.resolve,
      },
      "functions-dir": {
        describe:
          "Path to TypeScript functions source directory (enables TS function discovery)",
        type: "string",
        coerce: path.resolve,
      },
      "functions-ir-output-file": {
        describe: "Output file for discovered function IR",
        type: "string",
        coerce: path.resolve,
      },
      "node-modules-path": {
        describe:
          "Path to node_modules containing @foundry packages (for TS function discovery)",
        type: "string",
        coerce: path.resolve,
      },
      "python-functions-dir": {
        describe:
          "Path to Python functions source directory (enables Python function discovery)",
        type: "string",
        coerce: path.resolve,
      },
      "python-root-project-dir": {
        describe:
          "Root project directory for Python functions (defaults to parent of python-functions-dir)",
        type: "string",
        coerce: path.resolve,
      },
      "python-binary": {
        describe:
          "Path to Python binary (required when using --python-functions-dir)",
        type: "string",
        coerce: path.resolve,
      },
      "import-json": {
        describe:
          "Paths to imports.json or legacy ontology metadata. Earlier files take precedence for entries with the same API name.",
        type: "string",
        array: true,
        coerce: (files: string[]): string[] =>
          files.map(file => path.resolve(file)),
      },
    })
    .parse();

  const packageName = argv.packageName;
  const packageVersion = argv.version;
  const outputDir = argv.outputDir;

  const { ontology, valueTypes } = await loadSdkInput({
    input: argv.input,
    blockResultsInput: argv.blockResultsInput,
  });
  consola.info(`Converting ${argv.input ?? argv.blockResultsInput}...`);

  const importJson = await loadSdkImports(argv.importJson);

  const previewMetadata = PreviewOntologyIrConverter
    .getPreviewFullMetadataFromBlockData(
      ontology,
      importJson,
      valueTypes,
    );

  // Generate the Python SDK before function discovery so that Python functions
  // that import ontology types (e.g. `from ontology_sdk.ontology.objects import X`)
  // can be successfully parsed during discovery.
  if (argv.pythonBinary && argv.pythonFunctionsDir) {
    generatePythonSdk(previewMetadata, argv.pythonBinary);
  }

  // Function discovery is optional - only run if at least one functions flag is provided
  if (argv.functionsDir || argv.pythonFunctionsDir) {
    if (argv.pythonFunctionsDir && !argv.pythonBinary) {
      consola.error(
        "--python-binary is required when using --python-functions-dir",
      );
      process.exit(1);
    }

    const effectivePythonRootDir = argv.pythonRootProjectDir
      ?? (argv.pythonFunctionsDir
        ? path.dirname(argv.pythonFunctionsDir)
        : undefined);

    const queryTypes = await OntologyIrToFullMetadataConverter
      .getOsdkQueryTypes(
        argv.pythonBinary,
        argv.functionsDir,
        argv.nodeModulesPath,
        argv.pythonFunctionsDir,
        effectivePythonRootDir,
        argv.functionsIrOutputFile,
        previewMetadata,
      );

    const functionNames = Object.keys(queryTypes);
    if (functionNames.length > 0) {
      previewMetadata.queryTypes = {
        ...previewMetadata.queryTypes,
        ...queryTypes,
      };
      consola.info(
        `Discovered ${functionNames.length} function(s): ${
          functionNames.join(
            ", ",
          )
        }`,
      );
    } else {
      consola.info("No functions discovered.");
    }
  }

  const metadata = toSdkMetadata(previewMetadata);

  const fullOutputDir = path.join(outputDir, packageName);
  await fs.mkdir(fullOutputDir, { recursive: true });

  // Clean the output directory before generation. The generator's verifyOutDir
  // requires an empty directory, but a previous SDK build may exist from
  // function discovery (so TypeScript functions can resolve @ontology/sdk imports).
  const existingEntries = await fs.readdir(fullOutputDir);
  for (const entry of existingEntries) {
    await fs.rm(path.join(fullOutputDir, entry), {
      recursive: true,
      force: true,
    });
  }

  consola.info(`Generating SDK to ${fullOutputDir}...`);

  await generatePackage(
    {
      requestedMetadata: { ...metadata, agents: {} },
      externalObjects: new Map(),
      externalInterfaces: new Map(),
      queryVersionReferences: new Map(),
      agentVersionReferences: new Map(),
    },
    {
      packageName,
      packageVersion,
      // Older CLI versions invoke npm run build after generation.
      scripts: { build: "node -e \"process.exit(0)\"" },
      outputDir,
      beta: true,
      ontologyJsonOnly: false,
      packageRid: undefined,
      branch: undefined,
      exportOntologyMetadata: true,
    },
  );

  const metadataPath = path.join(fullOutputDir, "ontology-metadata.json");
  await fs.writeFile(
    metadataPath,
    JSON.stringify(previewMetadata, null, 2),
    "utf-8",
  );

  consola.info(`Wrote ${metadataPath}`);

  // Write Python-compatible metadata that the foundry-sdk-generator expects.
  // This uses the unwrapped actionTypes (ActionTypeV2 instead of
  // ActionTypeFullMetadata) and adds the globalFunctions key.
  if (argv.pythonFunctionsDir) {
    const pythonMetadataPath = path.join(
      fullOutputDir,
      "python-ontology-metadata.json",
    );
    await fs.writeFile(
      pythonMetadataPath,
      JSON.stringify(toPythonSdkMetadata(metadata), null, 2),
      "utf-8",
    );
    consola.info(`Wrote ${pythonMetadataPath}`);
  }

  // Write runtime metadata.json for the TypeScript functions runtime.
  // The runtime needs entity metadata to resolve ontology types during
  // function discovery. Without this, functions using Client/Osdk.Instance
  // produce diagnostics that block ALL function discovery.
  if (argv.functionsDir) {
    const functionsProjectRoot = path.resolve(argv.functionsDir, "..", "..");
    const runtimeMetadataDir = path.join(
      functionsProjectRoot,
      ".dev-server",
      "var",
      "conf",
    );
    const runtimeMetadataPath = path.join(runtimeMetadataDir, "metadata.json");

    const ontologyRid = previewMetadata.ontology.rid;

    const objectTypeMetadata: Record<string, unknown> = {};
    if (previewMetadata.objectTypes) {
      for (
        const [apiName, objData] of Object.entries(
          previewMetadata.objectTypes,
        )
      ) {
        const objType = objData.objectType;
        const propertyTypeMetadata: Record<
          string,
          { propertyTypeApiName: string; type: RuntimePropertyType }
        > = {};
        if (objType.properties) {
          for (
            const [propApiName, propDef] of Object.entries(
              objType.properties,
            )
          ) {
            propertyTypeMetadata[propApiName] = {
              propertyTypeApiName: propApiName,
              type: toRuntimePropertyType(propDef.dataType),
            };
          }
        }
        // linkTypeMetadata uses the nested format expected by the TS runtime:
        // { [linkTypeId]: { [linkApiName]: {} } }
        const linkTypeMetadata: Record<string, Record<string, object>> = {};
        if (objData.linkTypes) {
          for (const lt of objData.linkTypes) {
            const linkTypeId = lt.linkTypeRid;
            if (!linkTypeMetadata[linkTypeId]) {
              linkTypeMetadata[linkTypeId] = {};
            }
            linkTypeMetadata[linkTypeId][lt.apiName] = {};
          }
        }
        objectTypeMetadata[apiName] = {
          objectTypeApiName: apiName,
          primaryKeyPropertyTypeId: objType.primaryKey,
          propertyTypeMetadata,
          linkTypeMetadata,
        };
      }
    }

    const interfaceTypeMetadata: Record<string, unknown> = {};
    if (previewMetadata.interfaceTypes) {
      for (
        const [apiName, interfaceData] of Object.entries(
          previewMetadata.interfaceTypes,
        )
      ) {
        interfaceTypeMetadata[interfaceData.rid] = {
          interfaceTypeApiName: apiName,
        };
      }
    }

    const runtimeMetadata = {
      ontologyRids: [ontologyRid],
      objectTypeMetadata,
      interfaceTypeMetadata,
      magritteSourceMetadata: {},
    };

    try {
      await fs.mkdir(runtimeMetadataDir, { recursive: true });
      await fs.writeFile(
        runtimeMetadataPath,
        JSON.stringify(runtimeMetadata),
        "utf-8",
      );
      consola.info(`Wrote runtime metadata to ${runtimeMetadataPath}`);
    } catch (e) {
      consola.warn(`Could not write runtime metadata: ${e}`);
    }
  }

  consola.success("Done!");
}

main().catch((err: unknown) => {
  consola.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
