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

import type { ObjectTypeDefinition } from "@osdk/api";
import type { EditHistoryEntry, GetEditsHistoryPage } from "@osdk/api/unstable";
import type { Client } from "@osdk/client";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  fakeObservableClient,
  TestOsdkProvider,
} from "../../public/testing.js";
import { useObjectEditHistory } from "../useObjectEditHistory.js";

const Employee = {
  type: "object",
  apiName: "Employee",
} as const satisfies ObjectTypeDefinition;

function entry(id: string): EditHistoryEntry {
  return {
    operationId: id,
    actionTypeRid: "ri.actions.main.action-type.edit",
    userId: "user-1",
    timestamp: "2026-12-14T15:42:00Z",
    edit: { type: "deleteEdit", previousProperties: {} },
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const getEditsHistory =
  vi.fn<
    (
      objectType: ObjectTypeDefinition,
      primaryKey: unknown,
      options: { pageSize?: number; pageToken?: string },
    ) => Promise<GetEditsHistoryPage>
  >();
const client = (() => ({ getEditsHistory })) as unknown as Client;

function Wrapper({ children }: React.PropsWithChildren) {
  return (
    <TestOsdkProvider client={client} observableClient={fakeObservableClient}>
      {children}
    </TestOsdkProvider>
  );
}

describe("useObjectEditHistory", () => {
  beforeEach(() => {
    getEditsHistory.mockReset();
  });

  afterEach(cleanup);

  it("loads the first page for the object", async () => {
    getEditsHistory.mockResolvedValue({
      data: [entry("a")],
      nextPageToken: "next",
    });

    const { result } = renderHook(
      () => useObjectEditHistory(Employee, 1, { pageSize: 5 }),
      { wrapper: Wrapper },
    );

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(getEditsHistory).toHaveBeenCalledWith(Employee, 1, {
      pageSize: 5,
      pageToken: undefined,
    });
    expect(result.current.edits).toEqual([entry("a")]);
    expect(result.current.hasNextPage).toBe(true);
    expect(result.current.error).toBeUndefined();
  });

  it("appends the next page and stops at the last one", async () => {
    getEditsHistory
      .mockResolvedValueOnce({ data: [entry("a")], nextPageToken: "next" })
      .mockResolvedValueOnce({ data: [entry("b")] });

    const { result } = renderHook(() => useObjectEditHistory(Employee, 1), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => result.current.fetchNextPage());
    expect(result.current.isFetchingNextPage).toBe(true);
    await waitFor(() => expect(result.current.isFetchingNextPage).toBe(false));

    expect(getEditsHistory).toHaveBeenLastCalledWith(Employee, 1, {
      pageSize: undefined,
      pageToken: "next",
    });
    expect(result.current.edits.map((e) => e.operationId)).toEqual(["a", "b"]);
    expect(result.current.hasNextPage).toBe(false);

    act(() => result.current.fetchNextPage());
    expect(getEditsHistory).toHaveBeenCalledTimes(2);
  });

  it("reports a first-page failure", async () => {
    getEditsHistory.mockRejectedValue(new Error("Forbidden"));

    const { result } = renderHook(() => useObjectEditHistory(Employee, 1), {
      wrapper: Wrapper,
    });

    await waitFor(() =>
      expect(result.current.error?.message).toBe("Forbidden"),
    );
    expect(result.current.isLoading).toBe(false);
    expect(result.current.edits).toEqual([]);
  });

  it("keeps loaded edits when the next page fails, then retries", async () => {
    getEditsHistory
      .mockResolvedValueOnce({ data: [entry("a")], nextPageToken: "next" })
      .mockRejectedValueOnce(new Error("Timeout"))
      .mockResolvedValueOnce({ data: [entry("b")] });

    const { result } = renderHook(() => useObjectEditHistory(Employee, 1), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => result.current.fetchNextPage());
    await waitFor(() =>
      expect(result.current.fetchNextPageError?.message).toBe("Timeout"),
    );
    expect(result.current.edits.map((e) => e.operationId)).toEqual(["a"]);
    expect(result.current.error).toBeUndefined();

    act(() => result.current.fetchNextPage());
    await waitFor(() => expect(result.current.edits).toHaveLength(2));
    expect(result.current.fetchNextPageError).toBeUndefined();
  });

  it("keeps showing loaded edits while refetching", async () => {
    const reloaded = deferred<GetEditsHistoryPage>();
    getEditsHistory
      .mockResolvedValueOnce({ data: [entry("a")], nextPageToken: "next" })
      .mockReturnValueOnce(reloaded.promise);

    const { result } = renderHook(() => useObjectEditHistory(Employee, 1), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => result.current.refetch());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.edits.map((e) => e.operationId)).toEqual(["a"]);

    await act(async () => {
      reloaded.resolve({ data: [entry("new"), entry("a")] });
      await reloaded.promise;
    });
    expect(result.current.edits.map((e) => e.operationId)).toEqual([
      "new",
      "a",
    ]);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("starts over for a different object and ignores the old response", async () => {
    const first = deferred<GetEditsHistoryPage>();
    getEditsHistory
      .mockReturnValueOnce(first.promise)
      .mockResolvedValueOnce({ data: [entry("for-2")] });

    const { result, rerender } = renderHook(
      ({ primaryKey }) => useObjectEditHistory(Employee, primaryKey),
      { wrapper: Wrapper, initialProps: { primaryKey: 1 } },
    );

    rerender({ primaryKey: 2 });
    await waitFor(() => expect(result.current.edits).toHaveLength(1));

    await act(async () => {
      first.resolve({ data: [entry("for-1")] });
      await first.promise;
    });
    expect(result.current.edits.map((e) => e.operationId)).toEqual(["for-2"]);
  });

  it("reports loading on the first render, before the request starts", () => {
    getEditsHistory.mockReturnValue(new Promise(() => {}));
    const states: boolean[] = [];

    renderHook(
      () => {
        const history = useObjectEditHistory(Employee, 1);
        states.push(history.isLoading);
        return history;
      },
      { wrapper: Wrapper },
    );

    expect(states[0]).toBe(true);
  });

  it("fetches nothing when disabled", () => {
    const { result } = renderHook(
      () => useObjectEditHistory(Employee, 1, { enabled: false }),
      { wrapper: Wrapper },
    );

    expect(getEditsHistory).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.edits).toEqual([]);
  });
});
