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

import type { ObjectTypeDefinition, PrimaryKeyType } from "@osdk/api";
import {
  __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory,
  type EditHistoryEntry,
} from "@osdk/api/unstable";
import React from "react";

import { OsdkContext } from "./OsdkContext.js";

/** @experimental */
export interface UseObjectEditHistoryOptions {
  /**
   * Enable or disable the query. When `false`, nothing is fetched.
   *
   * @default true
   */
  enabled?: boolean;

  /**
   * The preferred number of edits per page. The server may return fewer.
   */
  pageSize?: number;
}

/** @experimental */
export interface UseObjectEditHistoryResult {
  /** Every edit loaded so far, newest first. */
  edits: readonly EditHistoryEntry[];

  /** True while the first page loads or the history reloads. */
  isLoading: boolean;

  /** Why the first page or the last refetch failed. */
  error: Error | undefined;

  /** True when older edits are available. */
  hasNextPage: boolean;

  /** Load the next page of older edits. Does nothing while a page is loading. */
  fetchNextPage: () => void;

  /** True while the next page loads. */
  isFetchingNextPage: boolean;

  /** Why the last attempt to load the next page failed. */
  fetchNextPageError: Error | undefined;

  /**
   * Reload the history from the first page. Loaded edits stay visible until the
   * new first page arrives.
   */
  refetch: () => void;
}

interface State {
  edits: readonly EditHistoryEntry[];
  nextPageToken: string | undefined;
  isLoading: boolean;
  error: Error | undefined;
  isFetchingNextPage: boolean;
  fetchNextPageError: Error | undefined;
}

type Action =
  | { type: "reset" }
  | { type: "firstPageStarted" }
  | {
      type: "firstPageLoaded";
      edits: readonly EditHistoryEntry[];
      nextPageToken: string | undefined;
    }
  | { type: "firstPageFailed"; error: Error }
  | { type: "nextPageStarted" }
  | {
      type: "nextPageLoaded";
      edits: readonly EditHistoryEntry[];
      nextPageToken: string | undefined;
    }
  | { type: "nextPageFailed"; error: Error };

const EMPTY_EDITS: readonly EditHistoryEntry[] = [];

const INITIAL_STATE: State = {
  edits: EMPTY_EDITS,
  nextPageToken: undefined,
  isLoading: false,
  error: undefined,
  isFetchingNextPage: false,
  fetchNextPageError: undefined,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "reset":
      return INITIAL_STATE;
    case "firstPageStarted":
      // Keep the loaded edits so a refetch doesn't blank the list.
      return {
        ...state,
        isLoading: true,
        error: undefined,
        isFetchingNextPage: false,
        fetchNextPageError: undefined,
      };
    case "firstPageLoaded":
      return {
        ...INITIAL_STATE,
        edits: action.edits,
        nextPageToken: action.nextPageToken,
      };
    case "firstPageFailed":
      return { ...state, isLoading: false, error: action.error };
    case "nextPageStarted":
      return {
        ...state,
        isFetchingNextPage: true,
        fetchNextPageError: undefined,
      };
    case "nextPageLoaded":
      return {
        ...state,
        edits: [...state.edits, ...action.edits],
        nextPageToken: action.nextPageToken,
        isFetchingNextPage: false,
      };
    case "nextPageFailed":
      return {
        ...state,
        isFetchingNextPage: false,
        fetchNextPageError: action.error,
      };
  }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Loads the action edits made to a single object, newest first, one page at a
 * time.
 *
 * @param objectType The object's type.
 * @param primaryKey The object's primary key.
 * @param options Options to control the query.
 * @experimental
 */
export function useObjectEditHistory<Q extends ObjectTypeDefinition>(
  objectType: Q,
  primaryKey: PrimaryKeyType<Q>,
  { enabled = true, pageSize }: UseObjectEditHistoryOptions = {},
): UseObjectEditHistoryResult {
  const { client } = React.useContext(OsdkContext);
  // Start in the loading state so the first render doesn't look like an empty
  // history before the request begins.
  const [state, dispatch] = React.useReducer(
    reducer,
    enabled,
    (isEnabled): State => ({ ...INITIAL_STATE, isLoading: isEnabled }),
  );

  // Responses from an older request (a previous object, or a superseded
  // refetch) are ignored by comparing against the latest generation.
  const generationRef = React.useRef(0);
  // Generated definitions are usually module constants, but key the request on
  // the API name so an inline definition doesn't refetch every render.
  const objectTypeRef = React.useRef(objectType);
  objectTypeRef.current = objectType;
  const objectTypeApiName = objectType.apiName;

  const fetchPage = React.useCallback(
    (pageToken: string | undefined) =>
      client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory,
      ).getEditsHistory(objectTypeRef.current, primaryKey, {
        pageSize,
        pageToken,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the API name
    [client, objectTypeApiName, primaryKey, pageSize],
  );

  const loadFirstPage = React.useCallback(() => {
    const generation = ++generationRef.current;
    dispatch({ type: "firstPageStarted" });
    fetchPage(undefined)
      .then((page) => {
        if (generation === generationRef.current) {
          dispatch({
            type: "firstPageLoaded",
            edits: page.data,
            nextPageToken: page.nextPageToken,
          });
        }
      })
      .catch((error: unknown) => {
        if (generation === generationRef.current) {
          dispatch({ type: "firstPageFailed", error: toError(error) });
        }
      });
  }, [fetchPage]);

  React.useEffect(() => {
    // A different object or page size starts from an empty history.
    dispatch({ type: "reset" });
    if (enabled) {
      loadFirstPage();
    }
    return () => {
      generationRef.current++;
    };
  }, [enabled, loadFirstPage]);

  const { nextPageToken, isLoading, isFetchingNextPage } = state;

  const fetchNextPage = React.useCallback(() => {
    if (
      !enabled ||
      nextPageToken === undefined ||
      isLoading ||
      isFetchingNextPage
    ) {
      return;
    }
    const generation = generationRef.current;
    dispatch({ type: "nextPageStarted" });
    fetchPage(nextPageToken)
      .then((page) => {
        if (generation === generationRef.current) {
          dispatch({
            type: "nextPageLoaded",
            edits: page.data,
            nextPageToken: page.nextPageToken,
          });
        }
      })
      .catch((error: unknown) => {
        if (generation === generationRef.current) {
          dispatch({ type: "nextPageFailed", error: toError(error) });
        }
      });
  }, [enabled, fetchPage, nextPageToken, isLoading, isFetchingNextPage]);

  const refetch = React.useCallback(() => {
    if (enabled) {
      loadFirstPage();
    }
  }, [enabled, loadFirstPage]);

  return React.useMemo(
    () => ({
      edits: state.edits,
      isLoading: state.isLoading,
      error: state.error,
      hasNextPage: state.nextPageToken !== undefined,
      fetchNextPage,
      isFetchingNextPage: state.isFetchingNextPage,
      fetchNextPageError: state.fetchNextPageError,
      refetch,
    }),
    [state, fetchNextPage, refetch],
  );
}
