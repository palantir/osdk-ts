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

import { afterEach, describe, expect, it, vi } from "vitest";

import type { Dataset } from "../types.js";
import { customForBrowser as custom } from "./custom.js";
import { datasetForBrowser as dataset } from "./dataset.js";
import {
  DEFAULT_RESOURCES_PATH,
  initAliases,
  resetAliasesCache,
} from "./loaders.js";

interface FakeResponseInit {
  ok?: boolean;
  status?: number;
  statusText?: string;
  body?: unknown;
  text?: string;
}

function fakeResponse(init: FakeResponseInit): Response {
  return {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    statusText: init.statusText ?? "OK",
    text: () =>
      Promise.resolve(
        init.text ?? (init.body === undefined ? "" : JSON.stringify(init.body)),
      ),
  } as unknown as Response;
}

function mockFetch(init: FakeResponseInit): typeof globalThis.fetch {
  return vi.fn(() =>
    Promise.resolve(fakeResponse(init)),
  ) as unknown as typeof fetch;
}

const RESOURCES_JSON = {
  aliases: {
    custom: {
      apiBaseUrl: {
        value: "https://api.example.com",
        description: "Base URL for the partner API",
        required: true,
      },
      featureXEnabled: { value: "false" },
    },
  },
};

describe("browser aliases", () => {
  afterEach(() => {
    resetAliasesCache();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  describe("loading", () => {
    it("fetches resources.json", async () => {
      const fetchImpl = mockFetch({ body: RESOURCES_JSON });

      await initAliases("custom", { fetch: fetchImpl });

      expect(fetchImpl).toHaveBeenCalledOnce();
      expect(fetchImpl).toHaveBeenCalledWith(DEFAULT_RESOURCES_PATH);
    });

    it.each([
      ["https://example.com/", "https://example.com/resources.json"],
      ["https://example.com/reports/123", "https://example.com/resources.json"],
      [
        "https://example.com/reports/123/?view=summary#details",
        "https://example.com/resources.json",
      ],
      [
        "http://localhost:8080/reports/123",
        "http://localhost:8080/resources.json",
      ],
    ])(
      "fetches resources.json from the site origin at %s",
      async (pageUrl, url) => {
        vi.stubGlobal("window", { location: new URL(pageUrl) });
        vi.stubGlobal("document", { baseURI: pageUrl });
        const fetchImpl = mockFetch({ body: RESOURCES_JSON });

        await initAliases("custom", { fetch: fetchImpl });

        expect(fetchImpl).toHaveBeenCalledWith(url);
      },
    );

    it.each([
      [
        "https://example.com/apps/my-app/",
        "https://example.com/resources.json",
      ],
      ["http://localhost:8080/", "http://localhost:8080/resources.json"],
    ])("uses the origin of document.baseURI %s", async (baseURI, url) => {
      vi.stubGlobal("window", {
        location: new URL("https://example.com/reports/123"),
      });
      vi.stubGlobal("document", { baseURI });
      const fetchImpl = mockFetch({ body: RESOURCES_JSON });

      await initAliases("custom", { fetch: fetchImpl });

      expect(fetchImpl).toHaveBeenCalledWith(url);
    });

    it.each(["", "reports/123", "reports/123/?view=summary#details"])(
      "loads resources.json beneath the preview base at %s",
      async (route) => {
        vi.stubEnv("DEV", true);
        vi.stubEnv("MODE", "code-workspaces");
        vi.stubEnv("BASE_URL", "/preview/app/");
        vi.stubGlobal("window", {
          location: new URL(`https://example.com/preview/app/${route}`),
        });
        vi.stubGlobal("document", {
          baseURI: `https://example.com/preview/app/${route}`,
        });
        const fetchImpl = mockFetch({ body: RESOURCES_JSON });
        vi.stubGlobal("fetch", fetchImpl);

        await expect(custom("apiBaseUrl")).resolves.toBe(
          "https://api.example.com",
        );

        expect(fetchImpl).toHaveBeenCalledWith(
          "https://example.com/preview/app/resources.json",
        );
      },
    );

    it.each([
      ["production", false, "/assets/"],
      ["development", true, "/local/"],
      ["code-workspaces", false, "/preview/app/"],
      ["code-workspaces", true, undefined],
    ] as const)(
      "uses the site root for mode=%s, dev=%s, base=%s",
      async (mode, dev, base) => {
        vi.stubEnv("MODE", mode);
        vi.stubEnv("DEV", dev);
        vi.stubEnv("BASE_URL", base);
        vi.stubGlobal("document", {
          baseURI: "https://example.com/reports/123",
        });
        const fetchImpl = mockFetch({ body: RESOURCES_JSON });

        await initAliases("custom", { fetch: fetchImpl });

        expect(fetchImpl).toHaveBeenCalledWith(
          "https://example.com/resources.json",
        );
      },
    );

    it("fetches only once across repeated calls", async () => {
      const fetchImpl = mockFetch({ body: RESOURCES_JSON });

      await initAliases("custom", { fetch: fetchImpl });
      await initAliases("custom", { fetch: fetchImpl });

      expect(fetchImpl).toHaveBeenCalledOnce();
    });

    it("deduplicates concurrent calls", async () => {
      const fetchImpl = mockFetch({ body: RESOURCES_JSON });

      await Promise.all([
        initAliases("custom", { fetch: fetchImpl }),
        initAliases("custom", { fetch: fetchImpl }),
        initAliases("custom", { fetch: fetchImpl }),
      ]);

      expect(fetchImpl).toHaveBeenCalledOnce();
    });

    it("re-fetches after resetting the cache", async () => {
      const fetchImpl = mockFetch({ body: RESOURCES_JSON });

      await initAliases("custom", { fetch: fetchImpl });
      resetAliasesCache();
      await initAliases("custom", { fetch: fetchImpl });

      expect(fetchImpl).toHaveBeenCalledTimes(2);
    });

    it("allows retry after a failed request", async () => {
      await expect(
        initAliases("custom", {
          fetch: mockFetch({
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
          }),
        }),
      ).rejects.toThrow("Failed to load aliases");

      await initAliases("custom", {
        fetch: mockFetch({ body: RESOURCES_JSON }),
      });
      await expect(custom("apiBaseUrl")).resolves.toBe(
        "https://api.example.com",
      );
    });

    it.each([
      { text: "{ not json" },
      {
        body: {
          aliases: {
            custom: {
              ...RESOURCES_JSON.aliases.custom,
              invalid: { value: false },
            },
          },
        },
      },
    ])("retries after invalid configuration: %j", async (response) => {
      const fetchImpl = mockFetch({ body: RESOURCES_JSON });
      vi.mocked(fetchImpl).mockResolvedValueOnce(fakeResponse(response));
      vi.stubGlobal("fetch", fetchImpl);

      await expect(custom("apiBaseUrl")).rejects.toThrow();
      await expect(custom("apiBaseUrl")).resolves.toBe(
        "https://api.example.com",
      );
      expect(fetchImpl).toHaveBeenCalledTimes(2);
    });

    it("retries dataset validation with a new file load", async () => {
      const identifier: Dataset = { rid: "ri.foundry.main.dataset.0" };
      const fetchImpl = mockFetch({
        body: {
          resources: {
            datasets: [{ alias: "datasetAlias", identifier }],
          },
        },
      });
      vi.mocked(fetchImpl).mockResolvedValueOnce(
        fakeResponse({
          body: {
            resources: {
              datasets: [{ alias: "datasetAlias", identifier: {} }],
            },
          },
        }),
      );
      vi.stubGlobal("fetch", fetchImpl);

      await expect(dataset("datasetAlias")).rejects.toThrow(
        "expected a non-empty string 'identifier.rid'",
      );
      await expect(dataset("datasetAlias")).resolves.toEqual(identifier);
      expect(fetchImpl).toHaveBeenCalledTimes(2);
    });

    it("treats a missing resources.json as no aliases", async () => {
      await initAliases("custom", {
        fetch: mockFetch({
          ok: false,
          status: 404,
          statusText: "Not Found",
        }),
      });

      await expect(custom("anything")).rejects.toThrow("Available aliases: []");
    });

    it.each(["<!doctype html><html></html>", "  <HTML><body></body></html>"])(
      "handles an SPA fallback as a missing resources.json: %s",
      async (text) => {
        await initAliases("custom", { fetch: mockFetch({ text }) });

        await expect(custom("anything")).rejects.toThrow(
          "Available aliases: []",
        );
      },
    );

    it("does not mistake malformed JSON for a missing file", async () => {
      await expect(
        initAliases("custom", { fetch: mockFetch({ text: "{ not json" }) }),
      ).rejects.toThrow("not valid JSON");
    });

    it("does not mistake other markup for an SPA fallback", async () => {
      await expect(
        initAliases("custom", {
          fetch: mockFetch({
            text: "<Error><Code>AccessDenied</Code></Error>",
          }),
        }),
      ).rejects.toThrow("not valid JSON");
    });

    it.each([null, [], "not an object"])(
      "rejects a non-object file: %j",
      async (body) => {
        await expect(
          initAliases("custom", { fetch: mockFetch({ body }) }),
        ).rejects.toThrow("expected a JSON object");
      },
    );
  });
});
