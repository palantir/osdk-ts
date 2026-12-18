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
  MarkingType,
  OntologyIrSecurityGroupGranularCondition,
} from "@osdk/client.unstable";
import {
  defineLink,
  defineObject,
  type ObjectSecurityPolicy,
  type PropertySecurityGroup,
} from "@osdk/maker";
import { describe, expect, it } from "vitest";

import { ReadableIdGenerator } from "../util/generateRid.js";
import type { OntologyV2Result } from "./defineOntologyV2.js";
import { defineOntologyV2 } from "./defineOntologyV2.js";

function getConstantMarkings(
  condition: OntologyIrSecurityGroupGranularCondition,
): string[][] {
  switch (condition.type) {
    case "and":
      return condition.and.conditions.flatMap(getConstantMarkings);
    case "or":
      return condition.or.conditions.flatMap(getConstantMarkings);
    case "not":
      return getConstantMarkings(condition.not.condition);
    case "constantMarkings":
      return [condition.constantMarkings.markings];
    case "true":
    case "markings":
    case "comparison":
      return [];
    default: {
      const _: never = condition;
      return [];
    }
  }
}

/**
 * Returns each set of markings installation resolves separately: every policy's applied and assumed markings, and
 * the markings of each constant markings condition in its granular policy.
 */
function getPolicyMarkingSets(result: OntologyV2Result): string[][] {
  return Object.values(result.ontologyIr.ontology.objectTypes).flatMap(
    ({ datasources }) =>
      datasources.flatMap(({ datasource }) => {
        const groups =
          datasource.type === "datasetV3"
            ? (datasource.datasetV3.propertySecurityGroups?.groups ?? [])
            : [];
        return groups.flatMap(({ security }) => {
          switch (security.type) {
            case "granular": {
              const { additionalMandatory, granularPolicyCondition } =
                security.granular.viewPolicy;
              return [
                additionalMandatory.markings,
                additionalMandatory.assumedMarkings,
                ...getConstantMarkings(granularPolicyCondition),
              ];
            }
            case "mandatoryOnly":
              return [
                security.mandatoryOnly.policy.markings,
                security.mandatoryOnly.policy.assumedMarkings,
              ];
            default:
              throw new Error("Unexpected security type");
          }
        });
      }),
  );
}

/**
 * Returns the marking types installation would see.
 *
 * Each marking's type comes from the markings input its known identifier points to, and each per-type subset of a
 * set from {@link getPolicyMarkingSets} must be an exact known identifier with a markings input.
 */
function resolvePolicyMarkings(
  result: OntologyV2Result,
): Map<string, MarkingType> {
  const markingInputTypes = new Map<string, MarkingType>();
  for (const [readableId, shape] of result.shapes.inputShapes) {
    if (shape.type === "markings") {
      markingInputTypes.set(
        result.blockDataAddOn.idToBlockShapeId[readableId],
        shape.markings.supportedMarkingsType as MarkingType,
      );
    }
  }

  const markingTypes = new Map<string, MarkingType>();
  const resolvableSets = new Set<string>();
  for (const [blockShapeId, markingIds] of Object.entries(
    result.ontologyIr.ontology.knownIdentifiers.markings,
  )) {
    const markingType = markingInputTypes.get(blockShapeId);
    if (markingType === undefined) {
      continue;
    }

    resolvableSets.add(JSON.stringify([...markingIds].sort()));
    markingIds.forEach((markingId) => markingTypes.set(markingId, markingType));
  }

  for (const markingIds of getPolicyMarkingSets(result)) {
    for (const markingType of ["CBAC", "MANDATORY"] as const) {
      const subset = markingIds
        .filter((markingId) => {
          expect(markingTypes.has(markingId), markingId).toBe(true);
          return markingTypes.get(markingId) === markingType;
        })
        .sort();
      if (subset.length > 0) {
        expect(resolvableSets).toContain(JSON.stringify(subset));
      }
    }
  }
  return markingTypes;
}

const scenarios: Array<{
  name: string;
  objectSecurityPolicy?: Omit<ObjectSecurityPolicy, "name">;
  propertySecurityGroup?: Omit<PropertySecurityGroup, "name" | "properties">;
  expected: Record<string, MarkingType>;
}> = [
  {
    name: "applied CBAC marking without a marking property",
    propertySecurityGroup: { appliedMarkings: { cbac: "CBAC" } },
    expected: { cbac: "CBAC" },
  },
  {
    name: "applied MANDATORY marking",
    propertySecurityGroup: { appliedMarkings: { mandatory: "MANDATORY" } },
    expected: { mandatory: "MANDATORY" },
  },
  {
    name: "assumed markings",
    propertySecurityGroup: {
      assumedMarkings: { assumedCbac: "CBAC", assumedMandatory: "MANDATORY" },
    },
    expected: { assumedCbac: "CBAC", assumedMandatory: "MANDATORY" },
  },
  {
    name: "object security policy markings",
    objectSecurityPolicy: {
      appliedMarkings: { objectCbac: "CBAC" },
      assumedMarkings: { objectMandatory: "MANDATORY" },
    },
    expected: { objectCbac: "CBAC", objectMandatory: "MANDATORY" },
  },
  {
    name: "two markings of the same type in one policy",
    propertySecurityGroup: {
      appliedMarkings: {
        mandatoryA: "MANDATORY",
        mandatoryB: "MANDATORY",
        cbac: "CBAC",
      },
    },
    expected: {
      mandatoryA: "MANDATORY",
      mandatoryB: "MANDATORY",
      cbac: "CBAC",
    },
  },
  {
    name: "constant markings conditions in granular policies",
    objectSecurityPolicy: {
      granularPolicy: {
        type: "constantMarkings",
        constantMarkings: {
          markings: ["objectConstant"],
          markingType: "MANDATORY",
        },
      },
    },
    propertySecurityGroup: {
      granularPolicy: {
        type: "or",
        conditions: [
          {
            type: "constantMarkings",
            constantMarkings: {
              markings: ["constantA", "constantB"],
              markingType: "MANDATORY",
            },
          },
          {
            type: "and",
            conditions: [
              {
                type: "constantMarkings",
                constantMarkings: {
                  markings: ["constantC"],
                  markingType: "MANDATORY",
                },
              },
            ],
          },
        ],
      },
    },
    expected: {
      objectConstant: "MANDATORY",
      constantA: "MANDATORY",
      constantB: "MANDATORY",
      constantC: "MANDATORY",
    },
  },
];

function defineSecuredOntology({
  objectSecurityPolicy,
  propertySecurityGroup,
}: Omit<(typeof scenarios)[number], "name" | "expected">) {
  return defineOntologyV2("com.example.", () => {
    defineObject({
      apiName: "Thing",
      displayName: "Thing",
      pluralDisplayName: "Things",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: { id: { type: "string" }, ssn: { type: "string" } },
      datasources: [
        {
          type: "dataset",
          ...(objectSecurityPolicy && {
            objectSecurityPolicy: { name: "osp", ...objectSecurityPolicy },
          }),
          ...(propertySecurityGroup && {
            propertySecurityGroups: [
              {
                name: "psg",
                properties: ["ssn"],
                ...propertySecurityGroup,
              },
            ],
          }),
        },
      ],
    });
  });
}

describe("property security group markings", () => {
  it.each(scenarios)(
    "packages a matching markings input for $name",
    async ({ name: _name, expected, ...security }) => {
      const result = await defineSecuredOntology(security);

      expect(Object.fromEntries(resolvePolicyMarkings(result))).toEqual(
        expected,
      );
    },
  );

  it("rejects a marking declared with two marking types", async () => {
    await expect(
      defineSecuredOntology({
        objectSecurityPolicy: { assumedMarkings: { shared: "MANDATORY" } },
        propertySecurityGroup: { appliedMarkings: { shared: "CBAC" } },
      }),
    ).rejects.toThrow(
      'Marking "shared" is declared as both MANDATORY and CBAC.' +
        " A marking must have the same marking type everywhere in the ontology.",
    );
  });

  it("excludes derived properties from the object security policy's markings input", async () => {
    const result = await defineOntologyV2("com.example.", () => {
      const target = defineObject({
        apiName: "Target",
        displayName: "Target",
        pluralDisplayName: "Targets",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: { id: { type: "string" }, value: { type: "double" } },
      });
      const link = defineLink({
        apiName: "targetToThing",
        one: { object: target.apiName, metadata: { apiName: "things" } },
        toMany: {
          object: "com.example.Thing",
          metadata: { apiName: "target" },
        },
        manyForeignKeyProperty: "targetId",
      });
      defineObject({
        apiName: "Thing",
        displayName: "Thing",
        pluralDisplayName: "Things",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: {
          id: { type: "string" },
          targetId: { type: "string" },
          derived: { type: "double" },
        },
        datasources: [
          {
            type: "dataset",
            objectSecurityPolicy: {
              name: "osp",
              appliedMarkings: { mandatory: "MANDATORY" },
            },
          },
          {
            type: "derived",
            linkDefinition: [{ linkType: link }],
            propertyMapping: { derived: "value" },
          },
        ],
      });
    });

    const readableId = ReadableIdGenerator.getForPropertySecurityGroupMarkings(
      ["mandatory"],
      "MANDATORY",
    );
    const shape = result.shapes.inputShapes.get(readableId);
    expect(shape?.type).toBe("markings");
    const toShapeId = (property: string) =>
      result.blockDataAddOn.idToBlockShapeId[
        ReadableIdGenerator.getForObjectProperty("com.example.Thing", property)
      ];
    expect(
      shape?.type === "markings"
        ? [...shape.markings.affectedShapes].sort()
        : [],
    ).toEqual([toShapeId("id"), toShapeId("targetId")].sort());
  });
});
