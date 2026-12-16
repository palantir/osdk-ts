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

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import * as ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { asEntityStableId } from "../common/OntologyEntityBase.js";
import { OntologyEntityTypeEnum } from "../common/OntologyEntityTypeEnum.js";
import { defineCreateObjectAction } from "../defineCreateObjectAction.js";
import { defineInterface } from "../defineInterface.js";
import { defineObject } from "../defineObject.js";
import { defineOntology } from "../defineOntology.js";
import { defineSharedPropertyType } from "../defineSpt.js";
import type { SharedPropertyType } from "../properties/SharedPropertyType.js";

describe.each(["", "com.example.example-types."])(
  "code snippets with namespace %j",
  (namespace) => {
    let outputDir: string;

    beforeEach(async () => {
      outputDir = fs.mkdtempSync(
        path.join(os.tmpdir(), "maker-code-snippets-"),
      );
      await defineOntology(
        namespace,
        () => {
          const employee = defineObject({
            apiName: "Employee",
            displayName: "Employee",
            pluralDisplayName: "Employees",
            primaryKeyPropertyApiName: "id",
            titlePropertyApiName: "fullName",
            properties: {
              id: { type: "string" },
              fullName: { type: "string" },
            },
          });
          const worker = defineInterface({
            apiName: "Worker",
            displayName: "Worker Profile",
            properties: { name: { type: "string" } },
          });
          defineInterface({
            apiName: "Contractor",
            displayName: "Contractor",
            properties: {},
            extends: worker,
          });
          defineInterface({
            apiName: "Marker",
            displayName: "Marker",
            properties: {},
          });
          defineInterface({
            apiName: "DateRange",
            displayName: "Date Range",
            properties: {
              validFrom: { type: "date" },
              tags: { type: "string", array: true },
            },
          });
          defineInterface({
            apiName: "LongNote",
            displayName: "Long Note",
            properties: {
              body: {
                type: { type: "string", supportsExactMatching: false },
              },
              createdAt: { type: "date" },
            },
          });
          const localLabel = defineSharedPropertyType({
            apiName: "sharedLabel",
            type: "string",
          });
          const externalLabelApiName = `${namespace === "" ? "com.other.external-types." : namespace}sub.externalLabel`;
          const externalLabel: SharedPropertyType = {
            apiName: externalLabelApiName,
            id: asEntityStableId(externalLabelApiName),
            nonNameSpacedApiName: "externalLabel",
            displayName: "External Label",
            type: "string",
            __type: OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
          };
          defineInterface({
            apiName: "Labeled",
            displayName: "Labeled",
            properties: { sharedLabel: localLabel },
          });
          defineInterface({
            apiName: "ExternallyLabeled",
            displayName: "Externally Labeled",
            properties: { externalLabel },
          });
          defineCreateObjectAction({ apiName: "create", objectType: employee });
          defineCreateObjectAction({
            apiName: "create-employee-profile",
            objectType: employee,
          });
        },
        undefined,
        undefined,
        true,
        "@example/sdk",
        outputDir,
      );
    });

    afterEach(() => {
      fs.rmSync(outputDir, { recursive: true, force: true });
    });

    function readSnippets(apiName: string): Record<string, string> {
      return JSON.parse(
        fs.readFileSync(path.join(outputDir, namespace + apiName), "utf8"),
      );
    }

    function syntaxErrors(source: string) {
      const { diagnostics = [] } = ts.transpileModule(source, {
        compilerOptions: { target: ts.ScriptTarget.ESNext },
        reportDiagnostics: true,
      });
      return diagnostics.map((diagnostic) =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
      );
    }

    function expectValidSnippets(snippets: Record<string, string>) {
      for (const snippet of Object.values(snippets)) {
        expect(syntaxErrors(snippet)).toEqual([]);
      }
    }

    it("names snippet files by full API name", () => {
      expect(fs.readdirSync(outputDir).sort()).toEqual([
        `${namespace}Contractor`,
        `${namespace}DateRange`,
        `${namespace}Employee`,
        `${namespace}ExternallyLabeled`,
        `${namespace}Labeled`,
        `${namespace}LongNote`,
        `${namespace}Marker`,
        `${namespace}Worker`,
        `${namespace}create`,
        `${namespace}create-employee-profile`,
      ]);
    });

    it.each([
      { apiName: "create", identifier: "create" },
      {
        apiName: "create-employee-profile",
        identifier: "createEmployeeProfile",
      },
    ])(
      "uses SDK identifiers and typed parameters for action $apiName",
      ({ apiName, identifier }) => {
        const snippets = readSnippets(apiName);
        for (const { method, signature, call } of [
          {
            method: "applyAction",
            signature: `callAction(parameters: ${identifier}.Params)`,
            call: /applyAction\(\s*parameters,\s*\{\s*\$returnEdits/u,
          },
          {
            method: "batchApplyAction",
            signature: `callBatchAction(parameters: ReadonlyArray<${identifier}.Params>)`,
            call: /batchApplyAction\(\[\s*\.\.\.parameters,\s*\],\s*\{\s*\$returnEdits/u,
          },
        ]) {
          const snippet = snippets[method];
          expect(snippet).toMatch(
            new RegExp(
              `import \\{\\s*${identifier}\\s*\\} from "@example/sdk";`,
              "u",
            ),
          );
          expect(snippet).toContain(`client(${identifier}).${method}(`);
          expect(snippet).toContain(signature);
          expect(snippet).toMatch(call);
          expect(syntaxErrors(snippet)).toEqual([]);
        }
      },
    );

    it.each([
      {
        apiName: "Employee",
        loadKey: "loadObjectsReference",
        metadataKey: "loadObjectMetadataSnippet",
      },
      {
        apiName: "Worker",
        loadKey: "Load pages of Worker Profile",
        metadataKey: "Load Worker Profile metadata",
      },
    ])(
      "uses SDK identifiers for $apiName",
      ({ apiName, loadKey, metadataKey }) => {
        const snippets = readSnippets(apiName);
        const subscribe = snippets["Subscribe to object sets"];
        const sdkImport = `import { ${apiName} } from "@example/sdk";`;
        for (const key of [loadKey, metadataKey, "Subscribe to object sets"]) {
          expect(snippets[key]).toContain(sdkImport);
          expect(syntaxErrors(snippets[key])).toEqual([]);
        }
        expect(snippets[loadKey]).toContain(`client(${apiName})`);
        expect(snippets[metadataKey]).toContain(`fetchMetadata(${apiName})`);
        expect(subscribe).toContain(`client(${apiName}).subscribe(`);
      },
    );

    it("renders object load and subscribe snippets with titleProperty and propertyNames", () => {
      const snippets = readSnippets("Employee");
      for (const key of [
        "loadObjectsReference",
        "loadAllObjectsReference",
        "Subscribe to object sets",
      ]) {
        expect(syntaxErrors(snippets[key])).toEqual([]);
      }
      expect(snippets["loadObjectsReference"]).toContain(
        '$select: ["fullName"]',
      );
      expect(snippets["loadAllObjectsReference"]).toContain(
        '$select: ["fullName"]',
      );
      expect(snippets["loadAllObjectsReference"]).toContain(
        "console.log(obj.fullName);",
      );
      expect(snippets["Subscribe to object sets"]).toContain(
        '{ properties: [ "id", "fullName" ] }',
      );
    });

    it.each([
      {
        apiName: "Worker",
        orderedKey: "Load ordered Worker Profile",
        expectedProp: "name",
      },
      {
        apiName: "Contractor",
        orderedKey: "Load ordered Contractor",
        expectedProp: "name",
      },
      {
        apiName: "Labeled",
        orderedKey: "Load ordered Labeled",
        expectedProp: "sharedLabel",
      },
      {
        apiName: "ExternallyLabeled",
        orderedKey: "Load ordered Externally Labeled",
        expectedProp: `${namespace === "" ? "com.other.external-types." : namespace}sub.externalLabel`,
      },
    ])(
      "generates valid interface snippets for $apiName",
      ({ apiName, orderedKey, expectedProp }) => {
        const snippets = readSnippets(apiName);
        expectValidSnippets(snippets);
        expect(snippets[orderedKey]).toContain(
          `$orderBy: { "${expectedProp}": "asc"}`,
        );
        expect(snippets["Filtering"]).toContain(
          `"${expectedProp}": { $startsWith: "foo" }`,
        );
        expect(snippets["Subscribe to object sets"]).toContain(
          `{ properties: [ "${expectedProp}" ] }`,
        );
      },
    );

    it("omits inapplicable snippets and avoids sorting unsortable strings", () => {
      const marker = readSnippets("Marker");
      expect(Object.keys(marker).sort()).toEqual([
        "Load Marker metadata",
        "Load all Marker",
        "Load pages of Marker",
        "Subscribe to object sets",
      ]);
      expect(marker["Subscribe to object sets"]).not.toContain("properties:");
      expectValidSnippets(marker);

      const dateRange = readSnippets("DateRange");
      expect(dateRange["Filtering"]).toBeUndefined();
      expect(dateRange["Load ordered Date Range"]).toContain(
        '$orderBy: { "validFrom": "asc"}',
      );
      expectValidSnippets(dateRange);

      const longNote = readSnippets("LongNote");
      expect(longNote["Filtering"]).toContain('"body": { $startsWith: "foo" }');
      expect(longNote["Load ordered Long Note"]).toContain(
        '$orderBy: { "createdAt": "asc"}',
      );
      expectValidSnippets(longNote);
    });
  },
);
