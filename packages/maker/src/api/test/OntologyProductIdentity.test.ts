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

import { describe, expect, it } from "vitest";

import { resolveOntologyProductIdentity } from "../OntologyProductIdentity.js";

describe("resolveOntologyProductIdentity", () => {
  it.each([
    [{}, "com.example", "com.example"],
    [{ packageName: "legacy" }, "legacy", "com.example"],
    [{ mavenCoordinate: "group:artifact" }, "group.artifact", "group:artifact"],
    [
      { packageName: "group:artifact", mavenCoordinate: "group:artifact" },
      "group.artifact",
      "group:artifact",
    ],
    [
      { packageName: "legacy", mavenCoordinate: "group:artifact" },
      "legacy",
      "group:artifact",
    ],
  ])("resolves product identity %j", (options, packageName, dependencyKey) => {
    expect(
      resolveOntologyProductIdentity({
        apiNamespace: "com.example.",
        ...options,
      }),
    ).toEqual({
      apiNamespace: "com.example",
      packageName,
      dependencyKey,
    });
  });

  it.each(["", "com.example"])(
    "accepts namespace %j without a trailing dot",
    (apiNamespace) => {
      expect(
        resolveOntologyProductIdentity({ apiNamespace }).apiNamespace,
      ).toBe(apiNamespace);
    },
  );

  it.each([
    { packageName: "" },
    { packageName: "   " },
    { mavenCoordinate: "not-a-coordinate" },
    { mavenCoordinate: "group:artifact:version" },
    { mavenCoordinate: ":artifact" },
    { mavenCoordinate: "group:" },
    { mavenCoordinate: "group: artifact" },
  ])("rejects invalid product identity %j", (options) => {
    expect(() =>
      resolveOntologyProductIdentity({
        apiNamespace: "com.example",
        ...options,
      }),
    ).toThrow();
  });
});
