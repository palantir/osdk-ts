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
import type { Custom } from "../types.js";
import { initAliases } from "./loaders.js";

export type { Custom } from "../types.js";

/**
 * Website implementation of `Aliases.custom`. Loads aliases from the
 * `resources.json` served with the website, then returns the resolved value.
 * Repeated and concurrent calls share the same load.
 */
export async function customForBrowser(alias: string): Promise<Custom> {
  const aliases = await initAliases("custom");
  return getAlias(aliases, alias, "Custom") as Custom;
}
