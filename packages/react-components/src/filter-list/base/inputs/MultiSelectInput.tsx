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

import { InputGroup, Menu, MenuItem } from "@blueprintjs/core";
import { MultiSelect, type ItemRendererProps } from "@blueprintjs/select";
import classnames from "classnames";
import React, { memo, useCallback, useMemo, useState } from "react";

import type { PropertyAggregationValue } from "../../types/AggregationTypes.js";
import { useFilterListBoundary } from "../FilterListBoundaryContext.js";
import { getOptionLabelText, OptionLabel } from "./OptionLabel.js";
import { createRenderValuePredicate } from "./selectFilter.js";
import { SelectInputSkeleton } from "./SelectInputSkeleton.js";
import { useStableData } from "./useStableData.js";

import styles from "./MultiSelectInput.module.css";
import sharedStyles from "./shared.module.css";

/**
 * Layout for the value list:
 * - `"dropdown"` (default): tags inline + portaled Blueprint MultiSelect popup. Use when
 *   the input drives its own surface (e.g. standalone in a row).
 * - `"inline"`: search input + always-visible value list rendered in flow.
 *   Use when wrapping the input in your own popover so the values are
 *   immediately visible without an extra inner trigger.
 */
export type MultiSelectInputLayout = "dropdown" | "inline";

interface MultiSelectInputProps {
  values: PropertyAggregationValue[];
  isLoading: boolean;
  error: Error | null;
  selectedValues: string[];
  onChange: (values: string[]) => void;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  showCounts?: boolean;
  showFilteredOutValues?: boolean;
  ariaLabel?: string;
  renderValue?: (value: string) => React.ReactNode;
  layout?: MultiSelectInputLayout;
}

function MultiSelectInputInner({
  values,
  isLoading,
  error,
  selectedValues,
  onChange,
  className,
  style,
  placeholder = "Select values...",
  showCounts = true,
  showFilteredOutValues = true,
  ariaLabel = "Search values",
  renderValue,
  layout = "dropdown",
}: MultiSelectInputProps): React.ReactElement {
  const collisionBoundary = useFilterListBoundary();

  const [inlineQuery, setInlineQuery] = useState("");
  const handleSelect = useCallback(
    (value: string) => {
      onChange(
        selectedValues.includes(value)
          ? selectedValues.filter((selected) => selected !== value)
          : [...selectedValues, value],
      );
    },
    [selectedValues, onChange],
  );
  const handleRemove = useCallback(
    (value: string) =>
      onChange(selectedValues.filter((selected) => selected !== value)),
    [selectedValues, onChange],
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

  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

  const itemPredicate = useMemo(
    () => (renderValue ? createRenderValuePredicate(renderValue) : undefined),
    [renderValue],
  );

  const renderItem = useCallback(
    (value: string, { handleClick, modifiers, ref, id }: ItemRendererProps) => {
      const count = countByValue.get(value) ?? 0;
      const isFilteredOut =
        showFilteredOutValues && count === 0 && !selectedSet.has(value);
      return (
        <MenuItem
          key={value}
          ref={ref}
          id={id}
          roleStructure="listoption"
          aria-label={getOptionLabelText(value)}
          active={modifiers.active}
          selected={selectedSet.has(value)}
          shouldDismissPopover={false}
          onClick={handleClick}
          className={isFilteredOut ? styles.filteredOutItem : undefined}
          text={
            <span className={styles.itemLabel}>
              <OptionLabel value={value} renderValue={renderValue} />
            </span>
          }
          labelElement={
            showCounts && (
              <span className={styles.itemCount}>
                ({count.toLocaleString()})
              </span>
            )
          }
        />
      );
    },
    [countByValue, selectedSet, showCounts, showFilteredOutValues, renderValue],
  );

  const inlineItems = useMemo(
    () =>
      items.filter(
        (value) =>
          itemPredicate?.(inlineQuery, value) ??
          value.toLowerCase().includes(inlineQuery.toLowerCase()),
      ),
    [items, inlineQuery, itemPredicate],
  );
  const renderTag = useCallback(
    (value: string) => <OptionLabel value={value} renderValue={renderValue} />,
    [renderValue],
  );

  const isNoData = !error && stableValues.length === 0;
  const isReloading = isLoading && stableValues.length > 0;

  return (
    <div
      className={classnames(styles.multiSelect, className)}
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

      {stableValues.length > 0 &&
        (layout === "inline" ? (
          <>
            <InputGroup
              placeholder={placeholder}
              aria-label={ariaLabel}
              value={inlineQuery}
              onChange={(event) => setInlineQuery(event.currentTarget.value)}
            />
            <Menu
              role="listbox"
              aria-label={ariaLabel}
              className={styles.inlineList}
            >
              {inlineItems.length > 0 ? (
                inlineItems.map((value, index) =>
                  renderItem(value, {
                    handleClick: () => handleSelect(value),
                    index,
                    modifiers: {
                      active: false,
                      disabled: false,
                      matchesPredicate: true,
                    },
                    query: inlineQuery,
                  }),
                )
              ) : (
                <MenuItem
                  roleStructure="listoption"
                  disabled
                  text="No matching options"
                />
              )}
            </Menu>
          </>
        ) : (
          <MultiSelect<string>
            items={items}
            itemRenderer={renderItem}
            onItemSelect={handleSelect}
            selectedItems={selectedValues}
            tagRenderer={renderTag}
            onRemove={handleRemove}
            onClear={() => onChange([])}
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
            placeholder={placeholder}
            menuProps={{ "aria-label": ariaLabel }}
            tagInputProps={{ inputProps: { "aria-label": ariaLabel } }}
            popoverProps={{ boundary: collisionBoundary, minimal: true }}
          />
        ))}
    </div>
  );
}

export const MultiSelectInput = memo(
  MultiSelectInputInner,
) as typeof MultiSelectInputInner;
