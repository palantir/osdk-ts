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

import classnames from "classnames";
import React from "react";

import type {
  CategoryMarkingGroup as CategoryMarkingGroupType,
  CbacBannerData,
  MarkingSelectionState,
  RequiredMarkingGroup,
} from "../types.js";
import { formatCbacError } from "../utils/errorMessages.js";
import { BaseCbacBanner } from "./BaseCbacBanner.js";
import { CategoryMarkingGroup } from "./CategoryMarkingGroup.js";
import { InfoBanner } from "./InfoBanner.js";
import { LoadMoreNotice } from "./LoadMoreNotice.js";
import { ValidationWarning } from "./ValidationWarning.js";

import styles from "./BaseCbacPicker.module.css";

export interface BaseCbacPickerProps {
  categories: CategoryMarkingGroupType[];
  markingStates: Map<string, MarkingSelectionState>;
  banner?: CbacBannerData;
  onMarkingToggle: (markingId: string) => void;
  onDismissBanner?: () => void;
  showInfoBanner?: boolean;
  requiredMarkingGroups?: ReadonlyArray<RequiredMarkingGroup>;
  isValid?: boolean;
  readOnly?: boolean;
  isLoading?: boolean;
  error?: Error;
  validationCallouts?: React.ReactNode;
  /**
   * Whether the server has more markings than the ones shown. When true and
   * `onLoadMore` is set, the picker shows a button to load more.
   * @default false
   */
  hasMoreMarkings?: boolean;
  /**
   * Whether the server has more categories than the ones shown. When true and
   * `onLoadMore` is set, the picker shows a button to load more.
   * @default false
   */
  hasMoreCategories?: boolean;
  /**
   * Whether more markings or categories are being loaded. Disables the
   * load-more button.
   * @default false
   */
  isLoadingMore?: boolean;
  /** Called when the user asks to load more markings or categories. */
  onLoadMore?: () => void;
  className?: string;
}

export function BaseCbacPicker({
  categories,
  markingStates,
  banner,
  onMarkingToggle,
  onDismissBanner,
  showInfoBanner,
  requiredMarkingGroups,
  isValid,
  readOnly,
  isLoading,
  error,
  validationCallouts,
  hasMoreMarkings = false,
  hasMoreCategories = false,
  isLoadingMore = false,
  onLoadMore,
  className,
}: BaseCbacPickerProps): React.ReactElement {
  const errorMessage = error != null ? formatCbacError(error) : undefined;
  const showInitialLoading = isLoading === true && categories.length === 0;
  const showLoadMore = (hasMoreMarkings || hasMoreCategories) && error == null;
  const showValidationWarning =
    isValid === false &&
    requiredMarkingGroups != null &&
    requiredMarkingGroups.length > 0;

  return (
    <div className={classnames(styles.picker, className)}>
      {showInfoBanner === true && (
        <InfoBanner message="Implied markings are (in parentheses)." />
      )}
      {banner != null && (
        <BaseCbacBanner
          classificationString={banner.classificationString}
          textColor={banner.textColor}
          backgroundColors={banner.backgroundColors}
          onDismiss={onDismissBanner}
          className={styles.innerBanner}
        />
      )}
      {errorMessage !== undefined ? (
        <div className={styles.statusMessage} role="alert">
          <p>{errorMessage.title}</p>
          {errorMessage.remediation && <p>{errorMessage.remediation}</p>}
        </div>
      ) : showInitialLoading ? (
        <div className={styles.statusMessage} role="status" aria-live="polite">
          Loading...
        </div>
      ) : (
        <div className={styles.categoriesContainer}>
          {categories.map((group) => (
            <CategoryMarkingGroup
              key={group.category.id}
              categoryName={group.category.name}
              categoryDescription={group.category.description}
              markings={group.markings}
              markingStates={markingStates}
              readOnly={readOnly}
              onMarkingToggle={onMarkingToggle}
            />
          ))}
        </div>
      )}
      {showLoadMore && onLoadMore != null && (
        <LoadMoreNotice
          hasMoreMarkings={hasMoreMarkings}
          hasMoreCategories={hasMoreCategories}
          isLoading={isLoadingMore}
          onLoadMore={onLoadMore}
        />
      )}
      {validationCallouts}
      {showValidationWarning && (
        <ValidationWarning requiredMarkingGroups={requiredMarkingGroups} />
      )}
    </div>
  );
}
