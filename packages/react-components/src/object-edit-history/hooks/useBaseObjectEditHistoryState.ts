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

import { useCallback, useMemo, useState } from "react";

import type { ObjectEditEvent } from "../ObjectEditHistoryApi.js";
import {
  type EditHistoryDayGroup,
  groupEventsByDay,
} from "../utils/editHistoryUtils.js";

export interface UseBaseObjectEditHistoryStateOptions {
  events: readonly ObjectEditEvent[];
  defaultExpandedEventId: string | undefined;
  onRefresh: (() => void) | undefined;
}

export interface BaseObjectEditHistoryState {
  /** Events newest first, grouped by local calendar day. */
  dayGroups: readonly EditHistoryDayGroup[];
  /** The one event whose details are open, if any. */
  expandedEventId: string | undefined;
  /** Expands the event, collapsing any other, or collapses it. */
  setEventExpanded: (eventId: string, isExpanded: boolean) => void;
  /** Collapses any open event and asks the caller to reload. */
  refresh: () => void;
}

export function useBaseObjectEditHistoryState({
  events,
  defaultExpandedEventId,
  onRefresh,
}: UseBaseObjectEditHistoryStateOptions): BaseObjectEditHistoryState {
  // "Today" is evaluated when the events change, so labels stay stable
  // between re-renders.
  const dayGroups = useMemo(
    () => groupEventsByDay(events, new Date()),
    [events],
  );

  // Only one event is expanded at a time, so opening one closes the other.
  const [expandedEventId, setExpandedEventId] = useState(
    defaultExpandedEventId,
  );

  const setEventExpanded = useCallback(
    (eventId: string, isExpanded: boolean) => {
      setExpandedEventId((current) =>
        isExpanded ? eventId : current === eventId ? undefined : current,
      );
    },
    [],
  );

  const refresh = useCallback(() => {
    setExpandedEventId(undefined);
    onRefresh?.();
  }, [onRefresh]);

  return { dayGroups, expandedEventId, setEventExpanded, refresh };
}
