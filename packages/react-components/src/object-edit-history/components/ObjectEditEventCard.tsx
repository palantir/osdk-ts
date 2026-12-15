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

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "@blueprintjs/icons";
import classNames from "classnames";
import React, { useCallback, useMemo, useState } from "react";

import type {
  EditHistoryActor,
  ObjectEditEventData,
  ObjectTypeIcon,
  PropertyChange,
  RenderEditHistoryActor,
  RenderEditHistoryPropertyValue,
} from "../ObjectEditHistoryApi.js";
import { EditTimestamp } from "./EditTimestamp.js";
import { ObjectEditEventSummary } from "./ObjectEditEventSummary.js";
import { ObjectNameTag } from "./ObjectNameTag.js";
import { ObjectTypeIconTile } from "./ObjectTypeIconTile.js";
import { PropertyChangeList } from "./PropertyChangeList.js";

import styles from "./ObjectEditEventCard.module.css";

export interface ObjectEditEventCardProps {
  /** What changed. */
  eventData: ObjectEditEventData;

  /** When the edit was made, as an ISO 8601 timestamp. */
  timestamp: string;

  /** Who made the edit. */
  actor: EditHistoryActor;

  /**
   * Name of the edited object, shown in the summary. Omit when the
   * surrounding UI already names the object.
   */
  objectDisplayName?: string;

  /** Display name of the object's type, shown with the object's name on hover. */
  objectTypeDisplayName?: string;

  /**
   * Icon of the object's type.
   *
   * @default A generic edit icon
   */
  objectTypeIcon?: ObjectTypeIcon;

  /** Display name of the action that produced the edit, if known. */
  actionDisplayName?: string;

  /**
   * Controlled mode. Whether the property changes are shown. Pair with
   * `onExpandedChange` to respond to the user toggling them.
   */
  isExpanded?: boolean;

  /**
   * Uncontrolled mode. Whether the property changes are shown on mount; the
   * card owns the state afterwards. Ignored when `isExpanded` is set.
   *
   * @default false
   */
  defaultExpanded?: boolean;

  /**
   * Called when the user shows or hides the property changes, in both
   * controlled and uncontrolled modes.
   *
   * @param isExpanded Whether the changes are now shown
   */
  onExpandedChange?: (isExpanded: boolean) => void;

  /**
   * Renders the user who made the edit.
   *
   * @default The user's display name, or their ID when there is none
   */
  renderActor?: RenderEditHistoryActor;

  /**
   * Renders individual property values. Return `undefined` to fall back to
   * the default rendering for a value.
   */
  renderPropertyValue?: RenderEditHistoryPropertyValue;

  /** CSS class for the card element. */
  className?: string;
}

const EMPTY_CHANGES: readonly PropertyChange[] = [];

/**
 * A single edit to an object: a one-sentence summary with attribution, when
 * it happened, and, for creates and multi-property edits, an expandable list
 * of property changes.
 */
export const ObjectEditEventCard: React.NamedExoticComponent<ObjectEditEventCardProps> =
  React.memo(function ObjectEditEventCardFn({
    eventData,
    timestamp,
    actor,
    objectDisplayName,
    objectTypeDisplayName,
    objectTypeIcon,
    actionDisplayName,
    isExpanded: controlledExpanded,
    defaultExpanded = false,
    onExpandedChange,
    renderActor,
    renderPropertyValue,
    className,
  }: ObjectEditEventCardProps): React.ReactElement | null {
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const isExpanded = controlledExpanded ?? internalExpanded;

    const handleOpenChange = useCallback(
      (open: boolean) => {
        if (controlledExpanded === undefined) {
          setInternalExpanded(open);
        }
        onExpandedChange?.(open);
      },
      [controlledExpanded, onExpandedChange],
    );

    const changes = useMemo(() => getChangesForDisplay(eventData), [eventData]);

    const objectName = useMemo(
      () =>
        objectDisplayName != null ? (
          <ObjectNameTag
            objectDisplayName={objectDisplayName}
            objectTypeDisplayName={objectTypeDisplayName}
          />
        ) : undefined,
      [objectDisplayName, objectTypeDisplayName],
    );
    const attribution = useMemo(
      () => renderActor?.(actor) ?? actor.displayName ?? actor.id,
      [renderActor, actor],
    );

    // A modify with nothing in it has nothing to describe.
    if (eventData.type === "modify" && eventData.changes.length === 0) {
      return null;
    }

    // Creates always list their initial values. A modify lists its changes
    // only when there are several; a single change reads fully in the summary.
    const hasPropertyList =
      (eventData.type === "create" && eventData.properties.length > 0) ||
      (eventData.type === "modify" && eventData.changes.length > 1);
    const isOpen = hasPropertyList && isExpanded;

    return (
      <article
        className={classNames(
          styles.card,
          isOpen && styles.expanded,
          className,
        )}
      >
        <Collapsible.Root open={isOpen} onOpenChange={handleOpenChange}>
          <div className={styles.summaryRow}>
            <ObjectTypeIconTile icon={objectTypeIcon} />
            <div className={styles.summaryAndTimestamp}>
              <p className={styles.summary}>
                <ObjectEditEventSummary
                  eventData={eventData}
                  objectName={objectName}
                  attribution={attribution}
                  renderPropertyValue={renderPropertyValue}
                />
              </p>
              <div className={styles.timestampRow}>
                <EditTimestamp timestamp={timestamp} />
                {actionDisplayName != null && (
                  <>
                    <span aria-hidden={true}>·</span>
                    <span>{actionDisplayName}</span>
                  </>
                )}
              </div>
            </div>
            {hasPropertyList && (
              <Collapsible.Trigger
                className={styles.toggleButton}
                aria-label={
                  isOpen ? "Hide property changes" : "Show property changes"
                }
              >
                <ChevronDown size={16} />
              </Collapsible.Trigger>
            )}
          </div>
          {hasPropertyList && (
            <Collapsible.Panel className={styles.details}>
              <span className={styles.verticalLine} aria-hidden={true} />
              <PropertyChangeList
                changes={changes}
                changeType={eventData.type === "create" ? "added" : undefined}
                renderPropertyValue={renderPropertyValue}
              />
            </Collapsible.Panel>
          )}
        </Collapsible.Root>
      </article>
    );
  });

function getChangesForDisplay(
  eventData: ObjectEditEventData,
): readonly PropertyChange[] {
  switch (eventData.type) {
    case "create":
      return eventData.properties.map((property) => ({
        propertyName: property.propertyName,
        previousValue: null,
        newValue: property.value,
      }));
    case "modify":
      return eventData.changes;
    case "delete":
      return EMPTY_CHANGES;
  }
}
