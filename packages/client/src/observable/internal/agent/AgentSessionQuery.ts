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
import {
  BehaviorSubject,
  connectable,
  map,
  type Connectable,
  type Observable,
} from "rxjs";

import type { ObserveAgentSessionStateCallbackArgs } from "../../ObservableClient.js";
import type { ObserveOptions, Status } from "../../ObservableClient/common.js";
import type { BatchContext } from "../BatchContext.js";
import type { Entry } from "../Layer.js";
import { Query } from "../Query.js";
import type { Store } from "../Store.js";
import type { SubjectPayload } from "../SubjectPayload.js";
import {
  type AgentSessionCacheKey,
  type AgentSessionCacheValue,
  SESSION_ID_IDX,
} from "./AgentSessionCacheKey.js";

const DEFAULT_POLL_INTERVAL_MS = 2_000;

export type AgentSessionPayload = ObserveAgentSessionStateCallbackArgs<
  AgentDefinition<unknown>
>;

export class AgentSessionQuery extends Query<
  AgentSessionCacheKey,
  AgentSessionPayload,
  ObserveOptions
> {
  /**
   * Stores the poll intervals for all online (i.e. not offline) subscribers. Used for two things:
   * 1. To determine whether or not to poll. If there are no online subscribers, there is no need to poll.
   * 2. To determine the poll interval. We use the shortest poll interval for all online subscribers.
   */
  readonly #pollIntervals = new Map<string, number>();
  #timer?: ReturnType<typeof setTimeout>;
  #pollStartedAt = 0;
  #backgroundRead?: { controller: AbortController; previousStatus: Status };

  constructor(
    store: Store,
    subject: Observable<SubjectPayload<AgentSessionCacheKey>>,
    private readonly agent: AgentDefinition<unknown>,
    cacheKey: AgentSessionCacheKey,
    private session: AgentSession | undefined,
  ) {
    super(store, subject, {}, cacheKey);
  }

  async addSubscriber(
    subscriptionId: string,
    force: boolean,
    pollIntervalMs: number = DEFAULT_POLL_INTERVAL_MS,
  ): Promise<void> {
    const previousInterval = this.#getMinimumPollInterval();
    this.#pollIntervals.set(subscriptionId, pollIntervalMs);
    if (this.#pollIntervals.size === 1 || force) {
      await this.revalidate(force, "subscription");
      // Reusing an in-flight read can skip the fetch that would schedule the next poll.
      if (!this.pendingFetch && this.#timer === undefined) {
        this.#scheduleNextPoll(this.store.getValue(this.cacheKey)?.value);
      }
      return;
    }
    if (this.#timer !== undefined && pollIntervalMs < previousInterval) {
      this.#startPollTimer(this.#pollStartedAt);
    }
    return this.pendingFetch;
  }

  removeSubscriber(subscriptionId: string): void {
    const pollIntervalMs = this.#pollIntervals.get(subscriptionId);
    if (pollIntervalMs === undefined) return;
    this.#pollIntervals.delete(subscriptionId);
    if (this.#pollIntervals.size === 0) {
      this.#cancelPoll();
      const read = this.#backgroundRead;
      if (read) {
        // A same-turn remount can still use this read.
        queueMicrotask(() => {
          if (this.#pollIntervals.size === 0 && this.#backgroundRead === read) {
            read.controller.abort();
            this.store.batch({}, (batch) =>
              this.setStatus(read.previousStatus, batch),
            );
          }
        });
      }
    } else if (
      this.#timer !== undefined &&
      pollIntervalMs < this.#getMinimumPollInterval()
    ) {
      this.#startPollTimer(this.#pollStartedAt);
    }
  }

  override async revalidate(
    force = false,
    source: "subscription" | "explicit" = "explicit",
  ): Promise<void> {
    while (
      this.pendingFetch &&
      this.#backgroundRead?.controller.signal.aborted
    ) {
      // The cancelled request may still be on the wire. Join or start its replacement once it settles.
      await this.pendingFetch;
      if (
        this.store.queries.peek(this.cacheKey) !== this ||
        (source === "subscription" && this.#pollIntervals.size === 0)
      ) {
        return;
      }
    }

    if (source === "explicit") {
      // An explicit refresh still needs its result if the last subscriber leaves.
      this.#backgroundRead = undefined;
    } else if (!this.pendingFetch) {
      this.#backgroundRead = {
        controller: new AbortController(),
        previousStatus: this.store.getValue(this.cacheKey)?.status ?? "init",
      };
    }
    return super.revalidate(force);
  }

  protected _createConnectable(
    subject: Observable<SubjectPayload<AgentSessionCacheKey>>,
  ): Connectable<AgentSessionPayload> {
    return connectable<AgentSessionPayload>(
      subject.pipe(
        map(({ value, status }) => ({
          result: value?.result,
          status,
          lastUpdated: value?.lastUpdated ?? 0,
          error: value?.error,
        })),
      ),
      {
        connector: () =>
          new BehaviorSubject<AgentSessionPayload>({
            status: "init",
            result: undefined,
            lastUpdated: 0,
          }),
      },
    );
  }

  protected override _preFetch(): void {
    this.#cancelPoll();
  }

  protected async _fetchAndStore(): Promise<void> {
    if (process.env.NODE_ENV !== "production") {
      this.logger
        ?.child({ methodName: "_fetchAndStore" })
        .debug("calling _fetchAndStore");
    }

    const signal = this.#backgroundRead?.controller.signal;
    const value = await this.#readSessionState(signal);
    // If this query was evicted during the read, writing its result could restore discarded
    // state or overwrite a newer result from a replacement query for the same session.
    if (
      !value ||
      signal?.aborted ||
      this.store.queries.peek(this.cacheKey) !== this
    ) {
      return;
    }

    this.#backgroundRead = undefined;
    this.store.batch({}, (batch) =>
      this.writeToStore(value, value.error ? "error" : "loaded", batch),
    );

    this.#scheduleNextPoll(value);
  }

  writeToStore(
    value: AgentSessionCacheValue,
    status: Status,
    batch: BatchContext,
  ): Entry<AgentSessionCacheKey> {
    return batch.write(this.cacheKey, value, status);
  }

  invalidateObjectType(): Promise<void> {
    return Promise.resolve();
  }

  protected override _dispose(): void {
    this.#cancelPoll();
    this.#backgroundRead?.controller.abort();
    this.#backgroundRead = undefined;
  }

  #getMinimumPollInterval(): number {
    return Math.min(...this.#pollIntervals.values());
  }

  #scheduleNextPoll(value: AgentSessionCacheValue | undefined): void {
    if (
      this.#pollIntervals.size > 0 &&
      // Keep polling as long as the session status is "live".
      value &&
      (!value.result || value.result.status === "live")
    ) {
      this.#startPollTimer(Date.now());
    }
  }

  #startPollTimer(startedAt: number): void {
    this.#cancelPoll();
    this.#pollStartedAt = startedAt;
    const delay = Math.max(
      0,
      startedAt + this.#getMinimumPollInterval() - Date.now(),
    );
    this.#timer = setTimeout(
      () => void this.revalidate(true, "subscription"),
      delay,
    );
  }

  #cancelPoll(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  async #readSessionState(
    signal: AbortSignal | undefined,
  ): Promise<AgentSessionCacheValue | undefined> {
    try {
      this.session ??= await this.store
        .client(this.agent)
        .experimental_getSession(this.cacheKey.otherKeys[SESSION_ID_IDX]);
      if (signal?.aborted || this.store.queries.peek(this.cacheKey) !== this) {
        return;
      }
      const result = await this.session.experimental_getState({
        $signal: signal,
      });
      return {
        result,
        lastUpdated: Date.now(),
      };
    } catch (e) {
      if (signal?.aborted) return;
      if (process.env.NODE_ENV !== "production") {
        this.logger
          ?.child({ methodName: "readSessionState" })
          .error("Error reading agent session state", e);
      }
      const previous = this.store.getValue(this.cacheKey)?.value;
      return {
        result: previous?.result,
        lastUpdated: previous?.lastUpdated ?? 0,
        error: e instanceof Error ? e : new Error(String(e)),
      };
    }
  }
}
