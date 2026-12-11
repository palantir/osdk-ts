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

type BrowserAliases = Pick<ResolvedAliases, "custom">;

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

let cachedAliases: Promise<BrowserAliases> | undefined;

/** Deduplicates concurrent loads; a later call can retry if failure occurs. */
export function initAliases(
  options?: InitAliasesOptions,
): Promise<BrowserAliases> {
  if (cachedAliases === undefined) {
    cachedAliases = loadAliases(options).catch((error: unknown) => {
      cachedAliases = undefined;
      throw error;
    });
  }
  return cachedAliases;
}

async function loadAliases(
  options?: InitAliasesOptions,
): Promise<BrowserAliases> {
  const fetchImpl = options?.fetch ?? globalThis.fetch;
  const url = resolveUrl(DEFAULT_RESOURCES_PATH);
  const declarations = await fetchJson(fetchImpl, url);
  const config =
    declarations === undefined ? {} : asJsonObject(declarations, url);
  return {
    custom: extractCustomAliases(config.aliases, url),
  };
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
  if (typeof window !== "undefined") {
    // Code Workspaces live previews serve the app under a proxy path.
    // Vite exposes that path as BASE_URL; published sites use the origin root.
    if (
      import.meta.env?.DEV &&
      import.meta.env.MODE === "code-workspaces" &&
      import.meta.env.BASE_URL
    ) {
      path = `${import.meta.env.BASE_URL.replace(/\/$/u, "")}${path}`;
    }
    return new URL(path, window.location.origin).toString();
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

function extractCustomAliases(
  aliases: unknown,
  url: string,
): Record<string, string> {
  if (aliases == null) {
    return {};
  }
  if (!isJsonObject(aliases)) {
    throw new TypeError(
      `Failed to read aliases from ${url}: expected 'aliases' to look like ` +
        `{ "custom": { "myAlias": { "value": "..." } } } in resources.json.`,
    );
  }

  const declarations = aliases.custom;
  if (declarations == null) {
    return {};
  }
  if (!isJsonObject(declarations)) {
    throw new TypeError(
      `Failed to read aliases from ${url}: expected 'aliases.custom' to map ` +
        `alias names to declarations, for example ` +
        `{ "myAlias": { "value": "..." } }.`,
    );
  }
  const result = Object.create(null) as Record<string, string>;
  for (const [key, declaration] of Object.entries(declarations)) {
    if (!isJsonObject(declaration)) {
      throw new TypeError(
        `Failed to read custom alias '${key}' from ${url}: expected its declaration ` +
          `to be an object, for example { "value": "..." }.`,
      );
    }
    if (!Object.hasOwn(declaration, "value")) {
      throw new TypeError(
        `Failed to read custom alias '${key}' from ${url}: expected its declaration ` +
          `to include a string 'value'.`,
      );
    }
    const value = declaration.value;
    if (typeof value !== "string") {
      throw new TypeError(
        `Custom alias '${key}' must be a string, got ${
          Array.isArray(value) ? "array" : typeof value
        }.`,
      );
    }
    result[key] = value;
  }
  return result;
}

function asJsonObject(config: unknown, url: string): Record<string, unknown> {
  if (!isJsonObject(config)) {
    throw new TypeError(
      `Failed to read aliases from ${url}: expected a JSON object.`,
    );
  }
  return config;
}

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value != null && !Array.isArray(value);
}

export function resetAliasesCache(): void {
  cachedAliases = undefined;
}
