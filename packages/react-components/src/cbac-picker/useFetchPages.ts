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

import React from "react";

export interface PagedListResult {
  data: readonly unknown[] | undefined;
  isLoading: boolean;
  error: Error | undefined;
  hasMore: boolean;
  fetchMore: (() => Promise<void>) | undefined;
}

export interface UseFetchPagesOptions {
  /** Pages to fetch automatically at first, and again on each `loadMore`. */
  pagesPerLoad: number;
}

export interface UseFetchPagesResult {
  /** True while the first pages are loading. */
  isLoading: boolean;
  /** True while pages the user asked for with `loadMore` are loading. */
  isLoadingMore: boolean;
  /** True when the server has more pages and the first ones have loaded. */
  hasMore: boolean;
  /** Loads `pagesPerLoad` more pages. Also retries the failed page after an error. */
  loadMore: () => void;
}

/**
 * Keeps calling `fetchMore` until `pagesPerLoad` pages are fetched, then waits
 * for `loadMore`. Stops after an error so a failing endpoint isn't requested
 * in a loop.
 */
export function useFetchPages(
  { data, isLoading, error, hasMore, fetchMore }: PagedListResult,
  { pagesPerLoad }: UseFetchPagesOptions,
): UseFetchPagesResult {
  // The first page is requested by the query itself.
  const [pagesFetched, setPagesFetched] = React.useState(1);
  const [targetPages, setTargetPages] = React.useState(pagesPerLoad);
  // A refetch discards the loaded pages, so start again from the first page.
  if (data == null && (pagesFetched !== 1 || targetPages !== pagesPerLoad)) {
    setPagesFetched(1);
    setTargetPages(pagesPerLoad);
  }

  const wantsMore = hasMore && error == null && pagesFetched < targetPages;

  React.useEffect(() => {
    if (!isLoading && wantsMore && fetchMore != null) {
      setPagesFetched((count) => count + 1);
      void fetchMore();
    }
  }, [isLoading, wantsMore, fetchMore]);

  const loadMore = React.useCallback(() => {
    setTargetPages((target) => Math.max(target, pagesFetched) + pagesPerLoad);
    // Retry the failed page; it was already counted when first requested.
    if (error != null && hasMore) {
      void fetchMore?.();
    }
  }, [pagesFetched, pagesPerLoad, error, hasMore, fetchMore]);

  const loadInProgress = isLoading || wantsMore;
  const isFirstLoad = targetPages <= pagesPerLoad;
  const isLoadingFirstPages = loadInProgress && isFirstLoad;

  return {
    isLoading: isLoadingFirstPages,
    isLoadingMore: loadInProgress && !isFirstLoad,
    hasMore: hasMore && !isLoadingFirstPages,
    loadMore,
  };
}
