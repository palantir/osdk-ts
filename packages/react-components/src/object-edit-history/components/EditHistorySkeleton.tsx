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

import { SkeletonBar } from "../../base-components/skeleton/SkeletonBar.js";

import styles from "../BaseObjectEditHistory.module.css";
import cardStyles from "./ObjectEditEventCard.module.css";

const SKELETON_CARD_KEYS = ["first", "second", "third"] as const;

/** Placeholder cards shown while the first page of history loads. */
export const EditHistorySkeleton: React.NamedExoticComponent = React.memo(
  function EditHistorySkeletonFn(): React.ReactElement {
    return (
      <div className={styles.eventList} role="status">
        <span className={styles.visuallyHidden}>Loading edit history…</span>
        {SKELETON_CARD_KEYS.map((key) => (
          <div className={cardStyles.card} key={key} aria-hidden={true}>
            <div className={cardStyles.summaryRow}>
              <SkeletonBar className={styles.skeletonIcon} />
              <div className={cardStyles.summaryAndTimestamp}>
                <SkeletonBar width="80%" />
                <SkeletonBar width="35%" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  },
);
