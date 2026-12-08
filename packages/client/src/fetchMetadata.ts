/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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
  ActionDefinition,
  ActionMetadata,
  InterfaceDefinition,
  InterfaceMetadata,
  ObjectMetadata,
  ObjectTypeDefinition,
  QueryDefinition,
  QueryMetadata,
} from "@osdk/api";
import type { AgentDefinition, AgentMetadata } from "@osdk/api/unstable";

import type { MinimalClient } from "./MinimalClientContext.js";
import { InterfaceDefinitions } from "./ontology/OntologyProvider.js";

/** @internal */
export const fetchMetadataInternal = async <
  Q extends
    | ObjectTypeDefinition
    | InterfaceDefinition
    | ActionDefinition<any>
    | QueryDefinition<any>
    | AgentDefinition<any>,
>(
  client: MinimalClient,
  definition: Q,
): Promise<
  Q extends ObjectTypeDefinition
    ? ObjectMetadata
    : Q extends InterfaceDefinition
      ? InterfaceMetadata
      : Q extends ActionDefinition<any>
        ? ActionMetadata
        : Q extends QueryDefinition<any>
          ? QueryMetadata
          : Q extends AgentDefinition<any>
            ? AgentMetadata
            : never
> => {
  if (definition.type === "object") {
    const { [InterfaceDefinitions]: interfaceDefs, ...objectTypeDef } =
      await client.ontologyProvider.getObjectDefinition(definition.apiName);
    return objectTypeDef as any;
  } else if (definition.type === "interface") {
    return client.ontologyProvider.getInterfaceDefinition(
      definition.apiName,
    ) as any;
  } else if (definition.type === "action") {
    return client.ontologyProvider.getActionDefinition(
      definition.unsanitizedApiName ?? definition.apiName,
    ) as any;
  } else if (definition.type === "query") {
    return client.ontologyProvider.getQueryDefinition(
      definition.apiName,
      definition.isFixedVersion ? definition.version : undefined,
    ) as any;
  } else if (definition.type === "agent") {
    const metadata = await client.ontologyProvider.getAgentDefinition(
      definition.apiName,
      definition.version,
    );
    return { ...metadata } as any;
  } else {
    throw new Error("Not implemented for given definition");
  }
};
