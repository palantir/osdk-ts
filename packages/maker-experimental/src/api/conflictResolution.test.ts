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

import type { ObjectTypeDatasourceConflictResolution } from "@osdk/maker";
import { defineLink, defineObject, getOntologyDefinition } from "@osdk/maker";
import invariant from "tiny-invariant";
import { describe, expect, it } from "vitest";

import { defineOntologyV2 } from "./defineOntologyV2.js";

const MOST_RECENT_VALUE = {
  type: "mostRecentValue",
  timestampPropertyApiName: "sourceUpdatedAt",
} as const;

describe.each([
  ["dataset", "datasetV2"],
  ["restrictedView", "restrictedViewV2"],
  ["direct", "direct"],
] as const)("%s datasource conflict resolution", (datasourceType, wireType) => {
  const personDefinition = {
    apiName: "Person",
    displayName: "Person",
    pluralDisplayName: "People",
    titlePropertyApiName: "id",
    primaryKeyPropertyApiName: "id",
    editsEnabled: true,
    properties: {
      id: { type: "string" as const },
      sourceUpdatedAt: { type: "timestamp" as const },
      photo: { type: "mediaReference" as const },
    },
    datasources: [
      {
        type: datasourceType,
        conflictResolution: MOST_RECENT_VALUE,
      },
    ],
  };

  async function convertPerson(
    conflictResolution?: ObjectTypeDatasourceConflictResolution,
  ) {
    const result = await defineOntologyV2("com.palantir.", () => {
      defineObject({
        ...personDefinition,
        datasources: [{ type: datasourceType, conflictResolution }],
      });
    });
    return Object.values(result.ontologyIr.ontology.objectTypes)[0];
  }

  it("references the matching datasource and timestamp property", async () => {
    const person = await convertPerson(MOST_RECENT_VALUE);
    const datasource = person.datasources.find(
      (source) => source.datasource.type === wireType,
    );
    const timestamp = Object.values(person.objectType.propertyTypes).find(
      (property) => property.apiName === "sourceUpdatedAt",
    );
    invariant(datasource, "Base datasource is missing");
    invariant(timestamp, "Timestamp property is missing");
    expect(person.datasources).toHaveLength(2);
    expect(person.entityMetadata?.editsResolutionStrategies).toEqual({
      strategies: {
        [datasource.rid]: {
          type: "timestampProperty",
          timestampProperty: { timestampPropertyRid: timestamp.rid },
        },
      },
    });
    expect(datasource.datasource).toMatchObject({
      type: wireType,
      [wireType]: {
        propertyMapping: {
          [timestamp.rid]: { type: "column", column: "sourceUpdatedAt" },
        },
      },
    });
  });

  it.each([
    ["omitted", undefined],
    ["user edits", { type: "userEdits" }],
  ] as const)(
    "uses user edits when the strategy is %s",
    async (_label, strategy) => {
      const person = await convertPerson(strategy);
      expect(person.entityMetadata?.editsResolutionStrategies).toEqual({
        strategies: {},
      });
    },
  );

  it.each([
    ["missing", undefined],
    ["date", { type: "date" }],
    ["array", { type: "timestamp", array: true }],
    ["edit-only", { type: "timestamp", editOnly: true }],
  ] as const)("rejects a %s timestamp property", async (_label, property) => {
    await expect(
      defineOntologyV2("com.palantir.", () => {
        defineObject({
          ...personDefinition,
          properties: {
            id: personDefinition.properties.id,
            ...(property && { sourceUpdatedAt: property }),
          },
        });
      }),
    ).rejects.toThrowError(
      /must be a scalar timestamp backed by this datasource/u,
    );
    expect(getOntologyDefinition().OBJECT_TYPE).toEqual({});
  });

  it("rejects a timestamp backed by a derived datasource", async () => {
    await expect(
      defineOntologyV2("com.palantir.", () => {
        const link = defineLink({
          apiName: "self",
          many: {
            object: "com.palantir.Person",
            metadata: { apiName: "sources" },
          },
          toMany: {
            object: "com.palantir.Person",
            metadata: { apiName: "targets" },
          },
        });
        defineObject({
          ...personDefinition,
          datasources: [
            ...personDefinition.datasources,
            {
              type: "derived",
              linkDefinition: [{ linkType: link }],
              propertyMapping: { sourceUpdatedAt: "sourceUpdatedAt" },
            },
          ],
        });
      }),
    ).rejects.toThrowError(
      /must be a scalar timestamp backed by this datasource/u,
    );
  });
});

it.each([
  ["dataset", "direct"],
  ["direct", "dataset"],
  ["restrictedView", "direct"],
  ["direct", "direct"],
] as const)(
  "rejects multiple base datasources: %s and %s",
  async (first, second) => {
    await expect(
      defineOntologyV2("com.palantir.", () => {
        defineObject({
          apiName: "Person",
          displayName: "Person",
          pluralDisplayName: "People",
          titlePropertyApiName: "id",
          primaryKeyPropertyApiName: "id",
          properties: { id: { type: "string" } },
          datasources: [{ type: first }, { type: second }],
        });
      }),
    ).rejects.toThrowError(/more than one base datasource/u);
  },
);
