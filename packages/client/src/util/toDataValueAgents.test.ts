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

import type { AgentDataTypeDefinition } from "@osdk/api/unstable";
import { Employee, Office } from "@osdk/client.test.ontology";
import { PalantirApiError } from "@osdk/shared.net.errors";
import { LegacyFauxFoundry, startNodeApiServer } from "@osdk/shared.test";
import { afterEach, assert, beforeAll, describe, expect, it, vi } from "vitest";

import type { Client } from "../Client.js";
import { createClient } from "../createClient.js";
import { createMinimalClient } from "../createMinimalClient.js";
import type { MinimalClient } from "../MinimalClientContext.js";
import * as ObjectSets from "../objectSet/createTemporaryObjectSet.js";
import { deepFreeze } from "./deepFreeze.js";
import { fromDataValueAgents } from "./fromDataValueAgents.js";
import { toDataValueAgents } from "./toDataValueAgents.js";

const employeeType: AgentDataTypeDefinition = {
  type: "object",
  ontologyApiName: "default-ontology",
  object: Employee.apiName,
};
const employeeSetType: AgentDataTypeDefinition = {
  type: "objectSet",
  ontologyApiName: employeeType.ontologyApiName,
  objectSet: employeeType.object,
};

describe(toDataValueAgents, () => {
  let fauxFoundry: LegacyFauxFoundry;
  let client: Client;
  let auth: () => Promise<string>;
  let clientCtx: MinimalClient;
  let ontologyRid: string;

  beforeAll(() => {
    fauxFoundry = new LegacyFauxFoundry();
    const testSetup = startNodeApiServer(fauxFoundry, createClient);
    ({ client, auth } = testSetup);
    ontologyRid = testSetup.fauxFoundry.defaultOntologyRid;
    clientCtx = createMinimalClient(
      { ontologyRid },
      testSetup.fauxFoundry.baseUrl,
      auth,
      {},
    );
    return () => {
      testSetup.apiServer.close();
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function employeeReference(primaryKey: number) {
    return {
      ontologyRid,
      objectTypeApiName: Employee.apiName,
      primaryKey: { employeeId: primaryKey },
    };
  }

  it.each(["constructor", "toString", "__proto__"])(
    "converts declared special fields and union members (%s)",
    async (name) => {
      const dataType: AgentDataTypeDefinition = {
        type: "discriminatedUnion",
        discriminatorKey: "kind",
        members: { [name]: { [name]: employeeType } },
      };
      const input = { kind: name, [name]: 50030 };

      const converted = await toDataValueAgents(input, clientCtx, dataType);

      expect(converted).toEqual({
        kind: name,
        [name]: employeeReference(50030),
      });
    },
  );

  it.each(["constructor", "toString", "__proto__"])(
    "passes through undeclared special fields (%s)",
    async (name) => {
      const dataType: AgentDataTypeDefinition = { type: "struct", struct: {} };
      const input = { [name]: { untouched: true } };

      const converted = await toDataValueAgents(input, clientCtx, dataType);

      expect(converted).toStrictEqual(input);
    },
  );

  it.each(["constructor", "toString", "__proto__"])(
    "passes through undeclared special union members (%s)",
    async (name) => {
      const dataType: AgentDataTypeDefinition = {
        type: "discriminatedUnion",
        discriminatorKey: "kind",
        members: {},
      };
      const input = { kind: name, value: { untouched: true } };

      const converted = await toDataValueAgents(input, clientCtx, dataType);

      expect(converted).toStrictEqual(input);
    },
  );

  it.each([
    {
      name: "a zero primary key",
      objectTypeApiName: Employee.apiName,
      value: () => 0,
      primaryKey: { employeeId: 0 },
    },
    {
      name: "a numeric primary key",
      objectTypeApiName: Employee.apiName,
      value: () => 50030,
      primaryKey: { employeeId: 50030 },
    },
    {
      name: "a string primary key",
      objectTypeApiName: Office.apiName,
      value: () => "NYC",
      primaryKey: { officeId: "NYC" },
    },
    {
      name: "an object identifier",
      objectTypeApiName: Employee.apiName,
      value: () => ({ $apiName: "Employee", $primaryKey: 50030 }),
      primaryKey: { employeeId: 50030 },
    },
    {
      name: "an OSDK instance",
      objectTypeApiName: Employee.apiName,
      value: () => client(Employee).fetchOne(50030),
      primaryKey: { employeeId: 50030 },
    },
  ])(
    "converts an object argument from $name",
    async ({ objectTypeApiName, value, primaryKey }) => {
      const converted = await toDataValueAgents(await value(), clientCtx, {
        ...employeeType,
        object: objectTypeApiName,
      });

      expect(converted).toEqual({
        ontologyRid,
        objectTypeApiName,
        primaryKey,
      });
    },
  );

  it.each([
    {
      name: "an unfiltered object set",
      value: () => client(Employee),
      objectSet: { type: "base", objectType: "Employee" },
    },
    {
      name: "a filtered object set",
      value: () => client(Employee).where({ employeeId: 50030 }),
      objectSet: {
        type: "filter",
        objectSet: { type: "base", objectType: "Employee" },
        where: { type: "eq", field: "employeeId", value: 50030 },
      },
    },
    {
      name: "a wire object set",
      value: () => deepFreeze({ type: "base", objectType: "Employee" }),
      objectSet: { type: "base", objectType: "Employee" },
    },
  ])(
    "converts an object-set argument from $name",
    async ({ value, objectSet }) => {
      const converted = await toDataValueAgents(
        value(),
        clientCtx,
        employeeSetType,
      );

      assert(typeof converted === "string");
      expect(
        fauxFoundry.getDefaultDataStore().getObjectSetOrThrow(converted),
      ).toEqual(objectSet);
    },
  );

  it("converts object references using the installed ontology RID", async () => {
    const sourceRid = "ri.ontology.main.ontology.source";
    const widgetClient = createMinimalClient(
      { ontologyRid: sourceRid },
      fauxFoundry.baseUrl,
      auth,
      {},
      (url, init) =>
        fetch(url.toString().replace(sourceRid, ontologyRid), init),
    );

    const reference = await toDataValueAgents(
      50030,
      widgetClient,
      employeeType,
    );
    const employee = await fromDataValueAgents(
      employeeReference(50030),
      widgetClient,
      employeeType,
    );

    expect(reference).toEqual(employeeReference(50030));
    expect(employee).toMatchObject({
      $apiName: Employee.apiName,
      $primaryKey: 50030,
    });
  });

  it("passes through an object-set RID without client requests", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    const ctx = createMinimalClient(
      { ontologyRid },
      fauxFoundry.baseUrl,
      () => Promise.resolve("token"),
      {},
      fetch,
    );
    const rid = "ri.object-set.main.object-set.existing";

    const converted = await toDataValueAgents(rid, ctx, employeeSetType);

    expect(converted).toBe(rid);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("recursively converts lists, records, structs, nullable values, and union members", async () => {
    const type: AgentDataTypeDefinition = {
      type: "struct",
      struct: {
        groups: {
          type: "record",
          valueType: {
            type: "array",
            array: {
              type: "discriminatedUnion",
              discriminatorKey: "kind",
              members: {
                employee: { value: employeeType },
                text: { value: { type: "string" } },
              },
              nullable: true,
            },
          },
        },
      },
    };
    const input = deepFreeze({
      groups: {
        team: [
          {
            kind: "employee",
            value: {
              $apiName: "Employee",
              $primaryKey: 50030,
            },
          },
          { kind: "text", value: "hello" },
          null,
        ],
      },
    });

    const converted = await toDataValueAgents(input, clientCtx, type);

    expect(converted).toEqual({
      groups: {
        team: [
          { kind: "employee", value: employeeReference(50030) },
          { kind: "text", value: "hello" },
          null,
        ],
      },
    });
    expect(input.groups.team[0]?.value).toEqual({
      $apiName: "Employee",
      $primaryKey: 50030,
    });
  });

  it("preserves null", async () => {
    const converted = await toDataValueAgents(null, clientCtx, {
      ...employeeType,
      nullable: true,
    });

    expect(converted).toBeNull();
  });

  it("preserves undefined", async () => {
    const converted = await toDataValueAgents(
      undefined,
      clientCtx,
      employeeType,
    );

    expect(converted).toBeUndefined();
  });

  it("preserves undefined record entries", async () => {
    const converted = await toDataValueAgents(
      { employee: 50030, missing: undefined },
      clientCtx,
      { type: "record", valueType: employeeType },
    );

    expect(converted).toStrictEqual({
      employee: employeeReference(50030),
      missing: undefined,
    });
  });

  it("preserves undefined struct fields", async () => {
    const converted = await toDataValueAgents(
      { employee: undefined },
      clientCtx,
      {
        type: "struct",
        struct: { employee: employeeType, omitted: employeeType },
      },
    );

    expect(converted).toStrictEqual({ employee: undefined });
  });

  it("passes through unknown struct fields", async () => {
    const converted = await toDataValueAgents(
      { name: "Alice", extra: 42 },
      clientCtx,
      { type: "struct", struct: { name: { type: "string" } } },
    );

    expect(converted).toStrictEqual({ name: "Alice", extra: 42 });
  });

  it("passes through unknown union members", async () => {
    const input = {
      kind: "unknown",
      value: 42,
    };

    const converted = await toDataValueAgents(input, clientCtx, {
      type: "discriminatedUnion",
      discriminatorKey: "kind",
      members: { text: { value: { type: "string" } } },
    });

    expect(converted).toStrictEqual(input);
  });

  it.each([
    {
      name: "object",
      dataType: employeeType,
      value: true,
      expected:
        "an OSDK object, object identifier, or string or number primary key",
    },
    {
      name: "object set",
      dataType: employeeSetType,
      value: 42,
      expected:
        "an OSDK ObjectSet, object set definition, or object set RID string",
    },
    {
      name: "list",
      dataType: { type: "array", array: employeeType },
      value: {},
      expected: "an array",
    },
    {
      name: "record",
      dataType: { type: "record", valueType: employeeType },
      value: [],
      expected: "an object",
    },
    {
      name: "struct",
      dataType: { type: "struct", struct: {} },
      value: false,
      expected: "an object",
    },
    {
      name: "union",
      dataType: {
        type: "discriminatedUnion",
        discriminatorKey: "kind",
        members: {},
      },
      value: "invalid",
      expected: "an object",
    },
  ] satisfies Array<{
    name: string;
    dataType: AgentDataTypeDefinition;
    value: unknown;
    expected: string;
  }>)(
    "reports the argument name and expected input for an invalid $name",
    async ({ dataType, value, expected }) => {
      await expect(
        toDataValueAgents({ input: value }, clientCtx, {
          type: "struct",
          struct: { input: dataType },
        }),
      ).rejects.toThrow(
        `Invalid agent argument "input": expected ${expected}.`,
      );
    },
  );

  it("reports invalid root arguments without a path", async () => {
    await expect(
      toDataValueAgents([], clientCtx, { type: "struct", struct: {} }),
    ).rejects.toThrow("Invalid agent argument: expected an object.");
  });

  it.each([
    { key: "engineering", path: "groups.engineering[1].value" },
    { key: "engineering.eu", path: 'groups["engineering.eu"][1].value' },
  ])(
    "reports the nested argument path for record key $key",
    async ({ key, path }) => {
      const dataType: AgentDataTypeDefinition = {
        type: "record",
        valueType: {
          type: "array",
          array: {
            type: "discriminatedUnion",
            discriminatorKey: "kind",
            members: { employee: { value: employeeType } },
            nullable: true,
          },
        },
      };
      await expect(
        toDataValueAgents(
          { groups: { [key]: [null, { kind: "employee", value: false }] } },
          clientCtx,
          { type: "struct", struct: { groups: dataType } },
        ),
      ).rejects.toThrow(
        `Invalid agent argument "${path}": expected an OSDK object, object identifier, or string or number primary key.`,
      );
    },
  );

  it.each([
    {
      name: "object",
      dataType: employeeType,
      value: (): number => 50030,
    },
    {
      name: "OSDK object set",
      dataType: employeeSetType,
      value: () => client(Employee),
    },
    {
      name: "wire object set",
      dataType: employeeSetType,
      value: () => ({ type: "base", objectType: "Employee" }),
    },
  ])(
    "rejects $name metadata for another ontology",
    async ({ dataType, value }) => {
      const getObject = vi.spyOn(
        clientCtx.ontologyProvider,
        "getObjectDefinition",
      );

      await expect(
        toDataValueAgents({ input: value() }, clientCtx, {
          type: "struct",
          struct: {
            input: { ...dataType, ontologyApiName: "another-ontology" },
          },
        }),
      ).rejects.toMatchObject({
        message: expect.stringContaining(
          'Failed to convert agent argument "input"',
        ),
        cause: expect.objectContaining({
          message:
            'Agent argument "input" references ontology "another-ontology", but the client uses ontology "default-ontology".',
        }),
      });
      expect(getObject).not.toHaveBeenCalled();
    },
  );

  it.each([
    new Error("Metadata unavailable"),
    new PalantirApiError(
      "Metadata unavailable",
      "PermissionDenied",
      "PERMISSION_DENIED",
      "Access denied",
      403,
      "error-instance-id",
      { resource: "Employee" },
    ),
  ])(
    "reports metadata lookup failures with the argument path and cause (%s)",
    async (cause) => {
      vi.spyOn(
        clientCtx.ontologyProvider,
        "getObjectDefinition",
      ).mockRejectedValue(cause);

      const result = toDataValueAgents({ employees: [50030] }, clientCtx, {
        type: "struct",
        struct: { employees: { type: "array", array: employeeType } },
      });

      await expect(result).rejects.toBeInstanceOf(cause.constructor);
      await expect(result).rejects.toMatchObject({
        ...cause,
        message:
          'Failed to convert agent argument "employees[0]" to an object reference',
        cause,
      });
    },
  );

  it.each([
    new Error("Temporary object set creation failed"),
    new PalantirApiError(
      "Temporary object set creation failed",
      "PermissionDenied",
      "PERMISSION_DENIED",
      "Access denied",
      403,
      "error-instance-id",
      { resource: "Employee" },
    ),
  ])(
    "reports temporary object set failures with the argument path and cause (%s)",
    async (cause) => {
      vi.spyOn(ObjectSets, "createTemporaryObjectSet").mockRejectedValue(cause);

      const result = toDataValueAgents(
        { employees: client(Employee) },
        clientCtx,
        { type: "struct", struct: { employees: employeeSetType } },
      );

      await expect(result).rejects.toBeInstanceOf(cause.constructor);
      await expect(result).rejects.toMatchObject({
        ...cause,
        message:
          'Failed to convert agent argument "employees" to an object set RID',
        cause,
      });
    },
  );
});
