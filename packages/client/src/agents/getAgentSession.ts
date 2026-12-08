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
  AgentDefinition,
  AgentMetadata,
  AgentSession,
} from "@osdk/api/unstable";
import * as Sessions from "@osdk/foundry.agents/AgentSession";
import { PalantirApiError } from "@osdk/shared.net.errors";

import type { MinimalClient } from "../MinimalClientContext.js";
import { addUserAgentHeader } from "../util/addUserAgentHeader.js";
import { createAgentSessionHandle } from "./createAgentSessionHandle.js";
import { validateAgentSessionClient } from "./validateAgentSessionClient.js";

export async function getAgentSession(
  client: MinimalClient,
  agent: AgentDefinition<unknown>,
  sessionId: string,
): Promise<AgentSession> {
  validateAgentSessionClient(client);
  const clientWithHeaders = addUserAgentHeader(client, agent);
  const response = await Sessions.get(clientWithHeaders, sessionId, {
    preview: true,
  });
  let sessionAgentDefinition: AgentMetadata;
  try {
    sessionAgentDefinition = await client.ontologyProvider.getAgentDefinition(
      agent.apiName,
      response.agentVersion,
    );
  } catch (error) {
    if (
      error instanceof PalantirApiError &&
      error.errorName === "AgentDefinitionVersionNotFound" &&
      response.agentVersion !== agent.version
    ) {
      // A different agent's session may reference a version this agent never published.
      const pinnedDefinition = await client.ontologyProvider
        .getAgentDefinition(agent.apiName, agent.version)
        .catch(() => undefined);
      if (
        pinnedDefinition != null &&
        (pinnedDefinition.rid != null ||
          response.agentApiNameIdentifier != null)
      ) {
        await validateSessionAgent(pinnedDefinition.rid);
      }
    }
    throw error;
  }
  await validateSessionAgent(sessionAgentDefinition.rid);
  return createAgentSessionHandle(
    clientWithHeaders,
    response.id,
    sessionAgentDefinition,
  );

  async function validateSessionAgent(
    definitionRid: string | undefined,
  ): Promise<void> {
    const identifier = response.agentApiNameIdentifier;
    if (definitionRid == null && identifier == null) {
      throw new Error(
        "Cannot validate agent identity: session has no ontology/API-name identifier",
      );
    }
    const matchesAgent =
      definitionRid != null
        ? definitionRid === response.agentRid
        : identifier?.ontology === (await client.ontologyRid) &&
          identifier?.agentApiName === agent.apiName;
    if (!matchesAgent) {
      throw new Error(
        "Agent session does not belong to the specified agent and ontology",
      );
    }
  }
}
