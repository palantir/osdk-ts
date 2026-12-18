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

import {
  BaseObjectEditHistory,
  type ObjectEditEvent,
} from "@osdk/react-components/experimental/object-edit-history";
import { OsdkThemeProvider } from "@osdk/react-components/experimental/theme";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  WORK_ORDER_HISTORY,
  WORK_ORDER_ICON,
  WORK_ORDER_NAME,
  WORK_ORDER_TYPE_NAME,
} from "./mockData.js";

const SIMULATED_LATENCY_MS = 600;
const DEFAULT_PAGE_SIZE = 3;

export interface ObjectEditHistoryDemoProps {
  /** Every edit the simulated server can return, newest first. */
  history?: readonly ObjectEditEvent[];
  /** Edits returned per page. */
  pageSize?: number;
  /**
   * How the first page behaves:
   * - `loaded`: already loaded on mount
   * - `loading`: never finishes loading
   * - `error`: fails until the user retries
   */
  initialLoad?: "loaded" | "loading" | "error";
  /** Start with the first page loaded and the next page failed; retry succeeds. */
  nextPageFailed?: boolean;
  defaultExpandedEventId?: string;
  theme?: "light" | "dark";
}

/**
 * Drives BaseObjectEditHistory from an in-memory history, simulating
 * network latency, pagination, refresh, and failures.
 */
export function ObjectEditHistoryDemo({
  history = WORK_ORDER_HISTORY,
  pageSize = DEFAULT_PAGE_SIZE,
  initialLoad = "loaded",
  nextPageFailed = false,
  defaultExpandedEventId,
  theme = "light",
}: ObjectEditHistoryDemoProps): React.ReactElement {
  const [loadedCount, setLoadedCount] = useState(
    initialLoad === "loaded" ? pageSize : 0,
  );
  const [isLoading, setIsLoading] = useState(initialLoad === "loading");
  const [error, setError] = useState<Error | undefined>(
    initialLoad === "error" ? new Error("Request failed") : undefined,
  );
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [fetchNextPageError, setFetchNextPageError] = useState<
    Error | undefined
  >(nextPageFailed ? new Error("Request failed") : undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const reload = useCallback(() => {
    setError(undefined);
    setFetchNextPageError(undefined);
    setIsLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setLoadedCount(pageSize);
      setIsLoading(false);
    }, SIMULATED_LATENCY_MS);
  }, [pageSize]);

  const fetchNextPage = useCallback(() => {
    setFetchNextPageError(undefined);
    setIsFetchingNextPage(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setIsFetchingNextPage(false);
      setLoadedCount((count) => count + pageSize);
    }, SIMULATED_LATENCY_MS);
  }, [pageSize]);

  const events = useMemo(
    () => history.slice(0, loadedCount),
    [history, loadedCount],
  );

  // Scope the theme to this story's stage rather than the whole document.
  // Wait for the element: without a target the provider themes <html>.
  const [themeTarget, setThemeTarget] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setThemeTarget} style={STAGE_STYLE}>
      {themeTarget != null && (
        <OsdkThemeProvider theme={theme} target={themeTarget}>
          <div style={PANEL_STYLE}>
            <BaseObjectEditHistory
              events={events}
              objectDisplayName={WORK_ORDER_NAME}
              objectTypeDisplayName={WORK_ORDER_TYPE_NAME}
              objectTypeIcon={WORK_ORDER_ICON}
              isLoading={isLoading}
              error={error}
              onRetry={reload}
              onRefresh={reload}
              hasNextPage={loadedCount < history.length}
              isFetchingNextPage={isFetchingNextPage}
              fetchNextPageError={fetchNextPageError}
              fetchNextPage={fetchNextPage}
              defaultExpandedEventId={defaultExpandedEventId}
            />
          </div>
        </OsdkThemeProvider>
      )}
    </div>
  );
}

const STAGE_STYLE: React.CSSProperties = {
  background: "var(--osdk-background-secondary)",
  minHeight: "100vh",
  padding: 24,
};

// Sidebar-sized panel, the typical placement for an object's edit history.
const PANEL_STYLE: React.CSSProperties = {
  border: "var(--osdk-surface-border)",
  margin: "0 auto",
  maxWidth: 420,
};
