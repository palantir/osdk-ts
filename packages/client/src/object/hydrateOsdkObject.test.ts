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

import type {
  InterfaceMetadata,
  ObjectMetadata,
  PropertySecurity,
} from "@osdk/api";
import {
  $ontologyRid,
  Employee,
  FooInterface,
} from "@osdk/client.test.ontology";
import type {
  OntologyObjectV2,
  PropertySecurities,
} from "@osdk/foundry.ontologies";
import { LegacyFauxFoundry, startNodeApiServer } from "@osdk/shared.test";
import { beforeAll, describe, expect, it } from "vitest";

import { additionalContext, type Client } from "../Client.js";
import { createClient } from "../createClient.js";
import {
  type FetchedObjectTypeDefinition,
  InterfaceDefinitions,
} from "../ontology/OntologyProvider.js";
import { convertWireToOsdkObjects } from "./convertWireToOsdkObjects.js";
import { extractOsdkObjectData } from "./extractOsdkObjectData.js";
import { hydrateOsdkObject } from "./hydrateOsdkObject.js";

function createOfflineClient(): Client {
  return createClient(
    "https://example.invalid",
    $ontologyRid,
    () => Promise.resolve("unused-token"),
    undefined,
    () => {
      throw new Error("Offline hydration must not hit the network");
    },
  );
}

const WORKER_INTERFACE: InterfaceMetadata = {
  type: "interface",
  apiName: "Worker",
  displayName: "Worker",
  description: undefined,
  rid: "ri.ontology.main.interface.worker",
  implements: [],
  properties: {
    workerName: { type: "string", nullable: true },
  },
  links: {},
};

const PERSON_INTERFACE: InterfaceMetadata = {
  type: "interface",
  apiName: "Person",
  displayName: "Person",
  description: undefined,
  rid: "ri.ontology.main.interface.person",
  implements: [],
  properties: {
    displayName: { type: "string", nullable: true },
  },
  links: {},
};

const ADDRESSABLE_INTERFACE: InterfaceMetadata = {
  type: "interface",
  apiName: "Addressable",
  displayName: "Addressable",
  description: undefined,
  rid: "ri.ontology.main.interface.addressable",
  implements: [],
  properties: {
    city: { type: "string", nullable: true },
  },
  links: {},
};

const EMPLOYEE_METADATA: ObjectMetadata = {
  type: "object",
  apiName: "Employee",
  displayName: "Employee",
  pluralDisplayName: "Employees",
  description: undefined,
  rid: "ri.ontology.main.object-type.employee",
  primaryKeyApiName: "employeeId",
  primaryKeyType: "integer",
  titleProperty: "fullName",
  status: "ACTIVE",
  visibility: "NORMAL",
  icon: undefined,
  implements: ["Worker", "Person"],
  interfaceMap: {
    Worker: { workerName: "fullName" },
    Person: { displayName: "fullName" },
  },
  inverseInterfaceMap: {
    Worker: { fullName: "workerName" },
    Person: { fullName: "displayName" },
  },
  links: {},
  properties: {
    employeeId: { type: "integer", nullable: false },
    fullName: { type: "string", nullable: true },
    department: { type: "string", nullable: true },
  },
};

const CONTRACTOR_METADATA: ObjectMetadata = {
  type: "object",
  apiName: "Contractor",
  displayName: "Contractor",
  pluralDisplayName: "Contractors",
  description: undefined,
  rid: "ri.ontology.main.object-type.contractor",
  primaryKeyApiName: "contractorId",
  primaryKeyType: "string",
  titleProperty: "name",
  status: "ACTIVE",
  visibility: "NORMAL",
  icon: undefined,
  implements: ["Worker", "Addressable"],
  interfaceMap: {
    Worker: { workerName: "name" },
    Addressable: { city: "city" },
  },
  inverseInterfaceMap: {
    Worker: { name: "workerName" },
    Addressable: { city: "city" },
  },
  links: {},
  properties: {
    contractorId: { type: "string", nullable: false },
    name: { type: "string", nullable: true },
    city: { type: "string", nullable: true },
  },
};

const STRUCT_EMPLOYEE_METADATA: ObjectMetadata = {
  ...EMPLOYEE_METADATA,
  implements: ["Addressable"],
  interfaceMap: { Addressable: {} },
  inverseInterfaceMap: { Addressable: {} },
  interfaceImplementations: {
    Addressable: {
      city: {
        type: "structField",
        propertyApiName: "addressStruct",
        structFieldApiName: "city",
      },
    },
  },
  properties: {
    employeeId: { type: "integer", nullable: false },
    fullName: { type: "string", nullable: true },
    addressStruct: { type: "struct", nullable: true },
  },
};

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe("hydrateOsdkObject and extractOsdkObjectData", () => {
  let onlineClient: Client;
  let offlineClient: Client;

  beforeAll(() => {
    const testSetup = startNodeApiServer(new LegacyFauxFoundry(), createClient);
    ({ client: onlineClient } = testSetup);
    offlineClient = createOfflineClient();

    return () => {
      testSetup.apiServer.close();
    };
  });

  it("extracts concrete objects and interface views without symbol keys, and ignores non-OSDK values", async () => {
    expect(extractOsdkObjectData(null)).toBeUndefined();
    expect(extractOsdkObjectData("string")).toBeUndefined();
    expect(
      extractOsdkObjectData({ $apiName: "Employee", $primaryKey: 1 }),
    ).toBeUndefined();

    const {
      data: [employee],
    } = await onlineClient(Employee).fetchPage();

    const concreteData = extractOsdkObjectData(employee)!;
    expect(concreteData.underlyingObject).toBe(employee);
    expect(concreteData.interfaceApiName).toBeUndefined();
    expect(concreteData.uncastableProperties).toBeUndefined();
    expect(concreteData.objectDef.apiName).toBe("Employee");
    expect(Object.getOwnPropertySymbols(concreteData.objectDef)).toEqual([]);
    expect(concreteData.interfaceDefsByApiName["FooInterface"]?.apiName).toBe(
      "FooInterface",
    );

    const viewData = extractOsdkObjectData(employee.$as(FooInterface))!;
    expect(viewData.underlyingObject).toBe(employee);
    expect(viewData.interfaceApiName).toBe("FooInterface");
    expect(viewData.interfaceDefsByApiName["FooInterface"]?.apiName).toBe(
      "FooInterface",
    );
  });

  it("round-trips an interface view offline with $as(), $clone(), and $propertySecurities intact", async () => {
    const objectDef = cloneJson(EMPLOYEE_METADATA);
    const propertySecurities: PropertySecurities[] = [
      {
        disjunction: [
          {
            type: "propertyMarkingSummary",
            conjunctive: ["marking-a"],
            containerConjunctive: [],
            disjunctive: [],
            containerDisjunctive: [],
          },
        ],
      },
    ];
    const wireObj: OntologyObjectV2 = {
      __apiName: "Employee",
      __primaryKey: 42,
      __title: "Jane Doe",
      employeeId: { value: 42, propertySecurityIndex: 0 },
      fullName: { value: "Jane Doe", propertySecurityIndex: 0 },
      department: { value: "Engineering", propertySecurityIndex: 0 },
    };

    const [restoredWorker] = await hydrateOsdkObject(
      offlineClient,
      [wireObj],
      { Employee: objectDef },
      propertySecurities,
      {
        interfaceApiName: "Worker",
        interfaceDefsByApiName: {
          Worker: cloneJson(WORKER_INTERFACE),
          Person: cloneJson(PERSON_INTERFACE),
        },
      },
    );

    expect(Object.getOwnPropertySymbols(objectDef)).toEqual([]);
    expect(restoredWorker.$apiName).toBe("Worker");
    expect(restoredWorker.$objectType).toBe("Employee");
    expect(restoredWorker["workerName"]).toBe("Jane Doe");

    const expectedSecurity: PropertySecurity[] = [
      {
        type: "propertyMarkings",
        conjunctive: ["marking-a"],
        containerConjunctive: [],
        disjunctive: [],
        containerDisjunctive: [],
      },
    ];
    expect(restoredWorker.$propertySecurities).toEqual({
      workerName: expectedSecurity,
    });

    // Sibling interface cast, concrete cast, and $clone()
    expect(restoredWorker.$as("Person")["displayName"]).toBe("Jane Doe");
    const asEmployee = restoredWorker.$as("Employee");
    expect(asEmployee["department"]).toBe("Engineering");
    expect(asEmployee.$propertySecurities).toEqual({
      employeeId: expectedSecurity,
      fullName: expectedSecurity,
      department: expectedSecurity,
    });
    expect(
      restoredWorker.$clone({ workerName: "Jane Smith" })["workerName"],
    ).toBe("Jane Smith");

    const reExtracted = extractOsdkObjectData(restoredWorker)!;
    expect(reExtracted.interfaceApiName).toBe("Worker");
    expect(Object.keys(reExtracted.interfaceDefsByApiName).sort()).toEqual([
      "Person",
      "Worker",
    ]);
  });

  it("preserves uncastableProperties per concrete object type across heterogeneous batches", async () => {
    const structEmployeeFetched: FetchedObjectTypeDefinition = {
      ...cloneJson(STRUCT_EMPLOYEE_METADATA),
      [InterfaceDefinitions]: {
        Addressable: { def: cloneJson(ADDRESSABLE_INTERFACE) },
      },
    };

    const [initialView] = await convertWireToOsdkObjects(
      offlineClient[additionalContext],
      [
        {
          __apiName: "Employee",
          __primaryKey: 99,
          __title: "Struct User",
          employeeId: 99,
          addressStruct: { city: "London" },
        },
      ],
      "Addressable",
      {},
      undefined,
      false,
      undefined,
      false,
      { Addressable: { Employee: {} } },
      {},
      { Employee: structEmployeeFetched },
    );

    const extracted = extractOsdkObjectData(initialView)!;
    expect(extracted.interfaceApiName).toBe("Addressable");
    expect(extracted.uncastableProperties).toEqual(["addressStruct"]);

    const [restoredEmployee, restoredContractor] = await hydrateOsdkObject(
      offlineClient,
      [
        {
          __apiName: extracted.underlyingObject.$apiName,
          __primaryKey: extracted.underlyingObject.$primaryKey,
          __title: extracted.underlyingObject.$title,
          employeeId: extracted.underlyingObject["employeeId"],
          addressStruct: extracted.underlyingObject["addressStruct"],
        },
        {
          __apiName: "Contractor",
          __primaryKey: "c-1",
          __title: "Charlie",
          contractorId: "c-1",
          name: "Charlie",
          city: "Paris",
        },
      ],
      {
        Employee: cloneJson(extracted.objectDef),
        Contractor: cloneJson(CONTRACTOR_METADATA),
      },
      undefined,
      {
        interfaceApiName: "Addressable",
        interfaceDefsByApiName: cloneJson(extracted.interfaceDefsByApiName),
        uncastablePropertiesByApiName: {
          Employee: extracted.uncastableProperties!,
        },
      },
    );

    expect(restoredEmployee["city"]).toBe("London");
    expect(() => restoredEmployee.$as("Employee")).toThrow(
      "Cannot cast interface view of 'Addressable' to 'Employee': properties 'addressStruct' were not fully loaded through the interface",
    );

    expect(restoredContractor["city"]).toBe("Paris");
    expect(restoredContractor.$as("Contractor")["name"]).toBe("Charlie");
  });

  it("throws distinct errors for unimplemented interfaces vs missing interfaceDefsByApiName entries", async () => {
    const contractorWire = () => ({
      __apiName: "Contractor",
      __primaryKey: "c-1",
      __title: "Charlie",
      contractorId: "c-1",
      name: "Charlie",
    });
    const employeeWire = () => ({
      __apiName: "Employee",
      __primaryKey: 1,
      __title: "Alice",
      employeeId: 1,
      fullName: "Alice",
    });

    await expect(
      hydrateOsdkObject(
        offlineClient,
        [contractorWire()],
        { Contractor: cloneJson(CONTRACTOR_METADATA) },
        undefined,
        {
          interfaceApiName: "Person",
          interfaceDefsByApiName: {
            Worker: cloneJson(WORKER_INTERFACE),
            Person: cloneJson(PERSON_INTERFACE),
          },
        },
      ),
    ).rejects.toThrow(
      "Object 'Contractor' does not implement interface 'Person'.",
    );

    await expect(
      hydrateOsdkObject(
        offlineClient,
        [employeeWire()],
        { Employee: cloneJson(EMPLOYEE_METADATA) },
        undefined,
        {
          interfaceApiName: "Employee",
          interfaceDefsByApiName: { Worker: cloneJson(WORKER_INTERFACE) },
        },
      ),
    ).rejects.toThrow(
      "Object 'Employee' does not implement interface 'Employee'.",
    );

    await expect(
      hydrateOsdkObject(
        offlineClient,
        [employeeWire()],
        { Employee: cloneJson(EMPLOYEE_METADATA) },
        undefined,
        { interfaceApiName: "Worker" },
      ),
    ).rejects.toThrow(
      "Missing interface definition for 'Worker' in interfaceDefsByApiName.",
    );
  });
});
