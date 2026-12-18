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

import { describe, expect, it, vi } from "vitest";
import yargs from "yargs";
import { GeneratePackageCommand } from "./GeneratePackageCommand.js";

describe("GeneratePackageCommand", () => {
  const requiredArgs = [
    "generatePackage",
    "--authToken",
    "token",
    "--foundryHostname",
    "stack.palantir.com",
    "--packageName",
    "@test-app/osdk",
    "--packageVersion",
    "1.0.0",
    "--outputDir",
    "out",
    "--ontology",
    "ri.ontology.main.ontology.00000000-0000-0000-0000-000000000000",
  ];

  async function parse(args: string[]) {
    const command = new GeneratePackageCommand();
    const handler = vi.fn();
    command.handler = handler;
    await yargs(args)
      .command(command)
      .strict()
      .exitProcess(false)
      .fail((message, error) => {
        throw error ?? new Error(message);
      })
      .parseAsync();
    return handler;
  }

  it("passes the pinned ontology version to the handler", async () => {
    const handler = await parse([
      ...requiredArgs,
      "--ontologyVersion",
      "00000000-0000-0000-0000-000000000007",
    ]);

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({
        ontologyVersion: "00000000-0000-0000-0000-000000000007",
      }),
    );
  });

  it("rejects an ontology version combined with a branch", async () => {
    await expect(parse([
      ...requiredArgs,
      "--ontologyVersion",
      "00000000-0000-0000-0000-000000000007",
      "--branch",
      "ri.ontology.main.branch.00000000-0000-0000-0000-000000000001",
    ])).rejects.toThrow(
      "Arguments ontologyVersion and branch are mutually exclusive",
    );
  });

  it("passes rid selections with a pinned ontology version to the handler", async () => {
    const handler = await parse([
      ...requiredArgs,
      "--ontologyVersion",
      "00000000-0000-0000-0000-000000000007",
      "--objectTypeRids",
      "ri.ontology.main.object-type.1",
      "ri.ontology.main.object-type.2",
      "--linkTypeRids",
      "ri.ontology.main.relation.1",
      "--actionTypeRids",
      "ri.actions.main.action-type.1",
      "--interfaceTypeRids",
      "ri.ontology.main.interface.1",
      "--queryTypes",
      "calculateMetric:1.0.0",
    ]);

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({
        ontologyVersion: "00000000-0000-0000-0000-000000000007",
        objectTypeRids: [
          "ri.ontology.main.object-type.1",
          "ri.ontology.main.object-type.2",
        ],
        linkTypeRids: ["ri.ontology.main.relation.1"],
        actionTypeRids: ["ri.actions.main.action-type.1"],
        interfaceTypeRids: ["ri.ontology.main.interface.1"],
        queryTypes: ["calculateMetric:1.0.0"],
      }),
    );
  });

  it.each([
    ["objectTypes", "Employee"],
    ["linkTypes", "Employee.office"],
    ["actionTypes", "promote-employee"],
    ["interfaceTypes", "FooInterface"],
  ])(
    "rejects --%s combined with an ontology version",
    async (arg, value) => {
      await expect(parse([
        ...requiredArgs,
        "--ontologyVersion",
        "00000000-0000-0000-0000-000000000007",
        `--${arg}`,
        value,
      ])).rejects.toThrow(
        `Arguments ${arg} cannot be combined with ontologyVersion; select these entities with objectTypeRids, linkTypeRids, actionTypeRids, interfaceTypeRids instead`,
      );
    },
  );

  it.each([
    ["objectTypeRids", "ri.ontology.main.object-type.1"],
    ["linkTypeRids", "ri.ontology.main.relation.1"],
    ["actionTypeRids", "ri.actions.main.action-type.1"],
    ["interfaceTypeRids", "ri.ontology.main.interface.1"],
  ])(
    "rejects --%s without an ontology version",
    async (arg, value) => {
      await expect(parse([...requiredArgs, `--${arg}`, value])).rejects
        .toThrow(`Arguments ${arg} require ontologyVersion`);
    },
  );

  it("accepts api name selections without an ontology version", async () => {
    const handler = await parse([
      ...requiredArgs,
      "--objectTypes",
      "Employee",
      "--linkTypes",
      "Employee.office",
    ]);

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({
        objectTypes: ["Employee"],
        linkTypes: ["Employee.office"],
      }),
    );
  });

  it("accepts a branch without an ontology version", async () => {
    const handler = await parse([
      ...requiredArgs,
      "--branch",
      "ri.ontology.main.branch.00000000-0000-0000-0000-000000000001",
    ]);

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({
        branch: "ri.ontology.main.branch.00000000-0000-0000-0000-000000000001",
      }),
    );
  });
});
