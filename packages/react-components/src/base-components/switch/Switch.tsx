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
  Switch as BlueprintSwitch,
  type SwitchProps as BlueprintSwitchProps,
} from "@blueprintjs/core";
import React, { useCallback, useState } from "react";

interface SwitchProps extends Omit<BlueprintSwitchProps, "onChange"> {
  onCheckedChange?: (checked: boolean) => void;
}

export function Switch({
  className,
  onCheckedChange,
  checked,
  defaultChecked,
  ...rest
}: SwitchProps): React.ReactElement {
  const [internalChecked, setInternalChecked] = useState(
    defaultChecked ?? false,
  );
  const isChecked = checked ?? internalChecked;
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextChecked = event.currentTarget.checked;
      if (checked === undefined) setInternalChecked(nextChecked);
      onCheckedChange?.(nextChecked);
    },
    [checked, onCheckedChange],
  );

  return (
    <BlueprintSwitch
      {...rest}
      className={className}
      checked={isChecked}
      onChange={handleChange}
      role="switch"
      aria-checked={isChecked}
      tagName="span"
    />
  );
}
