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

import type { OntologyDefinition } from "@osdk/maker";
import { defineValueType } from "@osdk/maker";
import { describe, expect, it } from "vitest";

import { defineOntologyV2 } from "../../api/defineOntologyV2.js";
import { OntologyRidGeneratorImpl } from "../../util/generateRid.js";
import { convertValueTypeToWireBlockData } from "./convertValueTypeToWireBlockData.js";

describe("convertValueTypeToWireBlockData", () => {
  it("uses displayMetadata, status, and baseType from the highest semver version when defined in ascending order", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      defineValueType({
        apiName: "code",
        displayName: "Code v1",
        description: "Initial code",
        type: { type: "string" },
        status: "active",
        version: "1.0.0",
      });

      defineValueType({
        apiName: "code",
        displayName: "Code v2",
        description: "Numeric code",
        type: { type: "integer" },
        status: {
          type: "deprecated",
          deadline: "2027-01-01",
          message: "Use codeV2 instead",
        },
        version: "2.0.0",
      });
    });

    expect(result.ontologyIr.valueTypes).toHaveLength(1);
    const { blockData } = result.ontologyIr.valueTypes[0];
    expect(blockData.metadata).toEqual({
      apiName: "code",
      baseType: { type: "integer", integer: {} },
      displayMetadata: {
        displayName: "Code v2",
        description: "Numeric code",
      },
      status: {
        type: "deprecated",
        deprecated: {
          deadline: "2027-01-01",
          message: "Use codeV2 instead",
          replacedBy: undefined,
        },
      },
    });
    expect(blockData.versions.map((v) => v.version)).toEqual([
      "1.0.0",
      "2.0.0",
    ]);
  });

  it("uses metadata from the highest semver version when defined out of order with multi-digit segments", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      defineValueType({
        apiName: "regionCode",
        displayName: "Region Code 1.2",
        description: "Version 1.2.0",
        type: { type: "string" },
        status: {
          type: "deprecated",
          deadline: "2027-01-01",
          message: "Old version 1.2.0",
        },
        version: "1.2.0",
      });

      defineValueType({
        apiName: "regionCode",
        displayName: "Region Code 1.10",
        description: "Version 1.10.0",
        type: { type: "integer" },
        status: "active",
        version: "1.10.0",
      });

      defineValueType({
        apiName: "regionCode",
        displayName: "Region Code 1.3",
        description: "Version 1.3.0",
        type: { type: "boolean" },
        status: {
          type: "deprecated",
          deadline: "2027-06-01",
          message: "Old version 1.3.0",
        },
        version: "1.3.0",
      });
    });

    expect(result.ontologyIr.valueTypes).toHaveLength(1);
    expect(result.ontologyIr.valueTypes[0].blockData.metadata).toEqual({
      apiName: "regionCode",
      baseType: { type: "integer", integer: {} },
      displayMetadata: {
        displayName: "Region Code 1.10",
        description: "Version 1.10.0",
      },
      status: {
        type: "active",
        active: {},
      },
    });
  });

  it("prefers a final release over a prerelease of the same version", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      defineValueType({
        apiName: "releaseCode",
        displayName: "Release RC",
        description: "Prerelease rc.1",
        type: { type: "string" },
        status: {
          type: "deprecated",
          deadline: "2027-01-01",
          message: "Prerelease only",
        },
        version: "1.0.0-rc.1",
      });

      defineValueType({
        apiName: "releaseCode",
        displayName: "Release Final",
        description: "Final 1.0.0",
        type: { type: "integer" },
        status: "active",
        version: "1.0.0",
      });

      defineValueType({
        apiName: "releaseCode",
        displayName: "Release Beta",
        description: "Prerelease beta.2",
        type: { type: "boolean" },
        status: {
          type: "deprecated",
          deadline: "2026-12-01",
          message: "Beta only",
        },
        version: "1.0.0-beta.2",
      });
    });

    expect(result.ontologyIr.valueTypes).toHaveLength(1);
    expect(result.ontologyIr.valueTypes[0].blockData.metadata).toEqual({
      apiName: "releaseCode",
      baseType: { type: "integer", integer: {} },
      displayMetadata: {
        displayName: "Release Final",
        description: "Final 1.0.0",
      },
      status: {
        type: "active",
        active: {},
      },
    });
  });

  it("compares prerelease versions by semver precedence", async () => {
    const result = await defineOntologyV2("com.palantir.", () => {
      defineValueType({
        apiName: "prereleaseCode",
        displayName: "Alpha 2",
        description: "Second alpha",
        type: { type: "string" },
        version: "1.0.0-alpha.2",
      });

      defineValueType({
        apiName: "prereleaseCode",
        displayName: "Alpha 10",
        description: "Tenth alpha",
        type: { type: "boolean" },
        version: "1.0.0-alpha.10",
      });

      defineValueType({
        apiName: "prereleaseCode",
        displayName: "RC 1",
        description: "First rc",
        type: { type: "integer" },
        status: {
          type: "deprecated",
          deadline: "2027-03-01",
          message: "Superseded rc",
        },
        version: "1.0.0-rc.1",
      });

      defineValueType({
        apiName: "prereleaseCode",
        displayName: "Beta 1",
        description: "First beta",
        type: { type: "string" },
        version: "1.0.0-beta.1",
      });
    });

    expect(result.ontologyIr.valueTypes).toHaveLength(1);
    expect(result.ontologyIr.valueTypes[0].blockData.metadata).toEqual({
      apiName: "prereleaseCode",
      baseType: { type: "integer", integer: {} },
      displayMetadata: {
        displayName: "RC 1",
        description: "First rc",
      },
      status: {
        type: "deprecated",
        deprecated: {
          deadline: "2027-03-01",
          message: "Superseded rc",
          replacedBy: undefined,
        },
      },
    });
  });

  it("throws when a value type entry has no versions", () => {
    const ontology: OntologyDefinition = {
      ACTION_TYPE: {},
      INTERFACE_TYPE: {},
      LINK_TYPE: {},
      OBJECT_TYPE: {},
      SHARED_PROPERTY_TYPE: {},
      VALUE_TYPE: {
        emptyValueType: [],
      },
    };
    const ridGenerator = new OntologyRidGeneratorImpl(ontology);

    expect(() =>
      convertValueTypeToWireBlockData(ontology, ridGenerator),
    ).toThrowError("Value type must have at least one version");
  });
});
