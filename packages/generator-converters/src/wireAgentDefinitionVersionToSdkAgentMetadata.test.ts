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

import type { AgentDefinitionVersion } from "@osdk/foundry.agents";
import { expect, expectTypeOf, it } from "vitest";
import {
  wireAgentDefinitionVersionToSdkAgentDefinitionNoParams,
  wireAgentDefinitionVersionToSdkAgentMetadata,
} from "./wireAgentDefinitionVersionToSdkAgentMetadata.js";

const agent: AgentDefinitionVersion & { agentRid: string } = {
  agentRid: "ri.agent-engine.main.agent-definition.123",
  version: "1.4.0",
  createdTime: "2026-01-01T00:00:00Z",
  createdBy: "user",
  argumentDefinitions: [],
  eventDefinitions: [],
  contextItemDefinitions: [],
  agentStateType: { type: "struct", fields: [] },
};

it.each([
  wireAgentDefinitionVersionToSdkAgentMetadata,
  wireAgentDefinitionVersionToSdkAgentDefinitionNoParams,
])("%s preserves publication metadata", convert => {
  const result = convert(agent, "agent");

  expectTypeOf(result.rid).toEqualTypeOf<string>();
  expect(result).toMatchObject({
    type: "agent",
    apiName: "agent",
    rid: agent.agentRid,
    version: "1.4.0",
    createdTime: "2026-01-01T00:00:00Z",
    createdBy: "user",
  });
});

it("sorts arguments without changing the source or nested field order", () => {
  const input: AgentDefinitionVersion = {
    ...agent,
    argumentDefinitions: [
      {
        name: "z",
        dataType: { type: "string" },
        requirement: { type: "required" },
      },
      {
        name: "a",
        requirement: { type: "required" },
        dataType: {
          type: "struct",
          fields: [
            { name: "z", dataType: { type: "string" } },
            { name: "a", dataType: { type: "string" } },
          ],
        },
      },
    ],
  };

  const result = wireAgentDefinitionVersionToSdkAgentMetadata(input, "agent");

  expect(Object.keys(result.arguments)).toEqual(["a", "z"]);
  expect(input.argumentDefinitions.map(field => field.name)).toEqual([
    "z",
    "a",
  ]);
  expect(result.arguments.a.type).toBe("struct");
  if (result.arguments.a.type === "struct") {
    expect(Object.keys(result.arguments.a.struct)).toEqual(["z", "a"]);
  }
});

it("maps argument requirement and struct/union field isOptional independently of nullability", () => {
  const input: AgentDefinitionVersion & { agentRid: string } = {
    agentRid: "ri.aip-agents.main.agent.test",
    version: "1.0.0",
    createdTime: "2026-01-01T00:00:00Z",
    createdBy: "user",
    argumentDefinitions: [
      {
        name: "requiredNonNull",
        dataType: { type: "string" },
        requirement: { type: "required" },
      },
      {
        name: "requiredNullable",
        dataType: { type: "nullable", wrappedType: { type: "string" } },
        requirement: { type: "required" },
      },
      {
        name: "optionalNonNull",
        dataType: { type: "string" },
        requirement: { type: "optional" },
      },
      {
        name: "optionalWithDefault",
        dataType: { type: "string" },
        requirement: { type: "optional", defaultValue: "hello" },
      },
      {
        name: "optionalNullable",
        dataType: { type: "nullable", wrappedType: { type: "string" } },
        requirement: { type: "optional" },
      },
    ],
    eventDefinitions: [
      {
        eventType: "myEvent",
        payloadType: {
          type: "struct",
          fields: [
            { name: "absentOptional", dataType: { type: "string" } },
            {
              name: "falseOptional",
              dataType: { type: "nullable", wrappedType: { type: "string" } },
              isOptional: false,
            },
            {
              name: "trueOptionalNonNull",
              dataType: { type: "string" },
              isOptional: true,
            },
            {
              name: "trueOptionalNullable",
              dataType: { type: "nullable", wrappedType: { type: "string" } },
              isOptional: true,
            },
          ],
        },
      },
    ],
    contextItemDefinitions: [],
    agentStateType: {
      type: "discriminatedUnion",
      discriminatorKey: "kind",
      members: [
        {
          discriminatorValue: "a",
          fields: [
            { name: "req", dataType: { type: "string" } },
            {
              name: "opt",
              dataType: { type: "integer" },
              isOptional: true,
            },
            {
              name: "optNull",
              dataType: { type: "nullable", wrappedType: { type: "boolean" } },
              isOptional: true,
            },
          ],
        },
      ],
    },
  };

  const result = wireAgentDefinitionVersionToSdkAgentMetadata(input, "agent");

  expect(result.arguments).toEqual({
    optionalNonNull: { type: "string", nullable: false, optional: true },
    optionalNullable: { type: "string", nullable: true, optional: true },
    optionalWithDefault: { type: "string", nullable: false, optional: true },
    requiredNonNull: { type: "string", nullable: false, optional: false },
    requiredNullable: { type: "string", nullable: true, optional: false },
  });

  expect(result.events.myEvent).toEqual({
    type: "struct",
    nullable: false,
    struct: {
      absentOptional: { type: "string", nullable: false, optional: false },
      falseOptional: { type: "string", nullable: true, optional: false },
      trueOptionalNonNull: { type: "string", nullable: false, optional: true },
      trueOptionalNullable: { type: "string", nullable: true, optional: true },
    },
  });

  expect(result.agentState).toEqual({
    type: "discriminatedUnion",
    nullable: false,
    discriminatorKey: "kind",
    members: {
      a: {
        req: { type: "string", nullable: false, optional: false },
        opt: { type: "integer", nullable: false, optional: true },
        optNull: { type: "boolean", nullable: true, optional: true },
      },
    },
  });
});
