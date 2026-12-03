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

import { BarInterface } from "@osdk/client.test.ontology";
import type {
  CreateOntologyScenarioResponse,
  LoadObjectSetV2MultipleObjectTypesResponse,
} from "@osdk/foundry.ontologies";
import type { MockedFunction } from "vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { additionalContext, type Client } from "../Client.js";
import { createClient, createClientWithTransaction } from "../createClient.js";
import {
  mockFetchResponse,
  mockInterfaceFetchPageResponse,
} from "../createClient.test.js";
import { createScenario, withScenario } from "../index.js";

describe("createScenario", () => {
  const ontologyRid = "ri.not.important";
  let fetchFunction: MockedFunction<typeof globalThis.fetch>;
  let client: Client;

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

  it("calls the create endpoint and threads the returned rid", async () => {
    const newScenarioRid = "ri.actions..scenario.new";
    const createResponse: CreateOntologyScenarioResponse = {
      scenarioRid: newScenarioRid,
    };
    mockFetchResponse(fetchFunction, createResponse);

    const originalFetch = client[additionalContext].fetch;
    const scenario = await createScenario(client);
    expect(client[additionalContext].fetch).toBe(originalFetch);
    expect(scenario[additionalContext].fetch).toBe(originalFetch);

    expect(fetchFunction).toHaveBeenCalledTimes(1);
    const createUrl = new URL(
      fetchFunction.mock.calls[0][0] as string,
      "https://mock.com",
    );
    expect(createUrl.pathname).toMatch(/\/scenarios\/create$/u);
    expect(createUrl.searchParams.get("preview")).toBe("true");
    expect(
      new Headers(fetchFunction.mock.calls[0][1]?.headers).get("Authorization"),
    ).toBe("Bearer Token");

    expect(scenario.getScenarioReference()).toBe(newScenarioRid);

    // Subsequent requests carry the new rid
    const loadResponse: LoadObjectSetV2MultipleObjectTypesResponse = {
      data: [],
    };
    mockInterfaceFetchPageResponse(fetchFunction, loadResponse);
    await scenario(BarInterface).fetchPage();
    const loadCall = fetchFunction.mock.calls.find(([input]) =>
      String(input).includes("objectSets/loadObjects"),
    );
    const url = new URL(loadCall?.[0] as string, "https://mock.com");
    expect(url.searchParams.get("scenarioRid")).toBe(newScenarioRid);
  });

  it("creates scenario with expireAfter", async () => {
    const expireAfter = new Date("2026-09-20T12:00:00.000Z");
    const createResponse: CreateOntologyScenarioResponse = {
      scenarioRid: "ri.actions..scenario.new",
    };
    mockFetchResponse(fetchFunction, createResponse);

    await createScenario(client, { expireAfter });

    expect(fetchFunction).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchFunction.mock.calls[0][1]?.body as string)).toEqual({
      expireAfter: expireAfter.toISOString(),
    });
  });

  it("creates scenario with branch and expireAfter", async () => {
    const branch = "my-branch";
    const expireAfter = new Date("2026-09-20T12:00:00.000Z");
    const newScenarioRid = "ri.actions..scenario.new";

    client = createClient(
      "https://mock.com",
      ontologyRid,
      () => "Token",
      { UNSTABLE_DO_NOT_USE_BRANCH: branch },
      fetchFunction,
    );

    const createResponse: CreateOntologyScenarioResponse = {
      scenarioRid: newScenarioRid,
    };
    mockFetchResponse(fetchFunction, createResponse);

    await createScenario(client, { expireAfter });

    expect(fetchFunction).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchFunction.mock.calls[0][1]?.body as string)).toEqual({
      base: {
        type: "branch",
        branch,
      },
      expireAfter: expireAfter.toISOString(),
    });
  });

  it("warns and ignores an active transaction, scoping to the new scenario", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const txClient = createClientWithTransaction(
      "ri.transactions..transaction.xyz",
      async () => {},
      "https://mock.com",
      ontologyRid,
      () => "Token",
      {},
      fetchFunction,
    );
    const newScenarioRid = "ri.actions..scenario.new";
    const createResponse: CreateOntologyScenarioResponse = {
      scenarioRid: newScenarioRid,
    };
    mockFetchResponse(fetchFunction, createResponse);

    const scenario = await createScenario(txClient);

    expect(warnSpy).toHaveBeenCalledWith(expect.stringMatching(/transaction/u));
    expect(scenario.getScenarioReference()).toBe(newScenarioRid);
    warnSpy.mockRestore();
  });

  it("rejects a client already scoped to a scenario at runtime", async () => {
    const scenario = withScenario(client, "ri.actions..scenario.abc");
    await expect(createScenario(scenario)).rejects.toThrow(/scenario/u);
  });
});
