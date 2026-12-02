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

import { Button, MenuItem, Radio, RadioGroup } from "@blueprintjs/core";
import { Select, type ItemRendererProps } from "@blueprintjs/select";
import React, { memo, useCallback } from "react";

import { Input } from "../../../base-components/input/Input.js";
import { Popover } from "../../../base-components/popover/Popover.js";
import type { RelativeDateBound } from "../../FilterListItemApi.js";
import { formatRelativeBound } from "../../utils/resolveRelativeDate.js";

import styles from "./RelativeDateBoundInput.module.css";

type RelativeDateUnit = RelativeDateBound["unit"];
type RelativeDateDirection = RelativeDateBound["direction"];

const UNIT_LABELS: Record<RelativeDateUnit, string> = {
  days: "day(s)",
  weeks: "week(s)",
  months: "month(s)",
  years: "year(s)",
};

const DIRECTION_LABELS: Record<RelativeDateDirection, string> = {
  ago: "ago",
  fromNow: "from now",
};

const DEFAULT_BOUND: RelativeDateBound = {
  count: 0,
  unit: "days",
  direction: "ago",
};

interface RelativeDateBoundInputProps {
  /** Current bound value, or `null` for "Indefinitely". */
  value: RelativeDateBound | null;
  /** Callback when the bound changes. `null` means "Indefinitely". */
  onChange: (value: RelativeDateBound | null) => void;
  /** Placeholder shown when no value is set, e.g. "From" or "To". */
  placeholder: string;
}

function RelativeDateBoundInputInner({
  value,
  onChange,
  placeholder,
}: RelativeDateBoundInputProps): React.ReactElement {
  const mode: "custom" | "indefinitely" =
    value != null ? "custom" : "indefinitely";

  const currentBound = value ?? DEFAULT_BOUND;

  const displayText = value != null ? formatRelativeBound(value) : undefined;

  const handleModeChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.currentTarget.value === "indefinitely") {
        onChange(null);
      } else {
        // Intentional: switching from Indefinitely to Custom resets to
        // DEFAULT_BOUND. The previous custom value is not preserved because
        // Indefinitely clears the bound (value becomes null).
        onChange(currentBound);
      }
    },
    [onChange, currentBound],
  );

  const handleCountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const parsed = parseInt(e.target.value, 10);
      const count = Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
      onChange({ ...currentBound, count });
    },
    [onChange, currentBound],
  );

  const handleUnitChange = useCallback(
    (nextUnit: RelativeDateUnit | null) => {
      if (nextUnit != null) {
        onChange({ ...currentBound, unit: nextUnit });
      }
    },
    [onChange, currentBound],
  );

  const handleDirectionChange = useCallback(
    (nextDirection: RelativeDateDirection | null) => {
      if (nextDirection != null) {
        onChange({ ...currentBound, direction: nextDirection });
      }
    },
    [onChange, currentBound],
  );

  const isCustom = mode === "custom";

  return (
    <Popover.Root>
      <Popover.Trigger
        fill
        endIcon="caret-down"
        text={displayText ?? placeholder}
      />
      <Popover.Portal>
        <Popover.Positioner sideOffset={4}>
          <Popover.Popup className={styles.popover}>
            <RadioGroup
              selectedValue={mode}
              onChange={handleModeChange}
              aria-label={placeholder}
            >
              {/* Custom relative bound */}
              <div className={styles.radioItem}>
                <Radio value="custom" aria-label={`${placeholder} custom`} />
                <div className={styles.customRow}>
                  <Input
                    type="number"
                    className={styles.countInput}
                    value={isCustom ? String(currentBound.count) : "0"}
                    onChange={handleCountChange}
                    disabled={!isCustom}
                    min={0}
                    aria-label={`${placeholder} count`}
                  />
                  <div className={styles.unitSelect}>
                    <RelativeOptionSelect
                      items={Object.keys(UNIT_LABELS) as RelativeDateUnit[]}
                      labels={UNIT_LABELS}
                      value={currentBound.unit}
                      onChange={handleUnitChange}
                      disabled={!isCustom}
                    />
                  </div>
                  <div className={styles.directionSelect}>
                    <RelativeOptionSelect
                      items={
                        Object.keys(DIRECTION_LABELS) as RelativeDateDirection[]
                      }
                      labels={DIRECTION_LABELS}
                      value={currentBound.direction}
                      onChange={handleDirectionChange}
                      disabled={!isCustom}
                    />
                  </div>
                </div>
              </div>

              {/* Indefinitely */}
              <div className={styles.radioItem}>
                <Radio value="indefinitely" label="Indefinitely" />
              </div>
            </RadioGroup>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface RelativeOptionSelectProps<T extends string> {
  items: T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
}

function RelativeOptionSelect<T extends string>({
  items,
  labels,
  value,
  onChange,
  disabled,
}: RelativeOptionSelectProps<T>): React.ReactElement {
  const renderOption = useCallback(
    (item: T, { handleClick, modifiers, ref, id }: ItemRendererProps) => (
      <MenuItem
        key={item}
        ref={ref}
        id={id}
        roleStructure="listoption"
        text={labels[item]}
        active={modifiers.active}
        selected={item === value}
        onClick={handleClick}
      />
    ),
    [labels, value],
  );

  return (
    <Select<T>
      items={items}
      itemRenderer={renderOption}
      onItemSelect={onChange}
      filterable={false}
      disabled={disabled}
      popoverProps={{ minimal: true }}
    >
      <Button disabled={disabled} endIcon="caret-down" text={labels[value]} />
    </Select>
  );
}

export const RelativeDateBoundInput = memo(
  RelativeDateBoundInputInner,
) as typeof RelativeDateBoundInputInner;
