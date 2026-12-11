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

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { usePagedPlatformQuery } from "../usePagedPlatformQuery.js";

interface Page {
  data: readonly string[];
  nextPageToken?: string;
}

interface PendingRequest {
  pageToken: string | undefined;
  resolve: (page: Page) => void;
  reject: (error: Error) => void;
}

let requests: PendingRequest[] = [];

interface Params {
  filter: string;
}

const fetchPage = vi.fn(
  (_client: unknown, _params: Params, pageToken: string | undefined) =>
    new Promise<Page>((resolve, reject) => {
      requests.push({ pageToken, resolve, reject });
    }),
);

describe("usePagedPlatformQuery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requests = [];
  });

  afterEach(cleanup);

  it("loads the first page", async () => {
    const { result } = renderPagedQuery();
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();

    await respond(0, { data: ["a", "b"], nextPageToken: "t1" });

    expect(fetchPage).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      { filter: "a" },
      undefined,
    );
    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(true);
    expect(result.current.fetchMore).toBeTypeOf("function");
  });

  it("appends the next page and keeps loaded data visible while it loads", async () => {
    const { result } = renderPagedQuery();
    await respond(0, { data: ["a"], nextPageToken: "t1" });

    act(() => {
      void result.current.fetchMore?.();
    });
    expect(request(1).pageToken).toBe("t1");
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toEqual(["a"]);

    await respond(1, { data: ["b"] });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.fetchMore).toBeUndefined();
  });

  it("returns the in-flight promise when fetchMore is called concurrently", async () => {
    const { result } = renderPagedQuery();
    await respond(0, { data: ["a"], nextPageToken: "t1" });

    const fetchMore = result.current.fetchMore;
    let first: Promise<void> | undefined;
    let second: Promise<void> | undefined;
    act(() => {
      first = fetchMore?.();
      second = fetchMore?.();
    });

    expect(second).toBe(first);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("discards loaded pages and loads the first page again on refetch", async () => {
    const { result } = renderPagedQuery();
    await respond(0, { data: ["a"], nextPageToken: "t1" });
    act(() => {
      void result.current.fetchMore?.();
    });
    await respond(1, { data: ["b"] });

    act(() => {
      result.current.refetch();
    });
    expect(request(2).pageToken).toBeUndefined();
    expect(result.current.data).toBeUndefined();
    expect(result.current.isLoading).toBe(true);

    await respond(2, { data: ["fresh"] });
    expect(result.current.data).toEqual(["fresh"]);
  });

  it("ignores a response that arrives after refetch", async () => {
    const { result } = renderPagedQuery();
    await respond(0, { data: ["a"], nextPageToken: "t1" });
    act(() => {
      void result.current.fetchMore?.();
    });
    act(() => {
      result.current.refetch();
    });

    await respond(1, { data: ["stale"] });
    expect(result.current.data).toBeUndefined();
    expect(result.current.isLoading).toBe(true);

    await respond(2, { data: ["fresh"] });
    expect(result.current.data).toEqual(["fresh"]);
  });

  it("ignores a response that arrives after params change", async () => {
    const { result, rerender } = renderHook(
      ({ filter }) =>
        usePagedPlatformQuery({
          queryName: "test",
          params: { filter },
          fetchPage,
        }),
      { initialProps: { filter: "a" } },
    );

    act(() => {
      rerender({ filter: "b" });
    });
    await respond(1, { data: ["new"] });
    await respond(0, { data: ["stale"] });

    expect(fetchPage).toHaveBeenLastCalledWith(
      expect.anything(),
      { filter: "b" },
      undefined,
    );
    expect(result.current.data).toEqual(["new"]);
  });

  it("keeps loaded pages when params are recreated with the same values", async () => {
    const { result, rerender } = renderHook(() =>
      usePagedPlatformQuery({
        queryName: "test",
        params: { filter: "a" },
        fetchPage,
      }),
    );
    await respond(0, { data: ["a"] });

    rerender();

    expect(fetchPage).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual(["a"]);
  });

  it("keeps loaded pages on a page error and lets fetchMore retry", async () => {
    const { result } = renderPagedQuery();
    await respond(0, { data: ["a"], nextPageToken: "t1" });
    act(() => {
      void result.current.fetchMore?.();
    });

    await fail(1, new Error("page 2 failed"));

    expect(result.current.error?.message).toBe("page 2 failed");
    expect(result.current.data).toEqual(["a"]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasMore).toBe(true);

    act(() => {
      void result.current.fetchMore?.();
    });
    expect(request(2).pageToken).toBe("t1");
    await respond(2, { data: ["b"] });

    expect(result.current.error).toBeUndefined();
    expect(result.current.data).toEqual(["a", "b"]);
  });

  it("makes no requests and is not loading when disabled", () => {
    const { result } = renderPagedQuery(false);

    expect(fetchPage).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeUndefined();
    expect(result.current.hasMore).toBe(false);
    expect(result.current.fetchMore).toBeUndefined();
  });

  it("loads the first page when enabled switches from false to true", async () => {
    const { result, rerender } = renderHook(
      ({ enabled }) =>
        usePagedPlatformQuery({
          queryName: "test",
          enabled,
          params: { filter: "a" },
          fetchPage,
        }),
      { initialProps: { enabled: false } },
    );
    expect(fetchPage).not.toHaveBeenCalled();

    rerender({ enabled: true });

    expect(fetchPage).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      { filter: "a" },
      undefined,
    );
    expect(result.current.isLoading).toBe(true);

    await respond(0, { data: ["a"] });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toEqual(["a"]);
  });
});

function request(index: number): PendingRequest {
  const pending = requests[index];
  if (pending == null) {
    throw new Error(`No request at index ${index}`);
  }
  return pending;
}

async function respond(index: number, page: Page): Promise<void> {
  await act(async () => {
    request(index).resolve(page);
    await Promise.resolve();
  });
}

async function fail(index: number, error: Error): Promise<void> {
  await act(async () => {
    request(index).reject(error);
    await Promise.resolve();
  });
}

function renderPagedQuery(enabled = true) {
  return renderHook(() =>
    usePagedPlatformQuery({
      queryName: "test",
      enabled,
      params: { filter: "a" },
      fetchPage,
    }),
  );
}
