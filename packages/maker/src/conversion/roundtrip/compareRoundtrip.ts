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

import type { Coverage } from "./Coverage.js";

// Runtime traversal erases the input types, which are checked when declaring coverage.
type RuntimeCoverage =
  | { type: "ignore"; reason: string }
  | { type: "notHandled"; reason: string }
  | { type: "compare" }
  | { type: "compareWith"; compare: (read: unknown, block: unknown) => boolean }
  | { type: "lazy"; get: () => RuntimeCoverage }
  | { type: "enum"; values: Record<string, RuntimeCoverage> }
  | { type: "object"; fields: Record<string, RuntimeCoverage> }
  | { type: "array"; element: RuntimeCoverage }
  | { type: "map"; value: RuntimeCoverage };

/** Paths contain OMS field names and map keys, but never leaf values. */
export interface RoundtripMismatch {
  path: readonly (string | number)[];
  reason: "valueMismatch" | "unsupported" | "uncovered" | "missing" | "extra";
}

/**
 * Compare JSON-shaped read data with its re-exported block data, failing closed
 * on undeclared fields and enum values, even if both sides contain the same value.
 * Lists are ordered; set-like fields need an explicit compareWith policy.
 * Missing fields and undefined are equivalent, as in JSON serialization.
 * Reasons supplied by coverage authors are not included in diagnostics.
 */
export function compareRoundtrip<T, U = T>(
  read: T,
  block: U,
  coverage: Coverage<NoInfer<T>, NoInfer<U>>,
): RoundtripMismatch[] {
  const mismatches: RoundtripMismatch[] = [];
  visit(read, block, coverage as RuntimeCoverage, []);
  return mismatches;

  function visit(
    expected: unknown,
    actual: unknown,
    current: RuntimeCoverage,
    path: (string | number)[],
  ): void {
    const fail = (reason: RoundtripMismatch["reason"]) => {
      mismatches.push({ path, reason });
    };

    if (current.type === "lazy") {
      visit(expected, actual, current.get(), path);
      return;
    }
    if (current.type === "ignore") return;
    if (current.type === "notHandled") {
      if (expected != null || actual != null) fail("unsupported");
      return;
    }
    if (current.type === "compareWith") {
      if (!current.compare(expected, actual)) fail("valueMismatch");
      return;
    }
    if (current.type === "enum") {
      const values = new Set([expected, actual]);
      let ignored = false;
      for (const value of values) {
        if (value == null) continue;
        if (
          typeof value !== "string" ||
          !Object.hasOwn(current.values, value)
        ) {
          fail("uncovered");
          return;
        }
        const policy = current.values[value];
        if (policy.type === "notHandled") {
          fail("unsupported");
          return;
        }
        if (policy.type === "ignore") ignored = true;
      }
      if (ignored) return;
    }
    if (expected == null || actual == null) {
      if (expected !== actual) {
        fail(
          expected === undefined
            ? "extra"
            : actual === undefined
              ? "missing"
              : "valueMismatch",
        );
      }
      return;
    }
    switch (current.type) {
      case "compare":
      case "enum":
        if (expected !== actual) fail("valueMismatch");
        return;
      case "array": {
        if (!Array.isArray(expected) || !Array.isArray(actual)) {
          fail("valueMismatch");
          return;
        }
        for (let i = 0; i < Math.max(expected.length, actual.length); i++) {
          if (i >= expected.length || i >= actual.length) {
            mismatches.push({
              path: [...path, i],
              reason: i >= expected.length ? "extra" : "missing",
            });
          } else {
            visit(expected[i], actual[i], current.element, [...path, i]);
          }
        }
        return;
      }
      case "object":
      case "map": {
        if (!isObject(expected) || !isObject(actual)) {
          fail("valueMismatch");
          return;
        }
        const keys = new Set([
          ...Object.keys(expected),
          ...Object.keys(actual),
        ]);
        if (current.type === "object") {
          // Include absent fields: compareWith may provide defaults for missing data.
          for (const key of Object.keys(current.fields)) keys.add(key);
        }
        for (const key of keys) {
          const childPath = [...path, key];
          if (
            current.type === "object" &&
            !Object.hasOwn(current.fields, key)
          ) {
            mismatches.push({ path: childPath, reason: "uncovered" });
            continue;
          }
          const child =
            current.type === "object" ? current.fields[key] : current.value;
          visit(
            Object.hasOwn(expected, key) ? expected[key] : undefined,
            Object.hasOwn(actual, key) ? actual[key] : undefined,
            child,
            childPath,
          );
        }
      }
    }
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value != null && !Array.isArray(value);
}
