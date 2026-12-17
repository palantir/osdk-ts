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

import { __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchPageByRid } from "@osdk/api/unstable";
import { BarInterface } from "@osdk/client.test.ontology";
import * as SharedClientContext from "@osdk/shared.client.impl";
import { stubData } from "@osdk/shared.test";
import type { MockedFunction } from "vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { metadataCacheClient } from "./__unstable/ConjureSupport.js";
import type { Client } from "./Client.js";
import { createClient, createClientWithTransaction } from "./createClient.js";
import * as MakeConjureContext from "./ontology/makeConjureContext.js";
import { USER_AGENT } from "./util/UserAgent.js";

export function mockFetchResponse(
  fetch: MockedFunction<typeof globalThis.fetch>,
  response: any,
): void {
  fetch.mockResolvedValueOnce({
    json: () => Promise.resolve(response),
    blob: () => Promise.resolve(response),
    status: 200,
    ok: true,
  } as any);
}

export function mockInterfaceFetchPageResponse(
  fetch: MockedFunction<typeof globalThis.fetch>,
  response: any,
): void {
  mockFetchResponse(fetch, stubData.BarInterface);
  mockFetchResponse(fetch, response);
}

describe(createClient, () => {
  const validOlderVersion = "0.13.0" as const;
  const validCurrentVersion = "0.14.0" as const;
  const invalidFutureVersion = "100.100.100" as const;

  let fetchFunction: MockedFunction<typeof globalThis.fetch>;
  let client: Client;

  const ontologyRid = "ri.not.important";

  beforeEach(() => {
    fetchFunction = vi.fn();

    client = createClient(
      "https://mock.com",
      ontologyRid,
      () => "Token",
      undefined,
      fetchFunction,
    );
  });

  describe("branch query parameters", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it.each([
      [undefined, "url-branch"],
      ["explicit-branch", "explicit-branch"],
      [null, null],
    ])(
      "forwards the resolved branch with explicit option %s",
      async (explicitBranch, expected) => {
        const location = { search: "?foundryBranchRid=url-branch" };
        vi.stubGlobal("window", { location });
        vi.stubGlobal("document", {
          querySelector: () => ({ getAttribute: () => "html-branch" }),
        });
        const branchClient = createClient(
          "https://mock.com",
          ontologyRid,
          () => Promise.resolve("Token"),
          { UNSTABLE_DO_NOT_USE_BRANCH: explicitBranch },
          fetchFunction,
        );

        // An existing client keeps its branch if navigation changes the URL.
        location.search = "?foundryBranchRid=another-branch";
        mockInterfaceFetchPageResponse(fetchFunction, { data: [] });
        await branchClient(BarInterface).fetchPage();

        expect(fetchFunction).toHaveBeenCalledTimes(2);
        for (const [input] of fetchFunction.mock.calls) {
          expect(new URL(input as string).searchParams.get("branch")).toBe(
            expected,
          );
        }
      },
    );
  });

  describe("user agent passing", () => {
    function getUserAgentPartsFromMockedFetch(fetch = fetchFunction) {
      const loadCall = fetch.mock.calls.find(([input]) =>
        String(input).includes("objectSets/loadObjects"),
      );
      const userAgent = (loadCall?.[1]?.headers as Headers).get(
        "Fetch-User-Agent",
      );
      const parts = userAgent?.split(" ") ?? [];
      return parts;
    }

    it("works for objects", async () => {
      mockInterfaceFetchPageResponse(fetchFunction, { data: [] });
      await client(BarInterface).fetchPage();
      expect(fetchFunction).toHaveBeenCalledTimes(2);

      const parts = getUserAgentPartsFromMockedFetch();
      expect(parts).toEqual([
        ...BarInterface.osdkMetadata!.extraUserAgent.split(" "),
        USER_AGENT,
      ]);
    });

    it("includes custom Fetch-User-Agent from headers option", async () => {
      const customFetch = vi.fn<typeof globalThis.fetch>();
      mockInterfaceFetchPageResponse(customFetch, { data: [] });

      const clientWithHeaders = createClient(
        "https://mock.com",
        ontologyRid,
        () => "Token",
        { headers: { "Fetch-User-Agent": "my-app/1.0" } },
        customFetch,
      );

      await clientWithHeaders(BarInterface).fetchPage();
      expect(customFetch).toHaveBeenCalledTimes(2);

      const parts = getUserAgentPartsFromMockedFetch(customFetch);
      expect(parts).toEqual([
        ...BarInterface.osdkMetadata!.extraUserAgent.split(" "),
        USER_AGENT,
        "my-app/1.0",
      ]);
    });
  });

  describe("retry options", () => {
    it("passes retry options to the shared client context", () => {
      const spy = vi.spyOn(SharedClientContext, "createSharedClientContext");
      const retry = { maxRetries: 0, initialDelayMs: 250 };

      createClient(
        "https://mock.com",
        ontologyRid,
        () => Promise.resolve("Token"),
        { retry },
        fetchFunction,
      );

      expect(spy.mock.lastCall?.[5]).toEqual(retry);
    });
  });

  describe("check url formatting", () => {
    it("urls are correctly formatted", () => {
      const spy = vi.spyOn(SharedClientContext, "createSharedClientContext");
      const client = createClient(
        "https://mock.com",
        ontologyRid,
        () => "Token",
        undefined,
        fetchFunction,
      );
      expect(spy.mock.results[0].value.baseUrl).toBe("https://mock.com/");

      createClient(
        "https://mock1.com/",
        ontologyRid,
        () => "Token",
        undefined,
        fetchFunction,
      );
      expect(spy.mock.results[1].value.baseUrl).toBe("https://mock1.com/");

      createClient(
        "https://mock2.com/stuff/first/foo",
        ontologyRid,
        () => "Token",
        undefined,
        fetchFunction,
      );
      expect(spy.mock.results[2].value.baseUrl).toBe(
        "https://mock2.com/stuff/first/foo/",
      );

      createClient(
        "https://mock3.com/stuff/first/foo/",
        ontologyRid,
        () => "Token",
        undefined,
        fetchFunction,
      );
      expect(spy.mock.results[3].value.baseUrl).toBe(
        "https://mock3.com/stuff/first/foo/",
      );

      const conjureContextSpy = vi.spyOn(
        MakeConjureContext,
        "makeConjureContext",
      );

      void metadataCacheClient({
        baseUrl: "https://mock4.com/",
        ontologyProvider: { getObjectDefinition: () => ({}) },
      } as any);

      expect(
        conjureContextSpy.mock.results[0].value.baseUrl +
          conjureContextSpy.mock.results[0].value.servicePath,
      ).toBe("https://mock4.com/ontology-metadata/api");
    });
  });

  describe("branch forwarding", () => {
    it.each([
      "ri.foundry.main.branch.test",
      "feature/test branch",
      undefined,
      null,
    ])("fetchPageByRidNoType forwards branch %s", async (branch) => {
      const scopedClient = createClient(
        "https://mock.com",
        ontologyRid,
        () => "Token",
        { UNSTABLE_DO_NOT_USE_BRANCH: branch },
        fetchFunction,
      );
      mockFetchResponse(fetchFunction, { data: [] });

      await scopedClient(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchPageByRid,
      ).fetchPageByRidNoType([stubData.employee1.__rid]);

      expect(fetchFunction).toHaveBeenCalledTimes(1);
      const [requestUrl] = fetchFunction.mock.calls[0];
      const url = new URL(String(requestUrl));
      expect(url.pathname).toContain(
        "objectSets/loadObjectsMultipleObjectTypes",
      );
      expect(url.searchParams.get("branch")).toBe(branch ?? null);
      expect(url.searchParams.get("preview")).toBe("true");
    });
  });

  describe("client created with transactionId forwards to requests", () => {
    it("forwards transactionId in fetchPage", async () => {
      const transactionId = "test-transaction-id";
      const clientWithTransaction = createClientWithTransaction(
        transactionId,
        async () => {},
        "https://mock.com",
        ontologyRid,
        () => "Token",
        {},
        fetchFunction,
      );

      mockInterfaceFetchPageResponse(fetchFunction, { data: [] });

      await clientWithTransaction(BarInterface).fetchPage();

      expect(fetchFunction).toHaveBeenCalledTimes(2);
      const url = fetchFunction.mock.calls.find(([input]) =>
        String(input).includes("objectSets/loadObjects"),
      )?.[0];
      expect(url).toBeDefined();

      const parsedUrl = new URL(url as string, "https://mock.com");
      const someParam = parsedUrl.searchParams.get("transactionId");

      // Example: Assert a param
      expect(someParam).toBe(transactionId);
    });
  });
});
