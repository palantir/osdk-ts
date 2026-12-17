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

import type { AgentDefinition } from "@osdk/client/experimental";
import type {
  ObserveAgentSessionStateCallbackArgs,
  AgentSessionFromDef,
} from "@osdk/client/observable";
import React from "react";

import { devToolsMetadata, makeExternalStore } from "./makeExternalStore.js";
import { OsdkContext } from "./OsdkContext.js";

/** @beta */
export interface UseExperimentalAgentSessionStateOptions {
  /** Set to false to pause observation. Defaults to true. */
  enabled?: boolean;

  /**
   * The delay in milliseconds between reads.
   *
   * Defaults to 2 seconds.
   */
  pollIntervalMs?: number;
}

/** @beta */
export interface UseExperimentalAgentSessionStateResult<
  D extends AgentDefinition<unknown>,
> {
  /** State from the last successful read. */
  data: ObserveAgentSessionStateCallbackArgs<D>["result"];

  /** True while reading the session before any state has loaded. */
  isLoading: boolean;

  /** True during any session read, including background polls and manual refreshes. */
  isValidating: boolean;

  /** The most recent read failure. */
  error: Error | undefined;

  /** Unix timestamp in milliseconds of the current data, or 0 if none. */
  lastUpdated: number;

  /** Read the session again immediately. */
  refetch: () => Promise<void>;
}

/**
 * Observe the state of a session for the given agent definition.
 * @beta
 */
export function useExperimentalAgentSessionState<
  D extends AgentDefinition<unknown>,
>(
  agentDef: D,
  session: string | AgentSessionFromDef<D>,
  options: UseExperimentalAgentSessionStateOptions = {},
): UseExperimentalAgentSessionStateResult<D> {
  const { observableClient } = React.useContext(OsdkContext);
  const { enabled = true, pollIntervalMs } = options;
  const sessionId = typeof session === "string" ? session : session.id;

  const { subscribe, getSnapShot } = React.useMemo(() => {
    if (!enabled) {
      return makeExternalStore<ObserveAgentSessionStateCallbackArgs<D>>(
        () => ({ unsubscribe: () => {} }),
        devToolsMetadata({
          hookType: "useExperimentalAgentSessionState",
          objectType: agentDef.apiName,
          agentVersion: agentDef.version,
          primaryKey: sessionId,
        }),
      );
    }
    return makeExternalStore<ObserveAgentSessionStateCallbackArgs<D>>(
      (observer) =>
        observableClient.experimental_observeAgentSessionState(
          agentDef,
          session,
          { pollIntervalMs },
          observer,
        ),
      devToolsMetadata({
        hookType: "useExperimentalAgentSessionState",
        objectType: agentDef.apiName,
        agentVersion: agentDef.version,
        primaryKey: sessionId,
      }),
    );
  }, [
    observableClient,
    agentDef.apiName,
    agentDef.version,
    sessionId,
    session,
    enabled,
    pollIntervalMs,
  ]);

  const payload = React.useSyncExternalStore(subscribe, getSnapShot);

  const refetch = React.useCallback(async () => {
    await observableClient.experimental_invalidateAgentSession(
      agentDef,
      sessionId,
    );
  }, [observableClient, agentDef, sessionId]);

  return React.useMemo(() => {
    const data = payload?.result;
    const isValidating = payload?.status === "loading";
    return {
      data,
      isLoading: isValidating && data === undefined,
      isValidating,
      error: payload?.error,
      lastUpdated: payload?.lastUpdated ?? 0,
      refetch,
    };
  }, [payload, refetch]);
}
