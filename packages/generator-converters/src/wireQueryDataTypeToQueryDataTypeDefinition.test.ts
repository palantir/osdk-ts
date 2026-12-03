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

import type { QueryDataType } from "@osdk/foundry.ontologies";
import { describe, expect, it } from "vitest";
import { wireQueryDataTypeToQueryDataTypeDefinition } from "./wireQueryDataTypeToQueryDataTypeDefinition.js";

describe("wireQueryDataTypeToQueryDataTypeDefinition", () => {
  const unsupportedTypes: QueryDataType[] = [
    { type: "binary" },
    { type: "marking" },
    { type: "user" },
    { type: "group" },
    { type: "principal" },
    { type: "vector", dimension: 3, elementType: { type: "double" } },
    { type: "range", subType: { type: "double" } },
  ];

  it.each(unsupportedTypes)("keeps $type queries unsupported", (dataType) => {
    expect(() => wireQueryDataTypeToQueryDataTypeDefinition(dataType))
      .toThrow(`unsupported QueryDataType.type: ${dataType.type}`);
    expect(() =>
      wireQueryDataTypeToQueryDataTypeDefinition({
        type: "array",
        subType: dataType,
      })
    ).toThrow(`unsupported QueryDataType.type: ${dataType.type}`);
  });
});
