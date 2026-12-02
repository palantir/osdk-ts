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

import { Button, Menu, MenuItem, PopoverNext } from "@blueprintjs/core";
import React, { memo, useCallback, useMemo } from "react";

import { CheckIcon, ChevronDownIcon, ExcludeIcon } from "./FilterIcons.js";
import { useFilterListBoundary } from "./FilterListBoundaryContext.js";

interface ExcludeDropdownProps {
  isExcluding: boolean;
  onToggleExclude: () => void;
}

const MENU_MIDDLEWARE = { offset: { mainAxis: 4 } };

function ExcludeDropdownInner({
  isExcluding,
  onToggleExclude,
}: ExcludeDropdownProps): React.ReactElement {
  const collisionBoundary = useFilterListBoundary();
  const label = isExcluding ? "Excluding" : "Keeping";

  const handleSelectKeeping = useCallback(() => {
    if (isExcluding) {
      onToggleExclude();
    }
  }, [isExcluding, onToggleExclude]);

  const handleSelectExcluding = useCallback(() => {
    if (!isExcluding) {
      onToggleExclude();
    }
  }, [isExcluding, onToggleExclude]);

  const content = useMemo(
    () => (
      <Menu>
        <MenuItem
          onClick={handleSelectKeeping}
          icon={!isExcluding ? <CheckIcon /> : <span />}
          text="Keeping"
        />
        <MenuItem
          onClick={handleSelectExcluding}
          icon={isExcluding ? <CheckIcon /> : <span />}
          text="Excluding"
        />
      </Menu>
    ),
    [handleSelectKeeping, handleSelectExcluding, isExcluding],
  );

  return (
    <PopoverNext
      content={content}
      boundary={collisionBoundary}
      middleware={MENU_MIDDLEWARE}
      placement="bottom-start"
      transitionDuration={0}
    >
      <Button
        variant="minimal"
        icon={isExcluding ? <ExcludeIcon /> : undefined}
        rightIcon={<ChevronDownIcon />}
        text={label}
        aria-label={label}
        data-excluding={isExcluding || undefined}
      />
    </PopoverNext>
  );
}

export const ExcludeDropdown: React.MemoExoticComponent<
  typeof ExcludeDropdownInner
> = memo(ExcludeDropdownInner);
