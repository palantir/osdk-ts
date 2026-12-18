/*
 * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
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

import { exit } from "node:process";

import type { Arguments, Argv, CommandModule } from "yargs";

import { logDuration, SlsLogger } from "../logging/index.js";
import { OntologyMetadataResolver } from "../ontologyMetadata/index.js";
import { isValidSemver } from "../utils/index.js";
import { generatePackage } from "./betaClient/generatePackage.js";
import { transformArrayArg } from "./commandUtils.js";

export interface generatePackageCommandArgs {
  authToken: string;
  foundryHostname: string;
  ontology: string;
  objectTypes?: string[];
  actionTypes?: string[];
  queryTypes?: string[];
  agents?: string[];
  linkTypes?: string[];
  interfaceTypes?: string[];
  objectTypeRids?: string[];
  linkTypeRids?: string[];
  actionTypeRids?: string[];
  interfaceTypeRids?: string[];
  experimentalFeatures?: string[];
  packageName: string;
  packageVersion: string;
  outputDir: string;
  beta?: boolean;
  sdkPackages?: Map<string, string>;
  packageRid?: string;
  branch?: string;
  ontologyVersion?: string;
  experimentalOntologyMetadata?: boolean;
}

const apiNameSelectionArgs = [
  "objectTypes",
  "linkTypes",
  "actionTypes",
  "interfaceTypes",
] as const;

const ridSelectionArgs = [
  "objectTypeRids",
  "linkTypeRids",
  "actionTypeRids",
  "interfaceTypeRids",
] as const;

function checkEntitySelection(args: generatePackageCommandArgs): true {
  const passed = (names: ReadonlyArray<keyof generatePackageCommandArgs>) =>
    names.filter(name =>
      transformArrayArg(args[name] as string[] | undefined) != null
    );
  if (args.ontologyVersion != null) {
    const apiNameArgs = passed(apiNameSelectionArgs);
    if (apiNameArgs.length > 0) {
      throw new Error(
        `Arguments ${
          apiNameArgs.join(", ")
        } cannot be combined with ontologyVersion; select these entities with ${
          ridSelectionArgs.join(", ")
        } instead`,
      );
    }
  } else {
    const ridArgs = passed(ridSelectionArgs);
    if (ridArgs.length > 0) {
      throw new Error(
        `Arguments ${ridArgs.join(", ")} require ontologyVersion`,
      );
    }
  }
  return true;
}

export class GeneratePackageCommand implements
  CommandModule<
    {},
    generatePackageCommandArgs
  >
{
  public command = "generatePackage";
  public describe = "Generates a new npm package which can be published";

  constructor() {}

  public builder(args: Argv): Argv<generatePackageCommandArgs> {
    return args
      .positional("authToken", {
        type: "string",
        demandOption: true,
      })
      .positional("foundryHostname", {
        type: "string",
        demandOption: true,
      })
      .positional("packageName", {
        type: "string",
        demandOption: true,
        description: "The name of the package to generate",
      })
      .positional("packageVersion", {
        type: "string",
        demandOption: true,
        description: "The version of the package to generate",
      })
      .positional("outputDir", {
        type: "string",
        demandOption: true,
        description:
          "The path where the package with the provided package name will be generated",
      })
      .positional("ontology", {
        type: "string",
        demandOption: true,
        description:
          `The ontology rid or ontology API name of the ontology to generate. Example Usage: --ontology palantirOntology`,
        default:
          "ri.ontology.main.ontology.00000000-0000-0000-0000-000000000000",
      })
      .options("objectTypes", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The API names of the object types to generate. Example Usage: --objectTypes Aircraft Airport`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any object type.`,
      })
      .options("actionTypes", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The API names of the action types to generate. Example Usage: --actionTypes schedule-airplane-maintenance`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any action type.`,
      })
      .options("linkTypes", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The link types to generate in the format of ObjectTypeApiName.LinkTypeApiName. Example Usage: --linkTypes Aircraft.scheduledFlight`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any link type.`,
      })
      .options("agents", {
        array: true,
        string: true,
        demandOption: false,
        description:
          "The API names and versions of the agents to generate. Example Usage: --agents weatherAgent:1.2.3",
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any agents.`,
      })
      .options("queryTypes", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The API Names of the query types to generate. Example Usage: --queryTypes calculateMetric`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any query type.`,
      })
      .options("interfaceTypes", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The API Names of the interface types to generate. Example Usage: --interfaceTypes Geolocatable`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any interface type.`,
      })
      .options("objectTypeRids", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The rids of the object types to generate at the pinned ontology version. Requires --ontologyVersion. Example Usage: --objectTypeRids ri.ontology.main.object-type.00000000-0000-0000-0000-000000000000`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any object type.`,
      })
      .options("linkTypeRids", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The rids of the link types to generate at the pinned ontology version. Requires --ontologyVersion. Example Usage: --linkTypeRids ri.ontology.main.relation.00000000-0000-0000-0000-000000000000`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any link type.`,
      })
      .options("actionTypeRids", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The rids of the action types to generate at the pinned ontology version. Requires --ontologyVersion. Example Usage: --actionTypeRids ri.actions.main.action-type.00000000-0000-0000-0000-000000000000`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any action type.`,
      })
      .options("interfaceTypeRids", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `The rids of the interface types to generate at the pinned ontology version. Requires --ontologyVersion. Example Usage: --interfaceTypeRids ri.ontology.main.interface.00000000-0000-0000-0000-000000000000`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not load any interface type.`,
      })
      .options("experimentalFeatures", {
        array: true,
        string: true,
        demandOption: false,
        description:
          `Experimental features that can be modified or removed at any time. Example Usage: --experimentalFeatures realtimeUpdates`,
        default: undefined,
        defaultDescription:
          `By default, no arguments will not enable any experimental features.`,
      })
      .options("beta", {
        boolean: true,
        demandOption: false,
        hidden: true,
        default: false,
      })
      .positional("packageRid", {
        type: "string",
        demandOption: false,
        description: "The rid of the generated SDK",
        default: undefined,
      })
      .positional("branch", {
        type: "string",
        demandOption: false,
        description:
          `The branch rid of the ontology to generate from.This is still an experimental feature and only has beta support, use with caution. Example Usage: --branch ri.branch..branch.0000000-0000-0000-0000-0000000000`,
        default: undefined,
        // experimental for now
        hidden: true,
        defaultDescription:
          `By default, no arguments will load data from the main branch of the ontology you selected`,
      })
      .options("ontologyVersion", {
        type: "string",
        demandOption: false,
        description:
          `The ontology version to load the ontology metadata at. Object, link, action and interface types must then be selected with --objectTypeRids, --linkTypeRids, --actionTypeRids and --interfaceTypeRids. Cannot be combined with --branch. Example Usage: --ontologyVersion 00000000-0000-0000-0000-000000000000`,
        default: undefined,
        defaultDescription:
          `By default, the latest version of the ontology's default branch is loaded`,
      })
      .conflicts("ontologyVersion", "branch")
      .check(checkEntitySelection)
      .options("sdkPackages", {
        array: true,
        string: true,
        // experimental for now
        hidden: true,
        coerce: (arg: string[]) => {
          return new Map(
            arg.map(
              (sdkPackage) => sdkPackage.split("=", 2) as [string, string],
            ),
          );
        },
      })
      .option("experimentalOntologyMetadata", {
        boolean: true,
        demandOption: false,
        description:
          `EXPERIMENTAL: emit the raw ontology metadata as a ./experimental/ontology-metadata subpath export. May change or be removed at any time.`,
        default: false,
      })
      .strict();
  }

  public handler = async (
    args: Arguments<generatePackageCommandArgs>,
  ): Promise<void> => {
    const logger = new SlsLogger();

    const ontologyRid = args.ontology as string;
    const baseSafeParams = { packageVersion: args.packageVersion };
    const baseUnsafeParams = { ontologyRid, packageName: args.packageName };

    if (!isValidSemver(args.packageVersion as string)) {
      logger.error(
        "Invalid argument provided for packageVersion, expected valid semver",
        { unsafeParams: { packageVersion: args.packageVersion } },
      );
      exit(1);
    }

    const ontologyMetadataResolver = new OntologyMetadataResolver(
      args.authToken as string,
      args.foundryHostname as string,
    );

    await logDuration(
      logger,
      "OSDK generation",
      async () => {
        const packageInfo = await logDuration(
          logger,
          "Loading package info",
          () =>
            ontologyMetadataResolver.getInfoForPackages(
              args.sdkPackages ?? new Map(),
            ),
          { params: { externalSdkCount: args.sdkPackages?.size ?? 0 } },
        );

        const wireOntologyDefinition = await logDuration(
          logger,
          "Loading ontology metadata",
          () =>
            ontologyMetadataResolver.getWireOntologyDefinition(
              ontologyRid,
              {
                objectTypesApiNamesToLoad: transformArrayArg(args.objectTypes),
                actionTypesApiNamesToLoad: transformArrayArg(args.actionTypes),
                queryTypesApiNamesToLoad: transformArrayArg(args.queryTypes),
                agentApiNamesToLoad: transformArrayArg(args.agents),
                interfaceTypesApiNamesToLoad: transformArrayArg(
                  args.interfaceTypes,
                ),
                linkTypesApiNamesToLoad: transformArrayArg(args.linkTypes),
                objectTypeRids: transformArrayArg(args.objectTypeRids),
                linkTypeRids: transformArrayArg(args.linkTypeRids),
                actionTypeRids: transformArrayArg(args.actionTypeRids),
                interfaceTypeRids: transformArrayArg(args.interfaceTypeRids),
                includeActionTypeFullMetadata: args.experimentalOntologyMetadata
                  ?? false,
              },
              packageInfo,
              args.branch,
              args.ontologyVersion,
            ),
          { unsafeParams: { ontologyRid } },
        );

        if (wireOntologyDefinition.isErr()) {
          logger.error(
            `Encountered ${wireOntologyDefinition.error.length} errors loading or validating ontology metadata`,
          );
          for (const error of wireOntologyDefinition.error) {
            logger.error(
              error.message,
              {
                params: error.params,
                unsafeParams: error.unsafeParams,
              },
              error,
            );
          }
          exit(1);
        }

        // Narrowing doesn't carry into the closure below, so extract here.
        const ontologyInfo = wireOntologyDefinition.value;

        await logDuration(logger, "Rendering OSDK", () =>
          generatePackage(
            ontologyInfo,
            {
              packageName: args.packageName,
              packageVersion: args.packageVersion,
              outputDir: args.outputDir,
              beta: !!args.beta,
              ontologyJsonOnly:
                args.experimentalFeatures?.includes("ontologyJsonOnly")
                  ?? false,
              packageRid: args.packageRid,
              branch: args.branch,
              exportOntologyMetadata: args.experimentalOntologyMetadata
                ?? false,
            },
            logger,
          ));
      },
      { params: baseSafeParams, unsafeParams: baseUnsafeParams },
    );
  };
}
