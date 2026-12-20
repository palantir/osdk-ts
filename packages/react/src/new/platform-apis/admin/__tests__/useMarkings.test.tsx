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

import { createClient } from "@osdk/client";
import type { Marking } from "@osdk/foundry.admin";
import { Markings } from "@osdk/foundry.admin";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  fakeObservableClient,
  TestOsdkProvider,
} from "../../../../public/testing.js";
import { useMarkings } from "../useMarkings.js";

vi.mock("@osdk/foundry.admin", () => ({
  Markings: { list: vi.fn() },
}));

const client = createClient(
  "https://stack.palantir.com/",
  "ri.ontology.main.ontology.dummy",
  () => Promise.resolve("token"),
);

function Wrapper({ children }: React.PropsWithChildren) {
  return (
    <TestOsdkProvider client={client} observableClient={fakeObservableClient}>
      {children}
    </TestOsdkProvider>
  );
}

const FIRST: Marking = {
  id: "m1",
  categoryId: "c1",
  name: "Alpha",
  deleted: false,
  createdTime: "2026-01-01T00:00:00Z",
};
const SECOND: Marking = {
  id: "m2",
  categoryId: "c1",
  name: "Beta",
  deleted: false,
  createdTime: "2026-01-01T00:00:00Z",
};
const THIRD: Marking = {
  id: "m3",
  categoryId: "c1",
  name: "Gamma",
  deleted: false,
  createdTime: "2026-01-01T00:00:00Z",
};
const FOURTH: Marking = {
  id: "m4",
  categoryId: "c1",
  name: "Delta",
  deleted: false,
  createdTime: "2026-01-01T00:00:00Z",
};

describe("useMarkings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(Markings.list).mockResolvedValue({ data: [] });
  });

  afterEach(cleanup);

  it("leaves markings unfiltered by default", async () => {
    const { result } = renderHook(() => useMarkings(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(Markings.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
    });
  });

  it.each(["CBAC", "MANDATORY"] as const)(
    "requests %s markings while preserving includeDeleted",
    async (markingType) => {
      const { result } = renderHook(
        () => useMarkings({ markingType, includeDeleted: false }),
        { wrapper: Wrapper },
      );

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      expect(Markings.list).toHaveBeenLastCalledWith(client, {
        includeDeleted: false,
        markingType,
      });
    },
  );
  it("returns only the first page to callers that do not page", async () => {
    vi.mocked(Markings.list).mockResolvedValue({
      data: [FIRST],
      nextPageToken: "t1",
    });
    const { result } = renderHook(() => useMarkings(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.markings).toEqual([FIRST]));
    expect(Markings.list).toHaveBeenCalledOnce();
    expect(result.current.hasMore).toBe(true);
  });

  it("sends pageSize and the next pageToken, appending each page", async () => {
    vi.mocked(Markings.list)
      .mockResolvedValueOnce({ data: [FIRST], nextPageToken: "t1" })
      .mockResolvedValueOnce({ data: [SECOND] });
    const { result } = renderHook(() => useMarkings({ pageSize: 1 }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.markings).toEqual([FIRST]));
    expect(Markings.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
      pageSize: 1,
    });

    await act(async () => {
      await result.current.fetchMore?.();
    });

    expect(Markings.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
      pageSize: 1,
      pageToken: "t1",
    });
    expect(result.current.markings).toEqual([FIRST, SECOND]);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.fetchMore).toBeUndefined();
  });

  it("loads pagesPerFetch pages per load, stopping at the last page", async () => {
    servePages([[FIRST], [SECOND], [THIRD]]);
    const { result } = renderHook(() => useMarkings({ pagesPerFetch: 2 }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.markings).toEqual([FIRST, SECOND]);
    expect(result.current.hasMore).toBe(true);

    await act(async () => {
      await result.current.fetchMore?.();
    });

    expect(result.current.markings).toEqual([FIRST, SECOND, THIRD]);
    expect(result.current.hasMore).toBe(false);
    expect(requestedPageTokens()).toEqual([undefined, "1", "2"]);
  });

  it("keeps earlier loads when a page fails, and retries that load from its first page", async () => {
    servePages([[FIRST], [SECOND], [THIRD], [FOURTH]], { failOnceAtPage: 3 });
    const { result } = renderHook(() => useMarkings({ pagesPerFetch: 2 }), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.fetchMore?.();
    });
    expect(result.current.error?.message).toBe("page 3 failed");
    expect(result.current.markings).toEqual([FIRST, SECOND]);

    await act(async () => {
      await result.current.fetchMore?.();
    });
    expect(result.current.error).toBeUndefined();
    expect(result.current.markings).toEqual([FIRST, SECOND, THIRD, FOURTH]);
    expect(requestedPageTokens()).toEqual([undefined, "1", "2", "3", "2", "3"]);
  });
});

/**
 * Serves `pages` from `Markings.list`, using each page's index as its token.
 * The page at `failOnceAtPage` fails on its first request.
 */
function servePages(
  pages: ReadonlyArray<readonly Marking[]>,
  { failOnceAtPage }: { failOnceAtPage?: number } = {},
): void {
  let hasFailed = false;
  vi.mocked(Markings.list).mockImplementation((_client, params) => {
    const pageIndex = Number(params?.pageToken ?? 0);
    if (pageIndex === failOnceAtPage && !hasFailed) {
      hasFailed = true;
      return Promise.reject(new Error(`page ${pageIndex} failed`));
    }
    const nextPageIndex = pageIndex + 1;
    return Promise.resolve({
      data: [...(pages[pageIndex] ?? [])],
      nextPageToken:
        nextPageIndex < pages.length ? String(nextPageIndex) : undefined,
    });
  });
}

function requestedPageTokens(): Array<string | undefined> {
  return vi
    .mocked(Markings.list)
    .mock.calls.map(([, params]) => params?.pageToken);
}
