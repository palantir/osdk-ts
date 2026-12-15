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

import { Refresh, Spin } from "@blueprintjs/icons";
import React from "react";

import { ActionButton } from "../../base-components/action-button/ActionButton.js";

import styles from "../BaseObjectEditHistory.module.css";

interface EditHistoryFooterProps {
  isLoading: boolean;
  error: Error | undefined;
  onRetry: (() => void) | undefined;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPageError: Error | undefined;
  fetchNextPage: (() => void) | undefined;
}

/**
 * Status line under a non-empty event list. Shows, in priority order:
 * loading, a retryable failure, a button for older edits, or the end of
 * the history.
 */
export const EditHistoryFooter: React.NamedExoticComponent<EditHistoryFooterProps> =
  React.memo(function EditHistoryFooterFn({
    isLoading,
    error,
    onRetry,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPageError,
    fetchNextPage,
  }: EditHistoryFooterProps): React.ReactElement {
    let content: React.ReactNode;
    if (isLoading || isFetchingNextPage) {
      content = (
        <span className={styles.footerStatus} role="status">
          <Spin size={16} className={styles.spinnerIcon} />
          {isFetchingNextPage ? "Loading older edits…" : "Refreshing…"}
        </span>
      );
    } else if (error != null || fetchNextPageError != null) {
      const retry = error != null ? onRetry : fetchNextPage;
      const message =
        error != null
          ? "Couldn’t refresh edit history."
          : "Couldn’t load older edits.";
      content = (
        <span role="alert" className={styles.footerAlert}>
          {retry != null ? (
            <ActionButton
              appearance="minimal"
              className={styles.retryButton}
              onClick={retry}
            >
              <Refresh size={14} />
              {message} Retry
            </ActionButton>
          ) : (
            message
          )}
        </span>
      );
    } else if (hasNextPage && fetchNextPage != null) {
      content = (
        <ActionButton className={styles.loadMoreButton} onClick={fetchNextPage}>
          Load older edits
        </ActionButton>
      );
    } else {
      content = (
        <span className={styles.footerStatus} role="status">
          Beginning of history
        </span>
      );
    }

    return <footer className={styles.footer}>{content}</footer>;
  });
