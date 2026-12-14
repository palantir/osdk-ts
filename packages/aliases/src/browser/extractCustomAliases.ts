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

export function extractCustomAliases(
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

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value != null && !Array.isArray(value);
}
