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

import { Tooltip } from "../../base-components/tooltip/Tooltip.js";

import styles from "./TextWithTooltip.module.css";

interface TextWithTooltipProps {
  /** Tooltip content, e.g. the untruncated text. */
  content: React.ReactNode;
  /** Whether hovering or focusing the text shows the tooltip. */
  isEnabled: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Inline text that reveals more detail in a tooltip when enabled. */
export function TextWithTooltip({
  content,
  isEnabled,
  className,
  children,
}: TextWithTooltipProps): React.ReactElement {
  if (!isEnabled) {
    return <span className={className}>{children}</span>;
  }
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger render={<span className={className} />}>
          {children}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner sideOffset={4}>
            <Tooltip.Popup>
              <div className={styles.content}>{content}</div>
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
