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

import { Dialog as BlueprintDialog } from "@blueprintjs/core";
import classnames from "classnames";
import React, { useCallback } from "react";

import { useBlueprintPortalContainer } from "../../shared/blueprintPortalContainer.js";
import { usePortalContainer } from "../../shared/PortalContainerContext.js";

import styles from "./Dialog.module.css";

export interface DialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  disablePointerDismissal?: boolean;
}

export function Dialog({
  isOpen,
  onOpenChange,
  title,
  children,
  footer,
  className,
  disablePointerDismissal,
}: DialogProps): React.ReactElement {
  const portalContainer = usePortalContainer();
  const resolvedPortal = useBlueprintPortalContainer(portalContainer);
  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <BlueprintDialog
      isOpen={isOpen && resolvedPortal.ready}
      onClose={handleClose}
      canOutsideClickClose={!disablePointerDismissal}
      portalContainer={resolvedPortal.portalContainer}
      backdropClassName={styles.backdrop}
      className={classnames(styles.popup, className)}
      title={title}
      transitionDuration={0}
    >
      <div className={styles.body}>{children}</div>
      {footer != null && <div className={styles.footer}>{footer}</div>}
    </BlueprintDialog>
  );
}
