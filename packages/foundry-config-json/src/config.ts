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

import { promises as fsPromises } from "node:fs";
import { extname } from "node:path";

import type { JSONSchemaType } from "ajv";

export interface LoadedFoundryConfig<T extends "site" | "widgetSet"> {
  foundryConfig: FoundryConfig<T>;
  configFilePath: string;
}

export type FoundryConfig<T extends "site" | "widgetSet"> = T extends "site"
  ? FoundrySiteConfig
  : T extends "widgetSet"
    ? FoundryWidgetSetConfig
    : never;

export interface FoundrySiteConfig {
  foundryUrl: string;
  site: SiteConfig;
}

export interface FoundryWidgetSetConfig {
  foundryUrl: string;
  widgetSet: WidgetSetConfig;
}

export interface SiteHeadersConfig {
  "Cache-Control"?: CacheControlRule[];
  "CDN-Cache-Control"?: CacheControlRule[];
  "Cloudflare-CDN-Cache-Control"?: CacheControlRule[];
}

export interface CacheControlRule {
  /**
   * Absolute path pattern with one or more nonempty segments separated by `/`.
   *
   * Each segment must be one of:
   * - A literal name containing no `*`.
   * - `**`.
   * - `*` or `*.<suffix>` (final segment only). The suffix must be a nonempty
   * literal and may contain dots, as in `*.min.js`.
   *
   * Literal names and suffixes are matched case-sensitively against the stored
   * file path without URL decoding.
   */
  path: string;
  /** Cache control header value. */
  value: string;
}

export interface SiteConfig {
  application: string;
  directory: string;
  autoVersion?: AutoVersionConfig;
  uploadOnly?: boolean;
  headers?: SiteHeadersConfig;
}

export interface WidgetSetConfig {
  rid: string;
  directory: string;
  repository?: string;
  autoVersion?: AutoVersionConfig;
}

export type AutoVersionConfig =
  | GitDescribeAutoVersionConfig
  | PackageJsonAutoVersionConfig;
export type AutoVersionConfigType = AutoVersionConfig["type"];

export interface GitDescribeAutoVersionConfig {
  type: "git-describe";
  tagPrefix?: string;
}

export interface PackageJsonAutoVersionConfig {
  type: "package-json";
}

const CONFIG_FILE_NAMES: string[] = ["foundry.config.json"];

const CACHE_CONTROL_RULES_SCHEMA = {
  type: "array",
  // Required by JSONSchemaType for optional properties; reject explicit null.
  nullable: true,
  not: { type: "null" },
  minItems: 1,
  maxItems: 100,
  items: {
    type: "object",
    required: ["path", "value"],
    additionalProperties: false,
    properties: {
      path: { type: "string" },
      value: { type: "string" },
    },
  },
} as const satisfies JSONSchemaType<CacheControlRule[] | undefined>;

const FOUNDRY_SITE_CONFIG_SCHEMA = {
  type: "object",
  properties: {
    foundryUrl: { type: "string" },
    site: {
      type: "object",
      properties: {
        application: { type: "string" },
        directory: { type: "string" },
        autoVersion: {
          type: "object",
          nullable: true,
          oneOf: [
            {
              properties: {
                type: { const: "git-describe", type: "string" },
                tagPrefix: { type: "string", nullable: true },
              },
            },
            {
              properties: {
                type: { const: "package-json", type: "string" },
              },
            },
          ],
          required: ["type"],
        },
        uploadOnly: { type: "boolean", nullable: true },
        headers: {
          type: "object",
          nullable: true,
          minProperties: 1,
          additionalProperties: false,
          required: [],
          properties: {
            "Cache-Control": CACHE_CONTROL_RULES_SCHEMA,
            "CDN-Cache-Control": CACHE_CONTROL_RULES_SCHEMA,
            "Cloudflare-CDN-Cache-Control": CACHE_CONTROL_RULES_SCHEMA,
          },
        },
      },
      required: ["application", "directory"],
    },
  },
  required: ["foundryUrl", "site"],
  additionalProperties: false,
} satisfies JSONSchemaType<FoundryConfig<"site">>;

const FOUNDRY_WIDGET_SET_CONFIG_SCHEMA = {
  type: "object",
  properties: {
    foundryUrl: { type: "string" },
    widgetSet: {
      type: "object",
      properties: {
        rid: { type: "string" },
        directory: { type: "string" },
        repository: { type: "string", nullable: true },
        autoVersion:
          FOUNDRY_SITE_CONFIG_SCHEMA.properties.site.properties.autoVersion,
        uploadOnly: { type: "boolean", nullable: true },
      },
      required: ["rid", "directory"],
    },
  },
  required: ["foundryUrl", "widgetSet"],
  additionalProperties: false,
} satisfies JSONSchemaType<FoundryConfig<"widgetSet">>;

const FOUNDRY_CONFIG_SCHEMA: {
  [P in "site" | "widgetSet"]: JSONSchemaType<FoundryConfig<P>>;
} = {
  site: FOUNDRY_SITE_CONFIG_SCHEMA,
  widgetSet: FOUNDRY_WIDGET_SET_CONFIG_SCHEMA,
};

export interface LoadFoundryConfigOptions {
  cwd?: string;
}

/**
 * Loads foundry.config.json from options.cwd or its ancestors. Defaults to the current working directory.
 * @returns A promise that resolves to the configuration JSON object, or undefined if not found.
 * @throws Will throw an error if the configuration file is found but cannot be read or parsed.
 */
export async function loadFoundryConfig(
  type: "site",
  options?: LoadFoundryConfigOptions,
): Promise<LoadedFoundryConfig<"site"> | undefined>;
export async function loadFoundryConfig(
  type: "widgetSet",
  options?: LoadFoundryConfigOptions,
): Promise<LoadedFoundryConfig<"widgetSet"> | undefined>;
export async function loadFoundryConfig(
  type: "site" | "widgetSet",
  options?: LoadFoundryConfigOptions,
): Promise<LoadedFoundryConfig<typeof type> | undefined> {
  const ajvModule = await import("ajv");
  const Ajv = ajvModule.default.default; // https://github.com/ajv-validator/ajv/issues/2132
  const ajv = new Ajv({ allErrors: true });
  const validate = ajv.compile(FOUNDRY_CONFIG_SCHEMA[type]);

  const { findUp } = await import("find-up");
  const configFilePath = await findUp(CONFIG_FILE_NAMES, { cwd: options?.cwd });

  if (configFilePath) {
    let foundryConfig: FoundryConfig<typeof type>;
    try {
      const fileContent = await fsPromises.readFile(configFilePath, "utf-8");
      foundryConfig = parseConfigFile(fileContent, configFilePath);
    } catch (error) {
      throw new Error(
        `Couldn't read or parse config file ${configFilePath}. Error: ${error}`,
      );
    }

    if (!validate(foundryConfig)) {
      throw new Error(
        `The configuration file ${configFilePath} does not match the expected schema: ${ajv.errorsText(
          validate.errors,
        )}`,
      );
    }

    return { foundryConfig, configFilePath };
  }

  return undefined;
}

function parseConfigFile<T extends "site" | "widgetSet">(
  fileContent: string,
  configFilePath: string,
): FoundryConfig<T> {
  const extension = extname(configFilePath);
  switch (extension) {
    case ".json":
      return JSON.parse(fileContent);
    default:
      throw new Error(
        `Unsupported file extension: ${extension} for config file.`,
      );
  }
}
