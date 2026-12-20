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

import { describe, expect, expectTypeOf, it } from "vitest";

import { compareRoundtrip } from "./compareRoundtrip.js";
import { Coverage } from "./Coverage.js";

interface Property {
  name: string;
  precision?: number;
}

const propertyCoverage = Coverage.object<Property>({
  name: Coverage.compare,
  precision: Coverage.compare,
});

describe("compareRoundtrip", () => {
  it("compares supported nested fields, map values, and ordered arrays", () => {
    interface Entity {
      properties: Record<string, Property>;
      primaryKeys: string[];
    }
    const coverage = Coverage.object<Entity>({
      properties: Coverage.mapValues<Property>(propertyCoverage),
      primaryKeys: Coverage.array<string>(Coverage.compare),
    });
    const read: Entity = {
      properties: { amount: { name: "Amount", precision: 2 } },
      primaryKeys: ["employeeId", "departmentId"],
    };
    expect(compareRoundtrip(read, structuredClone(read), coverage)).toEqual([]);
    expect(
      compareRoundtrip<Entity>(
        read,
        {
          properties: { amount: { name: "Amount", precision: 3 } },
          primaryKeys: ["departmentId", "employeeId"],
        },
        coverage,
      ),
    ).toEqual([
      { path: ["properties", "amount", "precision"], reason: "valueMismatch" },
      { path: ["primaryKeys", 0], reason: "valueMismatch" },
      { path: ["primaryKeys", 1], reason: "valueMismatch" },
    ]);
  });

  it("ignores explicitly classified server metadata", () => {
    const coverage = Coverage.object<{ name: string; version?: number }>({
      name: Coverage.compare,
      version: Coverage.ignore("Server-owned version"),
    });
    expect(
      compareRoundtrip<{ name: string; version?: number }>(
        { name: "Employee", version: 10 },
        { name: "Employee" },
        coverage,
      ),
    ).toEqual([]);
  });

  it("rejects unsupported fields even when the roundtrip preserves them", () => {
    const coverage = Coverage.object<{ symbol?: string }>({
      symbol: Coverage.notHandled("Symbol configuration is not supported"),
    });
    expect(compareRoundtrip({}, {}, coverage)).toEqual([]);
    expect(
      compareRoundtrip<{ symbol?: string }>(
        { symbol: "icon" },
        { symbol: "icon" },
        coverage,
      ),
    ).toEqual([{ path: ["symbol"], reason: "unsupported" }]);
    expect(
      compareRoundtrip<{ symbol?: string }>({}, { symbol: "icon" }, coverage),
    ).toEqual([{ path: ["symbol"], reason: "unsupported" }]);
  });

  it("does not mistake false, zero, or empty collections for absent unsupported fields", () => {
    interface Entity {
      enabled?: boolean;
      limit?: number;
      values?: string[];
      options?: Record<string, string>;
    }
    const coverage = Coverage.object<Entity>({
      enabled: Coverage.notHandled("Unsupported"),
      limit: Coverage.notHandled("Unsupported"),
      values: Coverage.notHandled("Unsupported"),
      options: Coverage.notHandled("Unsupported"),
    });
    expect(
      compareRoundtrip<Entity>(
        { enabled: false, limit: 0, values: [], options: {} },
        {},
        coverage,
      ),
    ).toEqual([
      { path: ["enabled"], reason: "unsupported" },
      { path: ["limit"], reason: "unsupported" },
      { path: ["values"], reason: "unsupported" },
      { path: ["options"], reason: "unsupported" },
    ]);
  });

  it("reports unknown runtime fields on either side even when their values match", () => {
    const read = { name: "Amount", addedByNewServer: "secret" };
    const block = { name: "Amount", addedByNewServer: "secret", extra: true };
    expect(compareRoundtrip<Property>(read, block, propertyCoverage)).toEqual([
      { path: ["addedByNewServer"], reason: "uncovered" },
      { path: ["extra"], reason: "uncovered" },
    ]);
  });

  it("distinguishes missing and extra map entries and array elements", () => {
    const coverage = Coverage.object<{
      entries: Record<string, number>;
      ids: string[];
    }>({
      entries: Coverage.mapValues<number>(Coverage.compare),
      ids: Coverage.array<string>(Coverage.compare),
    });
    expect(
      compareRoundtrip<{ entries: Record<string, number>; ids: string[] }>(
        { entries: { removed: 1 }, ids: ["a", "b"] },
        { entries: { added: 2 }, ids: ["a"] },
        coverage,
      ),
    ).toEqual([
      { path: ["entries", "removed"], reason: "missing" },
      { path: ["entries", "added"], reason: "extra" },
      { path: ["ids", 1], reason: "missing" },
    ]);
    expect(
      compareRoundtrip<string[]>(
        [],
        ["a"],
        Coverage.array<string>(Coverage.compare),
      ),
    ).toEqual([{ path: [0], reason: "extra" }]);
  });

  it("normalizes absent and undefined fields but not null", () => {
    expect(
      compareRoundtrip<Property>(
        { name: "Amount" },
        { name: "Amount", precision: undefined },
        propertyCoverage,
      ),
    ).toEqual([]);
    const coverage = Coverage.object<{ value?: number | null }>({
      value: Coverage.compare,
    });
    expect(
      compareRoundtrip<{ value?: number | null }>(
        { value: null },
        {},
        coverage,
      ),
    ).toEqual([{ path: ["value"], reason: "missing" }]);
  });

  it("compares reshaped read and block fields with explicit defaults", () => {
    interface Read {
      enabled: boolean;
      version: number;
    }
    interface Block {
      enabled?: boolean;
    }
    const coverage = Coverage.object<Read, Block>({
      enabled: Coverage.compareWith((read, block) => {
        expectTypeOf(read).toEqualTypeOf<boolean>();
        expectTypeOf(block).toEqualTypeOf<boolean | undefined>();
        return read === (block ?? false);
      }),
      version: Coverage.ignore("Read-only version"),
    });
    expect(
      compareRoundtrip<Read, Block>(
        { enabled: false, version: 3 },
        {},
        coverage,
      ),
    ).toEqual([]);
    expect(
      compareRoundtrip<Read, Block>(
        { enabled: true, version: 3 },
        {},
        coverage,
      ),
    ).toEqual([{ path: ["enabled"], reason: "valueMismatch" }]);
  });

  it("classifies every enum value and rejects unknown values at runtime", () => {
    type Status = "ACTIVE" | "EXPERIMENTAL";
    const coverage = Coverage.enumValues<Status>({
      ACTIVE: Coverage.compare,
      EXPERIMENTAL: Coverage.notHandled("Not supported"),
    });
    expect(compareRoundtrip<Status>("ACTIVE", "ACTIVE", coverage)).toEqual([]);
    expect(
      compareRoundtrip<Status>("EXPERIMENTAL", "EXPERIMENTAL", coverage),
    ).toEqual([{ path: [], reason: "unsupported" }]);
    // The server can be newer than the installed Conjure schema.
    const unknownStatus = JSON.parse('"NEW_STATUS"') as Status;
    expect(
      compareRoundtrip<Status>(unknownStatus, unknownStatus, coverage),
    ).toEqual([{ path: [], reason: "uncovered" }]);
    const prototypeName = JSON.parse('"toString"') as Status;
    expect(
      compareRoundtrip<Status>(prototypeName, prototypeName, coverage),
    ).toEqual([{ path: [], reason: "uncovered" }]);
  });

  it("does not let an ignored enum value hide an unsupported or unknown value", () => {
    type Status = "ACTIVE" | "LEGACY" | "UNSUPPORTED";
    const coverage = Coverage.enumValues<Status>({
      ACTIVE: Coverage.compare,
      LEGACY: Coverage.ignore("Legacy status is not exported"),
      UNSUPPORTED: Coverage.notHandled("Unsupported status"),
    });
    expect(compareRoundtrip<Status>("LEGACY", "ACTIVE", coverage)).toEqual([]);
    expect(compareRoundtrip<Status>("LEGACY", "UNSUPPORTED", coverage)).toEqual(
      [{ path: [], reason: "unsupported" }],
    );
    // The runtime value comes from a server with a newer schema.
    const unknownStatus = JSON.parse('"NEW_STATUS"') as Status;
    expect(compareRoundtrip<Status>("LEGACY", unknownStatus, coverage)).toEqual(
      [{ path: [], reason: "uncovered" }],
    );
  });

  it("allows empty unsupported collections but rejects their contents", () => {
    const coverage = Coverage.mapValues<string>(
      Coverage.notHandled("Unsupported option"),
    );
    expect(compareRoundtrip<Record<string, string>>({}, {}, coverage)).toEqual(
      [],
    );
    expect(
      compareRoundtrip<Record<string, string>>(
        { option: "value" },
        {},
        coverage,
      ),
    ).toEqual([{ path: ["option"], reason: "unsupported" }]);
  });

  it("rejects malformed collection shapes instead of silently skipping their contents", () => {
    // Malformed JSON at the server boundary must not pass structural traversal.
    const malformed = JSON.parse('{"name":"Amount"}') as Property[];
    expect(
      compareRoundtrip<Property[]>(
        malformed,
        malformed,
        Coverage.array<Property>(propertyCoverage),
      ),
    ).toEqual([{ path: [], reason: "valueMismatch" }]);
    const malformedProperty = JSON.parse("[]") as Property;
    expect(
      compareRoundtrip<Property>(
        malformedProperty,
        malformedProperty,
        propertyCoverage,
      ),
    ).toEqual([{ path: [], reason: "valueMismatch" }]);
  });

  it("compares null-only fields as scalar values", () => {
    expect(compareRoundtrip<null>(null, null, Coverage.compare)).toEqual([]);
  });

  it("covers all fields across discriminated union members", () => {
    type Value =
      | { type: "constant"; constant: number }
      | { type: "it"; it: Record<string, never> };
    const coverage = Coverage.object<Value>({
      type: Coverage.enumValues<Value["type"]>({
        constant: Coverage.compare,
        it: Coverage.compare,
      }),
      constant: Coverage.compare,
      it: Coverage.mapValues<never>(
        Coverage.notHandled("Empty Conjure payload"),
      ),
    });
    expect(
      compareRoundtrip<Value>(
        { type: "it", it: {} },
        { type: "it", it: {} },
        coverage,
      ),
    ).toEqual([]);
    expect(
      compareRoundtrip<Value>(
        { type: "constant", constant: 2 },
        { type: "constant", constant: 3 },
        coverage,
      ),
    ).toEqual([{ path: ["constant"], reason: "valueMismatch" }]);
  });

  it("resolves recursive coverage lazily", () => {
    interface Tree {
      name: string;
      children: Tree[];
    }
    const coverage: Coverage<Tree> = Coverage.object<Tree>({
      name: Coverage.compare,
      children: Coverage.array<Tree>(Coverage.lazy(() => coverage)),
    });
    expect(
      compareRoundtrip<Tree>(
        { name: "root", children: [{ name: "child", children: [] }] },
        { name: "root", children: [{ name: "other", children: [] }] },
        coverage,
      ),
    ).toEqual([{ path: ["children", 0, "name"], reason: "valueMismatch" }]);
  });

  it("does not include leaf values or policy messages in diagnostics", () => {
    const coverage = Coverage.object<{ secret: string; unsupported?: string }>({
      secret: Coverage.compare,
      unsupported: Coverage.notHandled("Author-supplied message"),
    });
    const result = compareRoundtrip<{ secret: string; unsupported?: string }>(
      { secret: "sensitive read value", unsupported: "private" },
      { secret: "sensitive block value" },
      coverage,
    );
    expect(result).toEqual([
      { path: ["secret"], reason: "valueMismatch" },
      { path: ["unsupported"], reason: "unsupported" },
    ]);
  });
});
