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
import type { Observer } from "@osdk/client/observable";
import React from "react";

import {
  devToolsMetadata,
  makeExternalStore,
} from "../new/makeExternalStore.js";
import { OsdkContext } from "../new/OsdkContext.js";

interface Page<T> {
  data: readonly T[];
  nextPageToken?: string;
}

/** Request inputs: flat, JSON-serializable values so they can be compared by value. */
type PagedQueryParams = Readonly<
  Record<string, string | number | boolean | undefined>
>;

export interface UsePagedPlatformQueryOptions<P extends PagedQueryParams, T> {
  queryName: string;
  /** @default true */
  enabled?: boolean;
  /**
   * Request inputs. Loaded pages are discarded only when these values change,
   * compared by their JSON serialization.
   */
  params: P;
  /**
   * Fetches one page for `params`. `pageToken` is undefined for the first page.
   *
   * Must keep the same identity across renders, so pass a module-level
   * function rather than an inline one. Each new function creates a new store.
   * If the new function arrives on a re-render caused by the store's own
   * update, the hook never subscribes to the new store and stays loading with
   * no data. If it arrives on a parent re-render, the hook loads the first page
   * again and drops the pages loaded by `fetchMore`.
   */
  fetchPage: (
    client: Client,
    params: P,
    pageToken: string | undefined,
  ) => Promise<Page<T>>;
}

export interface PagedQueryResult<T> {
  /** All pages loaded so far, or undefined until the first page arrives. */
  data: T[] | undefined;
  /** True while the first page is loading, or while `fetchMore` is in flight. */
  isLoading: boolean;
  error: Error | undefined;
  hasMore: boolean;
  /** Loads the next page. Undefined when there is no next page. */
  fetchMore: (() => Promise<void>) | undefined;
  /** Discards loaded pages and loads the first page again. */
  refetch: () => void;
}

interface PagedPayload<T> {
  readonly data: T[] | undefined;
  readonly nextPageToken: string | undefined;
  readonly isFetching: boolean;
  readonly error: Error | undefined;
}

export function usePagedPlatformQuery<P extends PagedQueryParams, T>({
  queryName,
  enabled = true,
  params,
  fetchPage,
}: UsePagedPlatformQueryOptions<P, T>): PagedQueryResult<T> {
  const { client } = React.useContext(OsdkContext);
  const stableParams = React.useMemo(() => params, [JSON.stringify(params)]);

  const store = React.useMemo(
    () =>
      createPagedStore<T>(
        queryName,
        (pageToken) => fetchPage(client, stableParams, pageToken),
        enabled,
      ),
    // fetchPage must keep its identity; see UsePagedPlatformQueryOptions.fetchPage.
    [client, enabled, queryName, stableParams, fetchPage],
  );

  const payload = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapShot,
  );
  const hasMore = payload?.nextPageToken != null;

  return {
    data: payload?.data,
    isLoading: enabled && (payload?.isFetching ?? true),
    error: payload?.error,
    hasMore,
    fetchMore: hasMore ? store.fetchMore : undefined,
    refetch: store.refetch,
  };
}

function createPagedStore<T>(
  queryName: string,
  fetchPage: (pageToken: string | undefined) => Promise<Page<T>>,
  enabled: boolean,
) {
  let observer: Observer<PagedPayload<T> | undefined> | undefined;
  let state: PagedPayload<T> | undefined;
  let generation = 0;
  let inFlight: Promise<void> | undefined;

  const publish = (next: PagedPayload<T>): void => {
    state = next;
    observer?.next(next);
  };

  const settle = (requestGeneration: number, next: PagedPayload<T>): void => {
    if (requestGeneration !== generation) {
      return;
    }
    inFlight = undefined;
    publish(next);
  };

  const loadPage = (pageToken: string | undefined): Promise<void> => {
    const requestGeneration = generation;
    // Pages already loaded: this load appends to them, or keeps them if it
    // fails. None when it loads the first page.
    const keptPages = pageToken == null ? undefined : state;
    publish({
      data: keptPages?.data,
      nextPageToken: keptPages?.nextPageToken,
      isFetching: true,
      error: keptPages?.error,
    });
    inFlight = fetchPage(pageToken).then(
      (page) =>
        settle(requestGeneration, {
          data: [...(keptPages?.data ?? []), ...page.data],
          nextPageToken: page.nextPageToken,
          isFetching: false,
          error: undefined,
        }),
      (error: unknown) =>
        settle(requestGeneration, {
          data: keptPages?.data,
          nextPageToken: keptPages?.nextPageToken,
          isFetching: false,
          error:
            error instanceof Error
              ? error
              : new Error(`Failed to query platform API: ${queryName}`, {
                  cause: error,
                }),
        }),
    );
    return inFlight;
  };

  const fetchMore = (): Promise<void> => {
    if (inFlight != null) {
      return inFlight;
    }
    const nextPageToken = state?.nextPageToken;
    return nextPageToken == null ? Promise.resolve() : loadPage(nextPageToken);
  };

  const refetch = (): void => {
    if (!enabled) {
      return;
    }
    generation += 1;
    inFlight = undefined;
    void loadPage(undefined);
  };

  const store = makeExternalStore<PagedPayload<T>>(
    (nextObserver) => {
      observer = nextObserver;
      if (state != null) {
        nextObserver.next(state);
      } else if (enabled) {
        void loadPage(undefined);
      }
      return {
        unsubscribe: () => {
          observer = undefined;
        },
      };
    },
    devToolsMetadata({
      hookType: "usePagedPlatformQuery",
      objectType: queryName,
    }),
  );
  // Assign onto the store so the memoized value keeps its devtools metadata.
  return Object.assign(store, { fetchMore, refetch });
}
