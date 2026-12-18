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

import { __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory } from "@osdk/api/unstable";
import { Employee } from "@osdk/client.test.ontology";
import type {
  ObjectTypeEditsHistoryRequest,
  ObjectTypeEditsHistoryResponse,
} from "@osdk/foundry.ontologies";
import { LegacyFauxFoundry, msw, startNodeApiServer } from "@osdk/shared.test";
import { describe, expect, it } from "vitest";

import { createClient } from "../createClient.js";
import { toWirePrimaryKeyValue } from "./getEditsHistory.js";

const EDITS_HISTORY_URL =
  "https://stack.palantir.com/api/v2/ontologies/:ontology/objectTypes/:objectType/editsHistory";

const RESPONSE: ObjectTypeEditsHistoryResponse = {
  data: [
    {
      objectPrimaryKey: { employeeId: { type: "integerValue", value: 50030 } },
      operationId: "ri.actions.main.action.1",
      actionTypeRid: "ri.actions.main.action-type.promote",
      userId: "user-1",
      timestamp: "2026-12-14T15:42:00Z",
      edit: {
        type: "modifyEdit",
        previousProperties: { fullName: "Jon" },
        properties: { fullName: "Jon Bell", office: null },
      },
    },
  ],
  nextPageToken: "page-2",
};

describe("getEditsHistory", () => {
  const { client, apiServer } = startNodeApiServer(
    new LegacyFauxFoundry(),
    createClient,
  );

  it("requests one object's history and returns its entries", async () => {
    await apiServer.boundary(async () => {
      let path: Record<string, unknown> | undefined;
      let body: ObjectTypeEditsHistoryRequest | undefined;
      apiServer.use(
        msw.http.post(EDITS_HISTORY_URL, async ({ params, request }) => {
          path = params;
          body = (await request.json()) as ObjectTypeEditsHistoryRequest;
          return msw.HttpResponse.json(RESPONSE);
        }),
      );

      const page = await client(
        __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory,
      ).getEditsHistory(Employee, 50030, {
        pageSize: 10,
        pageToken: "page-1",
      });

      expect(path).toEqual({
        ontology:
          "ri.ontology.main.ontology.698267cc-6b48-4d98-beff-29beb24e9361",
        objectType: "Employee",
      });
      expect(body).toEqual({
        objectPrimaryKey: {
          employeeId: { type: "integerValue", value: 50030 },
        },
        pageSize: 10,
        pageToken: "page-1",
      });
      expect(page).toEqual({
        data: [
          {
            operationId: "ri.actions.main.action.1",
            actionTypeRid: "ri.actions.main.action-type.promote",
            userId: "user-1",
            timestamp: "2026-12-14T15:42:00Z",
            edit: RESPONSE.data[0].edit,
          },
        ],
        nextPageToken: "page-2",
        totalCount: undefined,
      });
    })();
  });
});

describe("toWirePrimaryKeyValue", () => {
  it.each([
    ["string", "abc", { type: "stringValue", value: "abc" }],
    ["integer", 7, { type: "integerValue", value: 7 }],
    ["short", 7, { type: "integerValue", value: 7 }],
    ["byte", 7, { type: "integerValue", value: 7 }],
    [
      "long",
      9007199254740993n,
      { type: "longValue", value: "9007199254740993" },
    ],
    ["double", 1.5, { type: "doubleValue", value: 1.5 }],
    ["datetime", "2026-12-14", { type: "dateValue", value: "2026-12-14" }],
    [
      "timestamp",
      "2026-12-14T15:42:00Z",
      { type: "timestampValue", value: "2026-12-14T15:42:00Z" },
    ],
  ] as const)("wraps a %s key", (primaryKeyType, value, expected) => {
    expect(toWirePrimaryKeyValue(primaryKeyType, value)).toEqual(expected);
  });
});
