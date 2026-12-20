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

import { useMarkingCategories } from "@osdk/react/platform-apis";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCbacCategories } from "../useCbacCategories.js";

vi.mock("@osdk/react/platform-apis", () => ({ useMarkingCategories: vi.fn() }));

describe("useCbacCategories", () => {
  it("requests CBAC categories 5 pages of 100 at a time", () => {
    renderHook(() => useCbacCategories({ includeDeleted: false }));

    expect(useMarkingCategories).toHaveBeenLastCalledWith({
      includeDeleted: false,
      markingType: "CBAC",
      pageSize: 100,
      pagesPerFetch: 5,
    });
  });
});
