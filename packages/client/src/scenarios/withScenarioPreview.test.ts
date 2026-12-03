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

import type { SharedClientContext } from "@osdk/shared.client2";
import { describe, expect, it, vi } from "vitest";

import { withScenarioPreview } from "./withScenarioPreview.js";

describe(withScenarioPreview, () => {
  it.each(["string", "URL"])(
    "preserves query parameters and init for %s inputs",
    async (inputType) => {
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValue(new Response());
      const client: SharedClientContext = {
        baseUrl: "https://stack.example.com/foundry/",
        fetch,
        tokenProvider: () => Promise.resolve("token"),
      };
      const url = new URL(
        "https://stack.example.com/foundry/api/scenarios?pageToken=next%2Fpage&pageSize=10&preview=false",
      );
      const input = inputType === "URL" ? url : url.toString();
      const init: RequestInit = {
        method: "POST",
        body: JSON.stringify({ base: { type: "branch", branch: "my-branch" } }),
        headers: { Authorization: "Bearer token" },
        signal: new AbortController().signal,
      };
      const wrapped = withScenarioPreview(client);

      await wrapped.fetch(input, init);

      const forwardedUrl = new URL(fetch.mock.calls[0][0] as string);
      expect(forwardedUrl.pathname).toBe(url.pathname);
      expect(forwardedUrl.searchParams.get("pageToken")).toBe("next/page");
      expect(forwardedUrl.searchParams.get("pageSize")).toBe("10");
      expect(forwardedUrl.searchParams.getAll("preview")).toEqual(["true"]);
      expect(fetch.mock.calls[0][1]).toBe(init);
      expect(url.searchParams.get("preview")).toBe("false");
      expect(client.fetch).toBe(fetch);
      expect(wrapped.tokenProvider).toBe(client.tokenProvider);
    },
  );

  it("preserves Request properties and fetch init overrides", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(new Response());
    const client: SharedClientContext = {
      baseUrl: "https://stack.example.com/",
      fetch,
      tokenProvider: () => Promise.resolve("token"),
    };
    const abort = new AbortController();
    const request = new Request(
      "https://stack.example.com/api/scenarios?pageSize=10",
      {
        method: "POST",
        body: "original body",
        headers: { "X-Test": "original" },
        signal: abort.signal,
        credentials: "include",
        redirect: "manual",
      },
    );
    const init: RequestInit = {
      body: "overridden body",
      headers: { "X-Test": "overridden" },
    };

    await withScenarioPreview(client).fetch(request, init);

    const forwarded = fetch.mock.calls[0][0] as Request;
    expect(new URL(forwarded.url).searchParams.get("preview")).toBe("true");
    expect(new URL(forwarded.url).searchParams.get("pageSize")).toBe("10");
    expect(forwarded.method).toBe("POST");
    expect(forwarded.headers.get("X-Test")).toBe("original");
    expect(forwarded.credentials).toBe("include");
    expect(forwarded.redirect).toBe("manual");
    expect(await forwarded.clone().text()).toBe("original body");
    expect(fetch.mock.calls[0][1]).toBe(init);
    const effective = new Request(forwarded, init);
    expect(await effective.text()).toBe("overridden body");
    expect(effective.headers.get("X-Test")).toBe("overridden");
    abort.abort();
    expect(forwarded.signal.aborted).toBe(true);
    expect(new URL(request.url).searchParams.has("preview")).toBe(false);
  });
});
