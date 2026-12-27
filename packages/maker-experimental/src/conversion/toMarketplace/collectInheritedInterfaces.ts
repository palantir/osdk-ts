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
  InterfaceType,
  OntologyContext,
  OntologyDefinition,
} from "@osdk/maker";

export function collectInheritedInterfaces(
  { ontology, importedTypes }: OntologyContext,
  definitions: ReadonlyMap<string, InterfaceType>,
): OntologyDefinition["INTERFACE_TYPE"] {
  const inherited: OntologyDefinition["INTERFACE_TYPE"] = {};
  const queue = Object.values(importedTypes.INTERFACE_TYPE);
  for (const { extendsInterfaces } of queue) {
    for (const { apiName } of extendsInterfaces) {
      const definition = definitions.get(apiName);
      if (
        definition === undefined ||
        Object.hasOwn(inherited, apiName) ||
        Object.hasOwn(importedTypes.INTERFACE_TYPE, apiName) ||
        Object.hasOwn(ontology.INTERFACE_TYPE, apiName)
      ) {
        continue;
      }
      inherited[apiName] = definition;
      queue.push(definition);
    }
  }
  return inherited;
}
