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

import { customForBrowser as custom } from "./custom.js";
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

  describe("custom", () => {
    it("loads resources.json, ignores metadata, and returns values", async () => {
      vi.stubGlobal("fetch", mockFetch({ body: RESOURCES_JSON }));

      await expect(custom("apiBaseUrl")).resolves.toBe(
        "https://api.example.com",
      );
      await expect(custom("featureXEnabled")).resolves.toBe("false");
    });

    it("lists available aliases when a key is unknown", async () => {
      await initAliases({ fetch: mockFetch({ body: RESOURCES_JSON }) });

      await expect(custom("missing")).rejects.toThrow(
        "Custom alias 'missing' not found. Available aliases: " +
          "[apiBaseUrl, featureXEnabled]",
      );
    });

    const INHERITED_NAMES = [
      "toString",
      "constructor",
      "__proto__",
      "hasOwnProperty",
      "valueOf",
    ];

    it.each(INHERITED_NAMES)(
      "does not resolve inherited property %s",
      async (name) => {
        await initAliases({ fetch: mockFetch({ body: RESOURCES_JSON }) });

        await expect(custom(name)).rejects.toThrow(
          `Custom alias '${name}' not found`,
        );
      },
    );

    it.each(INHERITED_NAMES)("resolves a real alias named %s", async (name) => {
      await initAliases({
        fetch: mockFetch({
          body: { aliases: { custom: { [name]: { value: "real-value" } } } },
        }),
      });

      await expect(custom(name)).resolves.toBe("real-value");
    });
  });

  describe("resources.json validation", () => {
    it.each([null, {}, { value: false }])(
      "rejects valid alias reads when another declaration is invalid: %j",
      async (invalid) => {
        const fetchImpl = mockFetch({
          body: {
            aliases: {
              custom: {
                ...RESOURCES_JSON.aliases.custom,
                invalid,
              },
            },
          },
        });
        vi.stubGlobal("fetch", fetchImpl);

        await Promise.all([
          expect(custom("apiBaseUrl")).rejects.toThrow(/alias 'invalid'/iu),
          expect(custom("featureXEnabled")).rejects.toThrow(
            /alias 'invalid'/iu,
          ),
        ]);
        expect(fetchImpl).toHaveBeenCalledOnce();
      },
    );

    it("treats an absent aliases block as empty", async () => {
      await initAliases({ fetch: mockFetch({ body: {} }) });

      await expect(custom("anything")).rejects.toThrow("Available aliases: []");
    });

    it("treats a null aliases block as empty", async () => {
      await initAliases({ fetch: mockFetch({ body: { aliases: null } }) });

      await expect(custom("anything")).rejects.toThrow("Available aliases: []");
    });

    it("treats an absent custom block as empty", async () => {
      await initAliases({ fetch: mockFetch({ body: { aliases: {} } }) });

      await expect(custom("anything")).rejects.toThrow("Available aliases: []");
    });

    it("treats a null custom block as empty", async () => {
      await initAliases({
        fetch: mockFetch({ body: { aliases: { custom: null } } }),
      });

      await expect(custom("anything")).rejects.toThrow("Available aliases: []");
    });

    it("treats an empty custom block as empty", async () => {
      await initAliases({
        fetch: mockFetch({ body: { aliases: { custom: {} } } }),
      });

      await expect(custom("anything")).rejects.toThrow("Available aliases: []");
    });

    it.each([null, [], "not an object"])(
      "rejects a non-object file: %j",
      async (body) => {
        await expect(
          initAliases({ fetch: mockFetch({ body }) }),
        ).rejects.toThrow("expected a JSON object");
      },
    );

    it("rejects a non-object aliases block", async () => {
      await expect(
        initAliases({ fetch: mockFetch({ body: { aliases: [] } }) }),
      ).rejects.toThrow(
        `'aliases' to look like { "custom": { "myAlias": { "value": "..." } } }`,
      );
    });

    it("rejects a non-object custom block", async () => {
      await expect(
        initAliases({
          fetch: mockFetch({ body: { aliases: { custom: [] } } }),
        }),
      ).rejects.toThrow(
        `'aliases.custom' to map alias names to declarations, for example ` +
          `{ "myAlias": { "value": "..." } }`,
      );
    });

    it.each([null, [], "not an object"])(
      "rejects a non-object declaration: %j",
      async (declaration) => {
        await expect(
          initAliases({
            fetch: mockFetch({
              body: { aliases: { custom: { key: declaration } } },
            }),
          }),
        ).rejects.toThrow(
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
    ])("rejects non-string value %j", async (value, type) => {
      await expect(
        initAliases({
          fetch: mockFetch({
            body: { aliases: { custom: { key: { value } } } },
          }),
        }),
      ).rejects.toThrow(`Custom alias 'key' must be a string, got ${type}`);
    });

    it("rejects a declaration without a value", async () => {
      await expect(
        initAliases({
          fetch: mockFetch({
            body: { aliases: { custom: { needsValue: {} } } },
          }),
        }),
      ).rejects.toThrow(
        `alias 'needsValue' from ${DEFAULT_RESOURCES_PATH}: expected its declaration ` +
          `to include a string 'value'`,
      );
    });

    it("allows an explicitly empty value", async () => {
      await initAliases({
        fetch: mockFetch({
          body: { aliases: { custom: { emptyValue: { value: "" } } } },
        }),
      });

      await expect(custom("emptyValue")).resolves.toBe("");
    });
  });
});
