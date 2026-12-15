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

import { describe, expectTypeOf, it } from "vitest";

import type {
  OsdkObjectCreatePropertyType,
  OsdkObjectPropertyType,
  OsdkObjectUpdatePropertyType,
} from "../Definitions.js";
import type { QueryDefinition } from "../ontology/QueryDefinition.js";
import type { ExternalTabular } from "../queries/Queries.js";
import type { Attachment } from "./Attachment.js";

describe("Object definitions", () => {
  it("infers the result of a read-only external tabular query", () => {
    type Logs = { type: "externalTabular" };
    type Rows = readonly { message: string }[];
    const read = (
      logs: OsdkObjectPropertyType<Logs>,
      query: QueryDefinition<
        (params: {
          id: string;
          objectTypeRid: string;
          property: string;
        }) => Promise<Rows>
      >,
      other: QueryDefinition<
        (params: {
          id: string;
          objectTypeRid: string;
          property: string;
          limit: number;
        }) => Promise<Rows>
      >,
    ) => {
      // @ts-expect-error The property cannot supply a limit.
      logs.execute(other);
      return logs.execute(query);
    };

    expectTypeOf(read).returns.toEqualTypeOf<Promise<Rows>>();
    expectTypeOf<OsdkObjectCreatePropertyType<Logs>>().toBeNever();
    expectTypeOf<OsdkObjectUpdatePropertyType<Logs>>().toBeNever();
  });

  it("infers only projected columns, grouping keys and metric aliases", () => {
    type Measurements = ExternalTabular<{
      machineId: "STRING";
      measuredAt: "TIMESTAMP";
      reading: "DECIMAL";
      passed: "BOOLEAN";
      value: "DOUBLE";
    }>;
    const read = (measurements: Measurements) =>
      measurements.history({
        $select: ["measuredAt", "passed", "value"],
        $where: [{ column: "machineId", op: "EQ", values: ["m1"] }],
      });
    expectTypeOf(read).returns.resolves.toEqualTypeOf<{
      rows: {
        measuredAt: string | null;
        passed: boolean | null;
        value: number | null;
      }[];
      hasMore: boolean;
    }>();

    const aggregate = (measurements: Measurements) => {
      // @ts-expect-error Unprojected column.
      measurements.history({ $select: ["hidden"] });
      measurements.history({
        $select: ["machineId"],
        // @ts-expect-error History can order only by selected columns.
        $orderBy: [{ column: "value", descending: false }],
      });
      measurements.aggregate({
        // @ts-expect-error AVG requires a numeric column.
        $select: { mean: { op: "AVG", column: "machineId" } },
      });
      measurements.aggregate({
        // @ts-expect-error COUNT counts rows.
        $select: { total: { op: "COUNT", column: "value" } },
      });
      measurements.aggregate({
        // @ts-expect-error Grouping keys must be projected.
        $groupBy: ["hidden"],
        $select: { total: { op: "COUNT" } },
      });
      measurements.aggregate({
        $select: { total: { op: "COUNT" } },
        // @ts-expect-error Ordering requires a grouping key or an alias.
        $orderBy: [{ column: "value", descending: true }],
      });
      return measurements.aggregate({
        $groupBy: ["machineId"],
        $select: {
          count: { op: "COUNT" },
          total: { op: "SUM", column: "reading" },
          mean: { op: "AVG", column: "reading" },
        },
        $orderBy: [{ column: "count", descending: true }],
      });
    };
    expectTypeOf(aggregate).returns.resolves.toEqualTypeOf<{
      rows: ({ machineId: string | null } & {
        count: string;
        total: string | null;
        mean: number | null;
      })[];
      hasMore: boolean;
    }>();
  });

  it("requires only the statically selected group and history columns", () => {
    type Measurements = ExternalTabular<{
      lotId: "STRING";
      machine: "STRING";
      wafer: "LONG";
    }>;
    type Row = {
      lotId: string | null;
      machine?: string | null;
      wafer?: string | null;
    };
    const groupBy = (measurements: Measurements, group: "machine" | "wafer") =>
      measurements.aggregate({
        $groupBy: ["lotId", group],
        $select: { count: { op: "COUNT" } },
      });
    const history = (measurements: Measurements, column: "machine" | "wafer") =>
      measurements.history({ $select: ["lotId", column] });

    expectTypeOf(groupBy).returns.resolves.toEqualTypeOf<
      ExternalTabular.Page<Row & { count: string }>
    >();
    expectTypeOf(history).returns.resolves.toEqualTypeOf<
      ExternalTabular.Page<Row>
    >();
  });

  it("correctly upgrades attachment types at conversion time", () => {
    const attachment = {
      type: "attachment",
    } as const;

    const attachmentArray = {
      type: "attachment",
      multiplicity: true,
    } as const;

    expectTypeOf<
      OsdkObjectPropertyType<typeof attachment>
    >().toEqualTypeOf<Attachment>();

    expectTypeOf<
      OsdkObjectPropertyType<typeof attachmentArray>
    >().toEqualTypeOf<Attachment[]>();
  });
  it("correctly maps struct types", () => {
    const structType = {
      type: {
        integerField: "integer",
        floatField: "float",
        attachment: "attachment",
      },
    } as const;

    const structTypeArray = {
      type: {
        integerField: "integer",
        floatField: "float",
        attachment: "attachment",
      },
      multiplicity: true,
    } as const;
    expectTypeOf<OsdkObjectPropertyType<typeof structType>>().toEqualTypeOf<{
      readonly integerField: number;
      readonly floatField: number;
      readonly attachment: Attachment;
    }>();

    expectTypeOf<
      OsdkObjectPropertyType<typeof structTypeArray>
    >().toEqualTypeOf<
      {
        readonly integerField: number;
        readonly floatField: number;
        readonly attachment: Attachment;
      }[]
    >();
  });
});
