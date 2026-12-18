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

import type { ResolvedAliases } from "../types.js";
import { extractCustomAliases } from "./extractCustomAliases.js";
import { extractDatasetAliases } from "./extractDatasetAliases.js";
import { isJsonObject } from "./utils.js";

type BrowserAliases = Pick<ResolvedAliases, "custom" | "datasets">;

const aliasExtractors: {
  [Type in keyof BrowserAliases]: (
    config: Record<string, unknown>,
  ) => BrowserAliases[Type];
} = {
  custom: (config) => extractCustomAliases(config.aliases),
  datasets: (config) => extractDatasetAliases(config.resources),
};

declare global {
  interface ImportMetaEnv {
    DEV: boolean;
    MODE: string;
    BASE_URL: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

/**
 * `resources.json` contains author defaults during local development and
 * installer-resolved values on an installed site.
 */
export const DEFAULT_RESOURCES_PATH = "/resources.json";

interface InitAliasesOptions {
  fetch?: typeof globalThis.fetch;
}

let cachedResources: Promise<Record<string, unknown>> | undefined;
let resolvedAliases: Partial<BrowserAliases> = {};

/**
 * Shares the file load and validates only the requested alias type.
 * Successful results remain cached when another type fails and retries.
 */
export async function initAliases<AliasType extends keyof BrowserAliases>(
  type: AliasType,
  options?: InitAliasesOptions,
): Promise<BrowserAliases[AliasType]> {
  const resolved = resolvedAliases[type];
  if (resolved !== undefined) {
    return resolved;
  }

  cachedResources ??= loadResources(options);
  const resources = cachedResources;
  try {
    const config = await resources;
    const aliases = resolvedAliases[type] ?? aliasExtractors[type](config);
    resolvedAliases[type] = aliases;
    return aliases;
  } catch (error) {
    // Retry failed loads or validation without clearing a newer cached load.
    if (cachedResources === resources) {
      cachedResources = undefined;
    }
    throw error;
  }
}

async function loadResources(
  options?: InitAliasesOptions,
): Promise<Record<string, unknown>> {
  const fetchImpl = options?.fetch ?? globalThis.fetch;
  const url = resolveUrl(DEFAULT_RESOURCES_PATH);
  const declarations = await fetchJson(fetchImpl, url);
  return declarations === undefined ? {} : asJsonObject(declarations, url);
}

async function fetchJson(
  fetchImpl: typeof globalThis.fetch,
  url: string,
): Promise<unknown> {
  const response = await fetchImpl(url);
  if (response.status === 404) {
    return undefined;
  }
  if (!response.ok) {
    throw new Error(
      `Failed to load aliases from ${url}: ${response.status} ${response.statusText}`,
    );
  }

  const body = await response.text();

  if (isHtmlDocument(body)) {
    return undefined;
  }

  return parseJson(body, url);
}

function resolveUrl(path: string): string {
  if (typeof document !== "undefined") {
    // Code Workspaces live previews serve the app under a proxy path.
    // Vite exposes that path as BASE_URL; published sites use the origin root.
    if (
      import.meta.env?.DEV &&
      import.meta.env.MODE === "code-workspaces" &&
      import.meta.env.BASE_URL
    ) {
      path = `${import.meta.env.BASE_URL.replace(/\/$/u, "")}${path}`;
    }
    return new URL(path, document.baseURI).toString();
  }
  return path;
}

/** A missing `resources.json` may return the website's HTML page instead of a 404. */
function isHtmlDocument(body: string): boolean {
  const start = body.trimStart().slice(0, 32).toLowerCase();
  return start.startsWith("<!doctype html") || start.startsWith("<html");
}

function parseJson(body: string, url: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch (error) {
    throw new Error(`Failed to read aliases from ${url}: not valid JSON.`, {
      cause: error,
    });
  }
}

function asJsonObject(config: unknown, url: string): Record<string, unknown> {
  if (!isJsonObject(config)) {
    throw new TypeError(
      `Failed to read aliases from ${url}: expected a JSON object.`,
    );
  }
  return config;
}

/** Test-only helper. Await pending lookups before resetting the caches. */
export function resetAliasesCache(): void {
  cachedResources = undefined;
  resolvedAliases = {};
}
