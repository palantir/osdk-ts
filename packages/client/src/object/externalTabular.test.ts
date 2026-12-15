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

import type { QueryDefinition } from "@osdk/api";
import { assert, describe, expect, expectTypeOf, it, vi } from "vitest";

import { ExternalTabularPropertyImpl } from "../createExternalTabularProperty.js";
import { createMinimalClient } from "../createMinimalClient.js";
import type { MinimalClient } from "../MinimalClientContext.js";
import { convertWireToOsdkObjects } from "./convertWireToOsdkObjects.js";

type Counts = { severity: string; total: string }[];

const getLogs: QueryDefinition<
  (params: {
    id: string;
    objectTypeRid: string;
    property: string;
  }) => Promise<Counts>
> = {
  type: "query",
  apiName: "getLogs",
};

async function hydrate(
  context: Pick<MinimalClient, "branch" | "scenarioRid" | "transactionId"> = {},
  columns = [
    "machineId:STRING",
    "step:STRING",
    "measuredAt:TIMESTAMP",
    "passed:BOOLEAN",
    "value:DOUBLE",
    "reading:DECIMAL",
  ],
) {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValueOnce(
    Response.json({
      linkTypes: [],
      objectType: {
        apiName: "Experiment",
        rid: "ri.ontology.main.object-type.experiment",
        primaryKey: "id",
        icon: { type: "blueprint" },
        properties: {
          id: { dataType: { type: "string" }, typeClasses: [] },
          logs: {
            dataType: { type: "string" },
            typeClasses: [
              { kind: "externalTabular", name: getLogs.apiName },
              ...columns.map((name) => ({
                kind: "externalTabularColumn",
                name,
              })),
            ],
          },
        },
      },
    }),
  );
  const client = createMinimalClient(
    { ontologyRid: "ri.ontology.main.ontology.test" },
    "https://example.com/proxy",
    () => Promise.resolve("token"),
    context,
    fetch,
  );
  const [experiment, ...absent] = await convertWireToOsdkObjects(
    client,
    [
      {
        __apiName: "Experiment",
        __primaryKey: "experiment-1",
        logs: "batch-7",
      },
      { __apiName: "Experiment", __primaryKey: "experiment-2", logs: null },
      { __apiName: "Experiment", __primaryKey: "experiment-3", logs: "" },
      { __apiName: "Experiment", __primaryKey: "experiment-4" },
    ],
    undefined,
    {},
    undefined,
  );
  const { logs } = experiment;
  assert.instanceOf(logs, ExternalTabularPropertyImpl);
  return { fetch, logs, absent };
}

describe("external tabular properties", () => {
  it("only queries on execute and identifies the parent and property", async () => {
    const { fetch, logs, absent } = await hydrate({}, []);
    fetch.mockResolvedValue(Response.json({ rows: [], hasMore: false }));
    for (const object of absent) {
      expect(object.logs).toBeUndefined();
    }
    await expect(
      logs.aggregate({ $select: { count: { op: "COUNT" } } }),
    ).rejects.toThrow("no projected columns");
    await expect(logs.history({ $select: ["value"] })).rejects.toThrow(
      "no projected columns",
    );
    await expect(
      logs.execute({ ...getLogs, apiName: "otherQuery" }),
    ).rejects.toThrow("otherQuery");
    expect(fetch).toHaveBeenCalledTimes(1);

    fetch
      .mockResolvedValueOnce(
        Response.json({
          apiName: getLogs.apiName,
          parameters: {
            id: { dataType: { type: "string" } },
            objectTypeRid: { dataType: { type: "string" } },
            property: { dataType: { type: "string" } },
          },
          output: {
            type: "array",
            subType: {
              type: "struct",
              fields: [
                { name: "severity", fieldType: { type: "string" } },
                { name: "total", fieldType: { type: "long" } },
              ],
            },
          },
        }),
      )
      .mockResolvedValueOnce(
        Response.json({ value: [{ severity: "INFO", total: 2 }] }),
      );
    const result = await logs.execute(getLogs);
    expectTypeOf(result).toEqualTypeOf<Counts>();
    expect(result).toEqual([{ severity: "INFO", total: "2" }]);
    fetch.mockResolvedValueOnce(
      Response.json({
        value: [{ severity: "INFO", total: Number.MAX_SAFE_INTEGER + 1 }],
      }),
    );
    await expect(logs.execute(getLogs)).rejects.toThrow("safe integer range");
    const [url, init] = fetch.mock.calls[2];
    expect(String(url)).toContain("/queries/getLogs/execute");
    expect(JSON.parse(String(init?.body))).toEqual({
      parameters: {
        id: "experiment-1",
        objectTypeRid: "ri.ontology.main.object-type.experiment",
        property: "logs",
      },
    });
  });

  it("sends object ids and projected metrics using the caller's auth", async () => {
    const { fetch, logs } = await hydrate();
    fetch.mockResolvedValueOnce(
      Response.json({
        rows: [
          {
            machineId: "m1",
            count: "9007199254740993",
            mean: "12.25",
            spread: null,
            total: "9007199254740993.1234",
          },
        ],
        hasMore: true,
      }),
    );
    const result = await logs.aggregate({
      $groupBy: ["machineId"],
      $select: {
        count: { op: "COUNT" },
        mean: { op: "AVG", column: "reading" },
        spread: { op: "STDDEV", column: "reading" },
        total: { op: "SUM", column: "reading" },
      },
      $where: [{ column: "step", op: "EQ", values: ["ETCH"] }],
      $orderBy: [{ column: "count", descending: true }],
      $limit: 10,
      $offset: 20,
      $alsoInclude: ["experiment-2"],
    });
    expect(result).toEqual({
      rows: [
        {
          machineId: "m1",
          count: "9007199254740993",
          mean: 12.25,
          spread: null,
          total: "9007199254740993.1234",
        },
      ],
      hasMore: true,
    });
    expect(String(fetch.mock.calls[0][0])).toContain(
      "https://example.com/proxy/api/",
    );
    const [url, init] = fetch.mock.calls[1];
    expect(String(url)).toBe(
      "https://example.com/proxy/foundry-sql-server/api/external-tabular/query",
    );
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Authorization")).toBe(
      "Bearer token",
    );
    expect(JSON.parse(String(init?.body))).toEqual({
      binding: {
        ontologyRid: "ri.ontology.main.ontology.test",
        objectTypeRid: "ri.ontology.main.object-type.experiment",
        property: "logs",
      },
      ids: ["experiment-1", "experiment-2"],
      select: [],
      groupBy: ["machineId"],
      metrics: [
        { alias: "count", op: "COUNT" },
        { alias: "mean", op: "AVG", column: "reading" },
        { alias: "spread", op: "STDDEV", column: "reading" },
        { alias: "total", op: "SUM", column: "reading" },
      ],
      filters: [{ column: "step", op: "EQ", values: ["ETCH"] }],
      orderBy: [{ column: "count", descending: true }],
      limit: 10,
      offset: 20,
    });
  });

  it("requires a nonnegative integer string for COUNT, even when null cells are omitted", async () => {
    const { fetch, logs } = await hydrate();
    const read = () =>
      logs.aggregate({
        $select: { n: { op: "COUNT" }, mean: { op: "AVG", column: "value" } },
      });
    for (const n of [
      undefined,
      null,
      1,
      "",
      "1.5",
      "-1",
      "9223372036854775808",
    ]) {
      fetch.mockResolvedValueOnce(
        Response.json({ rows: [{ n }], hasMore: false }),
      );
      await expect(read()).rejects.toThrow("COUNT");
    }
    fetch.mockResolvedValueOnce(
      Response.json({ rows: [{ n: "0" }], hasMore: false }),
    );
    await expect(read()).resolves.toEqual({
      rows: [{ n: "0", mean: null }],
      hasMore: false,
    });
  });

  it("decodes Java non-finite doubles distinctly from null", async () => {
    const { fetch, logs } = await hydrate();
    const read = () => logs.history({ $select: ["value"] });
    fetch.mockResolvedValueOnce(
      Response.json({
        rows: ["NaN", "Infinity", "-Infinity", null, "-1.5E2"].map((value) => ({
          value,
        })),
        hasMore: false,
      }),
    );
    await expect(read()).resolves.toEqual({
      rows: [NaN, Infinity, -Infinity, null, -150].map((value) => ({ value })),
      hasMore: false,
    });
    for (const value of [
      "nan",
      "+Infinity",
      "Infinity ",
      "1e999",
      "0x10",
      "",
    ]) {
      fetch.mockResolvedValueOnce(
        Response.json({ rows: [{ value }], hasMore: false }),
      );
      await expect(read()).rejects.toThrow("DOUBLE");
    }
  });

  it("selects history without metrics and decodes only projected cells", async () => {
    const { fetch, logs } = await hydrate();
    const measuredAt = "2026-12-15T00:01:00.000Z";
    fetch.mockResolvedValueOnce(
      Response.json({
        rows: [{ measuredAt, passed: "false", value: "1.25", step: "ETCH" }],
        hasMore: false,
      }),
    );
    const $select = ["measuredAt", "passed", "value"];
    await expect(logs.history({ $select })).resolves.toEqual({
      rows: [{ measuredAt, passed: false, value: 1.25 }],
      hasMore: false,
    });
    expect(JSON.parse(String(fetch.mock.calls[1][1]?.body))).toMatchObject({
      ids: ["experiment-1"],
      select: $select,
      groupBy: [],
      metrics: [],
      filters: [],
      orderBy: [],
    });
    await expect(logs.history({ $select: ["hidden"] })).rejects.toThrow(
      "hidden",
    );
    expect(fetch).toHaveBeenCalledTimes(2);
    fetch.mockResolvedValueOnce(
      Response.json({ rows: [{ reading: 1.1 }], hasMore: false }),
    );
    await expect(logs.history({ $select: ["reading"] })).rejects.toThrow(
      "DECIMAL",
    );
  });

  it.each(["branch", "scenarioRid", "transactionId"] as const)(
    "rejects %s without running a query",
    async (key) => {
      const { fetch, logs } = await hydrate({ [key]: "unsupported" });
      await expect(logs.execute(getLogs)).rejects.toThrow("do not support");
      await expect(logs.history({ $select: ["step"] })).rejects.toThrow(
        "do not support",
      );
      await expect(
        logs.aggregate({ $select: { count: { op: "COUNT" } } }),
      ).rejects.toThrow("do not support");
      expect(fetch).toHaveBeenCalledTimes(1);
    },
  );
});
