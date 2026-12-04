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

import type { Client } from "@osdk/client";
import { weatherAgent } from "@osdk/client.test.ontology";
import type { ObservableClient } from "@osdk/client/observable";
import { act, cleanup, renderHook } from "@testing-library/react";
import React from "react";
import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  type Mock,
  vi,
} from "vitest";

import { useExperimentalAgentSessionState } from "../../public/experimental/agents.js";
import { OsdkContext } from "../OsdkContext.js";

function fixture() {
  const unsubscribes: Mock<() => void>[] = [];
  const observe = vi
    .fn<ObservableClient["experimental_observeAgentSessionState"]>()
    .mockImplementation(() => {
      const unsubscribe = vi.fn<() => void>();
      unsubscribes.push(unsubscribe);
      return { unsubscribe };
    });
  const invalidate = vi
    .fn<ObservableClient["experimental_invalidateAgentSession"]>()
    .mockResolvedValue(undefined);
  const observableClient: Partial<ObservableClient> = {
    experimental_observeAgentSessionState: observe,
    experimental_invalidateAgentSession: invalidate,
  };

  function Wrapper({ children }: React.PropsWithChildren) {
    return (
      <OsdkContext.Provider
        value={{
          client: {} as Client,
          observableClient: observableClient as ObservableClient,
          devtoolsEnabled: false,
        }}
      >
        {children}
      </OsdkContext.Provider>
    );
  }
  return { observe, invalidate, unsubscribes, wrapper: Wrapper };
}

function sessionData(id: string, city: string, temperature: number) {
  const sessionState: weatherAgent.SessionState = {
    arguments: { city },
    status: "live",
    agentState: { data: { temperature } },
    contextItems: {},
    contextItemOrder: [],
  };
  const session: weatherAgent.Session = {
    id,
    experimental_getState: vi.fn().mockResolvedValue(sessionState),
    experimental_sendEvent: vi.fn(),
  };
  return { session, sessionState };
}

describe("useExperimentalAgentSessionState", () => {
  afterEach(cleanup);

  it("subscribes to the selected session and refetches it by ID", async () => {
    const { observe, invalidate, unsubscribes, wrapper } = fixture();
    const london = sessionData("first", "London", 12);
    const paris = sessionData("second", "Paris", 24);

    const { result, rerender, unmount } = renderHook(
      ({ id }) => useExperimentalAgentSessionState(weatherAgent, id),
      { initialProps: { id: london.session.id }, wrapper },
    );
    act(() =>
      observe.mock.calls[0][3].next({
        status: "loaded",
        result: london.sessionState,
        lastUpdated: 1000,
      }),
    );
    const first = result.current.data;
    rerender({ id: paris.session.id });
    const whileSwitching = result.current.data;
    const [unsubscribeLondon, unsubscribeParis] = unsubscribes;
    expect(unsubscribeLondon).toHaveBeenCalledTimes(1);
    expect(unsubscribeParis).not.toHaveBeenCalled();

    act(() =>
      observe.mock.calls[1][3].next({
        status: "loaded",
        result: paris.sessionState,
        lastUpdated: 2000,
      }),
    );
    await act(() => result.current.refetch());

    expectTypeOf(first).toEqualTypeOf<weatherAgent.SessionState | undefined>();
    expect(first).toBe(london.sessionState);
    expect(whileSwitching).toBeUndefined();
    expect(result.current.data).toBe(paris.sessionState);
    expect(result.current.lastUpdated).toBe(2000);
    expect(observe.mock.calls.map(([agent, id]) => [agent, id])).toEqual([
      [weatherAgent, london.session.id],
      [weatherAgent, paris.session.id],
    ]);
    expect(invalidate).toHaveBeenCalledExactlyOnceWith(
      weatherAgent,
      paris.session.id,
    );

    unmount();

    expect(unsubscribeLondon).toHaveBeenCalledTimes(1);
    expect(unsubscribeParis).toHaveBeenCalledTimes(1);
  });

  it("resubscribes when the polling interval changes", () => {
    const { observe, unsubscribes, wrapper } = fixture();
    const { rerender } = renderHook(
      ({ pollIntervalMs }) =>
        useExperimentalAgentSessionState(weatherAgent, "session", {
          pollIntervalMs,
        }),
      { initialProps: { pollIntervalMs: 500 }, wrapper },
    );

    rerender({ pollIntervalMs: 5_000 });

    expect(observe.mock.calls.map((call) => call[2])).toEqual([
      { pollIntervalMs: 500 },
      { pollIntervalMs: 5_000 },
    ]);
    const [unsubscribeFast, unsubscribeSlow] = unsubscribes;
    expect(unsubscribeFast).toHaveBeenCalledTimes(1);
    expect(unsubscribeSlow).not.toHaveBeenCalled();
  });

  it("keeps previous data and the retry error visible during a background read", async () => {
    const { observe, invalidate, wrapper } = fixture();
    const { session, sessionState: data } = sessionData(
      "session",
      "London",
      12,
    );
    const error = new Error("Unavailable");

    const { result } = renderHook(
      () => useExperimentalAgentSessionState(weatherAgent, session),
      { wrapper },
    );
    const observer = observe.mock.calls[0][3];
    act(() =>
      observer.next({ status: "loading", result: undefined, lastUpdated: 0 }),
    );
    const initialRead = result.current;
    act(() =>
      observer.next({ status: "loaded", result: data, lastUpdated: 1000 }),
    );
    act(() =>
      observer.next({
        status: "error",
        error,
        result: data,
        lastUpdated: 1000,
      }),
    );
    const failed = result.current;
    act(() =>
      observer.next({
        status: "loading",
        error,
        result: data,
        lastUpdated: 1000,
      }),
    );
    const reloading = result.current;
    act(() =>
      observer.next({ status: "loaded", result: data, lastUpdated: 1000 }),
    );

    await act(() => result.current.refetch());

    expect(invalidate).toHaveBeenCalledExactlyOnceWith(
      weatherAgent,
      session.id,
    );
    expect(observe.mock.calls[0][1]).toBe(session);
    expect(initialRead).toMatchObject({
      data: undefined,
      isLoading: true,
      isValidating: true,
    });
    expect(failed).toMatchObject({
      data,
      error,
      isLoading: false,
      isValidating: false,
    });
    expect(reloading).toMatchObject({
      data,
      error,
      isLoading: false,
      isValidating: true,
    });
    expect(result.current).toMatchObject({
      data,
      error: undefined,
      isLoading: false,
      isValidating: false,
    });
  });

  it("starts observing when enabled and unsubscribes when disabled", () => {
    const { observe, invalidate, unsubscribes, wrapper } = fixture();

    const { result, rerender } = renderHook(
      ({ enabled }) =>
        useExperimentalAgentSessionState(weatherAgent, "session", { enabled }),
      { initialProps: { enabled: false }, wrapper },
    );
    const disabled = result.current;
    const initialSubscriptions = observe.mock.calls.length;
    rerender({ enabled: true });
    const { sessionState } = sessionData("session", "London", 12);
    act(() =>
      observe.mock.calls[0][3].next({
        status: "loaded",
        result: sessionState,
        lastUpdated: 1000,
      }),
    );
    const loaded = result.current;
    rerender({ enabled: false });

    expect(initialSubscriptions).toBe(0);
    expect(disabled).toMatchObject({
      data: undefined,
      lastUpdated: 0,
      isLoading: false,
      isValidating: false,
      error: undefined,
    });
    expect(observe).toHaveBeenCalledTimes(1);
    expect(loaded).toMatchObject({ data: sessionState, lastUpdated: 1000 });
    expect(result.current).toMatchObject({
      data: undefined,
      lastUpdated: 0,
      isLoading: false,
      isValidating: false,
      error: undefined,
    });
    expect(unsubscribes[0]).toHaveBeenCalledTimes(1);
    expect(invalidate).not.toHaveBeenCalled();
  });
});
