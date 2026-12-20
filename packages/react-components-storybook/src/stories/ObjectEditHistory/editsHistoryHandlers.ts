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

import { http, HttpResponse, type RequestHandler } from "msw";

// Platform API responses for one Employee's edit history, in the shape
// `ObjectTypesV2.getEditsHistory` returns: property values keyed by API name,
// and previous values only for properties the server recorded.

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function ago(ms: number): string {
  return new Date(Date.now() - ms).toISOString();
}

const EMPLOYEE_KEY = {
  employeeNumber: { type: "integerValue", value: 657495071 },
};

const ENTRIES = [
  {
    operationId: "ri.actions.main.action.promote",
    actionTypeRid: "ri.actions.main.action-type.promote-employee",
    userId: "maya",
    timestamp: ago(2 * HOUR_MS),
    edit: {
      type: "modifyEdit",
      previousProperties: { jobTitle: "Engineer", department: "Platform" },
      properties: {
        jobTitle: "Senior Engineer",
        department: "Platform",
        team: "Ontology",
      },
    },
  },
  {
    operationId: "ri.actions.main.action.move-office",
    actionTypeRid: "ri.actions.main.action-type.move-office",
    userId: "jon",
    timestamp: ago(DAY_MS + 3 * HOUR_MS),
    edit: {
      type: "modifyEdit",
      previousProperties: { primaryOfficeId: "NYC" },
      properties: { primaryOfficeId: "LDN" },
    },
  },
  {
    operationId: "ri.actions.main.action.clear-email",
    actionTypeRid: "ri.actions.main.action-type.update-contact",
    userId: "maya",
    timestamp: ago(3 * DAY_MS),
    edit: {
      type: "modifyEdit",
      previousProperties: { emailPrimaryWork: "ahmed@old.example.com" },
      properties: { emailPrimaryWork: null },
    },
  },
  {
    operationId: "ri.actions.main.action.hire",
    actionTypeRid: "ri.actions.main.action-type.hire-employee",
    userId: "unknown-user",
    timestamp: ago(9 * DAY_MS),
    edit: {
      type: "createEdit",
      properties: {
        employeeNumber: 657495071,
        fullName: "Ahmed Williams",
        jobTitle: "Engineer",
        department: "Platform",
        primaryOfficeId: "NYC",
      },
    },
  },
].map((entry) => ({ ...entry, objectPrimaryKey: EMPLOYEE_KEY }));

const USERS: Record<string, { givenName: string; familyName: string }> = {
  maya: { givenName: "Maya", familyName: "Chen" },
  jon: { givenName: "Jon", familyName: "Bell" },
};

const LATENCY_MS = 500;

function delay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
}

/** Serves the history in pages, using the entry offset as the page token. */
export const editsHistoryHandler: RequestHandler = http.post(
  "*/api/v2/ontologies/:ontology/objectTypes/:objectType/editsHistory",
  async ({ request }) => {
    const body = (await request.json()) as {
      pageSize?: number;
      pageToken?: string;
    };
    await delay();
    const start = Number(body.pageToken ?? 0);
    const end = start + (body.pageSize ?? ENTRIES.length);
    return HttpResponse.json({
      data: ENTRIES.slice(start, end),
      nextPageToken: end < ENTRIES.length ? String(end) : undefined,
    });
  },
);

/** Fails every edit history request, as when the user lacks access. */
export const editsHistoryErrorHandler: RequestHandler = http.post(
  "*/api/v2/ontologies/:ontology/objectTypes/:objectType/editsHistory",
  async () => {
    await delay();
    return HttpResponse.json(
      {
        errorCode: "PERMISSION_DENIED",
        errorName: "EditsHistoryPermissionDenied",
      },
      { status: 403 },
    );
  },
);

/** Resolves known users by ID; anyone else is not found. */
export const usersHandler: RequestHandler = http.get(
  "*/api/v2/admin/users/:userId",
  ({ params }) => {
    const userId = String(params.userId);
    const user = USERS[userId];
    if (user == null) {
      return HttpResponse.json(
        { errorCode: "NOT_FOUND", errorName: "UserNotFound" },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      id: userId,
      username: userId,
      realm: "palantir-internal-realm",
      status: "ACTIVE",
      attributes: {},
      ...user,
    });
  },
);
