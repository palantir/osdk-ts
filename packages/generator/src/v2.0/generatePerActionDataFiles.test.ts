/*
 * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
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

import type { ActionTypeV2 } from "@osdk/foundry.ontologies";
import * as path from "node:path";
import * as ts from "typescript";
import { describe, expect, it } from "vitest";
import { enhanceOntology } from "../GenerateContext/enhanceOntology.js";
import { createMockMinimalFiles } from "../util/test/createMockMinimalFiles.js";
import { TodoWireOntology } from "../util/test/TodoWireOntology.js";
import { generateClientSdkVersionTwoPointZero } from "./generateClientSdkVersionTwoPointZero.js";
import { generatePerActionDataFiles } from "./generatePerActionDataFiles.js";

describe(generatePerActionDataFiles, () => {
  it("guards against empty actions", async () => {
    const helper = createMockMinimalFiles();
    const BASE_PATH = "/foo";
    const sanitizedOntology = { ...TodoWireOntology, actionTypes: {} };
    await generatePerActionDataFiles(
      {
        fs: helper.minimalFiles,
        outDir: BASE_PATH,
        ontology: enhanceOntology({
          sanitized: sanitizedOntology,
          importExt: "",
          externalObjects: new Map(),
          externalInterfaces: new Map(),
          externalSpts: new Map(),
        }),
      },
    );
    expect(helper.getFiles()[`${BASE_PATH}/ontology/actions.ts`]).toEqual(
      "export {};\n",
    );
  });

  it("imports object types correctly with array params in actions", async () => {
    const helper = createMockMinimalFiles();
    const BASE_PATH = "/foo/ontology/actions";
    const sanitizedOntology = TodoWireOntology;
    await generatePerActionDataFiles(
      {
        fs: helper.minimalFiles,
        outDir: path.join(BASE_PATH, "..", ".."),
        ontology: enhanceOntology({
          sanitized: sanitizedOntology,
          importExt: "",
          externalObjects: new Map(),
          externalInterfaces: new Map(),
          externalSpts: new Map(),
        }),
      },
    );

    expect(helper.getFiles()[`${BASE_PATH}/deleteTodos.ts`]).toContain(
      "import type { Todo } from '../objects/Todo';\n",
    );
  });

  it.each(
    [
      ["SomeInterface", false],
      ["SomeInterface", true],
      ["com.example.SomeInterface", false],
      ["com.example.SomeInterface", true],
    ] as const,
  )(
    "imports interface object sets for %s with multiplicity %s",
    async (interfaceApiName, isArray) => {
      const helper = createMockMinimalFiles();
      const objectSet = {
        type: "interfaceObjectSet",
        interfaceTypeApiName: interfaceApiName,
      } as const;
      const action: ActionTypeV2 = {
        ...TodoWireOntology.actionTypes.markTodoCompleted,
        apiName: "updateTargets",
        operations: [],
        parameters: {
          targets: {
            displayName: "Targets",
            typeClasses: [],
            dataType: isArray
              ? { type: "array", subType: objectSet }
              : objectSet,
            required: true,
          },
        },
      };
      await generatePerActionDataFiles({
        fs: helper.minimalFiles,
        outDir: "/foo",
        ontology: enhanceOntology({
          sanitized: {
            ...TodoWireOntology,
            actionTypes: { updateTargets: action },
            interfaceTypes: {
              [interfaceApiName]: {
                ...TodoWireOntology.interfaceTypes.SomeInterface,
                apiName: interfaceApiName,
              },
            },
          },
          importExt: "",
        }),
      });
      const source =
        helper.getFiles()["/foo/ontology/actions/updateTargets.ts"];
      expect(source).toContain(
        "import type { SomeInterface } from '../interfaces/SomeInterface';",
      );
      expect(source).toContain(
        "ActionMetadata.DataType.InterfaceObjectSet<SomeInterface>",
      );
      expect(source).toContain(
        isArray
          ? "readonly targets: ReadonlyArray<ActionParam.ObjectSetType<SomeInterface>>;"
          : "readonly targets: ActionParam.ObjectSetType<SomeInterface>;",
      );
    },
  );

  it("generates a project with the new action parameter types", async () => {
    const helper = createMockMinimalFiles();
    const outDir = path.join(process.cwd(), "generated-action-types");
    await generateClientSdkVersionTwoPointZero(
      {
        ...TodoWireOntology,
        agents: {},
        queryTypes: {},
        actionTypes: {
          updateLocations: {
            ...TodoWireOntology.actionTypes.markTodoCompleted,
            apiName: "updateLocations",
            operations: [],
            parameters: {
              targets: {
                displayName: "Targets",
                typeClasses: [],
                dataType: {
                  type: "interfaceObjectSet",
                  interfaceTypeApiName: "SomeInterface",
                },
                required: true,
              },
              targetGroups: {
                displayName: "Target groups",
                typeClasses: [],
                dataType: {
                  type: "array",
                  subType: {
                    type: "interfaceObjectSet",
                    interfaceTypeApiName: "SomeInterface",
                  },
                },
                required: true,
              },
              reference: {
                displayName: "Reference",
                typeClasses: [],
                dataType: { type: "geotimeSeriesReference" },
                required: true,
              },
              references: {
                displayName: "References",
                typeClasses: [],
                dataType: {
                  type: "array",
                  subType: { type: "geotimeSeriesReference" },
                },
                required: false,
              },
              locations: {
                displayName: "Locations",
                typeClasses: [],
                dataType: {
                  type: "struct",
                  fields: [
                    {
                      name: "location",
                      fieldType: { type: "geohash" },
                      required: true,
                    },
                    {
                      name: "destination",
                      fieldType: { type: "geohash" },
                      required: false,
                    },
                  ],
                },
                required: true,
              },
            },
          },
        },
      },
      "",
      helper.minimalFiles,
      outDir,
      "module",
      undefined,
      undefined,
      undefined,
      true,
    );
    const source = helper
      .getFiles()[path.join(outDir, "ontology/actions/updateLocations.ts")];
    expect(source).toContain(
      "readonly reference: ActionParam.PrimitiveType<'geotimeSeriesReference'>;",
    );
    expect(source).toContain(
      "ReadonlyArray<ActionParam.PrimitiveType<'geotimeSeriesReference'>> | null;",
    );
    expect(source).toContain("location: { type: 'geohash'; nullable: false }");
    expect(source).toContain(
      "destination: { type: 'geohash'; nullable: true }",
    );
    const files = helper.getFiles();
    const options: ts.CompilerOptions = {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
    };
    const host = ts.createCompilerHost(options);
    const readFile = host.readFile.bind(host);
    const fileExists = host.fileExists.bind(host);
    const directoryExists = host.directoryExists?.bind(host);
    host.readFile = filename => files[filename] ?? readFile(filename);
    host.fileExists = filename => filename in files || fileExists(filename);
    host.directoryExists = directory =>
      directory.startsWith(outDir) || directoryExists?.(directory) === true;
    const program = ts.createProgram({
      rootNames: Object.keys(files).filter(filename =>
        filename.endsWith(".ts")
      ),
      options,
      host,
    });
    expect(
      ts.getPreEmitDiagnostics(program).map(diagnostic =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")
      ),
    ).toEqual([]);
  });
});
