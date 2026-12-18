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

import type { OsdkBase } from "@osdk/api";
import { ObjectEditHistory } from "@osdk/react-components/experimental/object-edit-history";
import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";

import { fauxFoundry } from "../../mocks/fauxFoundry.js";
import {
  editsHistoryErrorHandler,
  editsHistoryHandler,
  usersHandler,
} from "./editsHistoryHandlers.js";

// The fields ObjectEditHistory reads from an object. In an app this is an
// object loaded with `useOsdkObject` or `useOsdkObjects`.
const EMPLOYEE = {
  $apiName: "Employee",
  $objectType: "Employee",
  $primaryKey: 657495071,
  $title: "Ahmed Williams",
} as unknown as OsdkBase<{ type: "object"; apiName: "Employee" }>;

// Story-level handlers replace the global list, so keep FauxFoundry's
// handlers (object metadata) after the edit history mocks.
const DEFAULT_HANDLERS = [
  editsHistoryHandler,
  usersHandler,
  ...fauxFoundry.handlers,
];
const ERROR_HANDLERS = [
  editsHistoryErrorHandler,
  usersHandler,
  ...fauxFoundry.handlers,
];

const PANEL_STYLE: React.CSSProperties = { maxWidth: 420 };

const meta: Meta<typeof ObjectEditHistory> = {
  title: "Beta/ObjectEditHistory/With OSDK",
  component: ObjectEditHistory,
  args: { object: EMPLOYEE, pageSize: 2 },
  decorators: [
    (Story) => (
      <div style={PANEL_STYLE}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "`ObjectEditHistory` loading an Employee's history through the OSDK client. " +
          "The edits history and user endpoints are mocked with Platform API responses; " +
          "object metadata comes from the Storybook ontology.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Two edits per page. Property labels and the icon come from object metadata,
 * user names from the Users API, and an unknown user falls back to their ID.
 */
export const Default: Story = {
  parameters: { msw: { handlers: DEFAULT_HANDLERS } },
};

/** The edits history request fails, so the panel offers a retry. */
export const RequestFailed: Story = {
  name: "Request failed",
  parameters: { msw: { handlers: ERROR_HANDLERS } },
};
