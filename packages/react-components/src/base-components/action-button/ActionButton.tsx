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
  type ButtonProps as BlueprintButtonProps,
} from "@blueprintjs/core";
import classNames from "classnames";
import React from "react";

import styles from "./ActionButton.module.css";

export interface ButtonProps extends Omit<BlueprintButtonProps, "variant"> {
  variant?: "primary" | "secondary";
  appearance?: "default" | "minimal";
}

export const ActionButton: React.MemoExoticComponent<
  React.ForwardRefExoticComponent<
    ButtonProps & React.RefAttributes<HTMLButtonElement>
  >
> = React.memo(
  React.forwardRef<HTMLButtonElement, ButtonProps>(function ActionButton(
    { variant = "secondary", appearance = "default", className, ...rest },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        intent={variant === "primary" ? "primary" : "none"}
        variant={appearance === "minimal" ? "minimal" : "solid"}
        className={classNames(
          styles.button,
          variant === "primary" ? styles.primaryButton : styles.secondaryButton,
          appearance === "minimal" && styles.minimalButton,
          className,
        )}
        {...rest}
      />
    );
  }),
);
