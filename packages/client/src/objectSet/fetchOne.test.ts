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
  const closeServers: Array<() => void> = [];

  afterEach(() => {
    closeServers.splice(0).forEach((close) => close());
  });

  /**
   * Records the filter of each loadObjects request. Object metadata responses are held until `releaseMetadata` is
   * called, so a test that waits for `firstLoadSent` before releasing the metadata times out if the load waits for
   * any metadata.
   */
  function createRecordingClient() {
    const testSetup = startNodeApiServer(new LegacyFauxFoundry());
    const loadFilters: unknown[] = [];
    const firstLoadSent = pDefer<void>();
    const metadataReleased = pDefer<void>();
    closeServers.push(() => {
      metadataReleased.resolve();
      testSetup.apiServer.close();
    });
    const fetchFn = vi.fn<typeof globalThis.fetch>(async (input, init) => {
      const url = String(input);
      if (url.includes("objectSets/loadObjects")) {
        loadFilters.push(JSON.parse(String(init?.body)).objectSet.where);
        firstLoadSent.resolve();
        return globalThis.fetch(input, init);
      }
      const response = await globalThis.fetch(input, init);
      if (url.includes("/fullMetadata")) {
        await metadataReleased.promise;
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
      loadFilters,
      firstLoadSent: firstLoadSent.promise,
      releaseMetadata: () => metadataReleased.resolve(),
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
      const { client, loadFilters, firstLoadSent, releaseMetadata } =
        createRecordingClient();

      const pending = fetchByPk(
        client(Employee),
        stubData.employee1.employeeId,
      );
      await firstLoadSent;
      releaseMetadata();

      expect(await pending).toMatchObject({
        $primaryKey: stubData.employee1.employeeId,
        fullName: stubData.employee1.fullName,
      });
      expect(loadFilters).toEqual([primaryKeyFilter]);
    },
  );

  it("sends the load before the metadata arrives when the object set resolves to another object type", async () => {
    const { client, fauxFoundry, loadFilters, firstLoadSent, releaseMetadata } =
      createRecordingClient();
    fauxFoundry
      .getDefaultDataStore()
      .registerLink(
        stubData.employee1,
        "officeLink",
        stubData.nycOffice,
        "occupants",
      );

    const pending = client(Office)
      .where({ officeId: stubData.nycOffice.officeId })
      .pivotTo("occupants")
      .fetchOne(stubData.employee1.employeeId, { $select: ["fullName"] });
    await firstLoadSent;
    releaseMetadata();

    expect((await pending).$primaryKey).toBe(stubData.employee1.employeeId);
    expect(loadFilters).toEqual([primaryKeyFilter]);
  });
});
