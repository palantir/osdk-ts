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

import type { OntologyRidGenerator } from "../../util/generateRid.js";
import { extractAllowedValues } from "./convertActionHelpers.js";

const ridGenerator = {} as OntologyRidGenerator;

describe("extractAllowedValues", () => {
  it("maps configuration-free types to their unconstrained variant", () => {
    expect(extractAllowedValues({ type: "boolean" }, ridGenerator)).toEqual({
      type: "boolean",
      boolean: { type: "boolean", boolean: {} },
    });
  });

  it("throws on unknown allowed values type", () => {
    expect(() =>
      extractAllowedValues(
        { type: "string" } as unknown as Parameters<
          typeof extractAllowedValues
        >[0],
        ridGenerator,
      ),
    ).toThrow("Unknown allowed values type: string");
  });
});
