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

import classNames from "classnames";
import React from "react";

import type {
  PropertyValue,
  RenderEditHistoryPropertyValue,
} from "../ObjectEditHistoryApi.js";
import {
  describePropertyValue,
  truncateText,
} from "../utils/editHistoryUtils.js";
import { TextWithTooltip } from "./TextWithTooltip.js";

import styles from "./PropertyValueText.module.css";

interface PropertyValueTextProps {
  value: PropertyValue | undefined;
  propertyName: string;
  /** Longer values are cut short, with the full value in a tooltip. */
  maxCharacters: number;
  className?: string;
  renderPropertyValue?: RenderEditHistoryPropertyValue;
}

/**
 * A property value as text. Unavailable, unset, and empty-text values render
 * as an italic placeholder so they are never mistaken for literal text.
 */
export const PropertyValueText: React.NamedExoticComponent<PropertyValueTextProps> =
  React.memo(function PropertyValueTextFn({
    value,
    propertyName,
    maxCharacters,
    className,
    renderPropertyValue,
  }: PropertyValueTextProps): React.ReactElement {
    const customValue = renderPropertyValue?.(value, propertyName);
    if (customValue != null) {
      return <span className={className}>{customValue}</span>;
    }

    const { text, isPlaceholder } = describePropertyValue(value);
    if (isPlaceholder) {
      return (
        <em className={classNames(styles.placeholder, className)}>{text}</em>
      );
    }

    const truncated = truncateText(text, maxCharacters);
    return (
      <TextWithTooltip
        className={className}
        content={text}
        isEnabled={truncated !== text}
      >
        {truncated}
      </TextWithTooltip>
    );
  });
