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

import React, { useCallback, useState } from "react";

import { ActionButton } from "../../base-components/action-button/ActionButton.js";
import type {
  PropertyChange,
  RenderEditHistoryPropertyValue,
} from "../ObjectEditHistoryApi.js";
import type { PropertyChangeType } from "../utils/editHistoryUtils.js";
import { PropertyChangeRow } from "./PropertyChangeRow.js";

import styles from "./PropertyChangeList.module.css";

/** Rows shown before the rest are hidden behind "See all". */
const COLLAPSED_ROW_LIMIT = 3;

interface PropertyChangeListProps {
  changes: readonly PropertyChange[];
  /**
   * Shows every row as this change type instead of deriving it from the
   * values, e.g. `added` for the properties an object was created with.
   */
  changeType?: PropertyChangeType;
  renderPropertyValue?: RenderEditHistoryPropertyValue;
}

/**
 * Each property's change on its own row, styled by how it changed. Long
 * lists show the first three rows until the user asks to see all.
 */
export const PropertyChangeList: React.NamedExoticComponent<PropertyChangeListProps> =
  React.memo(function PropertyChangeListFn({
    changes,
    changeType,
    renderPropertyValue,
  }: PropertyChangeListProps): React.ReactElement | null {
    const [showAll, setShowAll] = useState(false);
    const handleShowAll = useCallback(() => setShowAll(true), []);

    if (changes.length === 0) {
      return null;
    }

    const visibleChanges = showAll
      ? changes
      : changes.slice(0, COLLAPSED_ROW_LIMIT);

    return (
      <div className={styles.container}>
        <ul className={styles.list}>
          {visibleChanges.map((change, index) => (
            <PropertyChangeRow
              key={`${change.propertyName}-${index}`}
              change={change}
              changeType={changeType}
              renderPropertyValue={renderPropertyValue}
            />
          ))}
        </ul>
        {!showAll && changes.length > COLLAPSED_ROW_LIMIT && (
          <ActionButton
            variant="primary"
            appearance="minimal"
            className={styles.seeAllButton}
            onClick={handleShowAll}
          >
            See all
          </ActionButton>
        )}
      </div>
    );
  });
