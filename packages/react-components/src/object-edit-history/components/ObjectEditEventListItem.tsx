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

import React, { useCallback } from "react";

import type {
  ObjectEditEvent,
  ObjectTypeIcon,
  RenderEditHistoryActor,
  RenderEditHistoryPropertyValue,
} from "../ObjectEditHistoryApi.js";
import { ObjectEditEventCard } from "./ObjectEditEventCard.js";

interface ObjectEditEventListItemProps {
  event: ObjectEditEvent;
  objectDisplayName: string | undefined;
  objectTypeDisplayName: string | undefined;
  objectTypeIcon: ObjectTypeIcon | undefined;
  isExpanded: boolean;
  onExpandedChange: (eventId: string, isExpanded: boolean) => void;
  renderActor?: RenderEditHistoryActor;
  renderPropertyValue?: RenderEditHistoryPropertyValue;
}

/**
 * Maps one history event, plus the object details shared by the whole
 * history, onto the display-ready props of an `ObjectEditEventCard`.
 */
export const ObjectEditEventListItem: React.NamedExoticComponent<ObjectEditEventListItemProps> =
  React.memo(function ObjectEditEventListItemFn({
    event,
    objectDisplayName,
    objectTypeDisplayName,
    objectTypeIcon,
    isExpanded,
    onExpandedChange,
    renderActor,
    renderPropertyValue,
  }: ObjectEditEventListItemProps): React.ReactElement {
    const handleExpandedChange = useCallback(
      (expanded: boolean) => onExpandedChange(event.id, expanded),
      [onExpandedChange, event.id],
    );

    return (
      <ObjectEditEventCard
        eventData={event.edit}
        timestamp={event.timestamp}
        actor={event.actor}
        actionDisplayName={event.actionDisplayName}
        objectDisplayName={objectDisplayName}
        objectTypeDisplayName={objectTypeDisplayName}
        objectTypeIcon={objectTypeIcon}
        isExpanded={isExpanded}
        onExpandedChange={handleExpandedChange}
        renderActor={renderActor}
        renderPropertyValue={renderPropertyValue}
      />
    );
  });
