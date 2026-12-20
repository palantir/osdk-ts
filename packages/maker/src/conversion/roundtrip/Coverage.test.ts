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

import { it } from "vitest";

import { Coverage } from "./Coverage.js";

interface Property {
  name: string;
  precision?: number;
}

const propertyCoverage = Coverage.object<Property>({
  name: Coverage.compare,
  precision: Coverage.compare,
});

// These assertions run under tsc, not Vitest's transpilation-only test runner.
it("requires exhaustive coverage at compile time", () => {
  // @ts-expect-error Optional fields still require a classification.
  Coverage.object<Property>({ name: Coverage.compare });
  Coverage.object<Property>({
    name: Coverage.compare,
    precision: Coverage.compare,
    // @ts-expect-error Unknown fields are not schema coverage.
    extra: Coverage.compare,
  });
  Coverage.object<{ metadata: Property }>({
    // @ts-expect-error Whole-object comparison would hide nested schema additions.
    metadata: Coverage.compare,
  });
  // @ts-expect-error New enum values require an explicit classification.
  Coverage.enumValues<"A" | "B">({ A: Coverage.compare });
  Coverage.object<{ status: "A" | "B" }>({
    // @ts-expect-error Finite enums require exhaustive value coverage.
    status: Coverage.compare,
  });
  // @ts-expect-error Every union payload, not just common fields, must be covered.
  Coverage.object<{ type: "a"; a: string } | { type: "b"; b: number }>({
    type: Coverage.enumValues<"a" | "b">({
      a: Coverage.compare,
      b: Coverage.compare,
    }),
    a: Coverage.compare,
  });
  Coverage.object<{ value: number }, { value?: number }>({
    // @ts-expect-error Required/optional differences require an explicit comparison.
    value: Coverage.compare,
  });
  Coverage.object<{ value: Property }, { value?: Property }>({
    // @ts-expect-error Optionality differences also require explicit handling for objects.
    value: propertyCoverage,
  });
  Coverage.object<{ value: string[] }, { value?: string[] }>({
    // @ts-expect-error Optionality differences also require explicit handling for arrays.
    value: Coverage.array<string>(Coverage.compare),
  });
  Coverage.object<{ value: string }, { value: number }>({
    // @ts-expect-error Type differences require an explicit comparison.
    value: Coverage.compare,
  });
  Coverage.object<{ value: string }>({
    // @ts-expect-error Custom comparators must accept the schema's field type.
    value: Coverage.compareWith<number>((read, block) => read === block),
  });
  // @ts-expect-error Block-only fields also require classification.
  Coverage.object<{ value: number }, { value: number; added: string }>({
    value: Coverage.compare,
  });
});
