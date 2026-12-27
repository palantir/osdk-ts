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
  OntologyBlockDataV2,
  ValueTypeBlockData,
} from "@osdk/client.unstable";

import type { ValueTypeBlockDataWithDependencies } from "../conversion/toMarketplace/convertValueTypeToWireBlockData.js";

/** Converted ontology data and the dependencies needed for Marketplace packaging. */
export interface OntologyIrV2 {
  ontology: OntologyBlockDataV2;
  importedOntology: OntologyBlockDataV2;
  inheritedOntology: OntologyBlockDataV2;
  valueTypes: ValueTypeBlockDataWithDependencies[];
  importedValueTypes: ValueTypeBlockData[];
  transitiveImportedOntology: OntologyBlockDataV2;
  randomnessKey?: string;
}
