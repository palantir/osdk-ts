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

import { describe, expect, it, vi } from "vitest";

import { createConfidentialOauthClient } from "./index.js";
import { createUnrestrictedConfidentialOauthClient } from "./public/experimental.js";

function createMockFetch() {
  return vi.fn<typeof globalThis.fetch>().mockImplementation(() =>
    Promise.resolve(
      Response.json({
        access_token: "access-token",
        token_type: "Bearer",
        expires_in: 3600,
      }),
    ),
  );
}

describe(createConfidentialOauthClient, () => {
  it("includes default scopes in token requests", async () => {
    const fetchFn = createMockFetch();
    const client = createConfidentialOauthClient(
      "client-id",
      "client-secret",
      "https://example.com",
      undefined,
      fetchFn,
    );

    await client();

    const [, options] = fetchFn.mock.calls[0];
    const body = new URLSearchParams(options?.body as URLSearchParams);
    expect(body.get("scope")).toBe(
      "api:read-data api:write-data api:use-ontologies-read api:use-ontologies-write",
    );
  });
});

describe(createUnrestrictedConfidentialOauthClient, () => {
  it("omits scope from token requests", async () => {
    const fetchFn = createMockFetch();
    const client = createUnrestrictedConfidentialOauthClient(
      "client-id",
      "client-secret",
      "https://example.com",
      fetchFn,
    );

    await client();

    const [, options] = fetchFn.mock.calls[0];
    const body = new URLSearchParams(options?.body as URLSearchParams);
    expect(body.has("scope")).toBe(false);
  });
});
