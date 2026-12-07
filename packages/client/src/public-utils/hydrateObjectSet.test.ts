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

import { Employee, FooInterface } from "@osdk/client.test.ontology";
import type { ObjectSet as WireObjectSet } from "@osdk/foundry.ontologies";
import {
  LegacyFauxFoundry,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import { beforeAll, describe, expect, it } from "vitest";

import type { Client } from "../Client.js";
import { additionalContext } from "../Client.js";
import { createClient } from "../createClient.js";
import { getWireObjectSet, isObjectSet } from "../objectSet/createObjectSet.js";
import { extractObjectOrInterfaceType } from "../util/extractObjectOrInterfaceType.js";
import { isWireObjectSet } from "../util/WireObjectSet.js";
import { hydrateObjectSetFromObjectRids } from "./hydrateObjectSetFromObjectRids.js";
import { hydrateObjectSetFromRid } from "./hydrateObjectSetFromRid.js";

describe("hydrateObjectSetFromRid and hydrateObjectSetFromObjectRids", () => {
  let client: Client;
  let fauxFoundry: LegacyFauxFoundry;

  beforeAll(() => {
    fauxFoundry = new LegacyFauxFoundry();
    const testSetup = startNodeApiServer(fauxFoundry, createClient);
    ({ client } = testSetup);

    return () => {
      testSetup.apiServer.close();
    };
  });

  it("hydrates an interface object set from a RID using asType", async () => {
    const rid = "ri.object-set.main.object-set.hydrate-interface-rid";
    fauxFoundry.getDefaultDataStore().registerObjectSet(rid, {
      type: "static",
      objects: [stubData.employee1.__rid, stubData.nycOffice.__rid],
    });

    const hydrated = hydrateObjectSetFromRid(client, FooInterface, rid);
    const wireObjectSet = getWireObjectSet(hydrated);

    expect(wireObjectSet).toEqual({
      type: "asType",
      objectSet: {
        type: "reference",
        reference: rid,
      },
      entityType: FooInterface.apiName,
    });
    expect(
      client[additionalContext].narrowTypeInterfaceOrObjectMapping[
        FooInterface.apiName
      ],
    ).toBe("interface");
    expect(isWireObjectSet(wireObjectSet)).toBe(true);
    expect(isObjectSet(hydrated)).toBe(true);

    await expect(
      extractObjectOrInterfaceType(client[additionalContext], wireObjectSet),
    ).resolves.toEqual({
      type: "interface",
      apiName: FooInterface.apiName,
    });

    const page = await hydrated.fetchPage();
    expect(page.data).toHaveLength(1);
    expect(page.data[0].$apiName).toBe(FooInterface.apiName);
    expect(page.data[0].$primaryKey).toBe(stubData.employee1.__primaryKey);
  });

  it("hydrates an interface object set from object RIDs using asType", async () => {
    const rids = [stubData.employee1.__rid, stubData.nycOffice.__rid];
    const hydrated = hydrateObjectSetFromObjectRids(client, FooInterface, rids);
    const wireObjectSet = getWireObjectSet(hydrated);

    expect(wireObjectSet).toEqual({
      type: "asType",
      objectSet: {
        type: "static",
        objects: rids,
      },
      entityType: FooInterface.apiName,
    });
    expect(
      client[additionalContext].narrowTypeInterfaceOrObjectMapping[
        FooInterface.apiName
      ],
    ).toBe("interface");
    expect(isWireObjectSet(wireObjectSet)).toBe(true);
    expect(isObjectSet(hydrated)).toBe(true);

    const page = await hydrated.fetchPage();
    expect(page.data).toHaveLength(1);
    expect(page.data[0].$apiName).toBe(FooInterface.apiName);
    expect(page.data[0].$primaryKey).toBe(stubData.employee1.__primaryKey);
  });

  it("supports chaining where, narrowToType, and set operations on hydrated interface object sets", async () => {
    const rid = "ri.object-set.main.object-set.hydrate-interface-chain";
    const otherRid = "ri.object-set.main.object-set.hydrate-interface-other";
    const hydrated = hydrateObjectSetFromRid(client, FooInterface, rid);
    const other = hydrateObjectSetFromRid(client, FooInterface, otherRid);

    const filtered = hydrated.where({ fooSpt: "John Doe" });
    await expect(
      extractObjectOrInterfaceType(
        client[additionalContext],
        getWireObjectSet(filtered),
      ),
    ).resolves.toEqual({
      type: "interface",
      apiName: FooInterface.apiName,
    });

    const narrowed = hydrated.narrowToType(Employee);
    expect(getWireObjectSet(narrowed)).toEqual({
      type: "asType",
      entityType: Employee.apiName,
      objectSet: {
        type: "asType",
        entityType: FooInterface.apiName,
        objectSet: {
          type: "reference",
          reference: rid,
        },
      },
    });
    await expect(
      extractObjectOrInterfaceType(
        client[additionalContext],
        getWireObjectSet(narrowed),
      ),
    ).resolves.toEqual({
      type: "object",
      apiName: Employee.apiName,
    });

    for (const combined of [
      hydrated.union(other),
      hydrated.intersect(other),
      hydrated.subtract(other),
    ]) {
      await expect(
        extractObjectOrInterfaceType(
          client[additionalContext],
          getWireObjectSet(combined),
        ),
      ).resolves.toEqual({
        type: "interface",
        apiName: FooInterface.apiName,
      });
    }
  });

  it("keeps intersect with base unchanged for concrete object types", () => {
    const freshClient = createClient(
      "https://example.com",
      "ri.ontology.main.ontology.test",
      () => Promise.resolve("token"),
    );
    const rid = "ri.object-set.main.object-set.concrete-rid";
    const rids = [stubData.employee1.__rid];

    const fromRid = hydrateObjectSetFromRid(freshClient, Employee, rid);
    expect(getWireObjectSet(fromRid)).toEqual({
      type: "intersect",
      objectSets: [
        {
          type: "base",
          objectType: Employee.apiName,
        },
        {
          type: "reference",
          reference: rid,
        },
      ],
    });
    expect(isObjectSet(fromRid)).toBe(true);

    const fromObjectRids = hydrateObjectSetFromObjectRids(
      freshClient,
      Employee,
      rids,
    );
    expect(getWireObjectSet(fromObjectRids)).toEqual({
      type: "intersect",
      objectSets: [
        {
          type: "base",
          objectType: Employee.apiName,
        },
        {
          type: "static",
          objects: rids,
        },
      ],
    });
    expect(isObjectSet(fromObjectRids)).toBe(true);
    expect(
      freshClient[additionalContext].narrowTypeInterfaceOrObjectMapping[
        Employee.apiName
      ],
    ).toBeUndefined();
  });

  it("accepts asType in isWireObjectSet", () => {
    const asTypeWire: WireObjectSet = {
      type: "asType",
      entityType: FooInterface.apiName,
      objectSet: {
        type: "reference",
        reference: "ri.object-set.main.object-set.as-type-check",
      },
    };
    expect(isWireObjectSet(asTypeWire)).toBe(true);
  });
});
