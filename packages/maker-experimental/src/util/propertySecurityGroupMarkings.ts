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

import type { MarkingType } from "@osdk/client.unstable";
import type {
  OntologyDefinition,
  SecurityConditionDefinition,
} from "@osdk/maker";
import {
  getDatasourceSecurityConfig,
  OntologyEntityTypeEnum,
} from "@osdk/maker";

import { getNonDerivedProperties } from "../conversion/toMarketplace/convertObject.js";
import {
  type BlockShapes,
  type OntologyRidGenerator,
  type ReadableId,
  ReadableIdGenerator,
} from "./generateRid.js";

export interface PropertySecurityGroupMarkingSet {
  markingIds: string[];
  markingType: MarkingType;
  affectedProperties: Set<ReadableId>;
}

/**
 * Returns the marking sets for object security policies and property security groups, keyed by the readable ID
 * of their markings input.
 *
 * @implNote At installation-time, a policy's applied and assumed markings, and the markings of each constant
 * markings condition in its granular policy, are resolved separately, each split by marking type, and each per-type
 * subset is looked up as an exact known identifier, so every subset needs its own markings input.
 */
export function getPropertySecurityGroupMarkingSets(
  ontology: OntologyDefinition,
): Map<ReadableId, PropertySecurityGroupMarkingSet> {
  const markingSets = new Map<ReadableId, PropertySecurityGroupMarkingSet>();
  const addPolicyMarkings = (
    markings: Record<string, MarkingType> | undefined,
    properties: ReadableId[],
  ) => {
    for (const markingType of ["CBAC", "MANDATORY"] as const) {
      const markingIds = Object.entries(markings ?? {})
        .filter(([, type]) => type === markingType)
        .map(([markingId]) => markingId)
        .sort();
      if (markingIds.length === 0) {
        continue;
      }

      const readableId =
        ReadableIdGenerator.getForPropertySecurityGroupMarkings(
          markingIds,
          markingType,
        );
      const markingSet = markingSets.get(readableId) ?? {
        markingIds,
        markingType,
        affectedProperties: new Set(),
      };
      properties.forEach((property) =>
        markingSet.affectedProperties.add(property),
      );
      markingSets.set(readableId, markingSet);
    }
  };

  for (const objectType of Object.values(
    ontology[OntologyEntityTypeEnum.OBJECT_TYPE],
  )) {
    const toReadableIds = (propertyApiNames: string[]) =>
      propertyApiNames.map((propertyApiName) =>
        ReadableIdGenerator.getForObjectProperty(
          objectType.apiName,
          propertyApiName,
        ),
      );

    for (const datasource of objectType.datasources ?? []) {
      const security = getDatasourceSecurityConfig(datasource);
      if (!security) {
        continue;
      }

      const groupedProperties = new Set(
        security.propertySecurityGroups?.flatMap((psg) => psg.properties),
      );
      const objectSecurityPolicyProperties = toReadableIds(
        getNonDerivedProperties(objectType)
          .map((property) => property.apiName)
          .filter((apiName) => !groupedProperties.has(apiName)),
      );
      addPolicyMarkings(
        security.objectSecurityPolicy?.appliedMarkings,
        objectSecurityPolicyProperties,
      );
      addPolicyMarkings(
        security.objectSecurityPolicy?.assumedMarkings,
        objectSecurityPolicyProperties,
      );
      getConstantMarkings(
        security.objectSecurityPolicy?.granularPolicy,
      ).forEach((markings) =>
        addPolicyMarkings(markings, objectSecurityPolicyProperties),
      );
      for (const psg of security.propertySecurityGroups ?? []) {
        const psgProperties = toReadableIds(psg.properties);
        addPolicyMarkings(psg.appliedMarkings, psgProperties);
        addPolicyMarkings(psg.assumedMarkings, psgProperties);
        getConstantMarkings(psg.granularPolicy).forEach((markings) =>
          addPolicyMarkings(markings, psgProperties),
        );
      }
    }
  }
  return markingSets;
}

/**
 * Returns the markings of each constant markings condition in a granular policy, keyed by marking ID.
 */
function getConstantMarkings(
  condition: SecurityConditionDefinition | undefined,
): Array<Record<string, MarkingType>> {
  switch (condition?.type) {
    case "and":
      return (
        "conditions" in condition
          ? condition.conditions
          : condition.and.conditions
      ).flatMap(getConstantMarkings);
    case "or":
      return (
        "conditions" in condition
          ? condition.conditions
          : condition.or.conditions
      ).flatMap(getConstantMarkings);
    case "not":
      return getConstantMarkings(condition.not.condition);
    case "constantMarkings": {
      const { markings, markingType } = condition.constantMarkings;
      return [
        Object.fromEntries(
          markings.map((markingId) => [markingId, markingType]),
        ),
      ];
    }
    case "true":
    case "markings":
    case "comparison":
    case "group":
    case "groupProperty":
    case "markingProperty":
    case undefined:
      return [];
    default: {
      const _: never = condition;
      return [];
    }
  }
}

/**
 * Adds a markings input for each marking set from {@link getPropertySecurityGroupMarkingSets}, merging affected
 * shapes into an existing input with the same ID.
 */
export function addPropertySecurityGroupMarkingShapes(
  shapes: BlockShapes,
  ontology: OntologyDefinition,
  ridGenerator: OntologyRidGenerator,
): void {
  for (const [readableId, markingSet] of getPropertySecurityGroupMarkingSets(
    ontology,
  )) {
    const existing = shapes.inputShapes.get(readableId);
    const affectedShapes = [...markingSet.affectedProperties].map((property) =>
      ridGenerator.toBlockInternalId(property),
    );
    if (existing?.type === "markings") {
      shapes.inputShapes.set(readableId, {
        type: "markings",
        markings: {
          ...existing.markings,
          affectedShapes: [
            ...new Set([
              ...existing.markings.affectedShapes,
              ...affectedShapes,
            ]),
          ],
        },
      });
      continue;
    }
    const markingIds = markingSet.markingIds.join(", ");
    shapes.inputShapes.set(readableId, {
      type: "markings",
      markings: {
        about: {
          fallbackTitle: `Marking ${markingIds}`,
          fallbackDescription: "Marking",
          localizedTitle: {},
          localizedDescription: {},
        },
        operation: "USE",
        affectedShapes,
        supportedMarkingsType: markingSet.markingType,
        stableId:
          markingSet.markingIds.length === 1
            ? markingSet.markingIds[0]
            : `${markingSet.markingType}:${markingSet.markingIds.join(",")}`,
      },
    });
  }
}
