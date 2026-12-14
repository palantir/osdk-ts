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
import type {
  LoadObjectSetLinksRequestV2,
  LoadObjectSetRequestV2,
  ObjectTypeFullMetadata,
} from "@osdk/foundry.ontologies";
import { PalantirApiError } from "@osdk/shared.net.errors";
import type { SetupServer } from "@osdk/shared.test";
import {
  FauxFoundry,
  MockOntologiesV2,
  msw,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import invariant from "tiny-invariant";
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
import {
  type FetchedObjectTypeDefinition,
  InterfaceDefinitions,
  setInterfaceLinkMap,
} from "../../../ontology/OntologyProvider.js";
import { withScenario } from "../../../scenarios/withScenario.js";
import type { ObserveLinks } from "../../ObservableClient/ObserveLink.js";
import { ObservableClientImpl } from "../ObservableClientImpl.js";
import { createOptimisticId } from "../OptimisticId.js";
import { Store } from "../Store.js";
import { createDefer } from "../testUtils.js";
import {
  isUnsupportedBulkLinkError,
  mapTargetSelect,
  resolveConcreteLinkNames,
} from "./BulkLinkLoader.js";

const BASE_URL = "https://stack.palantir.com/";
const CONTRACTOR_OFFICE_LINK_RID =
  "ri.ontology.main.link-type.contractor-office";
const CONTRACTOR_BUILDING_LINK_RID =
  "ri.ontology.main.link-type.contractor-building";

const contractorObjectWithLinks: ObjectTypeFullMetadata = {
  objectType: {
    apiName: "Contractor",
    displayName: "Contractor",
    pluralDisplayName: "Contractors",
    aliases: [],
    datasources: [],
    primaryKey: "contractorId",
    titleProperty: "contractorName",
    rid: "ri.ontology.main.object-type.contractor",
    status: "ACTIVE",
    visibility: "NORMAL",
    icon: { type: "blueprint", color: "#000000", name: "person" },
    properties: {
      contractorId: {
        dataType: { type: "string" },
        rid: "ri.ontology.main.property.contractor-id",
        typeClasses: [],
      },
      contractorName: {
        dataType: { type: "string" },
        rid: "ri.ontology.main.property.contractor-name",
        typeClasses: [],
      },
    },
  },
  linkTypes: [
    {
      apiName: "assignedOffice",
      displayName: "Assigned Office",
      cardinality: "MANY",
      objectTypeApiName: "Office",
      status: "ACTIVE",
      linkTypeRid: CONTRACTOR_OFFICE_LINK_RID,
    },
    {
      apiName: "assignedBuilding",
      displayName: "Assigned Building",
      cardinality: "MANY",
      objectTypeApiName: "Building",
      status: "ACTIVE",
      linkTypeRid: CONTRACTOR_BUILDING_LINK_RID,
    },
  ],
  implementsInterfaces: ["FooInterface"],
  implementsInterfaces2: {
    FooInterface: {
      properties: {
        fooSpt: "contractorName",
      },
      propertiesV2: {
        fooSpt: {
          type: "localPropertyImplementation",
          propertyApiName: "contractorName",
        },
      },
      links: {
        toBar: ["assignedOffice", "assignedBuilding"],
      },
      actionTypes: {},
    },
  },
  sharedPropertyTypeMapping: {
    fooSpt: "contractorName",
  },
};

const buildingObjectWithLinks: ObjectTypeFullMetadata = {
  objectType: {
    apiName: "Building",
    displayName: "Building",
    pluralDisplayName: "Buildings",
    aliases: [],
    datasources: [],
    primaryKey: "buildingId",
    titleProperty: "buildingName",
    rid: "ri.ontology.main.object-type.building",
    status: "ACTIVE",
    visibility: "NORMAL",
    icon: { type: "blueprint", color: "#000000", name: "office" },
    properties: {
      buildingId: {
        dataType: { type: "string" },
        rid: "ri.ontology.main.property.building-id",
        typeClasses: [],
      },
      buildingName: {
        dataType: { type: "string" },
        rid: "ri.ontology.main.property.building-name",
        typeClasses: [],
      },
    },
  },
  linkTypes: [
    {
      apiName: "contractors",
      displayName: "Contractors",
      cardinality: "MANY",
      objectTypeApiName: "Contractor",
      status: "ACTIVE",
      linkTypeRid: CONTRACTOR_BUILDING_LINK_RID,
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
  sharedPropertyTypeMapping: {},
};

const employeeWithInterfaceLink: ObjectTypeFullMetadata = {
  ...stubData.employeeObjectWithLinkTypes,
  implementsInterfaces2: {
    ...stubData.employeeObjectWithLinkTypes.implementsInterfaces2,
    FooInterface: {
      ...stubData.employeeObjectWithLinkTypes.implementsInterfaces2
        .FooInterface,
      links: {
        toBar: ["officeLink"],
      },
    },
  },
};

const officeImplementingBar: ObjectTypeFullMetadata = {
  ...stubData.officeObjectTypeWithLinkTypes,
  linkTypes: [
    ...stubData.officeObjectTypeWithLinkTypes.linkTypes,
    {
      apiName: "contractors",
      displayName: "Contractors",
      cardinality: "MANY",
      objectTypeApiName: "Contractor",
      status: "ACTIVE",
      linkTypeRid: CONTRACTOR_OFFICE_LINK_RID,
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
};

function createLinkObserver<T extends ObjectOrInterfaceDefinition>() {
  const payloads: Array<ObserveLinks.CallbackArgs<T>> = [];
  const next = vi.fn((payload: ObserveLinks.CallbackArgs<T>) => {
    payloads.push(payload);
  });
  const error = vi.fn();
  const complete = vi.fn();
  return {
    observer: { next, error, complete },
    payloads,
    next,
    error,
    complete,
    lastPayload: () => payloads[payloads.length - 1],
  };
}

function setupBulkLinksOntology(fauxFoundry: FauxFoundry) {
  const ontology = fauxFoundry.getDefaultOntology();
  ontology.registerInterfaceType({
    ...stubData.FooInterface,
    implementedByObjectTypes: ["Employee", "Contractor"],
  });
  ontology.registerInterfaceType({
    ...stubData.BarInterface,
    implementedByObjectTypes: ["Office", "Building"],
  });
  ontology.registerObjectType(employeeWithInterfaceLink);
  ontology.registerObjectType(contractorObjectWithLinks);
  ontology.registerObjectType(officeImplementingBar);
  ontology.registerObjectType(buildingObjectWithLinks);

  const dataStore = fauxFoundry.getDefaultDataStore();
  const emp1 = dataStore.registerObject(Employee, {
    employeeId: 1,
    fullName: "Alice",
  });
  const emp2 = dataStore.registerObject(Employee, {
    employeeId: 2,
    fullName: "Bob",
  });
  const con1 = dataStore.registerObject({
    __apiName: "Contractor",
    __primaryKey: "c1",
    contractorId: "c1",
    contractorName: "Charlie",
  });
  const con2 = dataStore.registerObject({
    __apiName: "Contractor",
    __primaryKey: "c2",
    contractorId: "c2",
    contractorName: "Dana",
  });
  const office1 = dataStore.registerObject(Office, {
    officeId: "101",
    name: "Office 1",
  });
  const office2 = dataStore.registerObject(Office, {
    officeId: "102",
    name: "Office 2",
  });
  const building1 = dataStore.registerObject({
    __apiName: "Building",
    __primaryKey: "b1",
    __title: "Building 1",
    buildingId: "b1",
    buildingName: "Building 1",
  });

  dataStore.registerLink(emp1, "officeLink", office1, "occupants");
  dataStore.registerLink(emp2, "officeLink", office1, "occupants");
  dataStore.registerLink(con1, "assignedOffice", office1, "contractors");
  dataStore.registerLink(con1, "assignedBuilding", building1, "contractors");
  dataStore.registerLink(con2, "assignedBuilding", building1, "contractors");

  return { emp1, emp2, con1, con2, office1, office2, building1 };
}

describe("BulkLinkLoader", () => {
  const defer = createDefer();
  let client: Client;
  let apiServer: SetupServer;
  let fauxFoundry: FauxFoundry;
  let store: Store;
  let observableClient: ObservableClientImpl;

  beforeAll(() => {
    const setup = startNodeApiServer(new FauxFoundry(BASE_URL), createClient);
    ({ client, apiServer, fauxFoundry } = setup);
    setupBulkLinksOntology(fauxFoundry);
  });

  afterAll(() => {
    apiServer.close();
  });

  beforeEach(() => {
    store = new Store(client);
    observableClient = new ObservableClientImpl(store);
  });

  afterEach(() => {
    apiServer.resetHandlers();
  });

  it("batches mixed concrete interface origins into one loadLinks per concrete type and deduplicates target hydration", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    expect(fooInstances).toHaveLength(4);

    const loadLinksRequests: LoadObjectSetLinksRequestV2[] = [];
    const loadObjectsRequests: LoadObjectSetRequestV2[] = [];
    const pendingReads: Array<Promise<void>> = [];

    const onRequestStart = ({ request }: { request: Request }) => {
      if (request.url.includes("/objectSets/loadLinks")) {
        pendingReads.push(
          request
            .clone()
            .json()
            .then((body: LoadObjectSetLinksRequestV2) => {
              loadLinksRequests.push(body);
            }),
        );
      } else if (request.url.includes("/objectSets/loadObjects")) {
        pendingReads.push(
          request
            .clone()
            .json()
            .then((body: LoadObjectSetRequestV2) => {
              loadObjectsRequests.push(body);
            }),
        );
      }
    };

    apiServer.events.on("request:start", onRequestStart);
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

      await vi.waitFor(() => {
        expect(obs.lastPayload()?.status).toBe("loaded");
      });
      await Promise.all(pendingReads);

      const payload = obs.lastPayload();
      invariant(payload);

      // 4 origins across 2 implementing types -> 2 loadLinks calls (not 4).
      expect(loadLinksRequests).toHaveLength(2);
      expect(loadLinksRequests).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            links: ["officeLink"],
            objectSet: {
              type: "filter",
              objectSet: { type: "base", objectType: "Employee" },
              where: {
                type: "in",
                field: "employeeId",
                value: expect.arrayContaining([1, 2]),
              },
            },
          }),
          expect.objectContaining({
            links: ["assignedOffice", "assignedBuilding"],
            objectSet: {
              type: "filter",
              objectSet: { type: "base", objectType: "Contractor" },
              where: {
                type: "in",
                field: "contractorId",
                value: expect.arrayContaining(["c1", "c2"]),
              },
            },
          }),
        ]),
      );

      // Office:101 (referenced 3x) and Building:b1 (referenced 2x) hydrated once each.
      expect(loadObjectsRequests).toHaveLength(2);
      expect(loadObjectsRequests).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            objectSet: {
              type: "filter",
              objectSet: { type: "base", objectType: "Office" },
              where: { type: "eq", field: "officeId", value: "101" },
            },
          }),
          expect.objectContaining({
            objectSet: {
              type: "filter",
              objectSet: { type: "base", objectType: "Building" },
              where: { type: "eq", field: "buildingId", value: "b1" },
            },
          }),
        ]),
      );

      // Targets are projected back to BarInterface views by default.
      expect(payload.resolvedList).toHaveLength(2);
      for (const item of payload.resolvedList ?? []) {
        expect(item.$apiName).toBe("BarInterface");
      }
      expect(payload.resolvedList).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            $apiName: "BarInterface",
            $objectType: "Office",
            $primaryKey: "101",
          }),
          expect.objectContaining({
            $apiName: "BarInterface",
            $objectType: "Building",
            $primaryKey: "b1",
          }),
        ]),
      );

      expect(payload.linkedObjectsBySourcePrimaryKey.get(1)).toHaveLength(1);
      expect(payload.linkedObjectsBySourcePrimaryKey.get(2)).toHaveLength(1);
      expect(payload.linkedObjectsBySourcePrimaryKey.get("c1")).toHaveLength(2);
      expect(payload.linkedObjectsBySourcePrimaryKey.get("c2")).toHaveLength(1);
      expect(obs.error).not.toHaveBeenCalled();
    } finally {
      apiServer.events.removeListener("request:start", onRequestStart);
    }
  });

  it("returns concrete target instances when resolveToObjectType is true", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    const obs = createLinkObserver<typeof BarInterface>();

    defer(
      observableClient.observeLinks(
        fooInstances,
        "toBar",
        { linkName: "toBar", resolveToObjectType: true },
        obs.observer,
      ),
    );

    await vi.waitFor(() => {
      expect(obs.lastPayload()?.status).toBe("loaded");
    });

    const payload = obs.lastPayload();
    invariant(payload);
    expect(payload.resolvedList).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          $apiName: "Office",
          $objectType: "Office",
          $primaryKey: "101",
        }),
        expect.objectContaining({
          $apiName: "Building",
          $objectType: "Building",
          $primaryKey: "b1",
        }),
      ]),
    );
  });

  it("populates the shared truth layer cache and reacts to optimistic updates on hydrated targets", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    const obs = createLinkObserver<typeof BarInterface>();

    defer(
      observableClient.observeLinks(
        fooInstances,
        "toBar",
        { linkName: "toBar" },
        obs.observer,
      ),
    );

    await vi.waitFor(() => {
      expect(obs.lastPayload()?.status).toBe("loaded");
    });

    const buildingCacheKey = store.objects.getCacheKey({
      $objectType: "Building",
      $primaryKey: "b1",
    });
    const cachedBuilding = store.getValue(buildingCacheKey)?.value;
    invariant(cachedBuilding);
    expect(cachedBuilding.$apiName).toBe("Building");
    expect(cachedBuilding.$primaryKey).toBe("b1");

    const optimisticId = createOptimisticId();
    const updatedBuilding = cachedBuilding.$clone({
      buildingName: "Tower B",
    });
    store.batch({ optimisticId }, (batch) => {
      store.objects.storeOsdkInstances([updatedBuilding], batch);
    });

    await vi.waitFor(() => {
      const buildingView = obs
        .lastPayload()
        ?.resolvedList?.find((item) => item.$primaryKey === "b1");
      expect(buildingView?.$apiName).toBe("BarInterface");
      expect(buildingView?.$title).toBe("Tower B");
    });

    store.layers.remove(optimisticId);

    await vi.waitFor(() => {
      const buildingView = obs
        .lastPayload()
        ?.resolvedList?.find((item) => item.$primaryKey === "b1");
      expect(buildingView?.$title).toBe("Building 1");
    });
  });

  it("respects dedupeInterval and bypasses it when mode is force", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    let loadLinksCount = 0;

    const onRequestStart = ({ request }: { request: Request }) => {
      if (request.url.includes("/objectSets/loadLinks")) {
        loadLinksCount += 1;
      }
    };
    apiServer.events.on("request:start", onRequestStart);

    try {
      const obs1 = createLinkObserver<typeof BarInterface>();
      const sub1 = observableClient.observeLinks(
        fooInstances,
        "toBar",
        { linkName: "toBar", dedupeInterval: 60_000 },
        obs1.observer,
      );

      await vi.waitFor(() => {
        expect(obs1.lastPayload()?.status).toBe("loaded");
      });
      expect(loadLinksCount).toBe(2);
      sub1.unsubscribe();

      const obs2 = createLinkObserver<typeof BarInterface>();
      const sub2 = observableClient.observeLinks(
        fooInstances,
        "toBar",
        { linkName: "toBar", dedupeInterval: 60_000 },
        obs2.observer,
      );

      await vi.waitFor(() => {
        expect(obs2.lastPayload()?.status).toBe("loaded");
      });
      expect(loadLinksCount).toBe(2);
      sub2.unsubscribe();

      const obs3 = createLinkObserver<typeof BarInterface>();
      defer(
        observableClient.observeLinks(
          fooInstances,
          "toBar",
          { linkName: "toBar", dedupeInterval: 60_000, mode: "force" },
          obs3.observer,
        ),
      );

      await vi.waitFor(() => {
        expect(obs3.lastPayload()?.status).toBe("loaded");
      });
      expect(loadLinksCount).toBe(4);
    } finally {
      apiServer.events.removeListener("request:start", onRequestStart);
    }
  });

  it("falls back to per-origin SpecificLinkQuery when where or orderBy is provided", async () => {
    const { data: employees } = await client(Employee).fetchPage();
    expect(employees).toHaveLength(2);

    let loadLinksCount = 0;
    const onRequestStart = ({ request }: { request: Request }) => {
      if (request.url.includes("/objectSets/loadLinks")) {
        loadLinksCount += 1;
      }
    };
    apiServer.events.on("request:start", onRequestStart);

    try {
      const whereObs = createLinkObserver<typeof Office>();
      defer(
        observableClient.observeLinks(
          employees,
          "officeLink",
          { linkName: "officeLink", where: { name: "Office 1" } },
          whereObs.observer,
        ),
      );

      await vi.waitFor(() => {
        expect(whereObs.lastPayload()?.status).toBe("loaded");
      });
      expect(loadLinksCount).toBe(0);
      expect(whereObs.lastPayload()?.resolvedList).toHaveLength(1);

      const orderObs = createLinkObserver<typeof Office>();
      defer(
        observableClient.observeLinks(
          employees,
          "officeLink",
          { linkName: "officeLink", orderBy: { name: "asc" } },
          orderObs.observer,
        ),
      );

      await vi.waitFor(() => {
        expect(orderObs.lastPayload()?.status).toBe("loaded");
      });
      expect(loadLinksCount).toBe(0);
      expect(orderObs.lastPayload()?.resolvedList).toHaveLength(1);
    } finally {
      apiServer.events.removeListener("request:start", onRequestStart);
    }
  });

  it("falls back to per-origin SpecificLinkQuery when loadLinks returns 404", async () => {
    const { data: fooInstances } = await client(FooInterface).fetchPage();
    let loadLinksAttempts = 0;

    apiServer.use(
      msw.http.post("*/objectSets/loadLinks", () => {
        loadLinksAttempts += 1;
        return msw.HttpResponse.json(
          {
            errorCode: "NOT_FOUND",
            errorName: "NotImplemented",
            errorInstanceId: "test-404",
            parameters: {},
          },
          { status: 404 },
        );
      }),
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

    await vi.waitFor(() => {
      expect(obs.lastPayload()?.status).toBe("loaded");
    });

    expect(loadLinksAttempts).toBe(2);
    expect(obs.lastPayload()?.resolvedList).toHaveLength(2);
    expect(obs.error).not.toHaveBeenCalled();
  });

  it("falls back to per-origin SpecificLinkQuery when scenarioRid is set on the client", async () => {
    const { data: employees } = await client(Employee).fetchPage();
    let loadLinksCount = 0;

    apiServer.use(
      MockOntologiesV2.OntologyObjectSets.loadLinks(BASE_URL, () => {
        loadLinksCount += 1;
        return { data: [] };
      }),
    );

    const scenarioClient = withScenario(
      client,
      "ri.actions.main.scenario.test",
    );
    const scenarioObservable = new ObservableClientImpl(
      new Store(scenarioClient),
    );

    const obs = createLinkObserver<typeof Office>();
    defer(
      scenarioObservable.observeLinks(
        employees,
        "officeLink",
        { linkName: "officeLink" },
        obs.observer,
      ),
    );

    await vi.waitFor(() => {
      expect(obs.lastPayload()?.status).toBe("loaded");
    });

    expect(loadLinksCount).toBe(0);
    expect(obs.lastPayload()?.resolvedList).toHaveLength(1);
  });
});

describe("BulkLinkLoader helpers", () => {
  function makeObjectMeta(
    overrides: Partial<FetchedObjectTypeDefinition>,
  ): FetchedObjectTypeDefinition {
    return {
      type: "object",
      apiName: "ConcreteType",
      displayName: "Concrete Type",
      pluralDisplayName: "Concrete Types",
      description: undefined,
      primaryKeyApiName: "id",
      primaryKeyType: "string",
      titleProperty: "id",
      rid: "ri.ontology.main.object-type.concrete",
      icon: undefined,
      visibility: "NORMAL",
      status: "ACTIVE",
      properties: {},
      links: {},
      interfaceMap: {},
      inverseInterfaceMap: {},
      [InterfaceDefinitions]: {},
      ...overrides,
    };
  }

  it("resolves concrete link names from InterfaceLinkMap, including multi-link and empty mappings", () => {
    const meta = makeObjectMeta({
      links: {
        linkA: { targetType: "TargetA", multiplicity: true },
        linkB: { targetType: "TargetB", multiplicity: true },
      },
    });
    setInterfaceLinkMap(meta, {
      MyInterface: {
        related: ["linkA", "linkB"],
        unimplementedLink: [],
      },
    });

    expect(resolveConcreteLinkNames(meta, "related", "MyInterface")).toEqual([
      "linkA",
      "linkB",
    ]);
    expect(
      resolveConcreteLinkNames(meta, "unimplementedLink", "MyInterface"),
    ).toEqual([]);
  });

  it("resolves concrete link names via direct match, namespaced short name, and unique suffix", () => {
    const meta = makeObjectMeta({
      links: {
        directLink: { targetType: "TargetA", multiplicity: false },
        shortName: { targetType: "TargetA", multiplicity: false },
        "pkg.uniqueSuffix": { targetType: "TargetB", multiplicity: true },
      },
    });

    expect(resolveConcreteLinkNames(meta, "directLink", undefined)).toEqual([
      "directLink",
    ]);
    expect(
      resolveConcreteLinkNames(meta, "com.example.shortName", "SomeInterface"),
    ).toEqual(["shortName"]);
    expect(
      resolveConcreteLinkNames(meta, "other.uniqueSuffix", "SomeInterface"),
    ).toEqual(["pkg.uniqueSuffix"]);
  });

  it("maps target interface $select properties to concrete properties and omits $select when unmapped or including all base properties", () => {
    const targetMeta = makeObjectMeta({
      apiName: "ConcreteTarget",
      interfaceMap: {
        TargetInterface: {
          ifacePropA: "localPropA",
          ifacePropB: "localPropB",
        },
      },
    });

    expect(
      mapTargetSelect(
        ["ifacePropA", "ifacePropB"],
        "ConcreteTarget",
        "TargetInterface",
        targetMeta,
        false,
      ),
    ).toEqual(["localPropA", "localPropB"]);

    expect(
      mapTargetSelect(
        ["ifacePropA", "unmappedStructProp"],
        "ConcreteTarget",
        "TargetInterface",
        targetMeta,
        false,
      ),
    ).toBeUndefined();

    expect(
      mapTargetSelect(
        ["ifacePropA"],
        "ConcreteTarget",
        "TargetInterface",
        targetMeta,
        true,
      ),
    ).toBeUndefined();
  });

  it("classifies 400/404/501 and unsupported error names for fallback", () => {
    expect(
      isUnsupportedBulkLinkError(
        new PalantirApiError(
          "not found",
          "NotImplemented",
          "NOT_FOUND",
          undefined,
          404,
        ),
      ),
    ).toBe(true);
    expect(
      isUnsupportedBulkLinkError(
        new PalantirApiError(
          "bad request",
          "InvalidArgument",
          "INVALID_ARGUMENT",
          undefined,
          400,
        ),
      ),
    ).toBe(true);
    expect(
      isUnsupportedBulkLinkError(
        new PalantirApiError(
          "not impl",
          undefined,
          "NOT_IMPLEMENTED",
          undefined,
          501,
        ),
      ),
    ).toBe(true);
    expect(
      isUnsupportedBulkLinkError(
        new PalantirApiError(
          "server error",
          "Internal",
          "INTERNAL",
          undefined,
          500,
        ),
      ),
    ).toBe(false);
  });
});
