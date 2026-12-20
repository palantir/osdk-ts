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

import {
  CBAC_PAGES_PER_LOAD,
  CBAC_PAGE_SIZE,
} from "./utils/cbacPickerUtils.js";

export interface UseCbacCategoriesOptions {
  includeDeleted?: boolean;
}

/** Loads CBAC marking categories `CBAC_PAGES_PER_LOAD` pages at a time. */
export function useCbacCategories({
  includeDeleted,
}: UseCbacCategoriesOptions = {}): ReturnType<typeof useMarkingCategories> {
  return useMarkingCategories({
    includeDeleted,
    markingType: "CBAC",
    pageSize: CBAC_PAGE_SIZE,
    pagesPerFetch: CBAC_PAGES_PER_LOAD,
  });
}
