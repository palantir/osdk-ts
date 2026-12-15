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

import type {
  EditHistoryActor,
  ObjectEditEvent,
  ObjectTypeIcon,
} from "@osdk/react-components/experimental/object-edit-history";

// Shaped after `ObjectEditHistoryEntry` from the Foundry Platform API
// (`ObjectTypesV2.getEditsHistory`): `id` is the action's operation RID and
// `actor.id` the Multipass user ID, with names resolved separately.

export const WORK_ORDER_NAME = "WO-1042 · Replace pressure sensor";
export const WORK_ORDER_TYPE_NAME = "Work order";
export const WORK_ORDER_ICON: ObjectTypeIcon = {
  name: "wrench",
  color: "var(--bp-palette-orange-3)",
};

export const MAYA: EditHistoryActor = {
  id: "5e1c3a52-8f0b-4b5e-9a7d-2c6f1d3e4a01",
  displayName: "Maya Chen",
};
export const JON: EditHistoryActor = {
  id: "9b2d7f64-1c3e-4a8b-b5d2-7e9f0a1b2c02",
  displayName: "Jon Bell",
};
const ROBIN: EditHistoryActor = {
  id: "c4e8a1b3-6d2f-4e7a-8c9b-0d1e2f3a4b03",
  displayName: "Robin Patel",
};

const COMPLETED_MAINTENANCE: ObjectEditEvent = {
  id: "ri.actions.main.action.repair",
  timestamp: "2026-12-14T15:42:00Z",
  actor: MAYA,
  actionDisplayName: "Complete maintenance",
  edit: {
    type: "modify",
    changes: [
      {
        propertyName: "Status",
        previousValue: "In progress",
        newValue: "Complete",
      },
      { propertyName: "Hours logged", previousValue: 0, newValue: 2.5 },
      {
        propertyName: "Follow-up",
        previousValue: "Inspect seal",
        newValue: null,
      },
    ],
  },
};

const REASSIGNED: ObjectEditEvent = {
  id: "ri.actions.main.action.assign",
  timestamp: "2026-12-14T13:08:00Z",
  actor: JON,
  actionDisplayName: "Reassign work order",
  edit: {
    type: "modify",
    changes: [
      {
        propertyName: "Assignee",
        previousValue: "Jon Bell",
        newValue: "Maya Chen",
      },
    ],
  },
};

const STARTED_MAINTENANCE: ObjectEditEvent = {
  id: "ri.actions.main.action.start",
  timestamp: "2026-12-13T16:30:00Z",
  actor: JON,
  actionDisplayName: "Start maintenance",
  edit: {
    type: "modify",
    changes: [
      {
        propertyName: "Status",
        previousValue: "Open",
        newValue: "In progress",
      },
      { propertyName: "On hold", previousValue: true, newValue: false },
    ],
  },
};

const RAISED_PRIORITY: ObjectEditEvent = {
  id: "ri.actions.main.action.priority",
  timestamp: "2026-12-13T10:20:00Z",
  actor: ROBIN,
  actionDisplayName: "Raise priority",
  edit: {
    type: "modify",
    changes: [
      { propertyName: "Priority", previousValue: "Normal", newValue: "High" },
    ],
  },
};

/** "Location" was not captured in the previous values, so it is unavailable. */
export const FIRST_ASSIGNMENT: ObjectEditEvent = {
  id: "ri.actions.main.action.assign-first",
  timestamp: "2026-12-12T09:12:00Z",
  actor: ROBIN,
  actionDisplayName: "Assign work order",
  edit: {
    type: "modify",
    changes: [
      { propertyName: "Assignee", previousValue: null, newValue: "Jon Bell" },
      {
        propertyName: "Location",
        previousValue: undefined,
        newValue: "Hangar 2",
      },
    ],
  },
};

export const CREATED: ObjectEditEvent = {
  id: "ri.actions.main.action.create",
  timestamp: "2026-12-12T08:25:00Z",
  actor: ROBIN,
  actionDisplayName: "Create work order",
  edit: {
    type: "create",
    properties: [
      { propertyName: "Title", value: "Replace pressure sensor" },
      { propertyName: "Status", value: "Open" },
      { propertyName: "Priority", value: "Normal" },
      { propertyName: "Assignee", value: null },
    ],
  },
};

export const DELETED: ObjectEditEvent = {
  id: "ri.actions.main.action.remove",
  timestamp: "2026-12-15T12:30:00Z",
  actor: ROBIN,
  actionDisplayName: "Delete work order",
  edit: { type: "delete" },
};

/** Full history of the work order, newest first. */
export const WORK_ORDER_HISTORY: readonly ObjectEditEvent[] = [
  COMPLETED_MAINTENANCE,
  REASSIGNED,
  STARTED_MAINTENANCE,
  RAISED_PRIORITY,
  FIRST_ASSIGNMENT,
  CREATED,
];

export const SINGLE_CHANGE_HISTORY: readonly ObjectEditEvent[] = [REASSIGNED];
export const MISSING_PREVIOUS_VALUE_HISTORY: readonly ObjectEditEvent[] = [
  FIRST_ASSIGNMENT,
  CREATED,
];

/**
 * One edit per kind of previous value that has no visible text of its own,
 * plus the falsy values that must not be mistaken for them.
 */
export const VALUE_DISTINCTIONS_EVENT: ObjectEditEvent = {
  id: "ri.actions.main.action.value-distinctions",
  timestamp: "2026-12-14T11:05:00Z",
  actor: MAYA,
  actionDisplayName: "Update work order",
  edit: {
    type: "modify",
    changes: [
      {
        propertyName: "Inspection notes",
        previousValue: undefined,
        newValue: "Seal replaced",
      },
      { propertyName: "Assignee", previousValue: null, newValue: "Maya Chen" },
      { propertyName: "On hold", previousValue: false, newValue: true },
      { propertyName: "Hours logged", previousValue: 0, newValue: 1.5 },
      {
        propertyName: "Customer reference",
        previousValue: "",
        newValue: "CR-77",
      },
    ],
  },
};

export const VALUE_DISTINCTIONS_HISTORY: readonly ObjectEditEvent[] = [
  VALUE_DISTINCTIONS_EVENT,
  {
    id: "ri.actions.main.action.unknown-previous",
    timestamp: "2026-12-14T10:40:00Z",
    actor: JON,
    edit: {
      type: "modify",
      changes: [
        {
          propertyName: "Inspection notes",
          previousValue: undefined,
          newValue: "Awaiting parts",
        },
      ],
    },
  },
  {
    id: "ri.actions.main.action.cleared",
    timestamp: "2026-12-14T10:15:00Z",
    actor: JON,
    edit: {
      type: "modify",
      changes: [
        {
          propertyName: "Follow-up",
          previousValue: "Call vendor",
          newValue: null,
        },
      ],
    },
  },
  {
    id: "ri.actions.main.action.zero",
    timestamp: "2026-12-14T09:50:00Z",
    actor: ROBIN,
    edit: {
      type: "modify",
      changes: [
        { propertyName: "Hours logged", previousValue: 0, newValue: 0.5 },
      ],
    },
  },
  {
    id: "ri.actions.main.action.empty-text",
    timestamp: "2026-12-14T09:30:00Z",
    actor: ROBIN,
    edit: {
      type: "modify",
      changes: [
        {
          propertyName: "Customer reference",
          previousValue: "CR-76",
          newValue: "",
        },
      ],
    },
  },
];
