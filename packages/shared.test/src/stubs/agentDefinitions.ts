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
  AgentDefinitionVersion,
  AgentRid,
  StructField,
} from "@osdk/foundry.agents";

import { defaultOntologyMetadata } from "./ontologies/defaultOntologyMetadata.js";

type AgentVersionFixture = AgentDefinitionVersion & { agentRid: AgentRid };

export const weatherAgentApiName = "weatherAgent";

export const weatherAgentVersion: AgentVersionFixture = {
  agentRid: "ri.aip-agents.main.agent.weather",
  version: "1.2.3",
  createdTime: "2026-01-01T00:00:00Z",
  createdBy: "user",
  argumentDefinitions: [
    {
      name: "city",
      dataType: { type: "string" },
      requirement: { type: "required" },
    },
  ],
  eventDefinitions: [
    {
      eventType: "LookupWeather",
      payloadType: {
        type: "struct",
        fields: [{ name: "city", dataType: { type: "string" } }],
      },
    },
    {
      eventType: "SetTemperature",
      payloadType: { type: "nullable", wrappedType: { type: "double" } },
    },
  ],
  agentStateType: {
    type: "struct",
    fields: [{ name: "temperature", dataType: { type: "integer" } }],
  },
  contextItemDefinitions: [
    { contextItemType: "weather-result", dataType: { type: "string" } },
    {
      contextItemType: "temperature",
      dataType: { type: "nullable", wrappedType: { type: "integer" } },
    },
  ],
};

export const weatherAgentOtherVersion: AgentVersionFixture = {
  ...weatherAgentVersion,
  version: "2.0.0",
};

export const noArgumentsAgentApiName = "noArgumentsAgent";
export const noArgumentsAgentVersion: AgentVersionFixture = {
  agentRid: "ri.aip-agents.main.agent.no-arguments",
  version: "1.2.3",
  createdTime: "2026-01-01T00:00:00Z",
  createdBy: "user",
  argumentDefinitions: [],
  eventDefinitions: [],
  agentStateType: { type: "struct", fields: [] },
  contextItemDefinitions: [],
};

export const noArgumentsAgentOtherVersion: AgentVersionFixture = {
  ...noArgumentsAgentVersion,
  version: "2.0.0",
};

const employeeField: StructField = {
  name: "employee",
  dataType: {
    type: "object",
    ontologyApiName: defaultOntologyMetadata.apiName,
    objectTypeApiName: "Employee",
  },
};

const employeesField: StructField = {
  name: "employees",
  dataType: {
    type: "objectSet",
    ontologyApiName: defaultOntologyMetadata.apiName,
    objectTypeApiName: "Employee",
  },
};

export const objectArgumentsAgentApiName = "objectArgumentsAgent";
export const objectArgumentsAgentVersion: AgentVersionFixture = {
  agentRid: "ri.aip-agents.main.agent.object-arguments",
  version: "1.2.3",
  createdTime: "2026-01-01T00:00:00Z",
  createdBy: "user",
  argumentDefinitions: [
    { ...employeeField, requirement: { type: "required" } },
    { ...employeesField, requirement: { type: "required" } },
  ],
  eventDefinitions: [
    { eventType: "SelectEmployees", payloadType: employeesField.dataType },
  ],
  agentStateType: { type: "struct", fields: [employeeField, employeesField] },
  contextItemDefinitions: [
    {
      contextItemType: "selection",
      dataType: { type: "struct", fields: [employeeField, employeesField] },
    },
  ],
};

export const optionalArgumentsAgentApiName = "optionalArgumentsAgent";
export const optionalArgumentsAgentVersion: AgentVersionFixture = {
  agentRid: "ri.aip-agents.main.agent.optional-arguments",
  version: "1.2.3",
  createdTime: "2026-01-01T00:00:00Z",
  createdBy: "user",
  eventDefinitions: [],
  agentStateType: { type: "struct", fields: [] },
  contextItemDefinitions: [],
  argumentDefinitions: [
    {
      name: "city",
      dataType: { type: "nullable", wrappedType: { type: "string" } },
      requirement: { type: "optional" },
    },
  ],
};

export const structuredArgumentsAgentApiName = "structuredArgumentsAgent";
export const structuredArgumentsAgentVersion: AgentVersionFixture = {
  agentRid: "ri.aip-agents.main.agent.structured-arguments",
  version: "1.2.3",
  createdTime: "2026-01-01T00:00:00Z",
  createdBy: "user",
  eventDefinitions: [],
  agentStateType: { type: "struct", fields: [] },
  contextItemDefinitions: [],
  argumentDefinitions: [
    {
      name: "requiredText",
      dataType: { type: "string" },
      requirement: { type: "required" },
    },
    {
      name: "optionalText",
      dataType: { type: "nullable", wrappedType: { type: "string" } },
      requirement: { type: "optional" },
    },
    {
      name: "nested",
      requirement: { type: "required" },
      dataType: {
        type: "struct",
        fields: [
          {
            name: "label",
            dataType: { type: "nullable", wrappedType: { type: "string" } },
          },
          { name: "enabled", dataType: { type: "boolean" } },
          { name: "count", dataType: { type: "integer" } },
          { name: "date", dataType: { type: "date" } },
          { name: "timestamp", dataType: { type: "timestamp" } },
          { name: "float", dataType: { type: "float" } },
          { name: "long", dataType: { type: "long" } },
          { name: "short", dataType: { type: "short" } },
          { name: "empty", dataType: { type: "struct", fields: [] } },
          {
            name: "tags",
            dataType: { type: "list", elementType: { type: "string" } },
          },
          {
            name: "scores",
            dataType: { type: "record", valueType: { type: "double" } },
          },
        ],
      },
    },
    {
      name: "selection",
      requirement: { type: "required" },
      dataType: {
        type: "discriminatedUnion",
        discriminatorKey: "kind",
        members: [
          {
            discriminatorValue: "employee",
            fields: [employeeField],
          },
          {
            discriminatorValue: "employees",
            fields: [employeesField],
          },
        ],
      },
    },
  ],
};

export const objectArgumentsAgentOtherVersion: AgentVersionFixture = {
  ...objectArgumentsAgentVersion,
  version: "2.0.0",
  argumentDefinitions: [],
  agentStateType: employeeField.dataType,
  contextItemDefinitions: [
    { contextItemType: "new-selection", dataType: employeeField.dataType },
  ],
  eventDefinitions: [
    {
      eventType: "SelectEmployees",
      payloadType: {
        type: "object",
        ontologyApiName: defaultOntologyMetadata.apiName,
        objectTypeApiName: "Employee",
      },
    },
  ],
};
