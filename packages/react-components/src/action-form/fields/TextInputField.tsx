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

import { Input } from "../../base-components/input/Input.js";
import type { TextInputFieldProps } from "../FormFieldApi.js";

import styles from "./BaseInput.module.css";

export function TextInputField({
  id,
  value,
  onChange,
  error,
  placeholder,
  minLength,
  maxLength,
  disabled,
}: TextInputFieldProps & { id?: string }): React.ReactElement {
  return (
    <Input
      id={id}
      className={styles.osdkBaseInput}
      type="text"
      value={value ?? ""}
      onValueChange={onChange}
      placeholder={placeholder}
      minLength={minLength}
      maxLength={maxLength}
      disabled={disabled}
      aria-invalid={error != null || undefined}
    />
  );
}
