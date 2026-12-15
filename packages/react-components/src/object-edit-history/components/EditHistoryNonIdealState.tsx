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

import classNames from "classnames";
import React from "react";

import styles from "../BaseObjectEditHistory.module.css";

interface EditHistoryNonIdealStateProps {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  role: "status" | "alert";
  isError?: boolean;
  action?: React.ReactNode;
}

/** Centered icon and message shown in place of an empty or failed history. */
export const EditHistoryNonIdealState: React.NamedExoticComponent<EditHistoryNonIdealStateProps> =
  React.memo(function EditHistoryNonIdealStateFn({
    icon: Icon,
    title,
    role,
    isError = false,
    action,
  }: EditHistoryNonIdealStateProps): React.ReactElement {
    return (
      <div className={styles.nonIdealState}>
        <span
          className={classNames(
            styles.nonIdealIcon,
            isError && styles.errorText,
          )}
          aria-hidden={true}
        >
          <Icon size={32} />
        </span>
        <div className={styles.nonIdealTitle} role={role}>
          {title}
        </div>
        {action}
      </div>
    );
  });
