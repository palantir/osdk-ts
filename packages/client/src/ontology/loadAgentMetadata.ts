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

import type { AgentMetadata } from "@osdk/api/unstable";
import * as AgentDefinitionVersions from "@osdk/foundry.agents/AgentDefinitionVersion";

import type { MinimalClient } from "../MinimalClientContext.js";

export async function loadAgentMetadata(
  client: MinimalClient,
  agentApiNameAndVersion: string,
): Promise<AgentMetadata> {
  const [apiName, version] = agentApiNameAndVersion.split(":");
  const response = await AgentDefinitionVersions.get(client, apiName, version, {
    ontology: await client.ontologyRid,
    preview: true,
  });
  const { __UNSTABLE_wireAgentDefinitionVersionToSdkAgentMetadata } =
    await import("@osdk/generator-converters");
  return __UNSTABLE_wireAgentDefinitionVersionToSdkAgentMetadata(
    response,
    apiName,
  );
}
