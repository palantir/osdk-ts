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

import type { ObjectOrInterfaceDefinition, Osdk } from "@osdk/api";
import { Employee, Office } from "@osdk/client.test.ontology";
import {
  FauxFoundry,
  msw,
  ontologies,
  startNodeApiServer,
} from "@osdk/shared.test";
import invariant from "tiny-invariant";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { createClient } from "../../../createClient.js";
import type { SpecificLinkPayload } from "../../LinkPayload.js";
import type { ObservableClient } from "../../ObservableClient.js";
import type { ObserveLinks } from "../../ObservableClient/ObserveLink.js";
import type { Unsubscribable } from "../../Unsubscribable.js";
import { ObservableClientImpl } from "../ObservableClientImpl.js";
import { Store } from "../Store.js";

type ObserveOccupantsOptions = Omit<
  ObserveLinks.Options<ObjectOrInterfaceDefinition, string>,
  "srcType" | "pk" | "sourceUnderlyingObjectType" | "linkName"
>;

describe("bulk link loading", () => {
  const baseUrl = "https://stack.palantir.com/";
  const { client, apiServer, fauxFoundry } = startNodeApiServer(
    new FauxFoundry(baseUrl),
    createClient,
  );
  const objectSetRequests: string[] = [];
  const subscriptions: Unsubscribable[] = [];

  beforeAll(() => {
    ontologies.addEmployeeOntology(fauxFoundry.getDefaultOntology());
    const dataStore = fauxFoundry.getDefaultDataStore();

    const offices = new Map(
      ["101", "102", "103"].map((officeId) => [
        officeId,
        dataStore.registerObject(Office, {
          officeId,
          name: `Office ${officeId}`,
        }),
      ]),
    );

    for (const [employeeId, fullName, officeId] of [
      [1, "Alice", "101"],
      [2, "Bob", "101"],
      [3, "Carol", "101"],
      [4, "Dave", "102"],
    ] as const) {
      dataStore.registerLink(
        dataStore.registerObject(Employee, { employeeId, fullName }),
        "officeLink",
        offices.get(officeId)!,
        "occupants",
      );
    }

    apiServer.events.on("request:start", ({ request }) => {
      const match = /\/objectSets\/(\w+)$/u.exec(new URL(request.url).pathname);
      if (match) {
        objectSetRequests.push(match[1]);
      }
    });

    return () => {
      apiServer.close();
    };
  });

  afterEach(() => {
    for (const subscription of subscriptions.splice(0)) {
      subscription.unsubscribe();
    }
    apiServer.resetHandlers();
  });

  async function loadOffices(
    ...officeIds: string[]
  ): Promise<Array<Osdk.Instance<Office>>> {
    const { data } = await client(Office)
      .where({ officeId: { $in: officeIds } })
      .fetchPage();
    return officeIds.map((officeId) => {
      const office = data.find((o) => o.$primaryKey === officeId);
      invariant(office);
      return office;
    });
  }

  function observeOccupants(
    offices: Array<Osdk.Instance<Office>>,
    options: ObserveOccupantsOptions,
  ): Promise<SpecificLinkPayload> {
    const observableClient: ObservableClient = new ObservableClientImpl(
      new Store(client),
    );
    objectSetRequests.length = 0;

    return new Promise((resolve, reject) => {
      subscriptions.push(
        observableClient.observeLinks<ObjectOrInterfaceDefinition, string>(
          offices,
          "occupants",
          { ...options, linkName: "occupants" },
          {
            next: (payload) => {
              if (payload.status === "loaded") {
                resolve(payload as unknown as SpecificLinkPayload);
              }
            },
            error: reject,
            complete: () => {},
          },
        ),
      );
    });
  }

  function occupantsByOffice(
    payload: SpecificLinkPayload,
  ): Record<string, unknown[]> {
    return Object.fromEntries(
      Array.from(payload.linkedObjectsBySourcePrimaryKey, ([pk, objects]) => [
        pk,
        objects.map((o) => o.$primaryKey),
      ]),
    );
  }

  it("loads links for many sources with one bulk links request", async () => {
    const payload = await observeOccupants(
      await loadOffices("101", "102", "103"),
      { bulkLoad: true, orderBy: { fullName: "asc" } },
    );

    expect(occupantsByOffice(payload)).toEqual({
      101: [1, 2, 3],
      102: [4],
      103: [],
    });
    expect(payload.hasMore).toBe(false);
    expect(objectSetRequests.sort()).toEqual(["loadLinks", "loadObjects"]);
  });

  it("applies the where clause and ordering to each source's links", async () => {
    const payload = await observeOccupants(
      await loadOffices("101", "102", "103"),
      {
        bulkLoad: true,
        where: { employeeId: { $gt: 1 } },
        orderBy: { fullName: "desc" },
      },
    );

    expect(occupantsByOffice(payload)).toEqual({
      101: [3, 2],
      102: [4],
      103: [],
    });
    expect(objectSetRequests.sort()).toEqual(["loadLinks", "loadObjects"]);
  });

  it("loads sources with more links than the page size separately", async () => {
    const payload = await observeOccupants(
      await loadOffices("101", "102", "103"),
      { bulkLoad: true, pageSize: 2, orderBy: { fullName: "asc" } },
    );

    expect(occupantsByOffice(payload)).toEqual({
      101: [1, 2],
      102: [4],
      103: [],
    });
    expect(payload.hasMore).toBe(true);
    expect(objectSetRequests.sort()).toEqual([
      "loadLinks",
      "loadObjects",
      "loadObjects",
    ]);
  });

  it("loads a single source without the bulk links request", async () => {
    const payload = await observeOccupants(await loadOffices("101"), {
      bulkLoad: true,
      orderBy: { fullName: "asc" },
    });

    expect(occupantsByOffice(payload)).toEqual({ 101: [1, 2, 3] });
    expect(objectSetRequests).toEqual(["loadObjects"]);
  });

  it("loads each source separately when bulkLoad is not set", async () => {
    const payload = await observeOccupants(
      await loadOffices("101", "102", "103"),
      { orderBy: { fullName: "asc" } },
    );

    expect(occupantsByOffice(payload)).toEqual({
      101: [1, 2, 3],
      102: [4],
      103: [],
    });
    expect(objectSetRequests).toEqual([
      "loadObjects",
      "loadObjects",
      "loadObjects",
    ]);
  });

  it("loads each source separately when the bulk links request fails", async () => {
    apiServer.use(
      msw.http.post(
        `${baseUrl}api/v2/ontologies/:ontology/objectSets/loadLinks`,
        () =>
          msw.HttpResponse.json(
            {
              errorCode: "INVALID_ARGUMENT",
              errorName: "LinkTypeNotSupported",
              errorInstanceId: "",
              parameters: {},
            },
            { status: 400 },
          ),
      ),
    );

    const payload = await observeOccupants(
      await loadOffices("101", "102", "103"),
      { bulkLoad: true, orderBy: { fullName: "asc" } },
    );

    expect(occupantsByOffice(payload)).toEqual({
      101: [1, 2, 3],
      102: [4],
      103: [],
    });
    expect(objectSetRequests.sort()).toEqual([
      "loadLinks",
      "loadObjects",
      "loadObjects",
      "loadObjects",
    ]);
  });
});
