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

import { Tooltip as BlueprintTooltip } from "@blueprintjs/core";
import classnames from "classnames";
import React from "react";

export interface TooltipProps {
  children: React.ReactNode;
  disabled?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface TooltipTriggerProps extends React.HTMLAttributes<HTMLSpanElement> {
  render?: React.ReactElement<{
    className?: string;
    children?: React.ReactNode;
  }>;
  delay?: number;
}

interface TooltipPositionerProps {
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  className?: string;
}

const TOOLTIP_TRIGGER_DELAY_MS = 200;

function TooltipRoot({
  children,
  disabled,
  defaultOpen,
  open,
  onOpenChange,
}: TooltipProps): React.ReactElement {
  const elements = React.Children.toArray(children);
  const trigger = elements.find(
    (child) => React.isValidElement(child) && child.type === TooltipTrigger,
  ) as React.ReactElement<TooltipTriggerProps> | undefined;
  const portal = elements.find(
    (child) => React.isValidElement(child) && child.type === TooltipPortal,
  ) as React.ReactElement<{ children: React.ReactNode }> | undefined;
  const positioner = React.Children.toArray(portal?.props.children).find(
    (child) => React.isValidElement(child) && child.type === TooltipPositioner,
  ) as React.ReactElement<TooltipPositionerProps> | undefined;

  return (
    <BlueprintTooltip
      content={<>{portal}</>}
      disabled={disabled}
      defaultIsOpen={defaultOpen}
      isOpen={open}
      onInteraction={onOpenChange}
      hoverOpenDelay={trigger?.props.delay ?? TOOLTIP_TRIGGER_DELAY_MS}
      placement={positioner?.props.side ?? "top"}
      modifiers={{
        offset: { options: { offset: [0, positioner?.props.sideOffset ?? 4] } },
      }}
    >
      {trigger}
    </BlueprintTooltip>
  );
}

function TooltipProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return <>{children}</>;
}

function TooltipTrigger({
  className,
  children,
  render,
  delay: _delay,
  ...rest
}: TooltipTriggerProps): React.ReactElement {
  if (render != null) {
    return React.cloneElement(
      render,
      {
        ...rest,
        className: classnames(render.props.className, className),
      },
      children ?? render.props.children,
    );
  }
  return (
    <span {...rest} className={className}>
      {children}
    </span>
  );
}

function TooltipPortal({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return <>{children}</>;
}

function TooltipPositioner({
  children,
}: TooltipPositionerProps): React.ReactElement {
  return <>{children}</>;
}

function TooltipPopup({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div {...rest} className={className}>
      {children}
    </div>
  );
}

export function TooltipArrow(): React.ReactElement {
  return <></>;
}

export const Tooltip: {
  Root: typeof TooltipRoot;
  Provider: typeof TooltipProvider;
  Trigger: typeof TooltipTrigger;
  Portal: typeof TooltipPortal;
  Positioner: typeof TooltipPositioner;
  Popup: typeof TooltipPopup;
  Arrow: typeof TooltipArrow;
} = {
  Root: TooltipRoot,
  Provider: TooltipProvider,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Popup: TooltipPopup,
  Arrow: TooltipArrow,
};
