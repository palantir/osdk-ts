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

import { describe, expect, it } from "vitest";

import { extractCustomAliases } from "./extractCustomAliases.js";

const DEFAULT_RESOURCES_PATH = "/resources.json";

describe("resources.json validation", () => {
  it("treats an absent aliases block as empty", () => {
    expect(extractCustomAliases(undefined, DEFAULT_RESOURCES_PATH)).toEqual({});
  });

  it("treats a null aliases block as empty", () => {
    expect(extractCustomAliases(null, DEFAULT_RESOURCES_PATH)).toEqual({});
  });

  it("treats an absent custom block as empty", () => {
    expect(extractCustomAliases({}, DEFAULT_RESOURCES_PATH)).toEqual({});
  });

  it("treats a null custom block as empty", () => {
    expect(
      extractCustomAliases({ custom: null }, DEFAULT_RESOURCES_PATH),
    ).toEqual({});
  });

  it("treats an empty custom block as empty", () => {
    expect(
      extractCustomAliases({ custom: {} }, DEFAULT_RESOURCES_PATH),
    ).toEqual({});
  });

  it("rejects a non-object aliases block", () => {
    expect(() => extractCustomAliases([], DEFAULT_RESOURCES_PATH)).toThrow(
      `'aliases' to look like { "custom": { "myAlias": { "value": "..." } } }`,
    );
  });

  it("rejects a non-object custom block", () => {
    expect(() =>
      extractCustomAliases({ custom: [] }, DEFAULT_RESOURCES_PATH),
    ).toThrow(
      `'aliases.custom' to map alias names to declarations, for example ` +
        `{ "myAlias": { "value": "..." } }`,
    );
  });

  it.each([null, [], "not an object"])(
    "rejects a non-object declaration: %j",
    (declaration) => {
      expect(() =>
        extractCustomAliases(
          { custom: { key: declaration } },
          DEFAULT_RESOURCES_PATH,
        ),
      ).toThrow(
        `expected its declaration to be an object, for example ` +
          `{ "value": "..." }`,
      );
    },
  );

  it.each([
    [5, "number"],
    [true, "boolean"],
    [null, "object"],
    [{}, "object"],
    [[], "array"],
  ])("rejects non-string value %j", (value, type) => {
    expect(() =>
      extractCustomAliases(
        { custom: { key: { value } } },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow(`Custom alias 'key' must be a string, got ${type}`);
  });

  it("rejects a declaration without a value", () => {
    expect(() =>
      extractCustomAliases(
        { custom: { needsValue: {} } },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow(
      `alias 'needsValue' from ${DEFAULT_RESOURCES_PATH}: expected its declaration ` +
        `to include a string 'value'`,
    );
  });

  it("allows an explicitly empty value", () => {
    const aliases = extractCustomAliases(
      { custom: { emptyValue: { value: "" } } },
      DEFAULT_RESOURCES_PATH,
    );

    expect(aliases.emptyValue).toBe("");
  });
});
