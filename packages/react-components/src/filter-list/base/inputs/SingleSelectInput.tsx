/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import { Button, MenuItem } from "@blueprintjs/core";
import { Select, type ItemRendererProps } from "@blueprintjs/select";
import classnames from "classnames";
import React, { memo, useCallback, useMemo } from "react";

import type { PropertyAggregationValue } from "../../types/AggregationTypes.js";
import { useFilterListBoundary } from "../FilterListBoundaryContext.js";
import { getOptionLabelText, OptionLabel } from "./OptionLabel.js";
import { createRenderValuePredicate } from "./selectFilter.js";
import { SelectInputSkeleton } from "./SelectInputSkeleton.js";
import { useStableData } from "./useStableData.js";

import sharedStyles from "./shared.module.css";
import styles from "./SingleSelectInput.module.css";

interface SingleSelectInputProps {
  values: PropertyAggregationValue[];
  isLoading: boolean;
  error: Error | null;
  selectedValue: string | undefined;
  onChange: (value: string | undefined) => void;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  showClearButton?: boolean;
  showCounts?: boolean;
  ariaLabel?: string;
  renderValue?: (value: string) => React.ReactNode;
}

function SingleSelectInputInner({
  values,
  isLoading,
  error,
  selectedValue,
  onChange,
  className,
  style,
  placeholder = "Select a value...",
  showClearButton = true,
  showCounts = false,
  ariaLabel = "Select value",
  renderValue,
}: SingleSelectInputProps): React.ReactElement {
  const collisionBoundary = useFilterListBoundary();

  const handleValueChange = useCallback(
    (value: string) => onChange(value),
    [onChange],
  );

  const stableValues = useStableData(values, isLoading);

  const items = useMemo(
    () => stableValues.map(({ value }) => value),
    [stableValues],
  );

  const countByValue = useMemo(
    () => new Map(stableValues.map(({ value, count }) => [value, count])),
    [stableValues],
  );

  const itemPredicate = useMemo(
    () => (renderValue ? createRenderValuePredicate(renderValue) : undefined),
    [renderValue],
  );

  const renderItem = useCallback(
    (value: string, { handleClick, modifiers, ref, id }: ItemRendererProps) => {
      return (
        <MenuItem
          key={value}
          ref={ref}
          id={id}
          roleStructure="listoption"
          aria-label={getOptionLabelText(value)}
          active={modifiers.active}
          selected={value === selectedValue}
          onClick={handleClick}
          text={
            <span className={styles.itemLabel}>
              <OptionLabel value={value} renderValue={renderValue} />
            </span>
          }
          labelElement={
            showCounts && (
              <span className={styles.itemCount}>
                ({(countByValue.get(value) ?? 0).toLocaleString()})
              </span>
            )
          }
        />
      );
    },
    [countByValue, showCounts, renderValue, selectedValue],
  );

  const isNoData = !error && stableValues.length === 0;
  const isReloading = isLoading && stableValues.length > 0;

  return (
    <div
      className={classnames(styles.singleSelect, className)}
      style={style}
      data-loading={isReloading}
    >
      <span className={sharedStyles.srOnly} role="status">
        {isLoading ? "Loading options" : ""}
      </span>

      {error && (
        <div className={sharedStyles.errorMessage}>
          Error loading options: {error.message}
        </div>
      )}

      {isNoData && isLoading && <SelectInputSkeleton />}
      {isNoData && !isLoading && (
        <div className={sharedStyles.emptyMessage}>No options available</div>
      )}

      {stableValues.length > 0 && (
        <div className={styles.selectContainer}>
          <Select<string>
            items={items}
            itemRenderer={renderItem}
            onItemSelect={handleValueChange}
            itemPredicate={(query, value) =>
              itemPredicate?.(query, value) ??
              value.toLowerCase().includes(query.toLowerCase())
            }
            noResults={
              <MenuItem
                roleStructure="listoption"
                disabled
                text="No matching options"
              />
            }
            menuProps={{ "aria-label": ariaLabel }}
            popoverProps={{ boundary: collisionBoundary, minimal: true }}
            placeholder="Search..."
          >
            <Button
              text={
                selectedValue == null ? (
                  placeholder
                ) : (
                  <OptionLabel
                    value={selectedValue}
                    renderValue={renderValue}
                  />
                )
              }
              endIcon="caret-down"
              aria-label={ariaLabel}
            />
          </Select>
          {showClearButton && selectedValue !== undefined && (
            <Button
              className={styles.clearButton}
              icon="cross"
              variant="minimal"
              aria-label="Clear"
              onClick={() => onChange(undefined)}
            />
          )}
        </div>
      )}
    </div>
  );
}

export const SingleSelectInput = memo(
  SingleSelectInputInner,
) as typeof SingleSelectInputInner;
