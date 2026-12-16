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

import type { PropertyTypeType } from "./PropertyTypeType.js";

export function propertyTypesMatch(
  expected: PropertyTypeType,
  actual: PropertyTypeType,
): boolean {
  const expectedType: PropertyTypeType =
    expected === "decimal" ? { type: "decimal" } : expected;
  const actualType: PropertyTypeType =
    actual === "decimal" ? { type: "decimal" } : actual;

  if (
    typeof expectedType === "object" &&
    expectedType.type === "decimal" &&
    typeof actualType === "object" &&
    actualType.type === "decimal"
  ) {
    // Imports generated before roughly December 2026 omitted decimal bounds.
    // Those static files may persist after importer upgrades, so inherit unknown
    // bounds for comparison only instead of assuming defaults.
    const expectedBounds = {
      precision: expectedType.precision ?? actualType.precision,
      scale: expectedType.scale ?? actualType.scale,
    };
    const actualBounds = {
      precision: actualType.precision ?? expectedType.precision,
      scale: actualType.scale ?? expectedType.scale,
    };
    return (
      expectedBounds.precision === actualBounds.precision &&
      expectedBounds.scale === actualBounds.scale
    );
  }

  return JSON.stringify(expected) === JSON.stringify(actual);
}
