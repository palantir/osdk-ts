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

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

const { originalTarget } = vi.hoisted(() => {
  const previousTarget = process.env.TARGET;
  process.env.TARGET = "browser";
  return { originalTarget: previousTarget };
});

import { resetAliasesCache } from "./browser/loaders.js";
import * as experimental from "./public/experimental.js";
import { Aliases } from "./public/experimental.js";

const identifier = { rid: "ri.foundry.main.dataset.0" };
const RESOURCES_JSON = {
  resources: {
    datasets: [{ identifier, alias: "datasetAlias" }],
  },
  aliases: {
    custom: { apiBaseUrl: { value: "https://api.example.com" } },
  },
};

function mockFetch(): typeof globalThis.fetch {
  return vi.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      statusText: "OK",
      headers: { get: () => "application/json" },
      text: () => Promise.resolve(JSON.stringify(RESOURCES_JSON)),
    }),
  ) as unknown as typeof globalThis.fetch;
}

describe("experimental browser entry point", () => {
  afterAll(() => {
    if (originalTarget === undefined) {
      delete process.env.TARGET;
    } else {
      process.env.TARGET = originalTarget;
    }
  });

  afterEach(() => {
    resetAliasesCache();
    vi.unstubAllGlobals();
  });

  it("exposes the Aliases namespace", async () => {
    vi.stubGlobal("fetch", mockFetch());

    await expect(Aliases.custom("apiBaseUrl")).resolves.toBe(
      "https://api.example.com",
    );
  });

  it("shares a cached load between custom and dataset aliases", async () => {
    const fetchImpl = mockFetch();
    vi.stubGlobal("fetch", fetchImpl);

    const [custom, dataset] = await Promise.all([
      Aliases.custom("apiBaseUrl"),
      Aliases.dataset("datasetAlias"),
    ]);
    const repeated = await Aliases.dataset("datasetAlias");

    expect(custom).toBe("https://api.example.com");
    expect(dataset).toEqual(identifier);
    expect(repeated).toBe(dataset);
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("shares a failed request and retries on the next read", async () => {
    const fetchImpl = mockFetch();
    vi.mocked(fetchImpl).mockRejectedValueOnce(
      new TypeError("Failed to fetch"),
    );
    vi.stubGlobal("fetch", fetchImpl);

    const reads = [Aliases.custom("apiBaseUrl"), Aliases.custom("apiBaseUrl")];
    await Promise.all(
      reads.map((read) => expect(read).rejects.toThrow("Failed to fetch")),
    );
    expect(fetchImpl).toHaveBeenCalledOnce();

    await expect(Aliases.custom("apiBaseUrl")).resolves.toBe(
      "https://api.example.com",
    );
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("exposes lookups only through the Aliases namespace", () => {
    expect(Object.keys(experimental)).toEqual(["Aliases"]);
    expect(Object.keys(Aliases)).toEqual(["custom", "dataset"]);
  });
});
