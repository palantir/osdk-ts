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
import type { LoadObjectSetLinksRequestV2 } from "@osdk/foundry.ontologies";
import type { SetupServer } from "@osdk/shared.test";
import {
  FauxFoundry,
  msw,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type { Client } from "../../../Client.js";
import { createClient } from "../../../createClient.js";
import type { ObserveLinks } from "../../ObservableClient/ObserveLink.js";
import { ObservableClientImpl } from "../ObservableClientImpl.js";
import { Store } from "../Store.js";
import { createDefer } from "../testUtils.js";

const BASE_URL = "https://stack.palantir.com/";
const PERSON_OFFICE_LINK_RID = "ri.ontology.main.link-type.person-office";

function createLinkObserver<T extends ObjectOrInterfaceDefinition>() {
  const payloads: Array<ObserveLinks.CallbackArgs<T>> = [];
  const next = vi.fn((p: ObserveLinks.CallbackArgs<T>) => payloads.push(p));
  const error = vi.fn();
  return {
    observer: { next, error, complete: vi.fn() },
    error,
    last: () => payloads[payloads.length - 1],
  };
}

function setupOntology(fauxFoundry: FauxFoundry) {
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
      ...stubData.employeeObjectWithLinkTypes.implementsInterfaces2,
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
        linkTypeRid: PERSON_OFFICE_LINK_RID,
      },
    ],
    implementsInterfaces: ["FooInterface"],
    implementsInterfaces2: {
      FooInterface: {
        properties: {},
        propertiesV2: {},
        links: { toBar: ["personOffice"] },
        actionTypes: {},
      },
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
        linkTypeRid: PERSON_OFFICE_LINK_RID,
      },
    ],
    implementsInterfaces: ["BarInterface"],
    implementsInterfaces2: {
      BarInterface: {
        properties: {},
        propertiesV2: {},
        links: {},
        actionTypes: {},
      },
    },
  });

  const ds = fauxFoundry.getDefaultDataStore();
  const emp1 = ds.registerObject(Employee, {
    employeeId: 1,
    fullName: "Alice",
  });
  const emp2 = ds.registerObject(Employee, { employeeId: 2, fullName: "Bob" });
  const person1 = ds.registerObject({
    __apiName: "Person",
    __primaryKey: 10,
    id: 10,
  });
  const person2 = ds.registerObject({
    __apiName: "Person",
    __primaryKey: 11,
    id: 11,
  });
  const office1 = ds.registerObject(Office, {
    officeId: "101",
    name: "Office 1",
  });
  const office2 = ds.registerObject(Office, {
    officeId: "102",
    name: "Office 2",
  });

  ds.registerLink(emp1, "officeLink", office1, "occupants");
  ds.registerLink(emp2, "officeLink", office1, "occupants");
  ds.registerLink(person1, "personOffice", office1, "persons");
  ds.registerLink(person2, "personOffice", office2, "persons");
}

describe("BulkLinkLoader", () => {
  const defer = createDefer();
  let client: Client;
  let apiServer: SetupServer;
  let store: Store;
  let observableClient: ObservableClientImpl;

  beforeAll(() => {
    const setup = startNodeApiServer(new FauxFoundry(BASE_URL), createClient);
    ({ client, apiServer } = setup);
    setupOntology(setup.fauxFoundry);
  });

  afterAll(() => apiServer.close());

  beforeEach(() => {
    store = new Store(client);
    observableClient = new ObservableClientImpl(store);
  });

  afterEach(() => apiServer.resetHandlers());

  it("batches mixed interface origins per concrete type, deduplicates hydration, and projects target interfaces", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    const loadLinksBodies: LoadObjectSetLinksRequestV2[] = [];
    let loadObjectsCount = 0;
    const pending: Array<Promise<void>> = [];
    const onRequest = ({ request }: { request: Request }) => {
      if (request.url.includes("/objectSets/loadLinks")) {
        pending.push(
          request
            .clone()
            .json()
            .then((b: LoadObjectSetLinksRequestV2) => {
              loadLinksBodies.push(b);
            }),
        );
      } else if (request.url.includes("/objectSets/loadObjects")) {
        loadObjectsCount += 1;
      }
    };

    apiServer.events.on("request:start", onRequest);
    try {
      const obs = createLinkObserver<typeof BarInterface>();
      defer(
        observableClient.observeLinks(
          fooInstances,
          "toBar",
          { linkName: "toBar" },
          obs.observer,
        ),
      );
      await vi.waitFor(() => expect(obs.last()?.status).toBe("loaded"));
      await Promise.all(pending);

      expect(loadLinksBodies.map((b) => b.links)).toEqual(
        expect.arrayContaining([["officeLink"], ["personOffice"]]),
      );
      expect(loadObjectsCount).toBe(1);
      expect(obs.last()?.resolvedList).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            $apiName: "BarInterface",
            $objectType: "Office",
            $primaryKey: "101",
          }),
          expect.objectContaining({
            $apiName: "BarInterface",
            $objectType: "Office",
            $primaryKey: "102",
          }),
        ]),
      );

      const concreteObs = createLinkObserver<typeof BarInterface>();
      defer(
        observableClient.observeLinks(
          fooInstances,
          "toBar",
          { linkName: "toBar", resolveToObjectType: true },
          concreteObs.observer,
        ),
      );
      await vi.waitFor(() => expect(concreteObs.last()?.status).toBe("loaded"));
      expect(concreteObs.last()?.resolvedList?.[0].$apiName).toBe("Office");
    } finally {
      apiServer.events.removeListener("request:start", onRequest);
    }
  });

  it("falls back to per-origin queries on 404 or filtered links", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    apiServer.use(
      msw.http.post("*/objectSets/loadLinks", () =>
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

    const obs = createLinkObserver<typeof BarInterface>();
    defer(
      observableClient.observeLinks(
        fooInstances,
        "toBar",
        { linkName: "toBar" },
        obs.observer,
      ),
    );
    await vi.waitFor(() => expect(obs.last()?.status).toBe("loaded"));
    expect(obs.last()?.resolvedList).toHaveLength(2);
    expect(obs.error).not.toHaveBeenCalled();

    const { data: employees } = await client(Employee).fetchPage();
    const filteredObs = createLinkObserver<typeof Office>();
    defer(
      observableClient.observeLinks(
        employees,
        "officeLink",
        { linkName: "officeLink", where: { name: "Office 1" } },
        filteredObs.observer,
      ),
    );
    await vi.waitFor(() => expect(filteredObs.last()?.status).toBe("loaded"));
    expect(filteredObs.last()?.resolvedList).toHaveLength(1);
  });
});
