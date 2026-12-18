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

import type { ExternalTabular } from "@osdk/api";

import type { MinimalClient } from "./MinimalClientContext.js";

type OutputType = ExternalTabular.ColumnType | "COUNT";

export class ExternalTabularPropertyImpl implements ExternalTabular {
  readonly aggregate: ExternalTabular["aggregate"];
  readonly history: ExternalTabular["history"];
  readonly execute: ExternalTabular["execute"];

  constructor(
    client: MinimalClient,
    params: { id: string; objectTypeRid: string; property: string },
    { queryApiNames, columns }: ExternalTabular.Metadata,
  ) {
    function checkContext() {
      if (
        client.branch != null ||
        client.scenarioRid != null ||
        client.transactionId != null
      ) {
        throw new Error(
          "External tabular queries do not support branches, scenarios or transactions.",
        );
      }
    }

    function columnType(column: string) {
      if (!Object.hasOwn(columns, column)) {
        throw new Error(
          `Unknown external tabular column '${column}' on '${params.property}'.`,
        );
      }

      return columns[column];
    }

    async function loadRows<Row>(
      {
        $where = [],
        $orderBy = [],
        $limit,
        $offset,
        $alsoInclude = [],
      }: ExternalTabular.Options<string, string>,
      select: readonly string[],
      groupBy: readonly string[] = [],
      metrics: (ExternalTabular.Metric<ExternalTabular.Columns> & {
        alias: string;
      })[] = [],
    ): Promise<ExternalTabular.Page<Row>> {
      checkContext();

      if (Object.keys(columns).length === 0) {
        throw new Error(
          `External tabular property '${params.property}' has no projected columns. Use execute with a configured query.`,
        );
      }

      const outputs: [string, OutputType][] = [...select, ...groupBy].map(
        (column) => [column, columnType(column)],
      );

      for (const { alias, op, column } of metrics) {
        const type = op === "COUNT" ? op : columnType(column);
        outputs.push([
          alias,
          op === "AVG" || op === "STDDEV" ? "DOUBLE" : type,
        ]);
      }

      const { id, objectTypeRid, property } = params;
      const response = await client.fetch(
        new URL(
          "foundry-sql-server/api/external-tabular/query",
          client.baseUrl,
        ),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            binding: {
              ontologyRid: await client.ontologyRid,
              objectTypeRid,
              property,
            },
            ids: [id, ...$alsoInclude],
            select,
            groupBy,
            metrics,
            filters: $where,
            orderBy: $orderBy,
            limit: $limit,
            offset: $offset,
          }),
        },
      );

      const {
        rows,
        hasMore,
      }: ExternalTabular.Page<Record<string, string | null>> =
        await response.json();

      if (!Array.isArray(rows) || typeof hasMore !== "boolean") {
        throw new TypeError(
          "Expected external tabular rows and a hasMore flag.",
        );
      }

      return {
        rows: rows.map((row) => {
          if (row == null || typeof row !== "object" || Array.isArray(row)) {
            throw new TypeError("Expected an external tabular row object.");
          }

          return Object.fromEntries(
            outputs.map(([name, type]) => [name, decode(row[name], type)]),
          ) as Row;
        }),
        hasMore,
      };
    }

    this.aggregate = (options) =>
      loadRows(
        options,
        [],
        options.$groupBy,
        Object.entries(options.$select).map(([alias, metric]) => ({
          ...metric,
          alias,
        })),
      );

    this.history = (options) => loadRows(options, options.$select);

    this.execute = async (query) => {
      if (query.type !== "query" || !queryApiNames.includes(query.apiName)) {
        throw new Error(
          `Query '${query.apiName}' is not configured for this external tabular property. Expected ${queryApiNames.join(", ")}.`,
        );
      }

      checkContext();

      const { createClientFromContext } = await import("./createClient.js");
      return createClientFromContext(client)(query).executeFunction(params);
    };
  }
}

function decode(value: unknown, type: OutputType) {
  if (type === "COUNT") {
    if (
      typeof value !== "string" ||
      !/^(0|[1-9][0-9]{0,18})$/u.test(value) ||
      BigInt(value) > 9223372036854775807n
    ) {
      throw new TypeError("Invalid external tabular COUNT.");
    }

    return value;
  }

  if (value == null) return null;

  if (typeof value !== "string") {
    throw new TypeError(
      `Expected a string or null for external tabular ${type}.`,
    );
  }

  if (type === "DOUBLE") {
    const number = Number(value);

    if (value === "NaN" || value === "Infinity" || value === "-Infinity") {
      return number;
    }

    if (
      !/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/u.test(value) ||
      !Number.isFinite(number)
    ) {
      throw new TypeError("Invalid external tabular DOUBLE.");
    }

    return number;
  }

  if (type === "BOOLEAN") {
    if (value !== "true" && value !== "false") {
      throw new TypeError("Invalid external tabular BOOLEAN.");
    }

    return value === "true";
  }

  return value;
}
