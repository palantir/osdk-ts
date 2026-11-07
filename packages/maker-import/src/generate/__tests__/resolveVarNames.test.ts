/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import { describe, expect, it } from "vitest";

import { resolveVarNames } from "../writeImportedOntology.js";

describe("resolveVarNames", () => {
  it("returns short names when no conflicts", () => {
    expect(resolveVarNames(["com.a.Foo", "com.a.Bar"])).toEqual(["foo", "bar"]);
  });

  it("escalates to full camelCase for same-short-name conflicts", () => {
    expect(resolveVarNames(["com.a.Foo", "com.b.Foo"])).toEqual([
      "comAFoo",
      "comBFoo",
    ]);
  });

  it("adds numeric suffix when full names still conflict", () => {
    expect(resolveVarNames(["Foo", "Foo"])).toEqual(["foo", "foo1"]);
  });

  it("handles mix of conflicting and unique names", () => {
    expect(resolveVarNames(["com.a.Foo", "com.b.Foo", "com.a.Bar"])).toEqual([
      "comAFoo",
      "comBFoo",
      "bar",
    ]);
  });
});
