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

import { modifyTestEschwartz } from "@osdk/e2e.generated.catchall";
import invariant from "tiny-invariant";

import { mjMainClient } from "./client.js";

// Applies the action once without `$returnEdits`. This action's backing
// function fails when edits are requested, and it uses Ontology
// transactions, so it cannot be batched.
export async function runActionReturnValuesTest(): Promise<void> {
  const { returnValue } = await mjMainClient(modifyTestEschwartz).applyAction({
    gpa: 3.5,
    age: 21,
    favFood: "pizza",
    graduated: false,
  });
  console.log("applyAction returnValue:", returnValue);

  invariant(
    typeof returnValue === "number",
    `Expected a number returnValue, got ${typeof returnValue}`,
  );
}

void runActionReturnValuesTest();
