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

import { Radio, RadioGroup } from "@blueprintjs/core";
import React, { useCallback, useMemo } from "react";

import { typedReactMemo } from "../../shared/typedMemo.js";
import type { RadioButtonsFieldProps } from "../FormFieldApi.js";

import styles from "./RadioButtonsField.module.css";

export const RadioButtonsField: <V>(
  props: RadioButtonsFieldProps<V>,
) => React.ReactElement = typedReactMemo(function RadioButtonsFieldFn<V>({
  id,
  value,
  onChange,
  options,
  orientation,
  disabled,
}: RadioButtonsFieldProps<V>): React.ReactElement {
  const selectedLabel = useMemo(
    () =>
      value != null
        ? options.find((opt) => opt.value === value)?.label
        : undefined,
    [options, value],
  );

  const handleValueChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const match = options.find(
        (opt) => opt.label === event.currentTarget.value,
      );
      onChange?.(match?.value ?? null);
    },
    [options, onChange],
  );

  return (
    <RadioGroup
      id={id}
      className={styles.osdkRadioGroup}
      data-orientation={orientation ?? "vertical"}
      selectedValue={selectedLabel}
      onChange={handleValueChange}
      disabled={disabled}
    >
      {options.map((option) => (
        <Radio
          key={option.label}
          value={option.label}
          className={styles.osdkRadioItem}
          disabled={disabled}
          label={option.label}
        />
      ))}
    </RadioGroup>
  );
});
