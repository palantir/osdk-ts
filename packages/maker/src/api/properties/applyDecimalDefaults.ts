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

import {
  DEFAULT_DECIMAL_PRECISION,
  DEFAULT_DECIMAL_SCALE,
  type PropertyTypeType,
} from "./PropertyTypeType.js";

/** Resolve bounds on locally declared decimals, not on references to existing properties. */
export function applyDecimalDefaults(type: PropertyTypeType): PropertyTypeType {
  if (type === "decimal") {
    return {
      type: "decimal",
      precision: DEFAULT_DECIMAL_PRECISION,
      scale: DEFAULT_DECIMAL_SCALE,
    };
  }
  if (typeof type === "object" && type.type === "decimal") {
    return {
      ...type,
      precision: type.precision ?? DEFAULT_DECIMAL_PRECISION,
      scale: type.scale ?? DEFAULT_DECIMAL_SCALE,
    };
  }
  return type;
}
