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

import { getAlias } from "../getAlias.js";
import type { Dataset } from "../types.js";
import { initAliases } from "./loaders.js";

export type { Dataset } from "../types.js";

/** Returns a dataset identifier from the resources.json shared by apps and widgets. */
export async function datasetForBrowser(alias: string): Promise<Dataset> {
  const aliases = await initAliases("datasets");
  return getAlias(aliases, alias, "Dataset");
}
