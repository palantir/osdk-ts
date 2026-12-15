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

import { Refresh } from "@blueprintjs/icons";
import React from "react";

import { ActionButton } from "../../base-components/action-button/ActionButton.js";

import styles from "../BaseObjectEditHistory.module.css";

interface EditHistoryHeaderProps {
  objectDisplayName: string | undefined;
  isBusy: boolean;
  onRefresh: (() => void) | undefined;
}

export const EditHistoryHeader: React.NamedExoticComponent<EditHistoryHeaderProps> =
  React.memo(function EditHistoryHeaderFn({
    objectDisplayName,
    isBusy,
    onRefresh,
  }: EditHistoryHeaderProps): React.ReactElement {
    return (
      <header className={styles.header}>
        <div className={styles.headerText}>
          <h2 className={styles.title}>Edit history</h2>
          {objectDisplayName != null && (
            <div className={styles.subject}>{objectDisplayName}</div>
          )}
        </div>
        {onRefresh != null && (
          <ActionButton
            appearance="minimal"
            className={styles.refreshButton}
            aria-label="Refresh history"
            title="Refresh history"
            disabled={isBusy}
            onClick={onRefresh}
          >
            <Refresh size={16} />
          </ActionButton>
        )}
      </header>
    );
  });
