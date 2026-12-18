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

import { TextWithTooltip } from "./TextWithTooltip.js";

import styles from "./ObjectEditEventCard.module.css";

interface ObjectNameTagProps {
  objectDisplayName: string;
  objectTypeDisplayName: string | undefined;
}

/**
 * The edited object's name. When the object type is known, a tooltip shows
 * the full name and the type.
 */
export const ObjectNameTag: React.NamedExoticComponent<ObjectNameTagProps> =
  React.memo(function ObjectNameTagFn({
    objectDisplayName,
    objectTypeDisplayName,
  }: ObjectNameTagProps): React.ReactElement {
    const hasTooltip = objectTypeDisplayName != null;
    return (
      <strong className={styles.emphasis}>
        <TextWithTooltip
          className={
            hasTooltip ? styles.objectNameWithTooltip : styles.objectName
          }
          isEnabled={hasTooltip}
          content={
            <>
              <span className={styles.tooltipLabel}>Name:</span>{" "}
              {objectDisplayName}
              <br />
              <span className={styles.tooltipLabel}>Object type:</span>{" "}
              {objectTypeDisplayName}
            </>
          }
        >
          {objectDisplayName}
        </TextWithTooltip>
      </strong>
    );
  });
