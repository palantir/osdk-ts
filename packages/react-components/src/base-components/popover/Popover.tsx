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

import {
  Button,
  PopoverNext,
  type ButtonProps as BlueprintButtonProps,
  type PopoverNextPlacement,
} from "@blueprintjs/core";
import classnames from "classnames";
import React from "react";

import { useBlueprintPortalContainer } from "../../shared/blueprintPortalContainer.js";
import type { PortalContainer } from "../../shared/PortalDismissLayer.js";

type PopoverSide = "top" | "right" | "bottom" | "left";
type PopoverAlign = "start" | "center" | "end";

interface PopoverRootProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean | "trap-focus";
  disabled?: boolean;
  manualTrigger?: boolean;
}

interface PopoverTriggerProps extends BlueprintButtonProps {
  render?: React.ReactElement<{
    className?: string;
    children?: React.ReactNode;
    ref?: React.Ref<HTMLElement>;
  }>;
  nativeButton?: boolean;
  openOnHover?: boolean;
}

interface PopoverPortalProps {
  children: React.ReactNode;
  container?: PortalContainer;
  ref?: React.Ref<HTMLDivElement>;
}

interface PopoverPositionerProps {
  children: React.ReactNode;
  className?: string;
  side?: PopoverSide;
  align?: PopoverAlign;
  sideOffset?: number;
  anchor?: React.RefObject<HTMLElement | null>;
  collisionBoundary?: Element | Element[] | "clipping-ancestors";
}

interface PopoverPopupProps extends React.HTMLAttributes<HTMLDivElement> {
  finalFocus?: boolean;
}

function PopoverRoot({
  children,
  open,
  onOpenChange,
  disabled,
  manualTrigger = false,
}: PopoverRootProps): React.ReactElement {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = open ?? internalOpen;
  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );
  const nodes = React.Children.toArray(children);
  const portal = nodes.find(
    (child) => React.isValidElement(child) && child.type === PopoverPortal,
  ) as React.ReactElement<PopoverPortalProps> | undefined;
  const targetNodes = nodes.filter((node) => node !== portal);
  const target = targetNodes.length === 1 ? targetNodes[0] : <>{targetNodes}</>;
  const positioner = React.Children.toArray(portal?.props.children).find(
    (child) => React.isValidElement(child) && child.type === PopoverPositioner,
  ) as React.ReactElement<PopoverPositionerProps> | undefined;
  const trigger = nodes.find(
    (child) => React.isValidElement(child) && child.type === PopoverTrigger,
  ) as React.ReactElement<PopoverTriggerProps> | undefined;
  const placement =
    positioner?.props.side == null
      ? undefined
      : (`${positioner.props.side}${positioner.props.align != null && positioner.props.align !== "center" ? `-${positioner.props.align}` : ""}` as PopoverNextPlacement);
  const resolvedPortal = useBlueprintPortalContainer(portal?.props.container);
  const nativeTarget =
    React.isValidElement(target) && typeof target.type === "string"
      ? (target as React.ReactElement<
          React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }
        >)
      : undefined;

  return (
    <PopoverNext
      content={<>{isOpen ? portal : <span />}</>}
      isOpen={isOpen && resolvedPortal.ready}
      onInteraction={handleOpenChange}
      disabled={disabled}
      interactionKind={trigger?.props.openOnHover ? "hover" : "click"}
      targetProps={
        trigger?.props.openOnHover
          ? { onClick: () => handleOpenChange(!isOpen) }
          : undefined
      }
      portalContainer={resolvedPortal.portalContainer}
      popoverRef={
        (
          portal as
            | (React.ReactElement & { ref?: React.Ref<HTMLDivElement> })
            | undefined
        )?.ref
      }
      popoverClassName={positioner?.props.className}
      placement={placement}
      middleware={{ offset: { mainAxis: positioner?.props.sideOffset ?? 4 } }}
      enforceFocus={false}
      autoFocus={false}
      shouldReturnFocusOnClose={false}
      renderTarget={
        nativeTarget == null
          ? undefined
          : ({ isOpen: _isOpen, ...props }) =>
              React.cloneElement(nativeTarget, {
                ...props,
                className: classnames(
                  props.className,
                  nativeTarget.props.className,
                ),
                ref: (element: HTMLElement | null) => {
                  assignRef(props.ref, element);
                  assignRef(
                    (
                      nativeTarget as React.ReactElement & {
                        ref?: React.Ref<HTMLElement>;
                      }
                    ).ref,
                    element,
                  );
                },
                onClick: (event: React.MouseEvent<HTMLElement>) => {
                  nativeTarget.props.onClick?.(event);
                  if (!manualTrigger) {
                    props.onClick?.(event);
                  }
                },
                onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
                  nativeTarget.props.onKeyDown?.(event);
                  if (!manualTrigger) {
                    props.onKeyDown?.(event);
                  }
                },
              })
      }
      targetTagName={nativeTarget == null ? "div" : undefined}
      transitionDuration={0}
    >
      {nativeTarget == null ? target : undefined}
    </PopoverNext>
  );
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref != null) {
    (ref as React.MutableRefObject<T | null>).current = value;
  }
}

const PopoverTrigger: React.ForwardRefExoticComponent<
  PopoverTriggerProps & React.RefAttributes<HTMLElement>
> = React.forwardRef<HTMLElement, PopoverTriggerProps>(
  function PopoverTrigger(
    {
      render,
      nativeButton: _nativeButton,
      openOnHover: _openOnHover,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    if (render != null) {
      return React.cloneElement(
        render,
        {
          ...rest,
          ref: (element: HTMLElement | null) => {
            assignRef(ref, element);
            assignRef(
              (render as React.ReactElement & { ref?: React.Ref<HTMLElement> })
                .ref,
              element,
            );
          },
          className: classnames(render.props.className, className),
        },
        children ?? render.props.children,
      );
    }
    return (
      <Button
        {...rest}
        className={className}
        ref={ref as React.Ref<HTMLButtonElement>}
      >
        {children}
      </Button>
    );
  },
);

const PopoverPortal: React.ForwardRefExoticComponent<
  Omit<PopoverPortalProps, "ref"> & React.RefAttributes<HTMLDivElement>
> = React.forwardRef<
  HTMLDivElement,
  Omit<PopoverPortalProps, "ref">
>(function PopoverPortal({ children }, _ref) {
  return <>{children}</>;
});

function PopoverPositioner({
  children,
}: PopoverPositionerProps): React.ReactElement {
  return <>{children}</>;
}

const PopoverPopup: React.ForwardRefExoticComponent<
  PopoverPopupProps & React.RefAttributes<HTMLDivElement>
> = React.forwardRef<HTMLDivElement, PopoverPopupProps>(
  function PopoverPopup({ finalFocus: _finalFocus, children, ...rest }, ref) {
    return (
      <div {...rest} ref={ref}>
        {children}
      </div>
    );
  },
);

export const Popover: {
  Root: typeof PopoverRoot;
  Trigger: typeof PopoverTrigger;
  Portal: typeof PopoverPortal;
  Positioner: typeof PopoverPositioner;
  Popup: typeof PopoverPopup;
} = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Portal: PopoverPortal,
  Positioner: PopoverPositioner,
  Popup: PopoverPopup,
};
