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

import { TextArea } from "@blueprintjs/core";
import React, { useCallback } from "react";

import type { TextAreaFieldProps } from "../FormFieldApi.js";

import styles from "./BaseInput.module.css";

const TEXTAREA_STYLE: React.CSSProperties = { resize: "vertical" };

export function TextAreaField({
  id,
  value,
  onChange,
  error,
  placeholder,
  rows,
  wrap,
  minLength,
  maxLength,
  disabled,
}: TextAreaFieldProps): React.ReactElement {
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(event.currentTarget.value);
    },
    [onChange],
  );

  return (
    <TextArea
      id={id}
      className={styles.osdkBaseInput}
      value={value ?? ""}
      onChange={handleChange}
      placeholder={placeholder}
      minLength={minLength}
      maxLength={maxLength}
      disabled={disabled}
      rows={rows}
      wrap={wrap}
      style={TEXTAREA_STYLE}
      aria-invalid={error != null || undefined}
    />
  );
}
