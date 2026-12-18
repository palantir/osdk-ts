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

import type { AgentDefinition, AgentSession } from "@osdk/api/unstable";
import * as Sessions from "@osdk/foundry.agents/AgentSession";

import type { MinimalClient } from "../MinimalClientContext.js";
import { addUserAgentHeader } from "../util/addUserAgentHeader.js";
import { toDataValueAgents } from "../util/toDataValueAgents.js";
import { createAgentSessionHandle } from "./createAgentSessionHandle.js";
import type { AgentSignatureFromDef } from "./types.js";
import { validateAgentSessionClient } from "./validateAgentSessionClient.js";

export async function createAgentSession<D extends AgentDefinition<unknown>>(
  client: MinimalClient,
  agent: D,
  args?: Parameters<AgentSignatureFromDef<D>["experimental_createSession"]>[0],
): Promise<AgentSession> {
  validateAgentSessionClient(client);
  const clientWithHeaders = addUserAgentHeader(client, agent);
  const ontologyRid = await client.ontologyRid;
  const agentDefinition = await client.ontologyProvider.getAgentDefinition(
    agent.apiName,
    agent.version,
  );
  const convertedArguments = await toDataValueAgents(args ?? {}, client, {
    type: "struct",
    struct: agentDefinition.arguments,
  });
  const response = await Sessions.create(
    clientWithHeaders,
    {
      agent: {
        type: "agentApiName",
        ontology: ontologyRid,
        agentApiName: agent.apiName,
      },
      agentVersion: agent.version,
      arguments: convertedArguments,
      ...(client.scenarioRid != null ? { scenarioRid: client.scenarioRid } : {}),
    },
    { preview: true },
  );
  return createAgentSessionHandle(
    clientWithHeaders,
    response.id,
    agentDefinition,
  );
}
