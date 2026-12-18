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

import React from "react";

import { useActivityTimestamp } from "../hooks/useActivityTimestamp.js";
import { formatFullTimestamp } from "../utils/editHistoryUtils.js";

interface EditTimestampProps {
  timestamp: string;
  className?: string;
}

/**
 * When an edit happened, as a self-updating relative label ("5 minutes ago")
 * with the full date and time on hover.
 */
export const EditTimestamp: React.NamedExoticComponent<EditTimestampProps> =
  React.memo(function EditTimestampFn({
    timestamp,
    className,
  }: EditTimestampProps): React.ReactElement {
    const label = useActivityTimestamp(timestamp);
    const fullTimestamp = formatFullTimestamp(timestamp);
    return (
      <time className={className} dateTime={timestamp} title={fullTimestamp}>
        {label ?? fullTimestamp ?? timestamp}
      </time>
    );
  });
