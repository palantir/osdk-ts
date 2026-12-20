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
import type { MarkingCategory } from "@osdk/foundry.admin";
import { MarkingCategories } from "@osdk/foundry.admin";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  fakeObservableClient,
  TestOsdkProvider,
} from "../../../../public/testing.js";
import { useMarkingCategories } from "../useMarkingCategories.js";

vi.mock("@osdk/foundry.admin", () => ({
  MarkingCategories: { list: vi.fn() },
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

const FIRST: MarkingCategory = {
  id: "c1",
  name: "Clearance",
  description: "",
  categoryType: "CONJUNCTIVE",
  markingType: "CBAC",
  markings: [],
  deleted: false,
  createdTime: "2026-01-01T00:00:00Z",
};
const SECOND: MarkingCategory = {
  id: "c2",
  name: "Compartments",
  description: "",
  categoryType: "DISJUNCTIVE",
  markingType: "CBAC",
  markings: [],
  deleted: false,
  createdTime: "2026-01-01T00:00:00Z",
};

describe("useMarkingCategories", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(MarkingCategories.list).mockResolvedValue({ data: [] });
  });

  afterEach(cleanup);

  it("leaves categories unfiltered by default", async () => {
    const { result } = renderHook(() => useMarkingCategories(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(MarkingCategories.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
    });
    expect(result.current.categories).toEqual([]);
  });

  it.each(["CBAC", "MANDATORY"] as const)(
    "requests %s categories",
    async (markingType) => {
      const { result } = renderHook(
        () => useMarkingCategories({ markingType, includeDeleted: false }),
        { wrapper: Wrapper },
      );

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      expect(MarkingCategories.list).toHaveBeenLastCalledWith(client, {
        includeDeleted: false,
        markingType,
      });
    },
  );
  it("returns only the first page to callers that do not page", async () => {
    vi.mocked(MarkingCategories.list).mockResolvedValue({
      data: [FIRST],
      nextPageToken: "t1",
    });
    const { result } = renderHook(() => useMarkingCategories(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.categories).toEqual([FIRST]));
    expect(MarkingCategories.list).toHaveBeenCalledOnce();
    expect(result.current.hasMore).toBe(true);
  });

  it("sends pageSize and the next pageToken, appending each page", async () => {
    vi.mocked(MarkingCategories.list)
      .mockResolvedValueOnce({ data: [FIRST], nextPageToken: "t1" })
      .mockResolvedValueOnce({ data: [SECOND] });
    const { result } = renderHook(() => useMarkingCategories({ pageSize: 1 }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.categories).toEqual([FIRST]));
    expect(MarkingCategories.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
      pageSize: 1,
    });

    await act(async () => {
      await result.current.fetchMore?.();
    });

    expect(MarkingCategories.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
      pageSize: 1,
      pageToken: "t1",
    });
    expect(result.current.categories).toEqual([FIRST, SECOND]);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.fetchMore).toBeUndefined();
  });

  it("loads pagesPerFetch pages on the first load", async () => {
    vi.mocked(MarkingCategories.list)
      .mockResolvedValueOnce({ data: [FIRST], nextPageToken: "t1" })
      .mockResolvedValueOnce({ data: [SECOND] });
    const { result } = renderHook(
      () => useMarkingCategories({ pagesPerFetch: 2 }),
      { wrapper: Wrapper },
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.categories).toEqual([FIRST, SECOND]);
    expect(result.current.hasMore).toBe(false);
    expect(MarkingCategories.list).toHaveBeenLastCalledWith(client, {
      includeDeleted: true,
      pageToken: "t1",
    });
  });
});
