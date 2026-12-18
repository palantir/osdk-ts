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

import { expect, it, vi } from "vitest";

import { ExternalTabularPropertyImpl } from "../createExternalTabularProperty.js";
import { createMinimalClient } from "../createMinimalClient.js";

const params = { id: "e1", objectTypeRid: "experiment", property: "logs" };

function setup() {
  const fetch = vi.fn<typeof globalThis.fetch>();
  const client = createMinimalClient(
    { ontologyRid: "ontology" },
    "https://example.com",
    () => Promise.resolve("token"),
    {},
    fetch,
  );
  const logs = new ExternalTabularPropertyImpl(client, params, {
    type: "externalTabular",
    queryApiNames: ["countLogs"],
    columns: { severity: "STRING" },
  });

  return { logs, fetch };
}

it("passes the object and property to the configured query", async () => {
  const { logs, fetch } = setup();
  const text = { dataType: { type: "string" } };
  const query = { type: "query", apiName: "countLogs" } as const;
  const metadata = {
    apiName: query.apiName,
    parameters: { id: text, objectTypeRid: text, property: text },
    output: { type: "long" },
  };
  fetch.mockResolvedValueOnce(Response.json(metadata));
  fetch.mockResolvedValueOnce(Response.json({ value: 2 }));

  await expect(logs.execute(query)).resolves.toBe("2");
  expect(JSON.parse(String(fetch.mock.calls[1][1]?.body))).toEqual({
    parameters: params,
  });

  const unsafe = Number.MAX_SAFE_INTEGER + 1;
  fetch.mockResolvedValueOnce(Response.json({ value: unsafe }));
  await expect(logs.execute(query)).rejects.toThrow("safe integer range");
});

it("groups by projected columns and preserves large counts", async () => {
  const { logs, fetch } = setup();
  const rows = [{ severity: "INFO", count: "9007199254740993" }];
  fetch.mockResolvedValueOnce(Response.json({ rows, hasMore: false }));

  const result = await logs.aggregate({
    $groupBy: ["severity"],
    $select: { count: { op: "COUNT" } },
  });

  expect(result.rows).toEqual(rows);
  expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toMatchObject({
    ids: ["e1"],
    groupBy: ["severity"],
    metrics: [{ alias: "count", op: "COUNT" }],
  });
});

it("rejects malformed history rows", async () => {
  const { logs, fetch } = setup();
  fetch.mockResolvedValueOnce(Response.json({ rows: ["bad"], hasMore: false }));

  const page = logs.history({ $select: ["severity"] });
  await expect(page).rejects.toThrow("row object");
});
