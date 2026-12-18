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
  ObjectEditEventCard,
  type ObjectEditEventData,
  type RenderEditHistoryActor,
} from "@osdk/react-components/experimental/object-edit-history";
import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";

import { ControlledObjectEditEventCard } from "./ControlledObjectEditEventCard.js";
import {
  JON,
  MAYA,
  WORK_ORDER_ICON,
  WORK_ORDER_NAME,
  WORK_ORDER_TYPE_NAME,
} from "./mockData.js";

const TWO_HOURS_AGO = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

const meta: Meta<typeof ObjectEditEventCard> = {
  title: "Beta/ObjectEditHistory/Building Blocks/ObjectEditEventCard",
  component: ObjectEditEventCard,
  args: {
    timestamp: TWO_HOURS_AGO,
    actor: MAYA,
    objectDisplayName: WORK_ORDER_NAME,
    objectTypeDisplayName: WORK_ORDER_TYPE_NAME,
    objectTypeIcon: WORK_ORDER_ICON,
    actionDisplayName: "Complete maintenance",
  },
  decorators: [
    (Story) => (
      <div style={CARD_FRAME_STYLE}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "One edit to an object: a summary sentence, relative timestamp, and expandable " +
          "property diffs. Takes display-ready props, so it renders the same whether the " +
          "edit came from the Foundry Platform API or another source.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const CARD_FRAME_STYLE: React.CSSProperties = { maxWidth: 420 };

function modify(
  ...changes: Extract<ObjectEditEventData, { type: "modify" }>["changes"]
): ObjectEditEventData {
  return { type: "modify", changes };
}

/** Object creation, expanded to show the initial values. */
export const Created: Story = {
  args: {
    actionDisplayName: "Create work order",
    defaultExpanded: true,
    eventData: {
      type: "create",
      properties: [
        { propertyName: "Title", value: "Replace pressure sensor" },
        { propertyName: "Status", value: "Open" },
        { propertyName: "Priority", value: "High" },
        { propertyName: "Assignee", value: null },
      ],
    },
  },
};

/** Object deletion. There are no property diffs to show. */
export const Deleted: Story = {
  args: {
    actionDisplayName: "Delete work order",
    eventData: { type: "delete" },
  },
};

/** One changed property is described in full by the summary, with no toggle. */
export const SingleChange: Story = {
  name: "Single change",
  args: {
    eventData: modify({
      propertyName: "Status",
      previousValue: "In progress",
      newValue: "Complete",
    }),
  },
};

/** A property that had no value before. */
export const SingleSet: Story = {
  name: "Single change: set",
  args: {
    eventData: modify({
      propertyName: "Assignee",
      previousValue: null,
      newValue: "Jon Bell",
    }),
  },
};

/** A property whose value was removed. */
export const SingleCleared: Story = {
  name: "Single change: cleared",
  args: {
    eventData: modify({
      propertyName: "Follow-up",
      previousValue: "Inspect seal",
      newValue: null,
    }),
  },
};

/** An action wrote the same value the property already had. */
export const SingleKept: Story = {
  name: "Single change: kept",
  args: {
    eventData: modify({
      propertyName: "Priority",
      previousValue: "High",
      newValue: "High",
    }),
  },
};

/** An action wrote every property without changing any of them. */
export const AllKept: Story = {
  name: "All kept",
  args: {
    defaultExpanded: true,
    eventData: modify(
      { propertyName: "Priority", previousValue: "High", newValue: "High" },
      { propertyName: "Assignee", previousValue: null, newValue: null },
    ),
  },
};

/** Several properties changed, including one written without changing. */
export const MultipleEdits: Story = {
  name: "Multiple edits",
  args: {
    defaultExpanded: true,
    eventData: modify(
      {
        propertyName: "Status",
        previousValue: "In progress",
        newValue: "Complete",
      },
      { propertyName: "Hours logged", previousValue: null, newValue: 2.5 },
      {
        propertyName: "Follow-up",
        previousValue: "Inspect seal",
        newValue: null,
      },
    ),
  },
};

/** "Kept" rows appear among real changes but don't count toward the summary. */
export const WithUnchangedRows: Story = {
  name: "With unchanged rows",
  args: {
    defaultExpanded: true,
    eventData: modify(
      {
        propertyName: "Status",
        previousValue: "Open",
        newValue: "In progress",
      },
      {
        propertyName: "Assignee",
        previousValue: "Maya Chen",
        newValue: "Jon Bell",
      },
      { propertyName: "Priority", previousValue: "High", newValue: "High" },
    ),
  },
};

/** The history didn't record the previous value, so it shows as unavailable. */
export const UnavailablePreviousValue: Story = {
  name: "Unavailable previous value",
  args: {
    defaultExpanded: true,
    eventData: modify(
      {
        propertyName: "Notes",
        previousValue: undefined,
        newValue: "Ordered part",
      },
      { propertyName: "Status", previousValue: undefined, newValue: "Blocked" },
    ),
  },
};

/** Long property names and values are shortened, with the full text in a tooltip. */
export const LongValues: Story = {
  name: "Long values",
  args: {
    defaultExpanded: true,
    objectDisplayName:
      "WO-1042 · Replace the pressure sensor on the north compressor and recalibrate",
    eventData: modify(
      {
        propertyName: "Technician notes for the follow-up inspection visit",
        previousValue:
          "Seal looked worn during the last visit; recommend replacing it when the new sensor is installed.",
        newValue:
          "Seal replaced along with the sensor. Pressure held steady at operating level for thirty minutes.",
      },
      {
        propertyName: "Status",
        previousValue: "In progress",
        newValue: "Complete",
      },
    ),
  },
};

/** More than three changed properties show "See all" for the rest. */
export const SeeAll: Story = {
  name: "See all",
  args: {
    defaultExpanded: true,
    eventData: modify(
      { propertyName: "Status", previousValue: "Open", newValue: "Complete" },
      { propertyName: "Assignee", previousValue: null, newValue: "Jon Bell" },
      { propertyName: "Hours logged", previousValue: 0, newValue: 4 },
      { propertyName: "Parts used", previousValue: null, newValue: "PS-220" },
      {
        propertyName: "Follow-up",
        previousValue: "Inspect seal",
        newValue: null,
      },
    ),
  },
};

/** Without an object type icon the card falls back to a generic edit icon. */
export const WithoutObjectTypeIcon: Story = {
  name: "Without object type icon",
  args: {
    objectTypeIcon: undefined,
    objectTypeDisplayName: undefined,
    eventData: { type: "delete" },
  },
};

/** The caller owns expansion and can open or close the card from elsewhere. */
export const ControlledExpansion: Story = {
  name: "Controlled expansion",
  args: {
    eventData: modify(
      { propertyName: "Status", previousValue: "Open", newValue: "Complete" },
      { propertyName: "Hours logged", previousValue: 0, newValue: 2.5 },
    ),
  },
  render: (args) => <ControlledObjectEditEventCard {...args} />,
};

const renderActorAsMention: RenderEditHistoryActor = (actor) => (
  <a href={`#user-${actor.id}`}>@{actor.displayName ?? actor.id}</a>
);

/** `renderActor` replaces the default name, for example with a profile link. */
export const CustomUserRenderer: Story = {
  name: "Custom user renderer",
  args: {
    actor: JON,
    renderActor: renderActorAsMention,
    eventData: modify({
      propertyName: "Assignee",
      previousValue: "Maya Chen",
      newValue: "Jon Bell",
    }),
  },
};
