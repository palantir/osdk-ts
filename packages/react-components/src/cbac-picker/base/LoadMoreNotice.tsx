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

import classnames from "classnames";
import React from "react";

import { ActionButton } from "../../base-components/action-button/ActionButton.js";

import styles from "./LoadMoreNotice.module.css";

export interface LoadMoreNoticeProps {
  hasMoreMarkings: boolean;
  hasMoreCategories: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  className?: string;
}

export function LoadMoreNotice({
  hasMoreMarkings,
  hasMoreCategories,
  isLoading,
  onLoadMore,
  className,
}: LoadMoreNoticeProps): React.ReactElement {
  return (
    <div className={classnames(styles.loadMoreNotice, className)}>
      <span className={styles.message}>
        {getLoadMoreMessage(hasMoreMarkings, hasMoreCategories)}
      </span>
      <ActionButton
        variant="primary"
        appearance="minimal"
        className={styles.button}
        onClick={onLoadMore}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? "Loading…" : "Load more"}
      </ActionButton>
    </div>
  );
}

function getLoadMoreMessage(
  hasMoreMarkings: boolean,
  hasMoreCategories: boolean,
): string {
  if (hasMoreMarkings && hasMoreCategories) {
    return "Not all markings and categories are loaded.";
  }
  return hasMoreCategories
    ? "Not all categories are loaded."
    : "Not all markings are loaded.";
}
