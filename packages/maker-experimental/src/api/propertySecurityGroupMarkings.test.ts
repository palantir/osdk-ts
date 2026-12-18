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
  PropertySecurityGroups,
  SecurityGroupMandatoryPolicy,
} from "@osdk/client.unstable";
import {
  defineObject,
  type ObjectSecurityPolicy,
  type PropertySecurityGroup,
} from "@osdk/maker";
import { describe, expect, it } from "vitest";

import type { OntologyV2Result } from "./defineOntologyV2.js";
import { defineOntologyV2 } from "./defineOntologyV2.js";

function getMandatoryPolicies(
  result: OntologyV2Result,
): SecurityGroupMandatoryPolicy[] {
  return Object.values(result.ontologyIr.ontology.objectTypes).flatMap(
    ({ datasources }) =>
      datasources.flatMap(({ datasource }) => {
        const definition = (datasource as unknown as Record<string, unknown>)[
          datasource.type
        ] as { propertySecurityGroups?: PropertySecurityGroups } | undefined;
        return (definition?.propertySecurityGroups?.groups ?? []).map(
          ({ security }) => {
            switch (security.type) {
              case "granular":
                return security.granular.viewPolicy.additionalMandatory;
              case "mandatoryOnly":
                return security.mandatoryOnly.policy;
              default:
                throw new Error("Unexpected security type");
            }
          },
        );
      }),
  );
}

/**
 * Mirrors how OMS resolves PSG markings under PSG packaging V2: each marking's type comes from the markings input
 * its known identifier points to, and each per-type subset of a policy's applied or assumed markings must be an
 * exact known identifier with a markings input. Returns the marking types OMS would see.
 */
function resolvePolicyMarkingsLikeOms(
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

  for (const policy of getMandatoryPolicies(result)) {
    for (const markingIds of [policy.markings, policy.assumedMarkings]) {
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

      expect(Object.fromEntries(resolvePolicyMarkingsLikeOms(result))).toEqual(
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
});
