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
  ObjectEditEventCard,
  type ObjectEditEventCardProps,
} from "@osdk/react-components/experimental/object-edit-history";
import React, { useCallback, useState } from "react";

export type ControlledObjectEditEventCardProps = Omit<
  ObjectEditEventCardProps,
  "isExpanded" | "defaultExpanded" | "onExpandedChange"
>;

/** Owns the card's expansion and toggles it from an external button. */
export function ControlledObjectEditEventCard(
  props: ControlledObjectEditEventCardProps,
): React.ReactElement {
  const [isExpanded, setIsExpanded] = useState(false);
  const toggle = useCallback(() => setIsExpanded((open) => !open), []);

  return (
    <div style={STACK_STYLE}>
      <button type="button" onClick={toggle}>
        {isExpanded ? "Collapse from outside" : "Expand from outside"}
      </button>
      <ObjectEditEventCard
        {...props}
        isExpanded={isExpanded}
        onExpandedChange={setIsExpanded}
      />
    </div>
  );
}

const STACK_STYLE: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 12,
};
