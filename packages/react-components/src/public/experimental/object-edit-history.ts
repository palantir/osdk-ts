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

// Object edit history - OSDK-aware component
import { ObjectEditHistory as _ObjectEditHistory } from "../../object-edit-history/ObjectEditHistory.js";
import { withOsdkMetrics } from "../../util/withOsdkMetrics.js";
export const ObjectEditHistory: typeof _ObjectEditHistory = withOsdkMetrics(
  _ObjectEditHistory,
  "ObjectEditHistory",
);

// Object edit history - Base component
export { BaseObjectEditHistory } from "../../object-edit-history/BaseObjectEditHistory.js";
export type { BaseObjectEditHistoryProps } from "../../object-edit-history/BaseObjectEditHistory.js";

// Object edit history - Types
export type {
  CreatedProperty,
  EditHistoryActor,
  ObjectEditEvent,
  ObjectEditEventData,
  ObjectEditHistoryProps,
  ObjectTypeIcon,
  PropertyChange,
  PropertyValue,
  RenderEditHistoryActor,
  RenderEditHistoryPropertyValue,
} from "../../object-edit-history/ObjectEditHistoryApi.js";

// Object edit history - Building blocks
export { ObjectEditEventCard } from "../../object-edit-history/components/ObjectEditEventCard.js";
export type { ObjectEditEventCardProps } from "../../object-edit-history/components/ObjectEditEventCard.js";
