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

import type { Client } from "@osdk/client";
import type { MarkingCategory, MarkingType } from "@osdk/foundry.admin";
import { MarkingCategories } from "@osdk/foundry.admin";

import { fetchPages } from "../../../utils/fetchPages.js";
import { usePagedPlatformQuery } from "../../../utils/usePagedPlatformQuery.js";

export interface UseMarkingCategoriesOptions {
  /**
   * Enable or disable the query.
   *
   * When `false`, the query will not automatically execute.
   *
   * This is useful for:
   * - Lazy/on-demand queries that should wait for user interaction
   * - Dependent queries that need data from another query first
   * - Conditional queries based on component state
   *
   * @default true
   */
  enabled?: boolean;

  /**
   * Whether to include deleted marking categories in the results.
   *
   * @default true
   */
  includeDeleted?: boolean;

  /**
   * Filter marking categories by type. When omitted, returns all marking types.
   *
   * @default undefined
   */
  markingType?: MarkingType;

  /**
   * Results per page. The server maximum is 100. When omitted, the server
   * picks the page size.
   */
  pageSize?: number;

  /**
   * Pages to request on each load: the first load, `refetch`, and each
   * `fetchMore`. The pages are requested one after another and appear
   * together. If one fails, `error` is set and the next `fetchMore` requests
   * that load again from its first page.
   *
   * @default 1
   */
  pagesPerFetch?: number;
}

export interface UseMarkingCategoriesResult {
  /** The marking categories loaded so far. Holds the first page until `fetchMore` is called. */
  categories: MarkingCategory[] | undefined;
  isLoading: boolean;

  error: Error | undefined;

  refetch: () => void;

  /** Whether the server has more pages after the ones loaded so far. */
  hasMore: boolean;

  /**
   * Loads the next page and appends it. Undefined when there is no next page.
   */
  fetchMore: (() => Promise<void>) | undefined;
}

/**
 * Lists marking categories one page at a time; call `fetchMore` for the next page.
 *
 * `MarkingCategories.list` returns each category's `markings` empty. To find a
 * category's markings, join on `marking.categoryId` from `useMarkings`.
 * @param options Options to control the query.
 */
export function useMarkingCategories({
  enabled = true,
  includeDeleted = true,
  markingType,
  pageSize,
  pagesPerFetch = 1,
}: UseMarkingCategoriesOptions = {}): UseMarkingCategoriesResult {
  const query = usePagedPlatformQuery({
    queryName: "marking-categories",
    enabled,
    params: { includeDeleted, markingType, pageSize, pagesPerFetch },
    fetchPage: listMarkingCategoriesPage,
  });

  return {
    categories: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    hasMore: query.hasMore,
    fetchMore: query.fetchMore,
  };
}

function listMarkingCategoriesPage(
  client: Client,
  params: {
    includeDeleted: boolean;
    markingType: MarkingType | undefined;
    pageSize: number | undefined;
    pagesPerFetch: number;
  },
  pageToken: string | undefined,
) {
  const { pagesPerFetch, ...listParams } = params;
  return fetchPages(
    pagesPerFetch,
    (token) =>
      MarkingCategories.list(client, { ...listParams, pageToken: token }),
    pageToken,
  );
}
