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

import {
  useCbacBanner,
  useCbacMarkingRestrictions,
  useMarkingCategories,
  useMarkings,
} from "@osdk/react/platform-apis";
import { act, renderHook } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CbacBannerData } from "../types.js";
import { useCbacPickerState } from "../useCbacPickerState.js";

vi.mock("@osdk/react/platform-apis", () => ({
  useCbacBanner: vi.fn(),
  useCbacMarkingRestrictions: vi.fn(),
  useMarkingCategories: vi.fn(),
  useMarkings: vi.fn(),
}));

type Slot = "categories" | "markings" | "banner" | "restrictions";

interface RestrictionsShape {
  disallowedMarkings: string[];
  impliedMarkings: string[];
  requiredMarkings: string[][];
  userSatisfiesMarkings: boolean;
  isValid: boolean;
}

interface HookConfig {
  categories?: ReadonlyArray<{
    id: string;
    name: string;
    description: string;
    categoryType: "CONJUNCTIVE" | "DISJUNCTIVE";
    markingType: "MANDATORY" | "CBAC";
    priority?: string;
  }>;
  markings?: ReadonlyArray<{
    id: string;
    categoryId: string;
    name: string;
    priority?: string;
    prominence?: "COMMON" | "UNCOMMON";
  }>;
  banner?: CbacBannerData;
  restrictions?: RestrictionsShape;
  loading?: Partial<Record<Slot, boolean>>;
  errors?: Partial<Record<Slot, Error>>;
  refetch?: Partial<Record<Slot, () => void>>;
}

function setHooks(config: HookConfig = {}): void {
  vi.mocked(useMarkingCategories).mockReturnValue({
    categories: config.categories,
    isLoading: config.loading?.categories ?? false,
    error: config.errors?.categories,
    refetch: config.refetch?.categories ?? vi.fn(),
    hasMore: false,
    fetchMore: undefined,
  } as unknown as ReturnType<typeof useMarkingCategories>);
  vi.mocked(useMarkings).mockReturnValue({
    markings: config.markings,
    isLoading: config.loading?.markings ?? false,
    error: config.errors?.markings,
    refetch: config.refetch?.markings ?? vi.fn(),
    hasMore: false,
    fetchMore: undefined,
  } as unknown as ReturnType<typeof useMarkings>);
  vi.mocked(useCbacBanner).mockReturnValue({
    banner: config.banner,
    isLoading: config.loading?.banner ?? false,
    error: config.errors?.banner,
    refetch: config.refetch?.banner ?? vi.fn(),
  } as unknown as ReturnType<typeof useCbacBanner>);
  vi.mocked(useCbacMarkingRestrictions).mockReturnValue({
    restrictions: config.restrictions,
    isLoading: config.loading?.restrictions ?? false,
    error: config.errors?.restrictions,
    refetch: config.refetch?.restrictions ?? vi.fn(),
  } as unknown as ReturnType<typeof useCbacMarkingRestrictions>);
}

type FullMarking = NonNullable<
  ReturnType<typeof useMarkings>["markings"]
>[number];
type FullCategory = NonNullable<
  ReturnType<typeof useMarkingCategories>["categories"]
>[number];

const CREATED_TIME = "2026-01-01T00:00:00Z";

function fullCategory(id: string, name: string): FullCategory {
  return {
    id,
    name,
    description: "",
    categoryType: "CONJUNCTIVE",
    markingType: "CBAC",
    markings: [],
    deleted: false,
    createdTime: CREATED_TIME,
  };
}

function fullMarking(
  id: string,
  categoryId: string,
  name: string,
): FullMarking {
  return { id, categoryId, name, deleted: false, createdTime: CREATED_TIME };
}

let pendingPages: Array<() => void> = [];

async function resolveNextPage(): Promise<void> {
  await act(async () => {
    pendingPages.shift()?.();
    await Promise.resolve();
  });
}

async function resolvePages(count: number): Promise<void> {
  for (let i = 0; i < count; i++) {
    await resolveNextPage();
  }
}

/** Builds `count` full pages of 100 markings each in category `c1`. */
function buildMarkingPages(count: number): FullMarking[][] {
  return Array.from({ length: count }, (_page, page) =>
    Array.from({ length: 100 }, (_item, i) =>
      fullMarking(`m-${page}-${i}`, "c1", `Marking ${page}-${i}`),
    ),
  );
}

/** Builds `count` full pages of 100 categories each. */
function buildCategoryPages(count: number): FullCategory[][] {
  return Array.from({ length: count }, (_page, page) =>
    Array.from({ length: 100 }, (_item, i) =>
      fullCategory(`c-${page}-${i}`, `Category ${page}-${i}`),
    ),
  );
}

/**
 * Serves one page per `fetchMore`, held until `resolveNextPage` is called.
 * The page at `failingPageIndex` fails once, then succeeds on retry.
 */
function useFakePagedList<T>(
  pages: ReadonlyArray<readonly T[]>,
  failingPageIndex?: number,
) {
  const [loadedPages, setLoadedPages] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | undefined>();
  const [hasFailed, setHasFailed] = React.useState(false);
  const hasMore = loadedPages < pages.length;
  const fetchMore = (): Promise<void> => {
    setIsLoading(true);
    return new Promise((resolve) => {
      pendingPages.push(() => {
        setIsLoading(false);
        if (loadedPages === failingPageIndex && !hasFailed) {
          setHasFailed(true);
          setError(new Error(`page ${loadedPages + 1} failed`));
        } else {
          setError(undefined);
          setLoadedPages(loadedPages + 1);
        }
        resolve();
      });
    });
  };
  return {
    data: pages.slice(0, loadedPages).flat(),
    isLoading,
    error,
    hasMore,
    fetchMore: hasMore ? fetchMore : undefined,
    refetch: vi.fn(),
  };
}

function setPagedLists(
  categoryPages: ReadonlyArray<readonly FullCategory[]>,
  markingPages: ReadonlyArray<readonly FullMarking[]>,
  failingMarkingPageIndex?: number,
): void {
  vi.mocked(useMarkingCategories).mockImplementation(() => {
    const { data, ...rest } = useFakePagedList(categoryPages);
    return { categories: data, ...rest };
  });
  vi.mocked(useMarkings).mockImplementation(() => {
    const { data, ...rest } = useFakePagedList(
      markingPages,
      failingMarkingPageIndex,
    );
    return { markings: data, ...rest };
  });
}

const CATEGORIES = [
  {
    id: "c1",
    name: "Clearance",
    description: "",
    categoryType: "CONJUNCTIVE" as const,
    markingType: "CBAC" as const,
  },
];
const MARKINGS = [
  { id: "m1", categoryId: "c1", name: "Alpha" },
  { id: "m2", categoryId: "c1", name: "Beta" },
];

describe("useCbacPickerState", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setHooks();
  });

  describe("category ordering", () => {
    it("sorts unsorted hook data by category priority and marking prominence and priority", () => {
      setHooks({
        categories: [
          { ...CATEGORIES[0], id: "missing" },
          { ...CATEGORIES[0], id: "low", priority: "2" },
          { ...CATEGORIES[0], id: "high", priority: "10" },
        ],
        markings: [
          { id: "missing", categoryId: "missing", name: "Missing" },
          { id: "low", categoryId: "low", name: "Low" },
          {
            id: "unspecified",
            categoryId: "high",
            name: "Unspecified",
            priority: "100",
          },
          {
            id: "uncommon",
            categoryId: "high",
            name: "Uncommon",
            priority: "50",
            prominence: "UNCOMMON",
          },
          {
            id: "common-low",
            categoryId: "high",
            name: "Common low",
            priority: "2",
            prominence: "COMMON",
          },
          {
            id: "common-high",
            categoryId: "high",
            name: "Common high",
            priority: "10",
            prominence: "COMMON",
          },
        ],
      });

      const { result } = renderHook(() => useCbacPickerState([]));

      expect(
        result.current.categoryGroups.map(({ category, markings }) => ({
          categoryId: category.id,
          markingIds: markings.map((marking) => marking.id),
        })),
      ).toEqual([
        {
          categoryId: "high",
          markingIds: ["common-high", "common-low", "uncommon", "unspecified"],
        },
        { categoryId: "low", markingIds: ["low"] },
        { categoryId: "missing", markingIds: ["missing"] },
      ]);
    });
  });

  describe("CBAC type filtering", () => {
    it("requests only CBAC markings and categories without options", () => {
      renderHook(() => useCbacPickerState([]));

      expect(useMarkingCategories).toHaveBeenLastCalledWith({
        markingType: "CBAC",
        pageSize: 100,
      });
      expect(useMarkings).toHaveBeenLastCalledWith({
        markingType: "CBAC",
        pageSize: 100,
      });
    });

    it.each([undefined, false, true])(
      "preserves includeDeleted=%s alongside the CBAC filter",
      (includeDeleted) => {
        renderHook(() => useCbacPickerState([], { includeDeleted }));

        expect(useMarkingCategories).toHaveBeenLastCalledWith({
          includeDeleted,
          markingType: "CBAC",
          pageSize: 100,
        });
        expect(useMarkings).toHaveBeenLastCalledWith({
          includeDeleted,
          markingType: "CBAC",
          pageSize: 100,
        });
      },
    );
  });

  it("uses permissive defaults when restrictions have not loaded", () => {
    const { result } = renderHook(() => useCbacPickerState(["m1"]));
    expect(result.current.isValid).toBe(true);
    expect(result.current.userSatisfiesMarkings).toBe(true);
    expect(result.current.disallowedMarkingIds).toEqual([]);
    expect(result.current.requiredMarkingGroups).toEqual([]);
  });

  it("passes a single hook error straight through", () => {
    setHooks({ errors: { categories: new Error("boom") } });
    const { result } = renderHook(() => useCbacPickerState([]));
    expect(result.current.error?.message).toBe("boom");
    expect(result.current.error).not.toBeInstanceOf(AggregateError);
  });

  it("combines multiple hook errors into an AggregateError", () => {
    setHooks({
      errors: { categories: new Error("A"), markings: new Error("B") },
    });
    const { result } = renderHook(() => useCbacPickerState([]));
    const error = result.current.error;
    expect(error).toBeInstanceOf(AggregateError);
    expect((error as AggregateError).errors).toHaveLength(2);
  });

  it("reports loading when any underlying query is loading", () => {
    setHooks({ loading: { banner: true } });
    const { result } = renderHook(() => useCbacPickerState([]));
    expect(result.current.isLoading).toBe(true);
  });

  it("retains the last banner while a new one is being fetched", () => {
    const banner: CbacBannerData = {
      classificationString: "SECRET",
      textColor: "#000000",
      backgroundColors: ["#123456"],
      markingIds: ["m1"],
    };
    setHooks({ banner });
    const { result, rerender } = renderHook(() => useCbacPickerState(["m1"]));
    expect(result.current.banner).toBe(banner);

    // The next fetch is in flight and returns no banner yet.
    setHooks({ banner: undefined });
    rerender();
    expect(result.current.banner).toBe(banner);
  });

  it("refetches every underlying query on retry", () => {
    const refetch = {
      categories: vi.fn(),
      markings: vi.fn(),
      banner: vi.fn(),
      restrictions: vi.fn(),
    };
    setHooks({ refetch });
    const { result } = renderHook(() => useCbacPickerState([]));
    result.current.retry();
    expect(refetch.categories).toHaveBeenCalledOnce();
    expect(refetch.markings).toHaveBeenCalledOnce();
    expect(refetch.banner).toHaveBeenCalledOnce();
    expect(refetch.restrictions).toHaveBeenCalledOnce();
  });

  it("derives marking states and resolves required-group names from restrictions", () => {
    setHooks({
      categories: CATEGORIES,
      markings: MARKINGS,
      restrictions: {
        disallowedMarkings: [],
        impliedMarkings: ["m2"],
        requiredMarkings: [["m1"]],
        userSatisfiesMarkings: true,
        isValid: false,
      },
    });
    const { result } = renderHook(() => useCbacPickerState(["m1"]));

    expect(result.current.markingStates.get("m1")).toBe("SELECTED");
    expect(result.current.markingStates.get("m2")).toBe("IMPLIED");
    expect(result.current.isValid).toBe(false);
    expect(result.current.requiredMarkingGroups).toEqual([
      { markingNames: ["Alpha"] },
    ]);
  });
  describe("paging", () => {
    const clearance = fullCategory("c1", "Clearance");
    const compartments = fullCategory("c2", "Compartments");
    const alpha = fullMarking("m1", "c1", "Alpha");
    const beta = fullMarking("m2", "c1", "Beta");
    const gamma = fullMarking("m3", "c2", "Gamma");

    beforeEach(() => {
      pendingPages = [];
    });

    it("shows a marking from page 2 under its category", async () => {
      setPagedLists([[clearance]], [[alpha], [beta]]);
      const { result } = renderHook(() => useCbacPickerState([]));

      await resolveNextPage();

      expect(result.current.categoryGroups).toEqual([
        { category: clearance, markings: [alpha, beta] },
      ]);
    });

    it("shows a category from page 2", async () => {
      setPagedLists([[clearance], [compartments]], [[alpha, gamma]]);
      const { result } = renderHook(() => useCbacPickerState([]));

      await resolveNextPage();

      expect(result.current.categoryGroups).toEqual([
        { category: clearance, markings: [alpha] },
        { category: compartments, markings: [gamma] },
      ]);
    });

    it("reports loading until the last page arrives", async () => {
      setPagedLists([[clearance]], [[alpha], [beta], [gamma]]);
      const { result } = renderHook(() => useCbacPickerState([]));
      expect(result.current.isLoading).toBe(true);

      await resolveNextPage();
      expect(result.current.isLoading).toBe(true);

      await resolveNextPage();
      expect(result.current.isLoading).toBe(false);
    });

    it("surfaces an error on page 2 and keeps the first page", async () => {
      setPagedLists([[clearance]], [[alpha], [beta]], 1);
      const { result } = renderHook(() => useCbacPickerState([]));

      await resolveNextPage();

      expect(result.current.error?.message).toBe("page 2 failed");
      expect(result.current.isLoading).toBe(false);
      expect(result.current.categoryGroups).toEqual([
        { category: clearance, markings: [alpha] },
      ]);
      expect(pendingPages).toHaveLength(0);
    });
    it("stops auto-loading after 5 pages and reports more markings", async () => {
      setPagedLists([[clearance]], buildMarkingPages(7));
      const { result } = renderHook(() => useCbacPickerState([]));

      await resolvePages(4);

      expect(pendingPages).toHaveLength(0);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.hasMoreMarkings).toBe(true);
      expect(result.current.hasMoreCategories).toBe(false);
      expect(result.current.categoryGroups[0]?.markings).toHaveLength(500);
    });

    it("loads up to 5 more pages on loadMore, reporting isLoadingMore", async () => {
      setPagedLists([[clearance]], buildMarkingPages(12));
      const { result } = renderHook(() => useCbacPickerState([]));
      await resolvePages(4);

      act(() => {
        result.current.loadMore();
      });
      expect(result.current.isLoadingMore).toBe(true);
      expect(result.current.isLoading).toBe(false);

      await resolvePages(5);

      expect(pendingPages).toHaveLength(0);
      expect(result.current.isLoadingMore).toBe(false);
      expect(result.current.hasMoreMarkings).toBe(true);
      expect(result.current.categoryGroups[0]?.markings).toHaveLength(1000);
    });

    it("stops auto-loading categories after 5 pages and loads more on loadMore", async () => {
      setPagedLists(buildCategoryPages(6), [[alpha]]);
      const { result } = renderHook(() => useCbacPickerState([]));

      await resolvePages(4);

      expect(pendingPages).toHaveLength(0);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.hasMoreCategories).toBe(true);
      expect(result.current.hasMoreMarkings).toBe(false);

      act(() => {
        result.current.loadMore();
      });
      expect(result.current.isLoadingMore).toBe(true);
      await resolveNextPage();

      expect(result.current.isLoadingMore).toBe(false);
      expect(result.current.hasMoreCategories).toBe(false);
    });

    it("stops auto-loading after a page error and retries on loadMore", async () => {
      setPagedLists([[clearance]], [[alpha], [beta], [gamma]], 1);
      const { result } = renderHook(() => useCbacPickerState([]));
      await resolveNextPage();
      expect(result.current.error?.message).toBe("page 2 failed");
      expect(pendingPages).toHaveLength(0);

      act(() => {
        result.current.loadMore();
      });
      expect(pendingPages).toHaveLength(1);
      await resolvePages(2);

      expect(result.current.error).toBeUndefined();
      expect(result.current.categoryGroups).toEqual([
        { category: clearance, markings: [alpha, beta] },
      ]);
      expect(result.current.hasMoreMarkings).toBe(false);
    });
  });
});
