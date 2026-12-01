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

import type { ObserveAgentSessionStateOptions } from "../../ObservableClient.js";
import type { Observer } from "../../ObservableClient/common.js";
import { AbstractHelper } from "../AbstractHelper.js";
import type { QuerySubscription } from "../QuerySubscription.js";
import type { AgentSessionCacheKey } from "./AgentSessionCacheKey.js";
import {
  type AgentSessionPayload,
  AgentSessionQuery,
} from "./AgentSessionQuery.js";

// Node schedules delays above the signed 32-bit timer limit after just 1 ms.
const MAX_TIMEOUT_MS = 2_147_483_647;

interface AgentSessionObserveOptions extends ObserveAgentSessionStateOptions {
  agentDef: AgentDefinition<unknown>;
  session: string | AgentSession;
}

export class AgentSessionsHelper extends AbstractHelper<
  AgentSessionQuery,
  AgentSessionObserveOptions
> {
  override observe(
    options: AgentSessionObserveOptions,
    observer: Observer<AgentSessionPayload>,
  ): QuerySubscription<AgentSessionQuery> {
    const { pollIntervalMs } = options;
    if (
      pollIntervalMs !== undefined &&
      (!Number.isFinite(pollIntervalMs) ||
        pollIntervalMs <= 0 ||
        pollIntervalMs > MAX_TIMEOUT_MS)
    ) {
      throw new RangeError(
        `pollIntervalMs must be positive and at most ${MAX_TIMEOUT_MS}`,
      );
    }
    const subscription = super.observe(options, observer);
    if (options.mode !== "offline") {
      subscription.subscription.add(() =>
        subscription.query.removeSubscriber(subscription.subscriptionId),
      );
    }
    return subscription;
  }

  protected override _revalidateOnSubscribe(
    query: AgentSessionQuery,
    options: AgentSessionObserveOptions,
    subscriptionId: string,
  ): Promise<void> {
    return query.addSubscriber(
      subscriptionId,
      options.mode === "force",
      options.pollIntervalMs,
    );
  }

  getQuery({
    agentDef,
    session,
    ...options
  }: AgentSessionObserveOptions): AgentSessionQuery {
    const cacheKey = this.cacheKeys.get<AgentSessionCacheKey>(
      "agentSession",
      agentDef.apiName,
      agentDef.version,
      typeof session === "string" ? session : session.id,
    );
    return this.store.queries.get(
      cacheKey,
      () =>
        new AgentSessionQuery(
          this.store,
          this.store.subjects.get(cacheKey),
          agentDef,
          cacheKey,
          options,
          typeof session === "string" ? undefined : session,
        ),
    );
  }

  async invalidateAgentSession(
    agent: AgentDefinition<unknown>,
    sessionId: string,
  ): Promise<void> {
    const key = this.cacheKeys.peek<AgentSessionCacheKey>(
      "agentSession",
      agent.apiName,
      agent.version,
      sessionId,
    );
    if (key) {
      await this.store.queries.peek(key)?.revalidate(true);
    }
  }
}
