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

import { weatherAgent } from "@osdk/client.test.ontology";
import { PalantirApiError } from "@osdk/shared.net.errors";
import pDefer from "p-defer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getAgentSession } from "../../../agents/getAgentSession.js";
import { createClient } from "../../../createClient.js";
import {
  createObservableClient,
  type ObservableClient,
  type ObserveAgentSessionStateCallbackArgs,
} from "../../ObservableClient.js";
import { Store } from "../Store.js";
import { mockObserver, waitForPayload } from "../testUtils.js";
type SessionPayload = ObserveAgentSessionStateCallbackArgs<typeof weatherAgent>;

vi.mock("../../../agents/getAgentSession.js");

const state: weatherAgent.SessionState = {
  status: "live",
  arguments: { city: "London" },
  agentState: { data: { temperature: 12 } },
  contextItemOrder: [],
  contextItems: {},
};

function createMockSession() {
  return {
    id: "session",
    experimental_getState: vi
      .fn<weatherAgent.Session["experimental_getState"]>()
      .mockResolvedValue(state),
    experimental_sendEvent:
      vi.fn<weatherAgent.Session["experimental_sendEvent"]>(),
  };
}

describe("AgentSessionQuery", () => {
  const client = createClient(
    "https://stack.palantir.com",
    "ri.ontology.main.ontology.test",
    vi.fn(),
  );
  const getSession = vi.mocked(getAgentSession);
  let observableClient: ObservableClient;
  let session: ReturnType<typeof createMockSession>;
  let observer: ReturnType<typeof mockObserver<SessionPayload>>;

  beforeEach(() => {
    vi.useFakeTimers();
    observableClient = createObservableClient(client);
    session = createMockSession();
    getSession.mockResolvedValue(session);
    observer = mockObserver<SessionPayload>();
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
  });

  it("opens by ID and polls until the session is complete", async () => {
    const completed = { ...state, status: "completed" } as const;
    session.experimental_getState
      .mockResolvedValueOnce(state)
      .mockResolvedValue(completed);

    const firstReadAt = Date.now();
    const subscription = observableClient.experimental_observeAgentSessionState(
      weatherAgent,
      session.id,
      {},
      observer,
    );
    await vi.advanceTimersByTimeAsync(1999);
    const readsBeforePoll = session.experimental_getState.mock.calls.length;
    await vi.advanceTimersByTimeAsync(1);
    const readsAfterPoll = session.experimental_getState.mock.calls.length;
    await vi.advanceTimersByTimeAsync(4000);

    expect(readsBeforePoll).toBe(1);
    expect(readsAfterPoll).toBe(2);
    expect(getSession).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      weatherAgent,
      session.id,
    );
    expect(session.experimental_getState).toHaveBeenCalledTimes(2);
    expect(observer.next.mock.calls.map(([value]) => value)).toEqual([
      { status: "loading", result: undefined, lastUpdated: 0 },
      {
        status: "loaded",
        result: state,
        lastUpdated: firstReadAt,
      },
      {
        status: "loading",
        result: state,
        lastUpdated: firstReadAt,
      },
      {
        status: "loaded",
        result: completed,
        lastUpdated: firstReadAt + 2000,
      },
    ]);
    subscription.unsubscribe();
  });

  describe("polling", () => {
    it("polls only while an online subscriber is observing the session", async () => {
      const onlineObserver = mockObserver<SessionPayload>();
      const error = new Error("Unavailable");
      const pendingRead = pDefer<weatherAgent.SessionState>();
      session.experimental_getState
        .mockResolvedValueOnce(state)
        .mockRejectedValueOnce(error)
        .mockReturnValueOnce(pendingRead.promise);

      const offline = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        { mode: "offline" },
        observer,
      );
      await vi.advanceTimersByTimeAsync(2_000);
      const offlineLookups = getSession.mock.calls.length;
      const firstReadAt = Date.now();
      const online = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        onlineObserver,
      );
      const second = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        mockObserver<SessionPayload>(),
      );
      await vi.advanceTimersByTimeAsync(4_000);
      const signal = session.experimental_getState.mock.lastCall?.[0]?.$signal;
      online.unsubscribe();
      await Promise.resolve();
      const abortedWhileObserved = signal?.aborted;
      second.unsubscribe();
      await Promise.resolve();
      pendingRead.reject(signal?.reason);
      await vi.advanceTimersByTimeAsync(4_000);
      offline.unsubscribe();

      expect(offlineLookups).toBe(0);
      expect(observer.next).toHaveBeenNthCalledWith(1, {
        status: "init",
        result: undefined,
        lastUpdated: 0,
      });
      expect(getSession).toHaveBeenCalledTimes(1);
      expect(session.experimental_getState).toHaveBeenCalledTimes(3);
      expect(abortedWhileObserved).toBe(false);
      expect(signal?.aborted).toBe(true);
      expect(observer.next).toHaveBeenLastCalledWith({
        status: "error",
        result: state,
        lastUpdated: firstReadAt,
        error,
      });
    });

    it("restores the initial state for an offline subscriber after cancellation", async () => {
      const pendingRead = pDefer<weatherAgent.SessionState>();
      session.experimental_getState.mockReturnValueOnce(pendingRead.promise);
      const offline = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        { mode: "offline" },
        observer,
      );

      const online = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        {},
        mockObserver<SessionPayload>(),
      );
      await vi.advanceTimersByTimeAsync(0);
      online.unsubscribe();
      await Promise.resolve();
      const signal = session.experimental_getState.mock.lastCall?.[0]?.$signal;
      pendingRead.reject(signal?.reason);
      await vi.advanceTimersByTimeAsync(4_000);
      offline.unsubscribe();

      expect(signal?.aborted).toBe(true);
      expect(
        observer.next.mock.calls.map(([payload]) => payload.status),
      ).toEqual(["init", "loading", "init"]);
      expect(observer.error).not.toHaveBeenCalled();
      expect(session.experimental_getState).toHaveBeenCalledTimes(1);
    });

    it("shares the shortest polling interval among current online subscribers", async () => {
      const start = Date.now();
      const reads: number[] = [];
      session.experimental_getState.mockImplementation(() => {
        reads.push(Date.now() - start);
        return Promise.resolve(state);
      });

      const offline = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        { mode: "offline", pollIntervalMs: 100 },
        observer,
      );
      const slow = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        { pollIntervalMs: 4_000 },
        mockObserver<SessionPayload>(),
      );
      await vi.advanceTimersByTimeAsync(4_200);
      const fast = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        { pollIntervalMs: 500 },
        mockObserver<SessionPayload>(),
      );
      const otherFast = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        { pollIntervalMs: 500 },
        mockObserver<SessionPayload>(),
      );
      await vi.advanceTimersByTimeAsync(500);
      otherFast.unsubscribe();
      await vi.advanceTimersByTimeAsync(400);
      fast.unsubscribe();
      await vi.advanceTimersByTimeAsync(4_000);
      slow.unsubscribe();
      await vi.advanceTimersByTimeAsync(4_000);
      offline.unsubscribe();

      expect(reads).toEqual([0, 4_000, 4_500, 5_000, 9_000]);
    });

    it.each([0, -1, NaN, Infinity, 2_147_483_648])(
      "rejects pollIntervalMs of %s",
      (pollIntervalMs) => {
        const observe = () =>
          observableClient.experimental_observeAgentSessionState(
            weatherAgent,
            session,
            { pollIntervalMs },
            observer,
          );

        expect(observe).toThrow("pollIntervalMs");
        expect(session.experimental_getState).not.toHaveBeenCalled();
      },
    );

    it("resumes polling when a returning subscriber reuses a fresh live result", async () => {
      const first = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        observer,
      );
      await waitForPayload(observer, (payload) => payload.status === "loaded");
      first.unsubscribe();
      await vi.advanceTimersByTimeAsync(500);
      const returningObserver = mockObserver<SessionPayload>();

      const returning = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        returningObserver,
      );
      const cached = returningObserver.next.mock.calls[0][0];
      await waitForPayload(
        returningObserver,
        (payload) => payload.status === "loaded",
      );
      const readsOnReturn = session.experimental_getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(2_000);
      returning.unsubscribe();

      expect(cached).toMatchObject({ status: "loading", result: state });
      expect(getSession).toHaveBeenCalledTimes(1);
      expect(readsOnReturn).toBe(2);
      expect(session.experimental_getState).toHaveBeenCalledTimes(3);
    });

    it("refreshes immediately for a forced subscriber and shares subsequent polls", async () => {
      const second = mockObserver<SessionPayload>();
      const firstSub = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        {},
        observer,
      );
      await vi.advanceTimersByTimeAsync(1_000);

      const secondSub = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        { mode: "force" },
        second,
      );
      await waitForPayload(second, (payload) => payload.status === "loaded");
      const readsAfterSubscribe =
        session.experimental_getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(1_999);
      const readsBeforePoll = session.experimental_getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(1);
      firstSub.unsubscribe();
      secondSub.unsubscribe();

      expect(readsAfterSubscribe).toBe(2);
      expect(readsBeforePoll).toBe(2);
      expect(session.experimental_getState).toHaveBeenCalledTimes(3);
      expect(second.next.mock.lastCall).toEqual(observer.next.mock.lastCall);
    });

    it("shares the session and pending reads until the last subscriber leaves", async () => {
      const second = mockObserver<SessionPayload>();
      const pendingRead = pDefer<weatherAgent.SessionState>();
      session.experimental_getState
        .mockResolvedValueOnce(state)
        .mockReturnValueOnce(pendingRead.promise);

      const firstSub = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        observer,
      );
      await waitForPayload(observer, (payload) => payload.status === "loaded");
      const secondSub = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        { ...session, experimental_getState: vi.fn() },
        {},
        second,
      );
      const replay = second.next.mock.lastCall?.[0];
      await vi.advanceTimersByTimeAsync(2000);
      const refresh = observableClient.experimental_invalidateAgentSession(
        weatherAgent,
        session.id,
      );
      const settled = vi.fn();
      void refresh.then(settled);
      await vi.advanceTimersByTimeAsync(4000);
      const settledWhilePending = settled.mock.calls.length;
      const readsWhilePending = session.experimental_getState.mock.calls.length;
      firstSub.unsubscribe();
      pendingRead.resolve(state);
      await refresh;
      await vi.advanceTimersByTimeAsync(2000);
      secondSub.unsubscribe();
      await vi.advanceTimersByTimeAsync(4000);

      expect(replay).toMatchObject({ result: state, status: "loaded" });
      expect(settledWhilePending).toBe(0);
      expect(readsWhilePending).toBe(2);
      expect(session.experimental_getState).toHaveBeenCalledTimes(3);
      expect(getSession).toHaveBeenCalledTimes(1);
      expect(observer.next).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: "loading" }),
      );
      expect(second.next).toHaveBeenLastCalledWith(
        expect.objectContaining({ result: state, status: "loaded" }),
      );
    });

    it("reuses an in-flight session lookup across a same-turn unsubscribe and resubscribe", async () => {
      const pendingSession = pDefer<weatherAgent.Session>();
      getSession.mockReturnValue(pendingSession.promise);
      const second = mockObserver<SessionPayload>();

      const firstSub = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        observer,
      );
      firstSub.unsubscribe();
      const secondSub = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session.id,
        {},
        second,
      );
      pendingSession.resolve(session);
      await waitForPayload(second, (payload) => payload.status === "loaded");
      secondSub.unsubscribe();

      expect(getSession).toHaveBeenCalledTimes(1);
      expect(session.experimental_getState).toHaveBeenCalledTimes(1);
      expect(second.next).toHaveBeenLastCalledWith({
        status: "loaded",
        result: state,
        lastUpdated: expect.any(Number),
      });
    });

    it("reuses the read on an immediate remount and starts a fresh read after abort", async () => {
      const pendingRead = pDefer<weatherAgent.SessionState>();
      const completed = { ...state, status: "completed" } as const;
      session.experimental_getState
        .mockReturnValueOnce(pendingRead.promise)
        .mockResolvedValueOnce(completed);
      const first = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        {},
        observer,
      );
      await vi.advanceTimersByTimeAsync(0);
      const signal = session.experimental_getState.mock.lastCall?.[0]?.$signal;

      first.unsubscribe();
      const remount = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        {},
        mockObserver<SessionPayload>(),
      );
      await Promise.resolve();
      const abortedOnRemount = signal?.aborted;
      const readsOnRemount = session.experimental_getState.mock.calls.length;
      remount.unsubscribe();
      await Promise.resolve();
      const returningObserver = mockObserver<SessionPayload>();
      const returning = observableClient.experimental_observeAgentSessionState(
        weatherAgent,
        session,
        {},
        returningObserver,
      );
      pendingRead.resolve(state);
      await vi.advanceTimersByTimeAsync(0);
      returning.unsubscribe();

      expect(abortedOnRemount).toBe(false);
      expect(readsOnRemount).toBe(1);
      expect(signal?.aborted).toBe(true);
      expect(session.experimental_getState).toHaveBeenCalledTimes(2);
      expect(returningObserver.next).not.toHaveBeenCalledWith(
        expect.objectContaining({ result: state }),
      );
      expect(returningObserver.next).toHaveBeenLastCalledWith(
        expect.objectContaining({ result: completed, status: "loaded" }),
      );
    });

    it("ignores a late read after the query has been evicted and replaced", async () => {
      const store = new Store(client);
      const pendingRead = pDefer<weatherAgent.SessionState>();
      const replacementState = { ...state, status: "completed" } as const;
      session.experimental_getState
        .mockReturnValueOnce(pendingRead.promise)
        .mockResolvedValueOnce(replacementState);
      const options = { agentDef: weatherAgent, session };
      const original = store.agentSessions.observe(options, observer);
      const originalFetch = original.query.pendingFetch;
      const cacheKey = original.query.cacheKey;

      original.unsubscribe();
      store.queries.delete(cacheKey);
      const replacementObserver = mockObserver<SessionPayload>();
      const replacement = store.agentSessions.observe(
        options,
        replacementObserver,
      );
      await waitForPayload(
        replacementObserver,
        (payload) => payload.status === "loaded",
      );
      pendingRead.resolve(state);
      await originalFetch;
      const cached = store.getValue(replacement.query.cacheKey);
      replacement.unsubscribe();

      expect(replacement.query).not.toBe(original.query);
      expect(cached?.value?.result).toEqual(replacementState);
      expect(observer.next).toHaveBeenCalledTimes(1);
    });

    it("shares a poll with a refresh requested from its loading notification", async () => {
      let nestedRefresh: Promise<void> | undefined;
      observer.next.mockImplementation(({ status, result }) => {
        if (status === "loading" && result && !nestedRefresh) {
          nestedRefresh = observableClient.experimental_invalidateAgentSession(
            weatherAgent,
            session.id,
          );
        }
      });

      const subscription =
        observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session,
          {},
          observer,
        );
      await vi.advanceTimersByTimeAsync(2_000);
      await nestedRefresh;
      const readsAfterRefresh = session.experimental_getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(2_000);
      subscription.unsubscribe();

      expect(nestedRefresh).toBeDefined();
      expect(readsAfterRefresh).toBe(2);
      expect(session.experimental_getState).toHaveBeenCalledTimes(3);
    });
  });

  describe("read errors", () => {
    it.each([
      ["an unexpected error", new Error("Unexpected")],
      [
        "a permission error",
        new PalantirApiError("Forbidden", undefined, undefined, undefined, 403),
      ],
    ] as const)("resumes polling a live session after %s", async (_, error) => {
      session.experimental_getState
        .mockResolvedValueOnce(state)
        .mockRejectedValueOnce(error);

      const firstReadAt = Date.now();
      const subscription =
        observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session,
          {},
          observer,
        );
      await vi.advanceTimersByTimeAsync(4000);

      expect(getSession).not.toHaveBeenCalled();
      expect(observer.next).toHaveBeenCalledWith({
        status: "error",
        result: state,
        lastUpdated: firstReadAt,
        error,
      });
      expect(observer.next).toHaveBeenCalledWith({
        status: "loading",
        result: state,
        lastUpdated: firstReadAt,
        error,
      });
      expect(observer.next).toHaveBeenLastCalledWith({
        status: "loaded",
        result: state,
        lastUpdated: firstReadAt + 4000,
      });
      subscription.unsubscribe();
    });

    it("keeps polling after the initial lookup and first state read fail", async () => {
      const lookupError = new Error("Lookup failed");
      const readError = new Error("Read failed");
      getSession.mockRejectedValueOnce(lookupError);
      session.experimental_getState.mockRejectedValueOnce(readError);

      const subscription =
        observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session.id,
          {},
          observer,
        );
      await vi.advanceTimersByTimeAsync(4_000);
      subscription.unsubscribe();

      expect(getSession).toHaveBeenCalledTimes(2);
      expect(session.experimental_getState).toHaveBeenCalledTimes(2);
      for (const error of [lookupError, readError]) {
        expect(observer.next).toHaveBeenCalledWith({
          status: "error",
          result: undefined,
          lastUpdated: 0,
          error,
        });
      }
      expect(observer.next).toHaveBeenLastCalledWith({
        status: "loaded",
        result: state,
        lastUpdated: expect.any(Number),
      });
    });

    it("keeps polling stopped when a manual refresh of a completed session fails", async () => {
      const completed = { ...state, status: "completed" } as const;
      const error = new PalantirApiError(
        "Unavailable",
        undefined,
        undefined,
        undefined,
        503,
      );
      session.experimental_getState
        .mockResolvedValueOnce(completed)
        .mockRejectedValueOnce(error);

      const subscription =
        observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session.id,
          {},
          observer,
        );
      await waitForPayload(observer, (payload) => payload.status === "loaded");
      await observableClient.experimental_invalidateAgentSession(
        weatherAgent,
        session.id,
      );
      await vi.advanceTimersByTimeAsync(4000);
      subscription.unsubscribe();

      expect(session.experimental_getState).toHaveBeenCalledTimes(2);
      expect(observer.next).toHaveBeenLastCalledWith({
        status: "error",
        result: completed,
        lastUpdated: expect.any(Number),
        error,
      });
    });
  });

  describe("invalidation", () => {
    it.each(["experimental_invalidateAgentSession", "invalidateAll"] as const)(
      "%s completes its shared read after the last online subscriber leaves",
      async (method) => {
        const pendingRead = pDefer<weatherAgent.SessionState>();
        session.experimental_getState.mockReturnValueOnce(pendingRead.promise);
        const offline = observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session,
          { mode: "offline" },
          observer,
        );
        const online = observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session,
          {},
          mockObserver<SessionPayload>(),
        );
        await vi.advanceTimersByTimeAsync(0);

        const refresh =
          method === "invalidateAll"
            ? observableClient.invalidateAll()
            : observableClient.experimental_invalidateAgentSession(
                weatherAgent,
                session.id,
              );
        online.unsubscribe();
        await Promise.resolve();
        const signal =
          session.experimental_getState.mock.lastCall?.[0]?.$signal;
        pendingRead.resolve(state);
        await refresh;
        await vi.advanceTimersByTimeAsync(4_000);
        offline.unsubscribe();

        expect(signal?.aborted).toBe(false);
        expect(session.experimental_getState).toHaveBeenCalledTimes(1);
        expect(observer.next).toHaveBeenLastCalledWith({
          status: "loaded",
          result: state,
          lastUpdated: expect.any(Number),
        });
      },
    );

    it.each([
      { identity: { apiName: "otherAgent" } },
      { identity: { version: "2.0.0" } },
      { identity: {}, sessionId: "other-session" },
    ])(
      "invalidates only the matching session by key (%o)",
      async ({ identity, sessionId }) => {
        const otherAgent = { ...weatherAgent, ...identity };
        const otherState = {
          ...state,
          agentState: { data: { temperature: 29 } },
        };
        const otherSession = {
          ...session,
          id: sessionId ?? session.id,
          experimental_getState: vi.fn().mockResolvedValue(otherState),
        };
        const otherObserver = mockObserver<SessionPayload>();

        const first = observableClient.experimental_observeAgentSessionState(
          weatherAgent,
          session,
          {},
          observer,
        );
        const second = observableClient.experimental_observeAgentSessionState<
          typeof otherAgent
        >(otherAgent, otherSession, {}, otherObserver);
        await waitForPayload(
          otherObserver,
          (payload) => payload.status === "loaded",
        );
        await observableClient.experimental_invalidateAgentSession(
          otherAgent,
          otherSession.id,
        );
        first.unsubscribe();
        second.unsubscribe();

        expect(session.experimental_getState).toHaveBeenCalledTimes(1);
        expect(otherSession.experimental_getState).toHaveBeenCalledTimes(2);
        expect(observer.next).toHaveBeenLastCalledWith(
          expect.objectContaining({ result: state }),
        );
        expect(otherObserver.next).toHaveBeenLastCalledWith(
          expect.objectContaining({
            result: otherState,
          }),
        );
      },
    );

    it.each(["experimental_invalidateAgentSession", "invalidateAll"] as const)(
      "%s refreshes an unwatched cached session once",
      async (method) => {
        const refreshed = {
          ...state,
          agentState: { data: { temperature: 24 } },
        };
        session.experimental_getState
          .mockResolvedValueOnce(state)
          .mockResolvedValue(refreshed);
        const subscription =
          observableClient.experimental_observeAgentSessionState(
            weatherAgent,
            session,
            {},
            observer,
          );
        await waitForPayload(
          observer,
          (payload) => payload.status === "loaded",
        );
        subscription.unsubscribe();
        await Promise.resolve();

        if (method === "invalidateAll") {
          await observableClient.invalidateAll();
        } else {
          await observableClient.experimental_invalidateAgentSession(
            weatherAgent,
            session.id,
          );
        }
        await vi.advanceTimersByTimeAsync(4_000);
        const readsAfterInvalidation =
          session.experimental_getState.mock.calls.length;
        const returningObserver = mockObserver<SessionPayload>();
        const returning =
          observableClient.experimental_observeAgentSessionState(
            weatherAgent,
            session.id,
            {},
            returningObserver,
          );
        const cached = returningObserver.next.mock.calls[0][0];
        returning.unsubscribe();

        expect(readsAfterInvalidation).toBe(2);
        expect(cached).toMatchObject({ result: refreshed, status: "loading" });
      },
    );
  });
});
