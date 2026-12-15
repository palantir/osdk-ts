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

import type { IconName } from "@blueprintjs/icons";
import type { ObjectOrInterfaceDefinition, OsdkBase } from "@osdk/api";
import type React from "react";

/**
 * Props for `ObjectEditHistory`, which loads and shows the action edits made
 * to one object.
 */
export interface ObjectEditHistoryProps<
  Q extends ObjectOrInterfaceDefinition = ObjectOrInterfaceDefinition,
> {
  /** The object whose edit history to show. */
  object: OsdkBase<Q>;

  /**
   * The preferred number of edits to load per page.
   * @default 20
   */
  pageSize?: number;

  /**
   * Renders the user who made each edit.
   * @default the user's Foundry name
   */
  renderActor?: RenderEditHistoryActor;

  /** Renders individual property values. */
  renderPropertyValue?: RenderEditHistoryPropertyValue;

  /** Class name applied to the root element. */
  className?: string;
}

/**
 * A single edit made to an object, as rendered by `BaseObjectEditHistory`.
 */
export interface ObjectEditEvent {
  /** Stable identifier for the edit, unique within the history. */
  readonly id: string;

  /** When the edit was made, as an ISO 8601 timestamp. */
  readonly timestamp: string;

  /** Who made the edit. */
  readonly actor: EditHistoryActor;

  /** Display name of the action that produced the edit, if known. */
  readonly actionDisplayName?: string;

  /** What changed. */
  readonly edit: ObjectEditEventData;
}

/**
 * The kind of edit, with the property data relevant to that kind.
 */
export type ObjectEditEventData =
  | {
      readonly type: "create";
      /** Property values the object was created with. */
      readonly properties: readonly CreatedProperty[];
    }
  | {
      readonly type: "modify";
      /** Properties whose values were changed by the edit. */
      readonly changes: readonly PropertyChange[];
    }
  | {
      readonly type: "delete";
    };

/** Icon identifying the object's type, shown on each edit. */
export interface ObjectTypeIcon {
  /** Blueprint icon name. */
  readonly name: IconName;

  /** CSS color for the icon and its tinted background. */
  readonly color?: string;
}

/** The user who made an edit. */
export interface EditHistoryActor {
  /** Identifier of the user. */
  readonly id: string;

  /** Name shown for the user. Falls back to `id` when omitted. */
  readonly displayName?: string;
}

/** A property value set when the object was created. */
export interface CreatedProperty {
  /** Name shown for the property. */
  readonly propertyName: string;

  /** The value the property was created with. */
  readonly value: PropertyValue;
}

/** A property whose value changed in a modify edit. */
export interface PropertyChange {
  /** Name shown for the property. */
  readonly propertyName: string;

  /** Undefined when the previous value is unavailable. */
  readonly previousValue: PropertyValue | undefined;

  /** The value after the edit. */
  readonly newValue: PropertyValue;
}

/**
 * A property value. `null` means the property had no value, which is
 * distinct from `false`, `0`, and the empty string.
 */
export type PropertyValue = string | number | boolean | null;

/**
 * Renders the person who made an edit. Use this to replace the default
 * plain-text name with a richer attribution, such as a user popover.
 *
 * @param actor The user who made the edit
 * @returns The node to render in place of the user's name
 */
export type RenderEditHistoryActor = (
  actor: EditHistoryActor,
) => React.ReactNode;

/**
 * Renders one property value. Use this to apply property-specific
 * formatting, such as dates, currencies, or links.
 *
 * @param value The value to render, or `undefined` when the previous value
 *   is unavailable
 * @param propertyName The name of the property the value belongs to
 * @returns The node to render, or `undefined` to use the default rendering
 */
export type RenderEditHistoryPropertyValue = (
  value: PropertyValue | undefined,
  propertyName: string,
) => React.ReactNode | undefined;
