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

import type { ObjectOrInterfaceDefinition } from "@osdk/api";
import {
  type BarInterface,
  Employee,
  FooInterface,
  Office,
} from "@osdk/client.test.ontology";
import type { LoadObjectLinksRequest } from "@osdk/foundry.ontologies";
import {
  FauxFoundry,
  msw,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { createClient } from "../../../createClient.js";
import type { ObserveLinks } from "../../ObservableClient/ObserveLink.js";
import { ObservableClientImpl } from "../ObservableClientImpl.js";
import { Store } from "../Store.js";
import { createDefer } from "../testUtils.js";

const LINK_RID = "ri.ontology.main.link-type.person-office";
const EMPTY_IMPL = {
  properties: {},
  propertiesV2: {},
  links: {},
  actionTypes: {},
};

function observeLoaded<T extends ObjectOrInterfaceDefinition>(
  defer: ReturnType<typeof createDefer>,
  observableClient: ObservableClientImpl,
  objects: Parameters<ObservableClientImpl["observeLinks"]>[0],
  options: ObserveLinks.Options<ObjectOrInterfaceDefinition, string>,
) {
  let latest: ObserveLinks.CallbackArgs<T> | undefined;
  const error = vi.fn();
  defer(
    observableClient.observeLinks(objects, options.linkName, options, {
      next: (p) => {
        latest = p;
      },
      error,
      complete: vi.fn(),
    }),
  );
  return vi.waitFor(() => {
    expect(latest?.status).toBe("loaded");
    expect(error).not.toHaveBeenCalled();
    return latest!;
  });
}

describe("BulkLinkLoader", () => {
  const defer = createDefer();
  const { client, apiServer, fauxFoundry } = startNodeApiServer(
    new FauxFoundry("https://stack.palantir.com/"),
    createClient,
  );

  const ontology = fauxFoundry.getDefaultOntology();
  ontology.registerInterfaceType({
    ...stubData.FooInterface,
    implementedByObjectTypes: ["Employee", "Person"],
  });
  ontology.registerInterfaceType({
    ...stubData.BarInterface,
    implementedByObjectTypes: ["Office"],
  });
  ontology.registerObjectType({
    ...stubData.employeeObjectWithLinkTypes,
    implementsInterfaces2: {
      FooInterface: {
        ...stubData.employeeObjectWithLinkTypes.implementsInterfaces2
          .FooInterface,
        links: { toBar: ["officeLink"] },
      },
    },
  });
  ontology.registerObjectType({
    ...stubData.personWithLinkTypes,
    linkTypes: [
      {
        apiName: "personOffice",
        displayName: "Person Office",
        cardinality: "MANY",
        objectTypeApiName: "Office",
        status: "ACTIVE",
        linkTypeRid: LINK_RID,
      },
    ],
    implementsInterfaces: ["FooInterface"],
    implementsInterfaces2: {
      FooInterface: { ...EMPTY_IMPL, links: { toBar: ["personOffice"] } },
    },
  });
  ontology.registerObjectType({
    ...stubData.officeObjectTypeWithLinkTypes,
    linkTypes: [
      ...stubData.officeObjectTypeWithLinkTypes.linkTypes,
      {
        apiName: "persons",
        displayName: "Persons",
        cardinality: "MANY",
        objectTypeApiName: "Person",
        status: "ACTIVE",
        linkTypeRid: LINK_RID,
      },
    ],
    implementsInterfaces: ["BarInterface"],
    implementsInterfaces2: { BarInterface: EMPTY_IMPL },
  });

  const ds = fauxFoundry.getDefaultDataStore();
  const emp1 = ds.registerObject(Employee, {
    employeeId: 1,
    fullName: "Alice",
  });
  const emp2 = ds.registerObject(Employee, { employeeId: 2, fullName: "Bob" });
  const p1 = ds.registerObject({
    __apiName: "Person",
    __primaryKey: 10,
    id: 10,
  });
  const p2 = ds.registerObject({
    __apiName: "Person",
    __primaryKey: 11,
    id: 11,
  });
  const o1 = ds.registerObject(Office, { officeId: "101", name: "Office 1" });
  const o2 = ds.registerObject(Office, { officeId: "102", name: "Office 2" });
  ds.registerLink(emp1, "officeLink", o1, "occupants");
  ds.registerLink(emp2, "officeLink", o1, "occupants");
  ds.registerLink(p1, "personOffice", o1, "persons");
  ds.registerLink(p2, "personOffice", o2, "persons");

  afterEach(() => apiServer.resetHandlers());
  afterAll(() => apiServer.close());

  it("batches mixed interface origins per concrete type, deduplicates hydration, and projects target interfaces", async () => {
    const observableClient = new ObservableClientImpl(new Store(client));
    const { data: foos } = await client(FooInterface).fetchPage();
    const linkCalls: Array<
      Promise<{ url: string; body: LoadObjectLinksRequest }>
    > = [];
    let objectCalls = 0;
    const onRequest = ({ request }: { request: Request }) => {
      if (
        request.url.includes("/objects/") &&
        request.url.includes("/loadLinks")
      ) {
        linkCalls.push(
          request
            .clone()
            .json()
            .then((body: LoadObjectLinksRequest) => ({
              url: request.url,
              body,
            })),
        );
      } else if (request.url.includes("/objectSets/loadObjects")) {
        objectCalls += 1;
      }
    };

    apiServer.events.on("request:start", onRequest);
    try {
      const payload = await observeLoaded<typeof BarInterface>(
        defer,
        observableClient,
        foos,
        { linkName: "toBar" },
      );
      const calls = await Promise.all(linkCalls);

      expect(
        calls.map(({ url, body }) => ({
          objectType: url.match(/\/objects\/([^/]+)\/loadLinks/u)?.[1],
          primaryKeys: [...body.primaryKeys].sort(
            (a, b) => Number(a) - Number(b),
          ),
          links: body.links,
        })),
      ).toEqual(
        expect.arrayContaining([
          {
            objectType: "Employee",
            primaryKeys: [1, 2],
            links: ["officeLink"],
          },
          {
            objectType: "Person",
            primaryKeys: [10, 11],
            links: ["personOffice"],
          },
        ]),
      );
      expect(objectCalls).toBe(1);
      expect(payload.resolvedList).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            $apiName: "BarInterface",
            $primaryKey: "101",
          }),
          expect.objectContaining({
            $apiName: "BarInterface",
            $primaryKey: "102",
          }),
        ]),
      );

      const concrete = await observeLoaded<typeof BarInterface>(
        defer,
        observableClient,
        foos,
        { linkName: "toBar", resolveToObjectType: true },
      );
      expect(concrete.resolvedList?.[0].$apiName).toBe("Office");
    } finally {
      apiServer.events.removeListener("request:start", onRequest);
    }
  });

  it("falls back to per-origin queries on 404 or filtered links", async () => {
    const observableClient = new ObservableClientImpl(new Store(client));
    const { data: foos } = await client(FooInterface).fetchPage();
    apiServer.use(
      msw.http.post("*/objects/*/loadLinks", () =>
        msw.HttpResponse.json(
          {
            errorCode: "NOT_FOUND",
            errorName: "NotImplemented",
            parameters: {},
          },
          { status: 404 },
        ),
      ),
    );

    const fallback = await observeLoaded<typeof BarInterface>(
      defer,
      observableClient,
      foos,
      { linkName: "toBar" },
    );
    expect(fallback.resolvedList).toHaveLength(2);

    const { data: employees } = await client(Employee).fetchPage();
    const filtered = await observeLoaded<typeof Office>(
      defer,
      observableClient,
      employees,
      { linkName: "officeLink", where: { name: "Office 1" } },
    );
    expect(filtered.resolvedList).toHaveLength(1);
  });
});
