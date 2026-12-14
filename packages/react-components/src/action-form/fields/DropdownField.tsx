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

import { Button, Menu, MenuItem } from "@blueprintjs/core";
import {
  MultiSelect,
  Select,
  type ItemRendererProps,
  type ItemListRendererProps,
} from "@blueprintjs/select";
import React, { useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { useBlueprintPortalContainer } from "../../shared/blueprintPortalContainer.js";
import { PortalDismissLayer } from "../../shared/PortalDismissLayer.js";
import { typedReactMemo } from "../../shared/typedMemo.js";
import type { DropdownFieldProps } from "../FormFieldApi.js";

import styles from "./DropdownField.module.css";

const EMPTY_ITEMS: unknown[] = [];

export const DropdownField: <V, Multiple extends boolean = false>(
  props: DropdownFieldProps<V, Multiple> & { onBlur?: () => void },
) => React.ReactElement = typedReactMemo(function DropdownFieldFn<
  V,
  Multiple extends boolean = false,
>({
  id,
  value,
  onChange,
  items,
  itemToStringLabel = defaultItemToStringLabel,
  renderItemLabel,
  itemToKey,
  isItemEqual,
  isMultiple = false as Multiple,
  isSearchable = false,
  placeholder,
  portalRef,
  portalContainer,
  query,
  onQueryChange,
  disableClientSideFiltering,
  popupStatus,
  trailingItem,
  onBlur,
  modal = true,
  disabled,
}: DropdownFieldProps<V, Multiple> & {
  onBlur?: () => void;
}): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const { portalContainer: resolvedPortalContainer } =
    useBlueprintPortalContainer(portalContainer);
  const label = renderItemLabel ?? itemToStringLabel;
  const selectedItems = useMemo(
    () => (isMultiple && Array.isArray(value) ? value : EMPTY_ITEMS) as V[],
    [isMultiple, value],
  );
  const selectedValue = isMultiple ? null : (value as V | null);
  const equals = useCallback(
    (a: V, b: V) => isItemEqual?.(a, b) ?? Object.is(a, b),
    [isItemEqual],
  );
  const isSelected = useCallback(
    (item: V) =>
      isMultiple
        ? selectedItems.some((selected) => equals(selected, item))
        : selectedValue != null && equals(selectedValue, item),
    [isMultiple, selectedItems, selectedValue, equals],
  );
  const renderItem = useCallback(
    (
      item: V,
      { handleClick, modifiers, ref, id: optionId }: ItemRendererProps,
    ) => (
      <MenuItem
        key={itemToKey?.(item) ?? itemToStringLabel(item)}
        ref={ref}
        id={optionId}
        roleStructure="listoption"
        aria-label={itemToStringLabel(item)}
        text={label(item)}
        active={modifiers.active}
        selected={isSelected(item)}
        shouldDismissPopover={!isMultiple}
        onClick={handleClick}
      />
    ),
    [itemToKey, itemToStringLabel, label, isSelected, isMultiple],
  );
  const handleSelect = useCallback(
    (item: V) => {
      if (isMultiple) {
        const next = isSelected(item)
          ? selectedItems.filter((selected) => !equals(selected, item))
          : [...selectedItems, item];
        (onChange as ((value: V[]) => void) | undefined)?.(next);
        onBlur?.();
      } else {
        (onChange as ((value: V) => void) | undefined)?.(item);
        setIsOpen(false);
        onBlur?.();
      }
    },
    [isMultiple, isSelected, selectedItems, equals, onChange, onBlur],
  );
  const handleRemove = useCallback(
    (item: V) => {
      (onChange as ((value: V[]) => void) | undefined)?.(
        selectedItems.filter((selected) => !equals(selected, item)),
      );
      onBlur?.();
    },
    [onChange, onBlur, selectedItems, equals],
  );
  const handleClear = useCallback(() => {
    if (isMultiple) {
      (onChange as ((value: V[]) => void) | undefined)?.([]);
    } else {
      (onChange as ((value: V | null) => void) | undefined)?.(null);
      setIsOpen(false);
    }
    onBlur?.();
  }, [isMultiple, onChange, onBlur]);
  const handleQueryChange = useCallback(
    (nextQuery: string) => {
      onQueryChange?.(nextQuery);
      if (nextQuery !== "") setIsOpen(true);
    },
    [onQueryChange],
  );
  const itemPredicate = useCallback(
    (queryText: string, item: V) =>
      disableClientSideFiltering ||
      itemToStringLabel(item).toLowerCase().includes(queryText.toLowerCase()),
    [disableClientSideFiltering, itemToStringLabel],
  );
  const renderItemList = useCallback(
    (listProps: ItemListRendererProps<V>) => (
      <>
        {popupStatus}
        <Menu
          role="listbox"
          {...listProps.menuProps}
          ulRef={listProps.itemsParentRef}
        >
          {listProps.filteredItems.length > 0
            ? listProps.filteredItems.map(listProps.renderItem)
            : popupStatus == null && (
                <MenuItem
                  roleStructure="listoption"
                  disabled
                  text="No results"
                />
              )}
        </Menu>
        {trailingItem}
      </>
    ),
    [popupStatus, trailingItem],
  );
  const popoverProps = {
    portalContainer: resolvedPortalContainer,
    popoverRef: portalRef as React.Ref<HTMLElement>,
    isOpen,
    onInteraction: setIsOpen,
    onClosing: () => {
      setIsOpen(false);
      onBlur?.();
    },
    minimal: true,
  };
  const popoverTargetProps = {
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        setIsOpen(true);
      } else if (event.key === "Escape" || event.key === "Tab") {
        setIsOpen(false);
      }
    },
  };
  const commonProps = {
    items,
    itemRenderer: renderItem,
    onItemSelect: handleSelect,
    itemsEqual: equals,
    itemPredicate,
    query,
    onQueryChange: handleQueryChange,
    itemListRenderer:
      popupStatus != null || trailingItem != null ? renderItemList : undefined,
    noResults: (
      <MenuItem roleStructure="listoption" disabled text="No results" />
    ),
    disabled,
    popoverProps,
    popoverTargetProps,
  };

  return (
    <>
      {isMultiple ? (
        <MultiSelect<V>
          {...commonProps}
          selectedItems={selectedItems}
          tagRenderer={label}
          onRemove={handleRemove}
          onClear={handleClear}
          placeholder={placeholder}
          tagInputProps={{
            inputProps: { id, "aria-label": placeholder ?? "Search options" },
          }}
          menuProps={{ "aria-label": placeholder ?? "Options" }}
        />
      ) : (
        <div className={styles.dropdownControl}>
          <Select<V>
            {...commonProps}
            filterable={isSearchable}
            placeholder="Search…"
            menuProps={{ "aria-label": placeholder ?? "Options" }}
            inputProps={{ "aria-label": placeholder ?? "Search options" }}
          >
            <Button
              id={id}
              disabled={disabled}
              fill
              endIcon="caret-down"
              text={
                selectedValue == null
                  ? (placeholder ?? "Select…")
                  : label(selectedValue)
              }
            />
          </Select>
          {selectedValue != null && (
            <Button
              aria-label="Clear"
              disabled={disabled}
              icon="cross"
              variant="minimal"
              onClick={handleClear}
            />
          )}
        </div>
      )}
      {modal &&
        isOpen &&
        createPortal(
          <PortalDismissLayer
            className={styles.dismissLayer}
            onDismiss={() => setIsOpen(false)}
          />,
          resolvedPortalContainer ?? document.body,
        )}
    </>
  );
});

function defaultItemToStringLabel<V>(item: V): string {
  if (item == null || typeof item !== "object") return String(item);
  if ("label" in item && typeof item.label === "string") return item.label;
  return String(item);
}
