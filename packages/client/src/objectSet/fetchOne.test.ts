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

import type { ObjectSet } from "@osdk/api";
import { Employee, Office } from "@osdk/client.test.ontology";
import {
  LegacyFauxFoundry,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import pDefer from "p-defer";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createClient } from "../createClient.js";

describe("fetchOne by primary key", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup());
  });

  /**
   * Records, in order, each loadObjects request sent and each object metadata response received, and the filter of
   * each load. Metadata responses are held until the first load is sent, or for at most `maxMetadataHoldMs`. So the
   * metadata arrives first only if the load waits for it.
   */
  function createRecordingClient() {
    const maxMetadataHoldMs = 1000;
    const testSetup = startNodeApiServer(new LegacyFauxFoundry());
    const events: string[] = [];
    const loadFilters: unknown[] = [];
    const firstLoadSent = pDefer<void>();
    const holdTimer = setTimeout(firstLoadSent.resolve, maxMetadataHoldMs);
    cleanups.push(() => {
      clearTimeout(holdTimer);
      testSetup.apiServer.close();
    });
    const fetchFn = vi.fn<typeof globalThis.fetch>(async (input, init) => {
      const url = String(input);
      if (url.includes("objectSets/loadObjects")) {
        events.push("load sent");
        loadFilters.push(JSON.parse(String(init?.body)).objectSet.where);
        firstLoadSent.resolve();
        return globalThis.fetch(input, init);
      }
      const response = await globalThis.fetch(input, init);
      const metadataObjectType = url.match(
        /objectTypes\/(\w+)\/fullMetadata/u,
      )?.[1];
      if (metadataObjectType != null) {
        await firstLoadSent.promise;
        events.push(`metadata received for ${metadataObjectType}`);
      }
      return response;
    });
    const client = createClient(
      testSetup.fauxFoundry.baseUrl,
      testSetup.fauxFoundry.defaultOntologyRid,
      testSetup.auth,
      {},
      fetchFn,
    );
    return {
      client,
      fauxFoundry: testSetup.fauxFoundry,
      events,
      loadFilters,
    };
  }

  const primaryKeyFilter = {
    type: "eq",
    propertyIdentifier: { type: "primaryKeyProperty" },
    value: stubData.employee1.employeeId,
  };

  it.each([
    {
      method: "fetchOne",
      fetchByPk: (objectSet: ObjectSet<Employee>, primaryKey: number) =>
        objectSet.fetchOne(primaryKey, { $select: ["fullName"] }),
    },
    {
      method: "fetchOneWithErrors",
      fetchByPk: async (objectSet: ObjectSet<Employee>, primaryKey: number) =>
        (
          await objectSet.fetchOneWithErrors(primaryKey, {
            $select: ["fullName"],
          })
        ).value,
    },
  ])(
    "$method sends one load, filtered on the primary key property, before the metadata arrives",
    async ({ fetchByPk }) => {
      const { client, events, loadFilters } = createRecordingClient();

      const employee = await fetchByPk(
        client(Employee),
        stubData.employee1.employeeId,
      );

      expect(events).toEqual(["load sent", "metadata received for Employee"]);
      expect(loadFilters).toEqual([primaryKeyFilter]);
      expect(employee).toMatchObject({
        $primaryKey: stubData.employee1.employeeId,
        fullName: stubData.employee1.fullName,
      });
    },
  );

  it("sends the load before the metadata arrives when the object set resolves to another object type", async () => {
    const { client, fauxFoundry, events, loadFilters } =
      createRecordingClient();
    fauxFoundry
      .getDefaultDataStore()
      .registerLink(
        stubData.employee1,
        "officeLink",
        stubData.nycOffice,
        "occupants",
      );

    const employee = await client(Office)
      .where({ officeId: stubData.nycOffice.officeId })
      .pivotTo("occupants")
      .fetchOne(stubData.employee1.employeeId, { $select: ["fullName"] });

    expect(events).toEqual([
      "load sent",
      "metadata received for Office",
      "metadata received for Employee",
    ]);
    expect(loadFilters).toEqual([primaryKeyFilter]);
    expect(employee.$primaryKey).toBe(stubData.employee1.employeeId);
  });
});
