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
  type ButtonProps,
} from "@blueprintjs/core";
import { CaretDown } from "@blueprintjs/icons";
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
import { moveOptionFocus } from "../optionNavigation.js";

import styles from "./Select.module.css";

type SelectSelection<Value, Multiple extends boolean> = Multiple extends true
  ? Value[]
  : Value | null;

export interface SelectProps<Value, Multiple extends boolean = false> {
  children: React.ReactNode;
  value?: SelectSelection<Value, Multiple>;
  defaultValue?: SelectSelection<Value, Multiple>;
  onValueChange?: (value: SelectSelection<Value, Multiple>) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  isItemEqualToValue?: (item: Value, value: Value) => boolean;
  itemToStringLabel?: (item: Value) => string;
  multiple?: Multiple;
  modal?: boolean | "trap-focus";
  disabled?: boolean;
}

interface SelectContextValue {
  value: unknown;
  multiple: boolean;
  disabled: boolean;
  isOpen: boolean;
  popupId: string;
  setOpen: (open: boolean) => void;
  labelFor: (item: unknown) => string;
  isSelected: (item: unknown) => boolean;
  selectItem: (item: unknown) => void;
}

const SelectContext = createContext<SelectContextValue | null>(null);
const SELECT_MIDDLEWARE = { offset: { mainAxis: 4 } };

function useSelect(): SelectContextValue {
  const context = useContext(SelectContext);
  if (context == null) {
    throw new Error("Select components must be inside Select.Root");
  }
  return context;
}

function SelectRoot<Value, Multiple extends boolean = false>({
  children,
  value,
  defaultValue,
  onValueChange,
  open,
  onOpenChange,
  isItemEqualToValue,
  itemToStringLabel,
  multiple = false as Multiple,
  modal,
  disabled = false,
}: SelectProps<Value, Multiple>): React.ReactElement {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalOpen, setInternalOpen] = useState(false);
  const popupId = useId();
  const currentValue = value === undefined ? internalValue : value;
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
  const emitValueChange = useCallback(
    (nextValue: SelectSelection<Value, Multiple>) => {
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
  const selectItem = useCallback(
    (item: unknown) => {
      if (multiple) {
        const selected = Array.isArray(currentValue) ? currentValue : [];
        const next = selected.some((value) => isEqual(item, value))
          ? selected.filter((value) => !isEqual(item, value))
          : [...selected, item];
        emitValueChange(next as SelectSelection<Value, Multiple>);
      } else {
        emitValueChange(item as SelectSelection<Value, Multiple>);
        setOpen(false);
      }
    },
    [currentValue, emitValueChange, isEqual, multiple, setOpen],
  );
  const context = useMemo<SelectContextValue>(
    () => ({
      value: currentValue,
      multiple,
      disabled,
      isOpen,
      popupId,
      setOpen,
      labelFor,
      isSelected,
      selectItem,
    }),
    [
      currentValue,
      multiple,
      disabled,
      isOpen,
      popupId,
      setOpen,
      labelFor,
      isSelected,
      selectItem,
    ],
  );

  const nodes = React.Children.toArray(children);
  const trigger = nodes.find(
    (node) => React.isValidElement(node) && node.type === SelectTrigger,
  );
  const portal = nodes.find(
    (node) => React.isValidElement(node) && node.type === SelectPortal,
  ) as React.ReactElement<SelectPortalProps> | undefined;
  const portalRef = (
    portal as
      | (React.ReactElement & { ref?: React.Ref<HTMLDivElement> })
      | undefined
  )?.ref;
  const resolvedPortal = useBlueprintPortalContainer(portal?.props.container);

  return (
    <SelectContext.Provider value={context}>
      <PopoverNext
        content={<>{isOpen ? portal : <span />}</>}
        isOpen={isOpen && resolvedPortal.ready}
        onInteraction={setOpen}
        disabled={disabled}
        enforceFocus={modal === "trap-focus"}
        autoFocus={true}
        shouldReturnFocusOnClose={true}
        portalContainer={resolvedPortal.portalContainer}
        popoverRef={portalRef}
        popoverClassName={styles.osdkSelectPositioner}
        placement="bottom-start"
        middleware={SELECT_MIDDLEWARE}
        matchTargetWidth={true}
        transitionDuration={0}
      >
        {trigger}
      </PopoverNext>
    </SelectContext.Provider>
  );
}

interface SelectTriggerProps extends ButtonProps {
  placeholder?: string;
}

function SelectTrigger({
  className,
  placeholder,
  children,
  onKeyDown,
  ...rest
}: SelectTriggerProps): React.ReactElement {
  const { disabled, isOpen, value, setOpen, popupId } = useSelect();
  return (
    <Button
      {...rest}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && isOpen) {
          setOpen(false);
        } else if (event.key === "ArrowDown" && !disabled) {
          setOpen(true);
        }
      }}
      disabled={disabled || rest.disabled}
      className={classnames(styles.osdkSelectTrigger, className)}
      aria-expanded={isOpen}
      role="combobox"
      aria-haspopup="listbox"
      aria-controls={popupId}
      data-popup-open={isOpen || undefined}
    >
      {children ?? (
        <>
          <div className={styles.osdkSelectValueContainer}>
            <SelectValue />
            {value == null && placeholder != null && (
              <span className={styles.osdkSelectPlaceholder}>
                {placeholder}
              </span>
            )}
          </div>
          <span className={styles.osdkSelectIcon}>
            <CaretDown />
          </span>
        </>
      )}
    </Button>
  );
}

interface SelectValueProps<Value> {
  className?: string;
  children?: React.ReactNode | ((value: Value) => React.ReactNode);
}

function SelectValue<Value>({
  className,
  children,
}: SelectValueProps<Value>): React.ReactElement {
  const { value, multiple, labelFor } = useSelect();
  const label =
    value == null
      ? null
      : typeof children === "function"
        ? children(value as Value)
        : (children ??
          (multiple && Array.isArray(value)
            ? value.map(labelFor).join(", ")
            : labelFor(value)));
  return (
    <span
      className={classnames(styles.osdkSelectValue, className)}
      data-placeholder={value == null || undefined}
    >
      {label}
    </span>
  );
}

interface SelectPortalProps {
  children: React.ReactNode;
  container?: PortalContainer;
  ref?: React.Ref<HTMLDivElement>;
}

const SelectPortal = React.forwardRef<
  HTMLDivElement,
  Omit<SelectPortalProps, "ref">
>(function SelectPortal({ children }, _ref) {
  return <>{children}</>;
});

function SelectPositioner({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return <>{children}</>;
}

function SelectPopup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): React.ReactElement {
  const { popupId } = useSelect();
  return (
    <Menu
      id={popupId}
      role="listbox"
      className={classnames(styles.osdkSelectPopup, className)}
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
      {children}
    </Menu>
  );
}

interface SelectItemProps<Value> {
  value: Value;
  label?: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

function SelectItem<Value>({
  value,
  children,
  className,
  disabled,
  ...rest
}: SelectItemProps<Value>): React.ReactElement {
  const {
    disabled: rootDisabled,
    multiple,
    isSelected,
    selectItem,
  } = useSelect();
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
      className={classnames(styles.osdkSelectItem, className)}
      data-selected={selected || undefined}
      onClick={handleClick}
      text={children}
    />
  );
}

export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Portal: SelectPortal,
  Positioner: SelectPositioner,
  Popup: SelectPopup,
  Item: SelectItem,
};
