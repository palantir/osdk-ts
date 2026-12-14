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

import { Button, ButtonGroup } from "@blueprintjs/core";
import { GridView, Properties } from "@blueprintjs/icons";
import React, { useCallback } from "react";

import type { SidebarMode } from "../PdfViewerApi.js";

import styles from "./PdfViewerSidebarHeader.module.css";

export interface PdfViewerSidebarHeaderProps {
  sidebarMode: SidebarMode;
  onSidebarModeChange: (mode: SidebarMode) => void;
}

export function PdfViewerSidebarHeader({
  sidebarMode,
  onSidebarModeChange,
}: PdfViewerSidebarHeaderProps): React.ReactElement {
  const handleThumbnailsClick = useCallback(
    () => onSidebarModeChange("thumbnails"),
    [onSidebarModeChange],
  );
  const handleOutlineClick = useCallback(
    () => onSidebarModeChange("outline"),
    [onSidebarModeChange],
  );

  return (
    <div className={styles.sidebarHeader}>
      <ButtonGroup className={styles.toggleGroup}>
        <Button
          active={sidebarMode === "thumbnails"}
          className={styles.modeButton}
          aria-label="Page thumbnails"
          aria-pressed={sidebarMode === "thumbnails"}
          onClick={handleThumbnailsClick}
        >
          <GridView size={16} />
        </Button>

        <Button
          active={sidebarMode === "outline"}
          className={styles.modeButton}
          aria-label="Document outline"
          aria-pressed={sidebarMode === "outline"}
          onClick={handleOutlineClick}
        >
          <Properties size={16} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
