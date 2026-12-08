/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import {
  BarInterface,
  Employee,
  FooInterface,
  Office,
  Todo,
} from "@osdk/client.test.ontology";
import {
  FauxFoundry,
  ontologies,
  startNodeApiServer,
  stubData,
} from "@osdk/shared.test";
import invariant from "tiny-invariant";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createClient } from "../../createClient.js";
import { TestLogger } from "../../logger/TestLogger.js";
import type { ObjectSetPayload } from "../ObjectSetPayload.js";
import { Store } from "./Store.js";
import {
  createDefer,
  mockListSubCallback,
  mockObserver,
  mockSingleSubCallback,
  updateList,
} from "./testUtils.js";
import { expectStandardObserveLink } from "./testUtils/observeLink/expectStandardObserveLink.js";
import { expectStandardObserveObject } from "./testUtils/observeObject/expectStandardObserveObject.js";

// Defer utility to track subscriptions for cleanup
const defer = createDefer();

// Logger setup
const logger = new TestLogger(
  {},
  {
    // level: "debug",
  },
);

// Constants for test objects
const EMPLOYEE_1_ID = 1;
const EMPLOYEE_2_ID = 2;
const OFFICE_1_ID = "101";
const OFFICE_2_ID = "102";
const TODO_1_ID = 201;
const TODO_2_ID = 202;

describe("Store Invalidation Type Isolation", () => {
  let client: ReturnType<typeof createClient>;
  let cache: Store;
  let fauxFoundry: FauxFoundry;

  function setupOntology(fauxFoundry: FauxFoundry) {
    const fauxOntology = fauxFoundry.getDefaultOntology();
    ontologies.addEmployeeOntology(fauxOntology);
    fauxOntology.registerInterfaceType(stubData.BarInterface);

    fauxFoundry
      .getDefaultOntology()
      .registerObjectType(stubData.todoWithLinkTypes);

    fauxFoundry
      .getDefaultOntology()
      .registerActionType(stubData.editTodo.actionTypeV2, (b, payload) => {
        const { id, ...other } = payload.parameters;
        b.modifyObject<Todo>(Todo.apiName, id, { ...other });
      });
  }

  function setupTestObjects(fauxFoundry: FauxFoundry) {
    const dataStore = fauxFoundry.getDefaultDataStore();

    // Create Employees
    const emp1 = dataStore.registerObject(Employee, {
      employeeId: EMPLOYEE_1_ID,
      fullName: "Employee One",
    });

    const emp2 = dataStore.registerObject(Employee, {
      employeeId: EMPLOYEE_2_ID,
      fullName: "Employee Two",
    });

    // Create Offices
    const office1 = dataStore.registerObject(Office, {
      officeId: OFFICE_1_ID,
      name: "Office One",
    });

    const office2 = dataStore.registerObject(Office, {
      officeId: OFFICE_2_ID,
      name: "Office Two",
    });

    // Create Todos
    const todo1 = dataStore.registerObject(Todo, {
      $apiName: "Todo",
      id: TODO_1_ID,
      text: "Todo One",
    });

    const todo2 = dataStore.registerObject(Todo, {
      $apiName: "Todo",
      id: TODO_2_ID,
      text: "Todo Two",
    });

    // Link employees to offices
    dataStore.registerLink(emp1, "officeLink", office1, "occupants");
    dataStore.registerLink(emp2, "officeLink", office2, "occupants");

    // Link employees to todos (we're not using these links in this test, but showing different link patterns)
    // Note: There are no direct Todo-Employee links in the test ontology
  }

  beforeAll(() => {
    // Set up the mock environment and client
    const testSetup = startNodeApiServer(
      new FauxFoundry("https://stack.palantir.com/"),
      createClient,
      { logger },
    );
    ({ client, fauxFoundry } = testSetup);

    // Set up the test ontology and data
    setupOntology(fauxFoundry);
    setupTestObjects(fauxFoundry);

    return () => {
      testSetup.apiServer.close();
    };
  });

  beforeEach(() => {
    vi.resetAllMocks();
    cache = new Store(client);
    return () => {
      cache = undefined!;
    };
  });

  describe("Object Type Isolation", () => {
    it("invalidating Employee type should not affect Office objects", async () => {
      // Set up observations for an Employee and Office object
      const { payload: emp1Payload, subFn: empSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Employee,
          primaryKey: EMPLOYEE_1_ID,
        });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { payload: office1Payload, subFn: officeSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Office,
          primaryKey: OFFICE_1_ID,
        });
      const office1 = office1Payload?.object;
      invariant(office1);

      // Clear the initial calls
      empSubFn.next.mockClear();
      officeSubFn.next.mockClear();

      // Invalidate only the Employee type
      await cache.invalidateObjectOrInterfaceType(Employee, undefined);

      // Allow time for any potential updates
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Employee should be updated
      expect(empSubFn.next).toHaveBeenCalled();

      // Office object should NOT receive any updates
      expect(officeSubFn.next).not.toHaveBeenCalled();
    });

    it("invalidating Office type should not affect Employee objects", async () => {
      // Set up observations for an Employee and Office object
      const { payload: emp1Payload, subFn: empSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Employee,
          primaryKey: EMPLOYEE_1_ID,
        });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { payload: office1Payload, subFn: officeSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Office,
          primaryKey: OFFICE_1_ID,
        });
      const office1 = office1Payload?.object;
      invariant(office1);

      // Clear the initial calls
      empSubFn.next.mockClear();
      officeSubFn.next.mockClear();

      // Invalidate only the Office type
      await cache.invalidateObjectOrInterfaceType(Office, undefined);

      // Allow time for any potential updates
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Office should be updated
      expect(officeSubFn.next).toHaveBeenCalled();

      // Employee object should NOT receive any updates
      expect(empSubFn.next).not.toHaveBeenCalled();
    });

    it("invalidating Todo type should not affect Employee or Office objects", async () => {
      // Set up observations for Employee, Office, and Todo objects
      const { payload: emp1Payload, subFn: empSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Employee,
          primaryKey: EMPLOYEE_1_ID,
        });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { payload: office1Payload, subFn: officeSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Office,
          primaryKey: OFFICE_1_ID,
        });
      const office1 = office1Payload?.object;
      invariant(office1);

      const { payload: todo1Payload, subFn: todoSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Todo,
          primaryKey: TODO_1_ID,
        });
      const todo1 = todo1Payload?.object;
      invariant(todo1);

      // Clear the initial calls
      empSubFn.next.mockClear();
      officeSubFn.next.mockClear();
      todoSubFn.next.mockClear();

      // Invalidate only the Todo type
      await cache.invalidateObjectOrInterfaceType(Todo, undefined);

      // Allow time for any potential updates
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Todo should be updated
      expect(todoSubFn.next).toHaveBeenCalled();

      // Employee and Office objects should NOT receive any updates
      expect(empSubFn.next).not.toHaveBeenCalled();
      expect(officeSubFn.next).not.toHaveBeenCalled();
    });
  });

  describe("List Query Isolation", () => {
    it("invalidating Employee type should only affect Employee lists", async () => {
      // Pre-seed the cache with lists - need to fetch the objects first to get proper instances
      const emp1 = await client(Employee).fetchOne(EMPLOYEE_1_ID);
      const emp2 = await client(Employee).fetchOne(EMPLOYEE_2_ID);
      const office1 = await client(Office).fetchOne(OFFICE_1_ID);
      const office2 = await client(Office).fetchOne(OFFICE_2_ID);

      updateList(cache, { type: Employee, where: {}, orderBy: {} }, [
        emp1,
        emp2,
      ]);
      updateList(cache, { type: Office, where: {}, orderBy: {} }, [
        office1,
        office2,
      ]);

      // Set up list observations
      const empListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Employee,
            where: {},
            orderBy: {},
            mode: "offline",
          },
          empListSubFn,
        ),
      );

      const officeListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Office,
            where: {},
            orderBy: {},
            mode: "offline",
          },
          officeListSubFn,
        ),
      );

      // Wait for the initial calls and clear them
      await new Promise((resolve) => setTimeout(resolve, 100));
      empListSubFn.next.mockClear();
      officeListSubFn.next.mockClear();

      // Invalidate only the Employee type
      await cache.invalidateObjectOrInterfaceType(Employee, undefined);

      // Allow time for any potential updates
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Employee list should be updated
      expect(empListSubFn.next).toHaveBeenCalled();

      // Office list should NOT be invalidated
      expect(officeListSubFn.next).not.toHaveBeenCalled();
    });
  });

  describe("Link Query Isolation", () => {
    it("basic source object filtering works for direct invalidation", async () => {
      // Get an Office object that has Employee occupants
      const { payload: office1Payload, subFn: officeSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Office,
          primaryKey: OFFICE_1_ID,
        });
      const office1 = office1Payload?.object;
      invariant(office1);

      // Get an Employee object
      const { payload: emp1Payload, subFn: empSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Employee,
          primaryKey: EMPLOYEE_1_ID,
        });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      // Set up observation of Employee -> Office link
      const { linkSubFn: officeLinkSubFn } = await expectStandardObserveLink({
        store: cache,
        srcObject: emp1,
        srcLinkName: "officeLink",
        targetType: Office,
        expected: [expect.objectContaining({ $primaryKey: OFFICE_1_ID })],
      });

      // Clear initial calls
      officeSubFn.next.mockClear();
      empSubFn.next.mockClear();
      officeLinkSubFn.next.mockClear();

      // Invalidate the Employee type
      await cache.invalidateObjectOrInterfaceType(Employee, undefined);

      // Allow time for any potential updates
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Employee object should be invalidated
      expect(empSubFn.next).toHaveBeenCalled();

      // Employee -> Office link (with Employee source) should be invalidated
      // because its source is an Employee object
      expect(officeLinkSubFn.next).toHaveBeenCalled();
    });
  });

  describe("Complex Multi-Type Scenario", () => {
    it("should correctly isolate invalidation across multiple related objects", async () => {
      // Set up observations for all three object types
      const { payload: emp1Payload, subFn: empSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Employee,
          primaryKey: EMPLOYEE_1_ID,
        });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { payload: office1Payload, subFn: officeSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Office,
          primaryKey: OFFICE_1_ID,
        });
      const office1 = office1Payload?.object;
      invariant(office1);

      const { payload: todo1Payload, subFn: todoSubFn } =
        await expectStandardObserveObject({
          cache,
          type: Todo,
          primaryKey: TODO_1_ID,
        });
      const todo1 = todo1Payload?.object;
      invariant(todo1);

      // Set up list observations
      const empListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Employee,
            where: {},
            orderBy: {},
            mode: "offline",
          },
          empListSubFn,
        ),
      );

      const officeListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Office,
            where: {},
            orderBy: {},
            mode: "offline",
          },
          officeListSubFn,
        ),
      );

      const todoListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Todo,
            where: {},
            orderBy: {},
            mode: "offline",
          },
          todoListSubFn,
        ),
      );

      // Set up link observations
      const { linkSubFn: employeeOfficeLinkSubFn } =
        await expectStandardObserveLink({
          store: cache,
          srcObject: emp1,
          srcLinkName: "officeLink",
          targetType: Office,
          expected: [expect.objectContaining({ $primaryKey: OFFICE_1_ID })],
        });

      // Setup another link observation for the test
      const { linkSubFn: officeOccupantsLinkSubFn } =
        await expectStandardObserveLink({
          store: cache,
          srcObject: office1,
          srcLinkName: "occupants",
          targetType: Employee,
          expected: [expect.objectContaining({ $primaryKey: EMPLOYEE_1_ID })],
        });

      // Clear all the initial calls
      empSubFn.next.mockClear();
      officeSubFn.next.mockClear();
      todoSubFn.next.mockClear();
      empListSubFn.next.mockClear();
      officeListSubFn.next.mockClear();
      todoListSubFn.next.mockClear();
      employeeOfficeLinkSubFn.next.mockClear();
      officeOccupantsLinkSubFn.next.mockClear();

      // Invalidate only the Todo type
      await cache.invalidateObjectOrInterfaceType(Todo, undefined);

      // Allow time for any potential updates
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Todo object and list should be invalidated
      expect(todoSubFn.next).toHaveBeenCalled();
      expect(todoListSubFn.next).toHaveBeenCalled();

      // All Employee and Office related items should NOT be invalidated
      expect(empSubFn.next).not.toHaveBeenCalled();
      expect(officeSubFn.next).not.toHaveBeenCalled();
      expect(empListSubFn.next).not.toHaveBeenCalled();
      expect(officeListSubFn.next).not.toHaveBeenCalled();
      expect(employeeOfficeLinkSubFn.next).not.toHaveBeenCalled();
      expect(officeOccupantsLinkSubFn.next).not.toHaveBeenCalled();
    });
  });

  describe("invalidateAll", () => {
    it("should invalidate all cached queries", async () => {
      const { subFn: empSubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const { subFn: officeSubFn } = await expectStandardObserveObject({
        cache,
        type: Office,
        primaryKey: OFFICE_1_ID,
      });
      const { subFn: todoSubFn } = await expectStandardObserveObject({
        cache,
        type: Todo,
        primaryKey: TODO_1_ID,
      });

      empSubFn.next.mockClear();
      officeSubFn.next.mockClear();
      todoSubFn.next.mockClear();

      await cache.invalidateAll();

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(empSubFn.next).toHaveBeenCalled();
      expect(officeSubFn.next).toHaveBeenCalled();
      expect(todoSubFn.next).toHaveBeenCalled();
    });

    it("should invalidate all list queries", async () => {
      const empListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Employee,
            where: {},
            orderBy: {},
            pageSize: 10,
          },
          empListSubFn,
        ),
      );

      const officeListSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          {
            type: Office,
            where: {},
            orderBy: {},
            pageSize: 10,
          },
          officeListSubFn,
        ),
      );

      await new Promise((resolve) => setTimeout(resolve, 100));
      empListSubFn.next.mockClear();
      officeListSubFn.next.mockClear();

      await cache.invalidateAll();

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(empListSubFn.next).toHaveBeenCalled();
      expect(officeListSubFn.next).toHaveBeenCalled();
    });
  });

  describe("invalidateObjects", () => {
    it("should invalidate a single object", async () => {
      const { subFn: empSubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const { subFn: emp2SubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_2_ID,
      });

      empSubFn.next.mockClear();
      emp2SubFn.next.mockClear();

      const emp1 = await client(Employee).fetchOne(EMPLOYEE_1_ID);
      invariant(emp1);

      await cache.invalidateObjects(emp1);

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(empSubFn.next).toHaveBeenCalled();
      expect(emp2SubFn.next).not.toHaveBeenCalled();
    });

    it("should invalidate multiple objects", async () => {
      const { subFn: empSubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const { subFn: emp2SubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_2_ID,
      });
      const { subFn: officeSubFn } = await expectStandardObserveObject({
        cache,
        type: Office,
        primaryKey: OFFICE_1_ID,
      });

      empSubFn.next.mockClear();
      emp2SubFn.next.mockClear();
      officeSubFn.next.mockClear();

      const emp1 = await client(Employee).fetchOne(EMPLOYEE_1_ID);
      const emp2 = await client(Employee).fetchOne(EMPLOYEE_2_ID);
      invariant(emp1);
      invariant(emp2);

      await cache.invalidateObjects([emp1, emp2]);

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(empSubFn.next).toHaveBeenCalled();
      expect(emp2SubFn.next).toHaveBeenCalled();
      expect(officeSubFn.next).not.toHaveBeenCalled();
    });

    it("should invalidate mixed object types", async () => {
      const { subFn: empSubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const { subFn: officeSubFn } = await expectStandardObserveObject({
        cache,
        type: Office,
        primaryKey: OFFICE_1_ID,
      });
      const { subFn: todoSubFn } = await expectStandardObserveObject({
        cache,
        type: Todo,
        primaryKey: TODO_1_ID,
      });

      empSubFn.next.mockClear();
      officeSubFn.next.mockClear();
      todoSubFn.next.mockClear();

      const emp1 = await client(Employee).fetchOne(EMPLOYEE_1_ID);
      const office1 = await client(Office).fetchOne(OFFICE_1_ID);
      invariant(emp1);
      invariant(office1);

      await cache.invalidateObjects([emp1, office1]);

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(empSubFn.next).toHaveBeenCalled();
      expect(officeSubFn.next).toHaveBeenCalled();
      expect(todoSubFn.next).not.toHaveBeenCalled();
    });

    it("should handle empty array", async () => {
      const { subFn: empSubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });

      empSubFn.next.mockClear();

      await cache.invalidateObjects([]);

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(empSubFn.next).not.toHaveBeenCalled();
    });

    it("should invalidate the backing object when given an interface instance", async () => {
      const { subFn: empSubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const { subFn: emp2SubFn } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_2_ID,
      });

      empSubFn.next.mockClear();
      emp2SubFn.next.mockClear();

      // An interface-origin instance is one concrete object viewed through the
      // interface lens; it carries the backing object's $objectType/$primaryKey.
      const { data: foos } = await client(FooInterface).fetchPage();
      const emp1AsFoo = foos.find(
        (foo) =>
          foo.$objectType === Employee.apiName &&
          foo.$primaryKey === EMPLOYEE_1_ID,
      );
      invariant(emp1AsFoo);
      expect(emp1AsFoo.$apiName).toBe(FooInterface.apiName);
      expect(emp1AsFoo.$objectType).toBe(Employee.apiName);
      expect(emp1AsFoo.$primaryKey).toBe(EMPLOYEE_1_ID);

      await cache.invalidateObjects(emp1AsFoo);

      await vi.waitFor(() => {
        expect(empSubFn.next).toHaveBeenCalled();
      });
      // The two objects are invalidated in the same batch, so once emp1's
      // subscription has fired the decision for emp2 has already been made.
      expect(emp2SubFn.next).not.toHaveBeenCalled();
    });
  });

  describe("invalidateObject link kick", () => {
    it("invalidateObject on the source type refreshes link queries", async () => {
      const { payload: emp1Payload } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { linkSubFn: officeLinkSubFn } = await expectStandardObserveLink({
        store: cache,
        srcObject: emp1,
        srcLinkName: "officeLink",
        targetType: Office,
        expected: [expect.objectContaining({ $primaryKey: OFFICE_1_ID })],
      });
      officeLinkSubFn.next.mockClear();

      await cache.invalidateObject(Employee, EMPLOYEE_1_ID);

      await vi.waitFor(() => {
        expect(officeLinkSubFn.next).toHaveBeenCalled();
      });
    });

    it("invalidateObject on the target type refreshes link queries", async () => {
      const { payload: emp1Payload } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { linkSubFn: officeLinkSubFn } = await expectStandardObserveLink({
        store: cache,
        srcObject: emp1,
        srcLinkName: "officeLink",
        targetType: Office,
        expected: [expect.objectContaining({ $primaryKey: OFFICE_1_ID })],
      });
      officeLinkSubFn.next.mockClear();

      await cache.invalidateObject(Office, OFFICE_1_ID);

      await vi.waitFor(() => {
        expect(officeLinkSubFn.next).toHaveBeenCalled();
      });
    });

    it("invalidateObject on an unrelated type does not refresh link queries", async () => {
      const { payload: emp1Payload } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { linkSubFn: officeLinkSubFn } = await expectStandardObserveLink({
        store: cache,
        srcObject: emp1,
        srcLinkName: "officeLink",
        targetType: Office,
        expected: [expect.objectContaining({ $primaryKey: OFFICE_1_ID })],
      });
      officeLinkSubFn.next.mockClear();

      await cache.invalidateObject(Todo, TODO_1_ID);

      await new Promise((resolve) => setTimeout(resolve, 500));
      expect(officeLinkSubFn.next).not.toHaveBeenCalled();
    });
  });

  describe("invalidateObjectOrInterfaceType with an interface definition", () => {
    it("refreshes object queries observed through that interface", async () => {
      const subFn = mockSingleSubCallback();
      defer(
        cache.objects.observe(
          { apiName: FooInterface, pk: EMPLOYEE_1_ID },
          subFn,
        ),
      );
      await vi.waitFor(() => {
        expect(subFn.next).toHaveBeenCalledWith(
          expect.objectContaining({ status: "loaded" }),
        );
      });
      subFn.next.mockClear();

      await cache.invalidateObjectOrInterfaceType(FooInterface, undefined);

      await vi.waitFor(() => {
        expect(subFn.next).toHaveBeenCalled();
      });
    });

    it("does not refresh link queries unrelated to that interface", async () => {
      const { payload: emp1Payload } = await expectStandardObserveObject({
        cache,
        type: Employee,
        primaryKey: EMPLOYEE_1_ID,
      });
      const emp1 = emp1Payload?.object;
      invariant(emp1);

      const { linkSubFn: officeLinkSubFn } = await expectStandardObserveLink({
        store: cache,
        srcObject: emp1,
        srcLinkName: "officeLink",
        targetType: Office,
        expected: [expect.objectContaining({ $primaryKey: OFFICE_1_ID })],
      });
      officeLinkSubFn.next.mockClear();

      await cache.invalidateObjectOrInterfaceType(FooInterface, undefined);

      expect(officeLinkSubFn.next).not.toHaveBeenCalled();
    });

    it("does not refresh interface lists for an unrelated interface", async () => {
      const listSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          { type: FooInterface, where: {}, orderBy: {} },
          listSubFn,
        ),
      );
      await vi.waitFor(() => {
        expect(listSubFn.next).toHaveBeenCalledWith(
          expect.objectContaining({ status: "loaded" }),
        );
      });
      listSubFn.next.mockClear();

      await cache.invalidateObjectOrInterfaceType(BarInterface, undefined);

      expect(listSubFn.next).not.toHaveBeenCalled();
    });

    it("refreshes interface lists when an implementing object type is invalidated", async () => {
      const listSubFn = mockListSubCallback();
      defer(
        cache.lists.observe(
          { type: FooInterface, where: {}, orderBy: {} },
          listSubFn,
        ),
      );
      await vi.waitFor(() => {
        expect(listSubFn.next).toHaveBeenCalledWith(
          expect.objectContaining({ status: "loaded" }),
        );
      });
      listSubFn.next.mockClear();

      await cache.invalidateObjectOrInterfaceType(Employee, undefined);

      await vi.waitFor(() => {
        expect(listSubFn.next).toHaveBeenCalled();
      });
    });

    it("refetches interface object sets when an implementing object type is invalidated", async () => {
      const objectSetSubFn = mockObserver<ObjectSetPayload | undefined>();
      defer(
        cache.objectSets.observe(
          { baseObjectSet: client(FooInterface) },
          objectSetSubFn,
        ),
      );
      await vi.waitFor(() => {
        expect(objectSetSubFn.next).toHaveBeenLastCalledWith(
          expect.objectContaining({
            status: "loaded",
            resolvedList: [
              expect.objectContaining({ $primaryKey: EMPLOYEE_1_ID }),
              expect.objectContaining({ $primaryKey: EMPLOYEE_2_ID }),
            ],
          }),
        );
      });

      fauxFoundry.getDefaultDataStore().registerObject(Employee, {
        employeeId: 3,
        fullName: "Employee Three",
      });
      await cache.invalidateObjectOrInterfaceType(Employee, undefined);

      await vi.waitFor(() => {
        expect(objectSetSubFn.next).toHaveBeenLastCalledWith(
          expect.objectContaining({
            status: "loaded",
            resolvedList: [
              expect.objectContaining({ $primaryKey: EMPLOYEE_1_ID }),
              expect.objectContaining({ $primaryKey: EMPLOYEE_2_ID }),
              expect.objectContaining({ $primaryKey: 3 }),
            ],
          }),
        );
      });
    });

    it("does not refresh interface object sets for a non-implementing object type", async () => {
      const objectSetSubFn = mockObserver<ObjectSetPayload | undefined>();
      defer(
        cache.objectSets.observe(
          { baseObjectSet: client(FooInterface) },
          objectSetSubFn,
        ),
      );
      await vi.waitFor(() => {
        expect(objectSetSubFn.next).toHaveBeenCalledWith(
          expect.objectContaining({ status: "loaded" }),
        );
      });
      objectSetSubFn.next.mockClear();

      await cache.invalidateObjectOrInterfaceType(Office, undefined);

      expect(objectSetSubFn.next).not.toHaveBeenCalled();
    });
  });
});
