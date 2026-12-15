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

import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  CREATED,
  DELETED,
  FIRST_ASSIGNMENT,
  MISSING_PREVIOUS_VALUE_HISTORY,
  SINGLE_CHANGE_HISTORY,
  VALUE_DISTINCTIONS_EVENT,
  VALUE_DISTINCTIONS_HISTORY,
} from "./mockData.js";
import { ObjectEditHistoryDemo } from "./ObjectEditHistoryDemo.js";

const meta: Meta<typeof ObjectEditHistoryDemo> = {
  title: "Beta/ObjectEditHistory",
  component: ObjectEditHistoryDemo,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Edit history for a single object, rendered by `BaseObjectEditHistory` from plain data. " +
          "These stories use synthetic work-order edits shaped after the Foundry Platform " +
          "`getEditsHistory` response, with simulated latency for loading, refresh, and pagination.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/** Several days of edits, newest first, with a date separator per day. */
export const Default: Story = {};

/** A multi-property edit opened to show each before-and-after change. */
export const ExpandedChanges: Story = {
  name: "Expanded changes",
  args: { defaultExpandedEventId: "ri.actions.main.action.repair" },
};

/** Object creation, expanded to list the initial property values. */
export const Created: Story = {
  args: { history: [CREATED], defaultExpandedEventId: CREATED.id },
};

/** A single-property edit, summarized inline without an expand toggle. */
export const Modified: Story = {
  name: "Single change",
  args: { history: SINGLE_CHANGE_HISTORY },
};

/** Object deletion, which has no property details. */
export const Deleted: Story = {
  args: { history: [DELETED] },
};

/** "Location" has no recorded previous value, which differs from "Assignee" being previously unset. */
export const MissingPreviousValue: Story = {
  name: "Missing previous value",
  args: {
    history: MISSING_PREVIOUS_VALUE_HISTORY,
    defaultExpandedEventId: FIRST_ASSIGNMENT.id,
  },
};

/**
 * Unavailable, unset, `false`, `0`, and empty-text values side by side,
 * both in an expanded list and in single-change summaries.
 */
export const ValueDistinctions: Story = {
  name: "Value distinctions",
  args: {
    history: VALUE_DISTINCTIONS_HISTORY,
    pageSize: VALUE_DISTINCTIONS_HISTORY.length,
    defaultExpandedEventId: VALUE_DISTINCTIONS_EVENT.id,
  },
};

/** Two edits per page; "Load older edits" fetches the next page. */
export const Pagination: Story = {
  args: { pageSize: 2 },
};

/** Loading older edits failed. Loaded edits stay visible and Retry succeeds. */
export const RetryOlderEdits: Story = {
  name: "Retry older edits",
  args: { nextPageFailed: true },
};

/** An object with no recorded edits. */
export const Empty: Story = {
  args: { history: [] },
};

/** The first page is still loading. */
export const Loading: Story = {
  args: { initialLoad: "loading" },
};

/** The first page failed. Retry loads the history. */
export const InitialError: Story = {
  name: "Initial error",
  args: { initialLoad: "error" },
};

/** Dark theme, scoped to the story via `OsdkThemeProvider`. */
export const Dark: Story = {
  name: "Dark theme",
  args: {
    theme: "dark",
    defaultExpandedEventId: "ri.actions.main.action.repair",
  },
};
