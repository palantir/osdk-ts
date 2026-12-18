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

import { useEffect, useMemo, useReducer } from "react";

import {
  formatActivityTimestamp,
  getActivityTimestampRefreshMs,
} from "../utils/activityTimestamp.js";

// setTimeout overflows above a signed 32-bit delay and fires immediately.
const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * Relative label for a timestamp ("5 minutes ago") that re-renders when the
 * label would change.
 */
export function useActivityTimestamp(timestamp: string): string | undefined {
  const date = useMemo(() => new Date(timestamp), [timestamp]);
  // Bumped by the timer below to recompute the label against the new time.
  const [tick, refresh] = useReducer((count: number) => count + 1, 0);

  const label = useMemo(
    () => formatActivityTimestamp(date, Date.now()),
    // `tick` forces recomputation when the label is due to change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [date, tick],
  );

  useEffect(() => {
    const delay = getActivityTimestampRefreshMs(date, Date.now());
    if (delay == null) {
      return;
    }
    const timeoutId = setTimeout(refresh, Math.min(delay, MAX_TIMEOUT_MS));
    return () => clearTimeout(timeoutId);
  }, [date, tick]);

  return label;
}
