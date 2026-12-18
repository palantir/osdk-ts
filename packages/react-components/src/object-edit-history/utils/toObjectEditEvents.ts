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
import type { ObjectMetadata } from "@osdk/api";
import type {
  EditHistoryEntry,
  EditHistoryPropertyValues,
} from "@osdk/api/unstable";

import type {
  CreatedProperty,
  ObjectEditEvent,
  ObjectEditEventData,
  ObjectTypeIcon,
  PropertyChange,
  PropertyValue,
} from "../ObjectEditHistoryApi.js";

type PropertyMetadata = ObjectMetadata["properties"];

/**
 * Maps edit history entries from the Platform API into the display-ready
 * events the history renders, labelling properties with their display names.
 */
export function toObjectEditEvents(
  entries: readonly EditHistoryEntry[],
  properties: PropertyMetadata | undefined,
): ObjectEditEvent[] {
  return entries.map((entry) => ({
    id: entry.operationId,
    timestamp: entry.timestamp,
    actor: { id: entry.userId },
    edit: toEventData(entry, properties),
  }));
}

function toEventData(
  { edit }: EditHistoryEntry,
  properties: PropertyMetadata | undefined,
): ObjectEditEventData {
  switch (edit.type) {
    case "createEdit":
      return {
        type: "create",
        properties: Object.entries(edit.properties).map(
          ([apiName, value]): CreatedProperty => ({
            propertyName: getPropertyDisplayName(apiName, properties),
            value: toPropertyValue(value),
          }),
        ),
      };
    case "modifyEdit":
      return {
        type: "modify",
        changes: Object.entries(edit.properties).map(
          ([apiName, value]): PropertyChange => ({
            propertyName: getPropertyDisplayName(apiName, properties),
            previousValue: getPreviousValue(edit.previousProperties, apiName),
            newValue: toPropertyValue(value),
          }),
        ),
      };
    case "deleteEdit":
      return { type: "delete" };
  }
}

/**
 * A property missing from the previous values wasn't recorded, which is
 * different from one recorded as having no value.
 */
function getPreviousValue(
  previousProperties: EditHistoryPropertyValues,
  apiName: string,
): PropertyValue | undefined {
  return Object.hasOwn(previousProperties, apiName)
    ? toPropertyValue(previousProperties[apiName])
    : undefined;
}

function getPropertyDisplayName(
  apiName: string,
  properties: PropertyMetadata | undefined,
): string {
  return properties?.[apiName]?.displayName ?? apiName;
}

/**
 * Flattens a wire value into text the history can show. Dates and
 * timestamps arrive as ISO strings; lists and structured values are joined
 * or serialized.
 */
export function toPropertyValue(value: unknown): PropertyValue {
  if (value == null) {
    return null;
  }
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return value.every(isPrimitive)
      ? value.map(String).join(", ")
      : JSON.stringify(value);
  }
  return JSON.stringify(value);
}

function isPrimitive(value: unknown): value is string | number | boolean {
  return (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

/** Uses the object type's Blueprint icon, when it has one. */
export function toObjectTypeIcon(
  icon: ObjectMetadata["icon"],
): ObjectTypeIcon | undefined {
  if (icon?.type !== "blueprint") {
    return undefined;
  }
  return { name: icon.name as IconName, color: icon.color };
}
