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

import { Error as ErrorIcon, History } from "@blueprintjs/icons";
import classNames from "classnames";
import React from "react";

import { ActionButton } from "../base-components/action-button/ActionButton.js";
import { DateSeparator } from "./components/DateSeparator.js";
import { EditHistoryFooter } from "./components/EditHistoryFooter.js";
import { EditHistoryHeader } from "./components/EditHistoryHeader.js";
import { EditHistoryNonIdealState } from "./components/EditHistoryNonIdealState.js";
import { EditHistorySkeleton } from "./components/EditHistorySkeleton.js";
import { ObjectEditEventListItem } from "./components/ObjectEditEventListItem.js";
import { useBaseObjectEditHistoryState } from "./hooks/useBaseObjectEditHistoryState.js";
import type {
  ObjectEditEvent,
  ObjectTypeIcon,
  RenderEditHistoryActor,
  RenderEditHistoryPropertyValue,
} from "./ObjectEditHistoryApi.js";

import styles from "./BaseObjectEditHistory.module.css";

export interface BaseObjectEditHistoryProps {
  /**
   * Edits to display. They are shown newest first and grouped by day,
   * whatever order they are passed in.
   */
  events: readonly ObjectEditEvent[];

  /**
   * Name of the object whose history is shown, displayed under the title.
   */
  objectDisplayName?: string;

  /** Display name of the object's type, shown with the object's name on hover. */
  objectTypeDisplayName?: string;

  /**
   * Icon of the object's type, shown on each edit.
   *
   * @default A generic edit icon
   */
  objectTypeIcon?: ObjectTypeIcon;

  /**
   * Whether the history is loading for the first time or being refreshed.
   *
   * @default false
   */
  isLoading?: boolean;

  /**
   * Error from loading or refreshing the history. Events already passed in
   * stay visible, with a retryable error under them.
   */
  error?: Error;

  /**
   * Called when the user retries after `error`. The Retry button is hidden
   * when omitted.
   */
  onRetry?: () => void;

  /**
   * Called when the user asks to reload the history. Any expanded event is
   * collapsed first. The Refresh button is hidden when omitted.
   */
  onRefresh?: () => void;

  /**
   * Whether older edits are available to load.
   *
   * @default false
   */
  hasNextPage?: boolean;

  /**
   * Whether older edits are being loaded.
   *
   * @default false
   */
  isFetchingNextPage?: boolean;

  /**
   * Error from loading older edits. Events already loaded stay visible and
   * the user can retry.
   */
  fetchNextPageError?: Error;

  /**
   * Loads the next page of older edits. Also called when the user retries
   * after `fetchNextPageError`.
   */
  fetchNextPage?: () => void;

  /**
   * Uncontrolled mode. The event whose property changes are shown when the
   * component mounts. Only one event is expanded at a time, and the
   * component owns the expansion state after mount.
   *
   * @default undefined (all events collapsed)
   */
  defaultExpandedEventId?: string;

  /**
   * Renders the user who made each edit.
   *
   * @default The user's display name, or their ID when there is none
   */
  renderActor?: RenderEditHistoryActor;

  /**
   * Renders individual property values. Return `undefined` to fall back to
   * the default rendering for a value.
   *
   * @default Plain text, with descriptive placeholders for unavailable,
   * unset, and empty-text values
   */
  renderPropertyValue?: RenderEditHistoryPropertyValue;

  /** CSS class for the root element. */
  className?: string;
}

export function BaseObjectEditHistory({
  events,
  objectDisplayName,
  objectTypeDisplayName,
  objectTypeIcon,
  isLoading = false,
  error,
  onRetry,
  onRefresh,
  hasNextPage = false,
  isFetchingNextPage = false,
  fetchNextPageError,
  fetchNextPage,
  defaultExpandedEventId,
  renderActor,
  renderPropertyValue,
  className,
}: BaseObjectEditHistoryProps): React.ReactElement {
  const { dayGroups, expandedEventId, setEventExpanded, refresh } =
    useBaseObjectEditHistoryState({
      events,
      defaultExpandedEventId,
      onRefresh,
    });

  const isBusy = isLoading || isFetchingNextPage;
  const isEmpty = events.length === 0;
  const emptyStateError = error ?? fetchNextPageError;

  // Loaded events always render; the alternatives below only replace the
  // list while there is nothing to show.
  let body: React.ReactNode;
  if (isEmpty && isLoading) {
    body = <EditHistorySkeleton />;
  } else if (isEmpty && emptyStateError != null) {
    const retry = error != null ? onRetry : fetchNextPage;
    body = (
      <EditHistoryNonIdealState
        icon={ErrorIcon}
        title="Couldn’t load edit history."
        role="alert"
        isError={true}
        action={
          retry != null && <ActionButton onClick={retry}>Retry</ActionButton>
        }
      />
    );
  } else if (isEmpty && !hasNextPage && !isFetchingNextPage) {
    body = (
      <EditHistoryNonIdealState
        icon={History}
        title="No recorded edits"
        role="status"
      />
    );
  } else {
    body = (
      <>
        <div className={styles.eventList}>
          {dayGroups.map((group) => (
            <React.Fragment key={group.key}>
              <DateSeparator label={group.label} />
              {group.events.map((event) => (
                <ObjectEditEventListItem
                  key={event.id}
                  event={event}
                  objectDisplayName={objectDisplayName}
                  objectTypeDisplayName={objectTypeDisplayName}
                  objectTypeIcon={objectTypeIcon}
                  isExpanded={expandedEventId === event.id}
                  onExpandedChange={setEventExpanded}
                  renderActor={renderActor}
                  renderPropertyValue={renderPropertyValue}
                />
              ))}
            </React.Fragment>
          ))}
        </div>
        <EditHistoryFooter
          isLoading={isLoading}
          error={error}
          onRetry={onRetry}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          fetchNextPageError={fetchNextPageError}
          fetchNextPage={fetchNextPage}
        />
      </>
    );
  }

  return (
    <section
      className={classNames(styles.root, className)}
      aria-label="Object edit history"
    >
      <EditHistoryHeader
        objectDisplayName={objectDisplayName}
        isBusy={isBusy}
        onRefresh={onRefresh != null ? refresh : undefined}
      />
      <div className={styles.feed} aria-busy={isBusy}>
        {body}
      </div>
    </section>
  );
}
