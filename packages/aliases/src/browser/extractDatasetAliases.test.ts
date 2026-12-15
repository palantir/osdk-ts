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

import type { Dataset } from "../types.js";
import { extractDatasetAliases } from "./extractDatasetAliases.js";

const DEFAULT_RESOURCES_PATH = "/resources.json";
const identifier: Dataset = { rid: "ri.foundry.main.dataset.0" };

describe("dataset alias extraction", () => {
  it("returns identifiers and ignores deployment metadata", () => {
    expect(
      extractDatasetAliases(
        {
          datasets: [
            {
              alias: "datasetAlias",
              identifier: { ...identifier, branch: "master" },
              usage: ["read"],
            },
            {
              alias: "otherDataset",
              identifier: { rid: "ri.foundry.main.dataset.1" },
            },
          ],
        },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toEqual({
      datasetAlias: identifier,
      otherDataset: { rid: "ri.foundry.main.dataset.1" },
    });
  });

  it("rejects a duplicate alias", () => {
    expect(() =>
      extractDatasetAliases(
        {
          datasets: [
            { alias: "datasetAlias", identifier },
            {
              alias: "datasetAlias",
              identifier: { rid: "ri.foundry.main.dataset.1" },
            },
          ],
        },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow(
      `Failed to read dataset alias 'datasetAlias' from ${DEFAULT_RESOURCES_PATH}: the alias is declared more than once.`,
    );
  });

  it("treats missing resources as no aliases", () => {
    expect(extractDatasetAliases(undefined, DEFAULT_RESOURCES_PATH)).toEqual(
      {},
    );
  });

  it("treats null resources or datasets as no aliases", () => {
    expect(extractDatasetAliases(null, DEFAULT_RESOURCES_PATH)).toEqual({});
    expect(
      extractDatasetAliases({ datasets: null }, DEFAULT_RESOURCES_PATH),
    ).toEqual({});
  });

  it("treats absent datasets as no aliases", () => {
    expect(extractDatasetAliases({}, DEFAULT_RESOURCES_PATH)).toEqual({});
  });

  it("treats an empty datasets array as no aliases", () => {
    expect(
      extractDatasetAliases({ datasets: [] }, DEFAULT_RESOURCES_PATH),
    ).toEqual({});
  });

  it("rejects a non-object resources block", () => {
    expect(() => extractDatasetAliases([], DEFAULT_RESOURCES_PATH)).toThrow(
      `Failed to read aliases from ${DEFAULT_RESOURCES_PATH}: expected 'resources' to be an object.`,
    );
  });

  it("rejects a non-array datasets block", () => {
    expect(() =>
      extractDatasetAliases({ datasets: {} }, DEFAULT_RESOURCES_PATH),
    ).toThrow("expected 'resources.datasets' to be an array");
  });

  it("rejects a non-object dataset declaration", () => {
    expect(() =>
      extractDatasetAliases({ datasets: [null] }, DEFAULT_RESOURCES_PATH),
    ).toThrow(
      `Failed to read dataset at index 0 from ${DEFAULT_RESOURCES_PATH}: expected an object.`,
    );
  });

  it("rejects a non-string alias", () => {
    expect(() =>
      extractDatasetAliases(
        { datasets: [{ alias: 5, identifier }] },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow("expected a string 'alias'");
  });

  it("rejects a missing identifier", () => {
    expect(() =>
      extractDatasetAliases(
        { datasets: [{ alias: "datasetAlias" }] },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow(
      `Failed to read dataset alias 'datasetAlias' from ${DEFAULT_RESOURCES_PATH}: expected a non-empty string 'identifier.rid'.`,
    );
  });

  it("rejects a non-string RID", () => {
    expect(() =>
      extractDatasetAliases(
        { datasets: [{ alias: "datasetAlias", identifier: { rid: 123 } }] },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow("expected a non-empty string 'identifier.rid'");
  });

  it("rejects an empty RID", () => {
    expect(() =>
      extractDatasetAliases(
        { datasets: [{ alias: "datasetAlias", identifier: { rid: "" } }] },
        DEFAULT_RESOURCES_PATH,
      ),
    ).toThrow("expected a non-empty string 'identifier.rid'");
  });
});
