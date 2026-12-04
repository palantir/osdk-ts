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

import { isOk } from "@osdk/api";
import { Employee } from "@osdk/client.test.ontology";
import {
  LegacyFauxFoundry,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import pDefer from "p-defer";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createClient, createClientWithTransaction } from "../createClient.js";

describe("fetchOne by primary key", () => {
  const closeServers: Array<() => void> = [];

  afterEach(() => {
    closeServers.splice(0).forEach((close) => close());
  });

  /**
   * Records, in order, each loadObjects request sent (with its filter field) and each object metadata response
   * received. Metadata responses are held until `releaseMetadata` is called. A test that waits for `firstLoadSent`
   * before releasing the metadata times out if the load waits for the metadata.
   */
  function createRecordingClient() {
    const testSetup = startNodeApiServer(new LegacyFauxFoundry());
    closeServers.push(() => testSetup.apiServer.close());
    const events: string[] = [];
    const firstLoadSent = pDefer<void>();
    const metadataReleased = pDefer<void>();
    const fetchFn = vi.fn<typeof globalThis.fetch>(async (input, init) => {
      const url = String(input);
      if (url.includes("objectSets/loadObjects")) {
        const field = JSON.parse(String(init?.body)).objectSet.where.field;
        events.push(`load sent, filter on ${field}`);
        firstLoadSent.resolve();
        return globalThis.fetch(input, init);
      }
      const response = await globalThis.fetch(input, init);
      if (url.includes("objectTypes/Employee/fullMetadata")) {
        await metadataReleased.promise;
        events.push("metadata received");
      }
      return response;
    });
    const clientArgs = [
      testSetup.fauxFoundry.baseUrl,
      testSetup.fauxFoundry.defaultOntologyRid,
      testSetup.auth,
      {},
      fetchFn,
    ] as const;
    const client = createClient(...clientArgs);
    return {
      client,
      clientArgs,
      events,
      firstLoadSent: firstLoadSent.promise,
      releaseMetadata: () => metadataReleased.resolve(),
    };
  }

  it("sends the load before the metadata arrives when the definition names the primary key", async () => {
    const { client, events, firstLoadSent, releaseMetadata } =
      createRecordingClient();

    const employee = client(Employee).fetchOne(stubData.employee1.employeeId, {
      $select: ["fullName"],
    });
    await firstLoadSent;
    releaseMetadata();

    expect((await employee).$primaryKey).toBe(stubData.employee1.employeeId);
    expect(events).toEqual([
      "load sent, filter on employeeId",
      "metadata received",
    ]);
  });

  it("waits for the metadata when the definition does not name the primary key", async () => {
    const { client, events, releaseMetadata } = createRecordingClient();
    releaseMetadata();
    const employeeWithoutPrimaryKey = {
      type: "object",
      apiName: Employee.apiName,
    } as Employee;

    const employee = await client(employeeWithoutPrimaryKey).fetchOne(
      stubData.employee1.employeeId,
      { $select: ["fullName"] },
    );

    expect(employee.$primaryKey).toBe(stubData.employee1.employeeId);
    expect(events).toEqual([
      "metadata received",
      "load sent, filter on employeeId",
    ]);
  });

  it("loads again by the live primary key when the definition names a different one", async () => {
    const { client, events, firstLoadSent, releaseMetadata } =
      createRecordingClient();
    const employeeWithStalePrimaryKey = {
      ...Employee,
      primaryKeyApiName: "fullName",
    } as unknown as Employee;

    const employee = client(employeeWithStalePrimaryKey).fetchOne(
      stubData.employee1.employeeId,
      { $select: ["fullName"] },
    );
    await firstLoadSent;
    releaseMetadata();

    expect((await employee).$primaryKey).toBe(stubData.employee1.employeeId);
    expect(events).toEqual([
      "load sent, filter on fullName",
      "metadata received",
      "load sent, filter on employeeId",
    ]);
  });

  it("returns the result loaded by the live primary key when the definition names a different one - fetchOneWithErrors", async () => {
    const { client, events, firstLoadSent, releaseMetadata } =
      createRecordingClient();
    const employeeWithStalePrimaryKey = {
      ...Employee,
      primaryKeyApiName: "fullName",
    } as unknown as Employee;

    const result = client(employeeWithStalePrimaryKey).fetchOneWithErrors(
      stubData.employee1.employeeId,
      { $select: ["fullName"] },
    );
    await firstLoadSent;
    releaseMetadata();

    const settled = await result;
    expect(isOk(settled) && settled.value.$primaryKey).toBe(
      stubData.employee1.employeeId,
    );
    expect(events).toEqual([
      "load sent, filter on fullName",
      "metadata received",
      "load sent, filter on employeeId",
    ]);
  });

  it("loads by the live primary key on later calls after the definition named a different one", async () => {
    const { client, events, releaseMetadata } = createRecordingClient();
    releaseMetadata();
    const employeeWithStalePrimaryKey = {
      ...Employee,
      primaryKeyApiName: "fullName",
    } as unknown as Employee;
    await client(employeeWithStalePrimaryKey).fetchOne(
      stubData.employee1.employeeId,
      { $select: ["fullName"] },
    );
    events.length = 0;

    const employee = await client(employeeWithStalePrimaryKey).fetchOne(
      stubData.employee2.employeeId,
      { $select: ["fullName"] },
    );

    expect(employee.$primaryKey).toBe(stubData.employee2.employeeId);
    expect(events).toEqual(["load sent, filter on employeeId"]);
  });

  it("loads once, by the live primary key, after the metadata on a client that flushes edits", async () => {
    const { clientArgs, events, releaseMetadata } = createRecordingClient();
    releaseMetadata();
    const flushEdits = vi.fn(async () => {});
    const client = createClientWithTransaction(
      "transaction",
      flushEdits,
      ...clientArgs,
    );
    const employeeWithStalePrimaryKey = {
      ...Employee,
      primaryKeyApiName: "fullName",
    } as unknown as Employee;

    const employee = await client(employeeWithStalePrimaryKey).fetchOne(
      stubData.employee1.employeeId,
      { $select: ["fullName"] },
    );

    expect(employee.$primaryKey).toBe(stubData.employee1.employeeId);
    expect(flushEdits).toHaveBeenCalledOnce();
    expect(events).toEqual([
      "metadata received",
      "load sent, filter on employeeId",
    ]);
  });
});
