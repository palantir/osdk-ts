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

import {
  Button,
  Menu,
  MenuItem,
  PopoverNext,
  Tag,
  type ButtonProps,
} from "@blueprintjs/core";
import { CaretDown, Cross, Search, Tick } from "@blueprintjs/icons";
import classnames from "classnames";
import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";

import { useBlueprintPortalContainer } from "../../shared/blueprintPortalContainer.js";
import type { PortalContainer } from "../../shared/PortalDismissLayer.js";
import { Input, type InputProps } from "../input/Input.js";
import { moveOptionFocus } from "../optionNavigation.js";

import styles from "./Combobox.module.css";

type ComboboxSelection<Value, Multiple extends boolean> = Multiple extends true
  ? Value[]
  : Value | null;

interface ComboboxProps<Value, Multiple extends boolean = false> {
  children: React.ReactNode;
  value?: ComboboxSelection<Value, Multiple>;
  defaultValue?: ComboboxSelection<Value, Multiple>;
  onValueChange?: (value: ComboboxSelection<Value, Multiple>) => void;
  multiple?: Multiple;
  items?: Value[];
  filter?: ((item: Value, query: string) => boolean) | null;
  itemToStringLabel?: (item: Value) => string;
  isItemEqualToValue?: (item: Value, value: Value) => boolean;
  inputValue?: string;
  onInputValueChange?: (value: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

interface ComboboxContextValue {
  value: unknown;
  multiple: boolean;
  disabled: boolean;
  query: string;
  isOpen: boolean;
  popupId: string;
  filteredItems: readonly unknown[];
  labelFor: (item: unknown) => string;
  isSelected: (item: unknown) => boolean;
  selectItem: (item: unknown) => void;
  removeItem: (item: unknown) => void;
  clear: () => void;
  setQuery: (query: string) => void;
  setOpen: (open: boolean) => void;
}

const ComboboxContext = createContext<ComboboxContextValue | null>(null);
const ComboboxItemContext = createContext(false);
const ComboboxChipContext = createContext<unknown>(null);
const COMBOBOX_MIDDLEWARE = { offset: { mainAxis: 4 } };
const EMPTY_ITEMS: readonly unknown[] = [];

function useCombobox(): ComboboxContextValue {
  const context = useContext(ComboboxContext);
  if (context == null) {
    throw new Error("Combobox components must be inside Combobox.Root");
  }
  return context;
}

function ComboboxRoot<Value, Multiple extends boolean = false>({
  children,
  value,
  defaultValue,
  onValueChange,
  multiple = false as Multiple,
  items,
  filter,
  itemToStringLabel,
  isItemEqualToValue,
  inputValue,
  onInputValueChange,
  open,
  onOpenChange,
  disabled = false,
}: ComboboxProps<Value, Multiple>): React.ReactElement {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalQuery, setInternalQuery] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);
  const popupId = useId();
  const currentValue = value === undefined ? internalValue : value;
  const query = inputValue === undefined ? internalQuery : inputValue;
  const isOpen = open === undefined ? internalOpen : open;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );
  const setQuery = useCallback(
    (nextQuery: string) => {
      if (inputValue === undefined) {
        setInternalQuery(nextQuery);
      }
      onInputValueChange?.(nextQuery);
    },
    [inputValue, onInputValueChange],
  );
  const emitValueChange = useCallback(
    (nextValue: ComboboxSelection<Value, Multiple>) => {
      if (value === undefined) {
        setInternalValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [onValueChange, value],
  );
  const isEqual = useCallback(
    (item: unknown, selected: unknown) => {
      return isItemEqualToValue == null
        ? Object.is(item, selected)
        : isItemEqualToValue(item as Value, selected as Value);
    },
    [isItemEqualToValue],
  );
  const labelFor = useCallback(
    (item: unknown) => {
      return itemToStringLabel == null
        ? String(item)
        : itemToStringLabel(item as Value);
    },
    [itemToStringLabel],
  );
  const isSelected = useCallback(
    (item: unknown) => {
      if (multiple) {
        return (
          Array.isArray(currentValue) &&
          currentValue.some((selected) => isEqual(item, selected))
        );
      }
      return currentValue != null && isEqual(item, currentValue);
    },
    [currentValue, isEqual, multiple],
  );
  const filteredItems = useMemo(() => {
    if (items == null) {
      return EMPTY_ITEMS;
    }
    if (query === "" || Object.is(filter, null)) {
      return items;
    }
    return items.filter((item) =>
      filter == null
        ? labelFor(item).toLowerCase().includes(query.toLowerCase())
        : filter(item, query),
    );
  }, [items, query, filter, labelFor]);
  const selectItem = useCallback(
    (item: unknown) => {
      if (multiple) {
        const selected = Array.isArray(currentValue) ? currentValue : [];
        const next = selected.some((value) => isEqual(item, value))
          ? selected.filter((value) => !isEqual(item, value))
          : [...selected, item];
        emitValueChange(next as ComboboxSelection<Value, Multiple>);
      } else {
        emitValueChange(item as ComboboxSelection<Value, Multiple>);
        setOpen(false);
      }
      setQuery("");
    },
    [currentValue, emitValueChange, isEqual, multiple, setOpen, setQuery],
  );
  const removeItem = useCallback(
    (item: unknown) => {
      if (Array.isArray(currentValue)) {
        emitValueChange(
          currentValue.filter(
            (value) => !isEqual(item, value),
          ) as ComboboxSelection<Value, Multiple>,
        );
      }
    },
    [currentValue, emitValueChange, isEqual],
  );
  const clear = useCallback(() => {
    emitValueChange(
      (multiple ? [] : null) as ComboboxSelection<Value, Multiple>,
    );
    setQuery("");
  }, [emitValueChange, multiple, setQuery]);
  const context = useMemo<ComboboxContextValue>(
    () => ({
      value: currentValue,
      multiple,
      disabled,
      query,
      isOpen,
      popupId,
      filteredItems,
      labelFor,
      isSelected,
      selectItem,
      removeItem,
      clear,
      setQuery,
      setOpen,
    }),
    [
      currentValue,
      multiple,
      disabled,
      query,
      isOpen,
      popupId,
      filteredItems,
      labelFor,
      isSelected,
      selectItem,
      removeItem,
      clear,
      setQuery,
      setOpen,
    ],
  );

  const nodes = React.Children.toArray(children);
  const portal = nodes.find(
    (node) => React.isValidElement(node) && node.type === ComboboxPortal,
  ) as React.ReactElement<ComboboxPortalProps> | undefined;
  const targetNodes = nodes.filter((node) => node !== portal);
  const target = targetNodes.length === 1 ? targetNodes[0] : <>{targetNodes}</>;
  const positioner = React.Children.toArray(portal?.props.children).find(
    (node) => React.isValidElement(node) && node.type === ComboboxPositioner,
  ) as React.ReactElement<ComboboxPositionerProps> | undefined;
  const portalRef = (
    portal as
      | (React.ReactElement & { ref?: React.Ref<HTMLDivElement> })
      | undefined
  )?.ref;
  const boundary = positioner?.props.collisionBoundary;
  const resolvedPortal = useBlueprintPortalContainer(portal?.props.container);

  return (
    <ComboboxContext.Provider value={context}>
      {portal == null ? (
        children
      ) : (
        <PopoverNext
          content={<>{isOpen ? portal : <span />}</>}
          isOpen={isOpen && resolvedPortal.ready}
          onInteraction={setOpen}
          disabled={disabled}
          autoFocus={true}
          shouldReturnFocusOnClose={true}
          portalContainer={resolvedPortal.portalContainer}
          popoverRef={portalRef}
          popoverClassName={classnames(
            styles.osdkComboboxPositioner,
            positioner?.props.className,
          )}
          placement="bottom-start"
          middleware={COMBOBOX_MIDDLEWARE}
          boundary={
            boundary === "clipping-ancestors" ? "clippingAncestors" : boundary
          }
          matchTargetWidth={true}
          targetTagName="div"
          transitionDuration={0}
        >
          {target}
        </PopoverNext>
      )}
    </ComboboxContext.Provider>
  );
}

interface ComboboxTriggerProps extends ButtonProps {}

function ComboboxTrigger({
  className,
  children,
  onKeyDown,
  ...rest
}: ComboboxTriggerProps): React.ReactElement {
  const { disabled, value, labelFor, isOpen, setOpen, popupId } = useCombobox();
  return (
    <Button
      {...rest}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "ArrowDown" && !disabled) {
          setOpen(true);
        }
      }}
      disabled={disabled || rest.disabled}
      aria-expanded={isOpen}
      role="combobox"
      aria-haspopup="dialog"
      aria-controls={popupId}
      data-popup-open={isOpen || undefined}
      className={classnames(styles.osdkComboboxTrigger, className)}
    >
      {children ?? (
        <>
          <div className={styles.osdkComboboxValueContainer}>
            {value == null
              ? null
              : Array.isArray(value)
                ? value.map(labelFor).join(", ")
                : labelFor(value)}
          </div>
          <ComboboxIcon />
        </>
      )}
    </Button>
  );
}

function ComboboxIcon({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}): React.ReactElement {
  return (
    <span className={classnames(styles.osdkComboboxIcon, className)}>
      {children ?? <CaretDown />}
    </span>
  );
}

interface ComboboxInputProps extends Omit<
  InputProps,
  "value" | "onValueChange"
> {}

function ComboboxSearchInput({
  className,
  onFocus,
  onKeyDown,
  ...rest
}: ComboboxInputProps): React.ReactElement {
  const { query, setQuery, setOpen, disabled } = useCombobox();
  const handleFocus = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      setOpen(true);
    },
    [onFocus, setOpen],
  );
  return (
    <div className={classnames(styles.osdkComboboxInputWrapper, className)}>
      <Search className={styles.osdkComboboxSearchIcon} />
      <Input
        {...rest}
        value={query}
        onValueChange={setQuery}
        onFocus={handleFocus}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            const popup =
              event.currentTarget.closest<HTMLElement>('[role="dialog"]');
            if (popup != null) {
              event.preventDefault();
              moveOptionFocus(
                popup,
                event.target,
                event.key === "ArrowDown" ? 1 : -1,
              );
            }
          }
        }}
        disabled={disabled || rest.disabled}
        className={styles.osdkComboboxInput}
      />
    </div>
  );
}

function ComboboxInput({
  className,
  onFocus,
  ...rest
}: ComboboxInputProps): React.ReactElement {
  const { query, setQuery, setOpen, disabled } = useCombobox();
  const handleFocus = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      setOpen(true);
    },
    [onFocus, setOpen],
  );
  return (
    <Input
      {...rest}
      value={query}
      onValueChange={setQuery}
      onFocus={handleFocus}
      disabled={disabled || rest.disabled}
      className={classnames(styles.osdkComboboxInput, className)}
    />
  );
}

interface ComboboxPortalProps {
  children: React.ReactNode;
  container?: PortalContainer;
  ref?: React.Ref<HTMLDivElement>;
}

const ComboboxPortal = React.forwardRef<
  HTMLDivElement,
  Omit<ComboboxPortalProps, "ref">
>(function ComboboxPortal({ children }, _ref) {
  return <>{children}</>;
});

interface ComboboxPositionerProps {
  children: React.ReactNode;
  className?: string;
  collisionBoundary?: Element | Element[] | "clipping-ancestors";
}

function ComboboxPositioner({
  children,
}: ComboboxPositionerProps): React.ReactElement {
  return <>{children}</>;
}

function ComboboxPopup({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  const { popupId } = useCombobox();
  return (
    <div
      {...rest}
      id={popupId}
      role="dialog"
      className={classnames(styles.osdkComboboxPopup, className)}
    >
      {children}
    </div>
  );
}

interface ComboboxItemProps<Value> {
  value: Value;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

function ComboboxItem<Value>({
  value,
  children,
  className,
  disabled,
  ...rest
}: ComboboxItemProps<Value>): React.ReactElement {
  const {
    isSelected,
    selectItem,
    multiple,
    disabled: rootDisabled,
  } = useCombobox();
  const selected = isSelected(value);
  const handleClick = useCallback(() => selectItem(value), [selectItem, value]);
  return (
    <MenuItem
      {...rest}
      roleStructure="none"
      role="option"
      aria-selected={selected}
      selected={selected}
      shouldDismissPopover={!multiple}
      disabled={disabled || rootDisabled}
      className={classnames(styles.osdkComboboxItem, className)}
      data-selected={selected || undefined}
      onClick={handleClick}
      text={
        <ComboboxItemContext.Provider value={selected}>
          {children}
        </ComboboxItemContext.Provider>
      }
    />
  );
}

function ComboboxChips({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): React.ReactElement {
  return (
    <div className={classnames(styles.osdkComboboxInputWrapper, className)}>
      {children}
    </div>
  );
}

interface ComboboxChipProps {
  value: unknown;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}

function ComboboxChip({
  value,
  children,
  className,
  ...rest
}: ComboboxChipProps): React.ReactElement {
  return (
    <ComboboxChipContext.Provider value={value}>
      <Tag {...rest} className={classnames(styles.osdkComboboxChip, className)}>
        {children}
      </Tag>
    </ComboboxChipContext.Provider>
  );
}

function ComboboxChipRemove({
  className,
  ...rest
}: ButtonProps): React.ReactElement {
  const { removeItem } = useCombobox();
  const value = useContext(ComboboxChipContext);
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation();
      removeItem(value);
    },
    [removeItem, value],
  );
  return (
    <Button
      {...rest}
      className={classnames(styles.osdkComboboxChipRemove, className)}
      aria-label={rest["aria-label"] ?? "Remove"}
      variant="minimal"
      onClick={handleClick}
    >
      <Cross />
    </Button>
  );
}

function ComboboxClear({
  className,
  ...rest
}: ButtonProps): React.ReactElement {
  const { clear } = useCombobox();
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.stopPropagation();
      clear();
    },
    [clear],
  );
  return (
    <Button
      {...rest}
      className={classnames(styles.osdkComboboxClear, className)}
      aria-label={rest["aria-label"] ?? "Clear all"}
      variant="minimal"
      onClick={handleClick}
    >
      <Cross />
    </Button>
  );
}

function ComboboxEmpty({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): React.ReactElement | null {
  const { filteredItems } = useCombobox();
  return filteredItems.length === 0 ? (
    <div className={classnames(styles.osdkComboboxEmpty, className)}>
      {children}
    </div>
  ) : null;
}

interface ComboboxListProps<Value> {
  className?: string;
  children: React.ReactNode | ((item: Value) => React.ReactNode);
}

function ComboboxList<Value>({
  className,
  children,
}: ComboboxListProps<Value>): React.ReactElement {
  const { filteredItems } = useCombobox();
  return (
    <Menu
      role="listbox"
      className={classnames(styles.osdkComboboxList, className)}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          moveOptionFocus(
            event.currentTarget,
            event.target,
            event.key === "ArrowDown" ? 1 : -1,
          );
        }
      }}
    >
      {typeof children === "function"
        ? filteredItems.map((item, index) => (
            <React.Fragment key={index}>
              {children(item as Value)}
            </React.Fragment>
          ))
        : children}
    </Menu>
  );
}

function ComboboxCollection<Value>({
  children,
}: {
  children: (item: Value) => React.ReactNode;
}): React.ReactElement {
  const { filteredItems } = useCombobox();
  return (
    <>
      {filteredItems.map((item, index) => (
        <React.Fragment key={index}>{children(item as Value)}</React.Fragment>
      ))}
    </>
  );
}

function ComboboxItemIndicator({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}): React.ReactElement {
  const selected = useContext(ComboboxItemContext);
  return (
    <span
      className={classnames(styles.osdkComboboxItemIndicator, className)}
      data-selected={selected || undefined}
    >
      {children ?? <Tick size={16} />}
    </span>
  );
}

function ComboboxValue<Value>({
  children,
}: {
  children?: React.ReactNode | ((value: Value) => React.ReactNode);
}): React.ReactElement {
  const { value, multiple, labelFor } = useCombobox();
  const content =
    value == null
      ? null
      : typeof children === "function"
        ? children(value as Value)
        : (children ??
          (multiple && Array.isArray(value)
            ? value.map(labelFor).join(", ")
            : labelFor(value)));
  return <span>{content}</span>;
}

export const Combobox = {
  Root: ComboboxRoot,
  Trigger: ComboboxTrigger,
  Icon: ComboboxIcon,
  SearchInput: ComboboxSearchInput,
  Input: ComboboxInput,
  Portal: ComboboxPortal,
  Positioner: ComboboxPositioner,
  Popup: ComboboxPopup,
  List: ComboboxList,
  Item: ComboboxItem,
  ItemIndicator: ComboboxItemIndicator,
  Collection: ComboboxCollection,
  Chips: ComboboxChips,
  Chip: ComboboxChip,
  ChipRemove: ComboboxChipRemove,
  Clear: ComboboxClear,
  Empty: ComboboxEmpty,
  Value: ComboboxValue,
};
