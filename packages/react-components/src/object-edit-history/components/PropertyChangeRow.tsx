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

import type {
  PropertyChange,
  RenderEditHistoryPropertyValue,
} from "../ObjectEditHistoryApi.js";
import {
  getPropertyChangeType,
  type PropertyChangeType,
  truncateText,
} from "../utils/editHistoryUtils.js";
import { PropertyValueText } from "./PropertyValueText.js";
import { TextWithTooltip } from "./TextWithTooltip.js";

import styles from "./PropertyChangeList.module.css";

const PROPERTY_NAME_MAX_CHARACTERS = 30;
const PROPERTY_VALUE_MAX_CHARACTERS = 70;

interface PropertyChangeRowProps {
  change: PropertyChange;
  /** Overrides the change type derived from the values. */
  changeType?: PropertyChangeType;
  renderPropertyValue?: RenderEditHistoryPropertyValue;
}

/**
 * One property's change:
 * - added: the new value
 * - deleted: the removed value, struck through
 * - modified: the previous value, an arrow, and the new value
 * - unchanged: the kept value, marked "(no change)"
 */
export const PropertyChangeRow: React.NamedExoticComponent<PropertyChangeRowProps> =
  React.memo(function PropertyChangeRowFn({
    change,
    changeType,
    renderPropertyValue,
  }: PropertyChangeRowProps): React.ReactElement {
    const { propertyName, previousValue, newValue } = change;
    const truncatedName = truncateText(
      propertyName,
      PROPERTY_NAME_MAX_CHARACTERS,
    );

    const renderValue = (
      value: PropertyChange["previousValue"],
      className: string,
    ) => (
      <PropertyValueText
        value={value}
        propertyName={propertyName}
        maxCharacters={PROPERTY_VALUE_MAX_CHARACTERS}
        className={className}
        renderPropertyValue={renderPropertyValue}
      />
    );

    let values: React.ReactNode;
    switch (changeType ?? getPropertyChangeType(change)) {
      case "added":
        values = renderValue(newValue, styles.currentValue);
        break;
      case "deleted":
        values = (
          <>
            {renderValue(previousValue, styles.deletedValue)}
            <span className={styles.visuallyHidden}>(cleared)</span>
          </>
        );
        break;
      case "modified":
        values = (
          <>
            {renderValue(previousValue, styles.previousValue)}
            <span aria-hidden={true}>→</span>
            <span className={styles.visuallyHidden}>changed to</span>
            {renderValue(newValue, styles.currentValue)}
          </>
        );
        break;
      case "unchanged":
        values = (
          <>
            {renderValue(newValue, styles.unchangedValue)}
            <span>(no change)</span>
          </>
        );
        break;
    }

    return (
      <li className={styles.row}>
        <TextWithTooltip
          className={styles.propertyName}
          content={propertyName}
          isEnabled={truncatedName !== propertyName}
        >
          {truncatedName}
        </TextWithTooltip>
        {values}
      </li>
    );
  });
