/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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
import { pathToFileURL } from "node:url";

import type { LogLevel } from "consola";
import { consola, LogLevels } from "consola";
import invariant from "tiny-invariant";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { defineOntology } from "../api/defineOntology.js";
import type { OntologyProductIdentityOptions } from "../api/OntologyProductIdentity.js";
import type { OntologyContext } from "../api/validateOntology.js";
import { DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME } from "../lockfile/OntologySchemaLockfile.js";
import { reconcileOntologySchemaLockfile } from "../lockfile/reconcileOntologySchemaLockfile.js";

const apiNamespaceRegex = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.$/u;
const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

export default async function main(
  args: string[] = process.argv,
): Promise<void> {
  const commandLineOpts: {
    input: string;
    output: string;
    apiNamespace: string;
    packageName?: string;
    mavenCoordinate?: string;
    snapshotDir: string;
    valueTypesOutput: string;
    outputDir?: string;
    dependencies?: string;
    generateCodeSnippets: boolean;
    codeSnippetPackageName: string;
    codeSnippetDir: string;
    randomnessKey?: string;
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
        describe: "Output file",
        type: "string",
        default: "ontology.json",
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
      snapshotDir: {
        alias: "s",
        describe: "Snapshot directory",
        type: "string",
        default: "snapshots",
        coerce: path.resolve,
      },
      outputDir: {
        alias: "d",
        describe: "Directory for generated ontology entities",
        type: "string",
        coerce: path.resolve,
      },
      valueTypesOutput: {
        describe: "Value Type Output File",
        type: "string",
        default: "value-types.json",
        coerce: path.resolve,
      },
      dependencies: {
        describe: "File to write dependencies to",
        type: "string",
        coerce: path.resolve,
      },
      generateCodeSnippets: {
        describe: "Enable code snippet files creation",
        type: "boolean",
        default: false,
      },
      codeSnippetPackageName: {
        describe:
          "The package name that will be displayed in the code snippets",
        default: "",
        type: "string",
      },
      codeSnippetDir: {
        describe: "Directory for generated code snippet files",
        type: "string",
        default: "./",
        coerce: path.resolve,
      },
      randomnessKey: {
        describe: "Value used to assure uniqueness of entities",
        type: "string",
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

  if (
    !commandLineOpts.generateCodeSnippets &&
    (commandLineOpts.codeSnippetPackageName !== "" ||
      commandLineOpts.codeSnippetDir !== path.resolve("./"))
  ) {
    consola.info(
      "Package name and/or directory supplied for code snippets, but code snippet generation is false.",
    );
  }

  if (commandLineOpts.randomnessKey !== undefined) {
    invariant(
      uuidRegex.test(commandLineOpts.randomnessKey),
      "Supplied randomness key is not a uuid and shouldn't be used as a uniqueness guarantee",
    );
  }

  // The lockfile is a checked-in source artifact describing the ontology definition, not a build artifact
  // like `output`, so it belongs beside the definition rather than wherever maker was invoked.
  const lockfilePath =
    commandLineOpts.lockfile ??
    path.join(
      path.dirname(commandLineOpts.input),
      DEFAULT_ONTOLOGY_SCHEMA_LOCKFILE_NAME,
    );

  const ontologyIr = await loadOntology(
    commandLineOpts.input,
    apiNamespace,
    commandLineOpts.outputDir,
    commandLineOpts.dependencies,
    commandLineOpts.generateCodeSnippets,
    commandLineOpts.codeSnippetPackageName,
    commandLineOpts.codeSnippetDir,
    commandLineOpts.randomnessKey,
    // An ontology that fails lockfile checks would fail at installation-time, so the ontology-ir
    // should never reach disk at all.
    async (context) =>
      await reconcileOntologySchemaLockfile({
        context,
        lockfilePath,
        writeLocks: commandLineOpts.writeLocks ?? false,
        assumeYes: commandLineOpts.yes ?? false,
      }),
    {
      packageName: commandLineOpts.packageName,
      mavenCoordinate: commandLineOpts.mavenCoordinate,
    },
  );

  consola.info(`Saving ontology to ${commandLineOpts.output}`);
  await fs.writeFile(
    commandLineOpts.output,
    JSON.stringify(
      ontologyIr,
      (key, value) => (key === "linkedInterfaces" ? undefined : value),
      2,
    ),
  );
  // No point in generating block if there aren't any value types
  if (
    ontologyIr.valueTypes.valueTypes.length > 0 ||
    ontologyIr.importedValueTypes.valueTypes.length > 0
  ) {
    await fs.writeFile(
      commandLineOpts.valueTypesOutput,
      JSON.stringify(ontologyIr.valueTypes, null, 2),
    );
  }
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
  generateCodeSnippets: boolean,
  snippetPackageName: string,
  codeSnippetDir: string,
  randomnessKey: string | undefined,
  beforeWrite: (context: OntologyContext) => Promise<void>,
  productIdentity: OntologyProductIdentityOptions,
) {
  const q = await defineOntology(
    apiNamespace,
    async () => await import(pathToFileURL(input).href),
    outputDir,
    dependencyFile,
    generateCodeSnippets,
    snippetPackageName,
    codeSnippetDir,
    randomnessKey,
    beforeWrite,
    productIdentity,
  );
  return q;
}
