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

import type {
  Attachment,
  Client,
  InterfaceDefinition,
  ObjectTypeDefinition,
  Osdk,
  PropertyDef,
} from "@osdk/client";
import type { Employee, Person } from "@osdk/client.test.ontology";
import {
  FooInterface,
  objectTypeWithAllPropertyTypes,
  Office,
  Task,
} from "@osdk/client.test.ontology";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createEditBatch } from "./createEditBatch.js";
import type { EditBatch } from "./EditBatch.js";
import type { Edits } from "./types.js";

type TestEditScope =
  | Edits.Object<Task>
  | Edits.Object<Office>
  | Edits.Object<objectTypeWithAllPropertyTypes>
  | Edits.Link<Task, "RP">
  | Edits.Link<Task, "Todos">
  | Edits.Link<Office, "occupants">
  | Edits.Link<Employee, "visitedOffices">
  | Edits.Interface<FooInterface>;

describe(createEditBatch, () => {
  const taskInstance = {
    $apiName: "Task",
    $primaryKey: 2,
  } as Osdk.Instance<Task>;

  const personInstance = {
    $apiName: "Person",
    $primaryKey: 2,
  } as Osdk.Instance<Person>;

  const officeInstance = {
    $apiName: "Office",
    $primaryKey: "2",
  } as Osdk.Instance<Office>;

  const employeeInstance = {
    $apiName: "Employee",
    $primaryKey: 2,
  } as Osdk.Instance<Employee>;

  const fooInterfaceInstance = {
    $apiName: "FooInterface",
    $primaryKey: 21,
    $objectType: "FooObjectType",
  } as Osdk.Instance<FooInterface>;

  let client: Client;

  let editBatch: EditBatch<TestEditScope>;

  beforeEach(() => {
    client = vi.fn() as any as Client;
    editBatch = createEditBatch<TestEditScope>(client);
  });

  it("keeps concrete link names and targets correlated", () => {
    const batch = createEditBatch<Edits.Link<Task, "RP" | "Todos">>(client);

    batch.link(taskInstance, "RP", personInstance);
    batch.unlink(taskInstance, "RP", personInstance);
    // @ts-expect-error Todos targets Todo objects, not Person objects.
    batch.link(taskInstance, "Todos", personInstance);
    // @ts-expect-error Todos targets Todo objects, not Person objects.
    batch.unlink(taskInstance, "Todos", personInstance);

    for (const apiName of ["RP", "Todos"] as const) {
      // @ts-expect-error A Person is not valid for both possible links.
      batch.link(taskInstance, apiName, personInstance);
      // @ts-expect-error A Person is not valid for both possible links.
      batch.unlink(taskInstance, apiName, personInstance);
    }
  });

  it("collects all edits", () => {
    editBatch.create(objectTypeWithAllPropertyTypes, {
      id: 0,
      attachment: "ri.foo",
      attachment2: { rid: "ri.bar" } as Attachment,
      mediaReference: {
        mimeType: "myTime",
        reference: {
          type: "mediaSetViewItem",
          mediaSetViewItem: {
            mediaItemRid: "rid.something",
            mediaSetRid: "rid.something2",
            mediaSetViewRid: "rid.something3",
          },
        },
      },
      vector: [1, 2, 3],
    });
    editBatch.create(Task, { id: 0, name: "My Task Name" });
    editBatch.create(Task, { id: 1, name: "My Other Task Name" });
    editBatch.create(Task, { id: 3 });
    editBatch.delete({ $apiName: "Task", $primaryKey: 0 });
    editBatch.delete(taskInstance);
    editBatch.update(
      { $apiName: "Task", $primaryKey: 0 },
      {
        name: "My New Task Name",
      },
    );
    editBatch.update(taskInstance, { name: "My Very New Task Name" });
    editBatch.update({ $apiName: "Task", $primaryKey: 3 }, {});
    editBatch.create(Task, { id: 0, name: "My Task Name" });
    editBatch.create(Office, { officeId: "3", capacity: 2 });
    editBatch.update({ $apiName: "Office", $primaryKey: "3" }, { capacity: 4 });
    editBatch.create(FooInterface, {
      $objectType: "Task",
      fooSpt: "created interface",
    });
    editBatch.update(fooInterfaceInstance, {
      fooSpt: "fooSpt",
      fooArray: ["a", "b"],
    });
    editBatch.update(
      {
        $apiName: "FooInterface",
        $objectType: "FooObjectType",
        $primaryKey: 22,
      },
      { fooSpt: "fooSpt2" },
    );
    editBatch.delete(fooInterfaceInstance);

    editBatch.link({ $apiName: "Employee", $primaryKey: 0 }, "visitedOffices", {
      $apiName: "Office",
      $primaryKey: "Seattle",
    });
    editBatch.link({ $apiName: "Employee", $primaryKey: 0 }, "visitedOffices", {
      $apiName: "Office",
      $primaryKey: "Palo Alto",
    });
    editBatch.link(employeeInstance, "visitedOffices", officeInstance);
    editBatch.unlink(
      { $apiName: "Employee", $primaryKey: 0 },
      "visitedOffices",
      {
        $apiName: "Office",
        $primaryKey: "New York",
      },
    );
    editBatch.link(taskInstance, "Todos", { $apiName: "Todo", $primaryKey: 0 });
    editBatch.link(taskInstance, "Todos", [
      { $apiName: "Todo", $primaryKey: 1 },
      { $apiName: "Todo", $primaryKey: 2 },
    ]);
    editBatch.unlink({ $apiName: "Task", $primaryKey: 2 }, "Todos", {
      $apiName: "Todo",
      $primaryKey: 0,
    });
    editBatch.link(officeInstance, "occupants", employeeInstance);
    editBatch.unlink(
      { $apiName: "Office", $primaryKey: "Denver" },
      "occupants",
      [employeeInstance, { $apiName: "Employee", $primaryKey: 3 }],
    );
    editBatch.link(taskInstance, "RP", personInstance);
    editBatch.unlink(taskInstance, "RP", personInstance);

    expect(editBatch.getEdits()).toEqual([
      {
        type: "createObject",
        obj: objectTypeWithAllPropertyTypes,
        properties: {
          id: 0,
          attachment: "ri.foo",
          attachment2: { rid: "ri.bar" },
          mediaReference: {
            mimeType: "myTime",
            reference: {
              type: "mediaSetViewItem",
              mediaSetViewItem: {
                mediaItemRid: "rid.something",
                mediaSetRid: "rid.something2",
                mediaSetViewRid: "rid.something3",
              },
            },
          },
          vector: [1, 2, 3],
        },
      },
      {
        type: "createObject",
        obj: Task,
        properties: { id: 0, name: "My Task Name" },
      },
      {
        type: "createObject",
        obj: Task,
        properties: { id: 1, name: "My Other Task Name" },
      },
      {
        type: "createObject",
        obj: Task,
        properties: { id: 3 },
      },
      { type: "deleteObject", obj: { $apiName: "Task", $primaryKey: 0 } },
      { type: "deleteObject", obj: { $apiName: "Task", $primaryKey: 2 } },
      {
        type: "updateObject",
        obj: { $apiName: "Task", $primaryKey: 0 },
        properties: { name: "My New Task Name" },
      },
      {
        type: "updateObject",
        obj: { $apiName: "Task", $primaryKey: 2 },
        properties: { name: "My Very New Task Name" },
      },
      {
        type: "createObject",
        obj: Task,
        properties: { id: 0, name: "My Task Name" },
      },
      {
        type: "createObject",
        obj: Office,
        properties: { officeId: "3", capacity: 2 },
      },
      {
        type: "updateObject",
        obj: { $apiName: "Office", $primaryKey: "3" },
        properties: { capacity: 4 },
      },
      {
        type: "createObjectForInterface",
        int: FooInterface,
        properties: { fooSpt: "created interface", $objectType: "Task" },
      },
      {
        type: "updateObjectForInterface",
        obj: {
          $apiName: "FooInterface",
          $primaryKey: 21,
          $objectType: "FooObjectType",
        },
        properties: { fooSpt: "fooSpt", fooArray: ["a", "b"] },
      },
      {
        type: "updateObjectForInterface",
        obj: {
          $apiName: "FooInterface",
          $primaryKey: 22,
          $objectType: "FooObjectType",
        },
        properties: { fooSpt: "fooSpt2" },
      },
      {
        type: "deleteObjectForInterface",
        obj: {
          $apiName: "FooInterface",
          $primaryKey: 21,
          $objectType: "FooObjectType",
        },
      },
      {
        type: "addLink",
        apiName: "visitedOffices",
        source: { $apiName: "Employee", $primaryKey: 0 },
        target: { $apiName: "Office", $primaryKey: "Seattle" },
      },
      {
        type: "addLink",
        apiName: "visitedOffices",
        source: { $apiName: "Employee", $primaryKey: 0 },
        target: { $apiName: "Office", $primaryKey: "Palo Alto" },
      },
      {
        type: "addLink",
        apiName: "visitedOffices",
        source: { $apiName: "Employee", $primaryKey: 2 },
        target: { $apiName: "Office", $primaryKey: "2" },
      },
      {
        type: "removeLink",
        apiName: "visitedOffices",
        source: { $apiName: "Employee", $primaryKey: 0 },
        target: { $apiName: "Office", $primaryKey: "New York" },
      },
      {
        type: "addLink",
        apiName: "Todos",
        source: { $apiName: "Task", $primaryKey: 2 },
        target: { $apiName: "Todo", $primaryKey: 0 },
      },
      {
        type: "addLink",
        apiName: "Todos",
        source: { $apiName: "Task", $primaryKey: 2 },
        target: { $apiName: "Todo", $primaryKey: 1 },
      },
      {
        type: "addLink",
        apiName: "Todos",
        source: { $apiName: "Task", $primaryKey: 2 },
        target: { $apiName: "Todo", $primaryKey: 2 },
      },
      {
        type: "removeLink",
        apiName: "Todos",
        source: { $apiName: "Task", $primaryKey: 2 },
        target: { $apiName: "Todo", $primaryKey: 0 },
      },
      {
        type: "addLink",
        apiName: "occupants",
        source: { $apiName: "Office", $primaryKey: "2" },
        target: { $apiName: "Employee", $primaryKey: 2 },
      },
      {
        type: "removeLink",
        apiName: "occupants",
        source: { $apiName: "Office", $primaryKey: "Denver" },
        target: { $apiName: "Employee", $primaryKey: 2 },
      },
      {
        type: "removeLink",
        apiName: "occupants",
        source: { $apiName: "Office", $primaryKey: "Denver" },
        target: { $apiName: "Employee", $primaryKey: 3 },
      },
      {
        type: "addLink",
        apiName: "RP",
        source: { $apiName: "Task", $primaryKey: 2 },
        target: { $apiName: "Person", $primaryKey: 2 },
      },
      {
        type: "removeLink",
        apiName: "RP",
        source: { $apiName: "Task", $primaryKey: 2 },
        target: { $apiName: "Person", $primaryKey: 2 },
      },
    ]);
  });

  it("transforms cipherText edits to their wire shape", () => {
    const value = "CIPHER::ri.test::abc==::CIPHER";
    // A fetched cipherText property behaves the same way (getValue returns the
    // encrypted value); this minimal structural stub stands in for it.
    const existingCipherText = {
      decrypt: () => Promise.resolve("plaintext"),
      getValue: () => value,
    };

    editBatch.create(objectTypeWithAllPropertyTypes, {
      id: 1,
      cipherText: existingCipherText,
    });

    editBatch.create(objectTypeWithAllPropertyTypes, {
      id: 2,
      cipherText: { plaintext: "secret" },
    });

    editBatch.update(
      { $apiName: "objectTypeWithAllPropertyTypes", $primaryKey: 1 },
      { cipherText: existingCipherText },
    );

    editBatch.update(
      { $apiName: "objectTypeWithAllPropertyTypes", $primaryKey: 2 },
      {
        cipherText: {
          plaintext: "secret",
          strategy: "PREFER_EXISTING",
        },
      },
    );

    expect(editBatch.getEdits()).toEqual([
      {
        type: "createObject",
        obj: objectTypeWithAllPropertyTypes,
        properties: { id: 1, cipherText: { ciphertext: value } },
      },
      {
        type: "createObject",
        obj: objectTypeWithAllPropertyTypes,
        properties: { id: 2, cipherText: { plaintext: "secret" } },
      },
      {
        type: "updateObject",
        obj: { $apiName: "objectTypeWithAllPropertyTypes", $primaryKey: 1 },
        properties: { cipherText: { ciphertext: value } },
      },
      {
        type: "updateObject",
        obj: { $apiName: "objectTypeWithAllPropertyTypes", $primaryKey: 2 },
        properties: {
          cipherText: {
            plaintext: "secret",
            strategy: "PREFER_EXISTING",
          },
        },
      },
    ]);
  });

  it("prevents bad cipherText edits", () => {
    editBatch.create(objectTypeWithAllPropertyTypes, {
      id: 3,
      // @ts-expect-error - the wire-only { ciphertext } shape is not a valid input
      cipherText: { ciphertext: "CIPHER::x::CIPHER" },
    });

    editBatch.create(objectTypeWithAllPropertyTypes, {
      id: 4,
      cipherText: {
        plaintext: "secret",
        // @ts-expect-error - create does not accept a channel strategy (update-only)
        strategy: "PREFER_EXISTING",
      },
    });
  });

  it("prevents bad link edits", () => {
    // @ts-expect-error
    editBatch.link(taskInstance, "RP", officeInstance); // Linking to Office instead of Person

    editBatch.link(
      // @ts-expect-error Task does not define the occupants link.
      { $apiName: "Task", $primaryKey: 2 },
      "occupants",
      employeeInstance,
    ); // Using Office link

    editBatch.link(
      // @ts-expect-error occupants targets Employee objects, not Person objects.
      { $apiName: "Office", $primaryKey: "2" },
      "occupants",
      personInstance,
    ); // Linking to Person instead of Employee

    // @ts-expect-error
    editBatch.link(officeInstance, "Todos", {
      $apiName: "Todo",
      $primaryKey: 0,
    }); // Using Task link
  });

  it("prevents bad unlink edits", () => {
    // @ts-expect-error
    editBatch.unlink(taskInstance, "RP", officeInstance); // Unlinking Office instead of Person

    editBatch.unlink(
      // @ts-expect-error RP does not accept multiple targets.
      taskInstance,
      "RP",
      [personInstance],
    ); // Using list for non-multiplicity link

    editBatch.unlink(
      // @ts-expect-error Task does not define the occupants link.
      { $apiName: "Task", $primaryKey: 2 },
      "occupants",
      employeeInstance,
    ); // Using Office link

    editBatch.unlink(
      // @ts-expect-error occupants targets Employee objects, not Person objects.
      { $apiName: "Office", $primaryKey: "2" },
      "occupants",
      personInstance,
    ); // Unlinking Person instead of Employee

    // @ts-expect-error
    editBatch.unlink(officeInstance, "Todos", {
      $apiName: "Todo",
      $primaryKey: 0,
    }); // Using Task link
  });

  it("does not create an update edit when properties are empty", () => {
    editBatch.update({ $apiName: "Task", $primaryKey: 3 }, {});
    editBatch.update(taskInstance, {});
    editBatch.update(fooInterfaceInstance, {});
    editBatch.update(
      {
        $apiName: "FooInterface",
        $objectType: "FooObjectType",
        $primaryKey: 22,
      },
      {},
    );

    expect(editBatch.getEdits()).toEqual([]);

    editBatch.update(taskInstance, { name: "My Task Name" });
    editBatch.update(taskInstance, {});

    expect(editBatch.getEdits()).toEqual([
      {
        type: "updateObject",
        obj: taskInstance,
        properties: { name: "My Task Name" },
      },
    ]);
  });

  it("prevents bad update edits", () => {
    // @ts-expect-error
    editBatch.update(taskInstance, { capacity: 4 }); // Using Office properties

    // @ts-expect-error
    editBatch.update({ $apiName: "Task", $primaryKey: 2 }, { capacity: 4 }); // Using Office properties
  });

  it("prevents bad update edits", () => {
    // @ts-expect-error
    editBatch.update(taskInstance, { capacity: 4 }); // Using Office properties

    // @ts-expect-error
    editBatch.update({ $apiName: "Task", $primaryKey: 2 }, { capacity: 4 }); // Using Office properties
  });

  it("disambiguates an object and interface that share an apiName", () => {
    interface SharedObj extends ObjectTypeDefinition {
      type: "object";
      apiName: "Shared";
      __DefinitionMetadata?: {
        apiName: "Shared";
        displayName: "x";
        pluralDisplayName: "x";
        description: "x";
        rid: "ri.o";
        type: "object";
        primaryKeyApiName: "id";
        primaryKeyType: "integer";
        titleProperty: "id";
        status: "ACTIVE";
        icon: undefined;
        visibility: undefined;
        implements: [];
        interfaceMap: {};
        inverseInterfaceMap: {};
        links: {};
        properties: {
          id: PropertyDef<"integer", "non-nullable", "single">;
          objOnly: PropertyDef<"string", "nullable", "single">;
        };
        objectSet: any;
        props: any;
        strictProps: any;
        linksType: any;
      };
    }
    interface SharedInt extends InterfaceDefinition {
      type: "interface";
      apiName: "Shared";
      __DefinitionMetadata?: {
        apiName: "Shared";
        displayName: "x";
        description: "x";
        rid: "ri.i";
        type: "interface";
        implementedBy: [];
        implements: [];
        links: {};
        properties: { intOnly: PropertyDef<"boolean", "nullable", "single"> };
        objectSet: any;
        props: any;
        strictProps: any;
        linksType: any;
      };
    }

    function _typeCheck(
      batch: EditBatch<Edits.Object<SharedObj> | Edits.Interface<SharedInt>>,
      sharedObjDef: SharedObj,
      sharedIntDef: SharedInt,
    ) {
      batch.update({ $apiName: "Shared", $primaryKey: 1 }, { objOnly: "x" });
      // @ts-expect-error
      batch.update({ $apiName: "Shared", $primaryKey: 1 }, { intOnly: true });
      batch.update(
        { $apiName: "Shared", $objectType: "Impl", $primaryKey: 1 },
        { intOnly: true },
      );

      batch.create(sharedObjDef, { id: 1, objOnly: "x" });
      // @ts-expect-error
      batch.create(sharedObjDef, { intOnly: true });
      batch.create(sharedIntDef, { $objectType: "Impl", intOnly: true });
      // @ts-expect-error
      batch.create(sharedIntDef, { objOnly: "x" });

      batch.delete({ $apiName: "Shared", $primaryKey: 1 });
      batch.delete({ $apiName: "Shared", $objectType: "Impl", $primaryKey: 1 });
      // @ts-expect-error
      batch.delete({ $apiName: "Nope", $primaryKey: 1 });
    }
    expect(_typeCheck).toBeDefined();
  });
});
