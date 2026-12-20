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

import * as fs from "node:fs";
import * as path from "node:path";

import type * as Ontologies from "@osdk/foundry.ontologies";
import { it as baseIt } from "vitest";

export const it = baseIt.extend<{ outputDir: string }>({
  // eslint-disable-next-line no-empty-pattern
  outputDir: async ({}, use) => {
    // Generated modules must be under the package to resolve @osdk/maker.
    const outputDir = fs.mkdtempSync(
      path.resolve(__dirname, "../../../test-output-"),
    );
    try {
      await use(outputDir);
    } finally {
      fs.rmSync(outputDir, { recursive: true, force: true });
    }
  },
});

export function createMetadata(
  overrides: Partial<Ontologies.OntologyFullMetadata> = {},
): Ontologies.OntologyFullMetadata {
  return {
    ontology: {
      apiName: "test-ontology",
      displayName: "Test",
      description: "",
      rid: "ri.ontology.main.ontology.test",
      defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000000",
    },
    objectTypes: {},
    actionTypes: {},
    actionTypesFullMetadata: {},
    interfaceTypes: {},
    sharedPropertyTypes: {},
    queryTypes: {},
    valueTypes: {},
    ...overrides,
  };
}

export function createProperty(
  apiName: string,
  dataType: Ontologies.ObjectPropertyType,
): Ontologies.ObjectTypeFullMetadata["objectType"]["properties"][string] {
  return {
    rid: `ri.ontology.main.property-type.${apiName}`,
    displayName: apiName,
    dataType,
    typeClasses: [],
  };
}

export function createObjectType(
  overrides: Partial<Ontologies.ObjectTypeFullMetadata["objectType"]> = {},
): Ontologies.ObjectTypeFullMetadata {
  const apiName = overrides.apiName ?? "com.example.Employee";
  return {
    objectType: {
      apiName,
      displayName: "Employee",
      aliases: [],
      datasources: [],
      description: "An employee",
      primaryKey: "employeeId",
      titleProperty: "fullName",
      status: "ACTIVE",
      properties: {
        employeeId: createProperty("employeeId", { type: "string" }),
        fullName: createProperty("fullName", { type: "string" }),
        salary: createProperty("salary", { type: "double" }),
      },
      pluralDisplayName: "Employees",
      icon: { type: "blueprint", color: "", name: "" },
      rid: `ri.ontology.main.object-type.${apiName}`,
      ...overrides,
    },
    linkTypes: [],
    implementsInterfaces: [],
    implementsInterfaces2: {},
    sharedPropertyTypeMapping: {},
  };
}

export function createActionType(
  overrides: Partial<Ontologies.ActionTypeV2> = {},
): Ontologies.ActionTypeV2 {
  const apiName = overrides.apiName ?? "com.example.createEmployee";
  return {
    apiName,
    displayName: "Create Employee",
    status: "ACTIVE",
    parameters: {
      name: {
        displayName: "Name",
        dataType: { type: "string" },
        required: true,
        typeClasses: [],
      },
      employee: {
        displayName: "Employee",
        dataType: {
          type: "object",
          objectTypeApiName: "com.example.Employee",
          objectApiName: "com.example.Employee",
        },
        required: true,
        typeClasses: [],
      },
    },
    operations: [
      { type: "createObject", objectTypeApiName: "com.example.Employee" },
    ],
    rid: `ri.actions.main.action-type.${apiName}`,
    ...overrides,
  };
}

export function createSampleMetadata(): Ontologies.OntologyFullMetadata {
  return createMetadata({
    objectTypes: { Employee: createObjectType() },
    actionTypes: { createEmployee: createActionType() },
  });
}
