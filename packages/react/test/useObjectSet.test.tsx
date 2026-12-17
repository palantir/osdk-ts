/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import type {
  InterfaceDefinition,
  ObjectSet,
  ObjectTypeDefinition,
} from "@osdk/api";
import { act, renderHook } from "@testing-library/react";
import * as React from "react";
import { beforeEach, describe, expect, it, vitest } from "vitest";

import { OsdkContext } from "../src/new/OsdkContext.js";
import { useObjectSet } from "../src/new/useObjectSet.js";

const MockObjectType = {
  apiName: "MockObject",
  primaryKeyType: "string",
} as unknown as ObjectTypeDefinition;

const MockObjectType2 = {
  apiName: "DifferentObject",
  primaryKeyType: "string",
} as unknown as ObjectTypeDefinition;

const MockInterfaceType = {
  apiName: "MockInterface",
  type: "interface",
} as unknown as InterfaceDefinition;

const createMockObjectSet = (type: ObjectTypeDefinition) =>
  ({
    $__EXPERIMENTAL_objectSet: true,
    type,
    $objectSetInternals: { def: type },
  }) as unknown as ObjectSet<typeof type>;

const createMockInterfaceObjectSet = (type: InterfaceDefinition) =>
  ({
    $__EXPERIMENTAL_objectSet: true,
    type,
    $objectSetInternals: { def: type },
  }) as unknown as ObjectSet<typeof type>;

const mockObjectSet = createMockObjectSet(MockObjectType);

describe(useObjectSet, () => {
  let capturedObserver: {
    next: (value: any) => void;
    error: (err: any) => void;
  } | null = null;
  const mockObserveObjectSet = vitest.fn();
  const mockInvalidateObjectOrInterfaceType = vitest
    .fn()
    .mockResolvedValue(undefined);

  const createWrapper = () => {
    const observableClient = {
      observeObjectSet: mockObserveObjectSet,
      canonicalizeOptions: vitest.fn((opts) => opts),
      invalidateObjectOrInterfaceType: mockInvalidateObjectOrInterfaceType,
    } as any;

    return ({ children }: React.PropsWithChildren) => (
      <OsdkContext.Provider
        value={{ observableClient, devtoolsEnabled: false }}
      >
        {children}
      </OsdkContext.Provider>
    );
  };

  beforeEach(() => {
    capturedObserver = null;
    mockObserveObjectSet.mockClear();
    mockObserveObjectSet.mockImplementation((_os, _opts, observer) => {
      capturedObserver = observer;
      return { unsubscribe: vitest.fn() };
    });
  });

  describe("enabled option", () => {
    it("should NOT call observeObjectSet when enabled is false", () => {
      const wrapper = createWrapper();

      renderHook(() => useObjectSet(mockObjectSet, { enabled: false }), {
        wrapper,
      });

      expect(mockObserveObjectSet).not.toHaveBeenCalled();
    });

    it("should start observing when enabled changes from false to true", () => {
      const wrapper = createWrapper();

      const { rerender } = renderHook(
        ({ enabled }) => useObjectSet(mockObjectSet, { enabled }),
        {
          wrapper,
          initialProps: { enabled: false },
        },
      );

      expect(mockObserveObjectSet).not.toHaveBeenCalled();

      rerender({ enabled: true });

      expect(mockObserveObjectSet).toHaveBeenCalledTimes(1);
    });
  });

  describe("data preservation", () => {
    it("should preserve data when object set changes but object type stays the same", () => {
      const wrapper = createWrapper();
      const objectSet1 = createMockObjectSet(MockObjectType);
      const objectSet2 = createMockObjectSet(MockObjectType);

      const { result, rerender } = renderHook(
        ({ objectSet }) => useObjectSet(objectSet),
        {
          wrapper,
          initialProps: { objectSet: objectSet1 },
        },
      );

      expect(result.current.data).toBeUndefined();

      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.data).toEqual(mockData.resolvedList);

      rerender({ objectSet: objectSet2 });

      expect(result.current.data).toEqual(mockData.resolvedList);
    });

    it("should clear data when switching to a different object type", () => {
      const wrapper = createWrapper();
      const objectSet1 = createMockObjectSet(MockObjectType);
      const objectSet2 = createMockObjectSet(MockObjectType2);

      const { result, rerender } = renderHook(
        ({ objectSet }) => useObjectSet(objectSet),
        {
          wrapper,
          initialProps: { objectSet: objectSet1 },
        },
      );

      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.data).toEqual(mockData.resolvedList);

      rerender({ objectSet: objectSet2 });

      expect(result.current.data).toBeUndefined();
    });
  });

  describe("data flow", () => {
    it("should return loading state initially", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      expect(result.current.data).toBeUndefined();
      expect(result.current.isLoading).toBe(true);
      expect(result.current.error).toBeUndefined();
    });

    it("should return data when loaded", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.data).toEqual(mockData.resolvedList);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeUndefined();
    });

    it("should return fetchMore when available", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      const mockFetchMore = vitest.fn();
      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
        fetchMore: mockFetchMore,
        hasMore: true,
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.fetchMore).toBe(mockFetchMore);
    });

    it("should not return fetchMore when hasMore is false", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      const mockFetchMore = vitest.fn();
      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
        fetchMore: mockFetchMore,
        hasMore: false,
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.fetchMore).toBeUndefined();
    });
  });

  describe("error handling", () => {
    it("exposes a fetch error until a loaded payload replaces it", () => {
      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper: createWrapper(),
      });
      const fetchError = new Error("fetch failed");
      const rows = [{ $primaryKey: "1", name: "Existing" }];

      act(() => {
        capturedObserver?.next({
          status: "error",
          error: fetchError,
          resolvedList: rows,
        });
      });
      expect(result.current.error).toBe(fetchError);
      expect(result.current.data).toEqual(rows);

      act(() => {
        capturedObserver?.next({
          status: "loading",
          error: fetchError,
          resolvedList: rows,
        });
      });
      expect(result.current.error).toBe(fetchError);
      expect(result.current.data).toEqual(rows);
      expect(result.current.isLoading).toBe(true);

      act(() => {
        capturedObserver?.next({ status: "loading", resolvedList: [] });
      });
      expect(result.current.error).toBe(fetchError);
      expect(result.current.isLoading).toBe(true);

      act(() => {
        capturedObserver?.next({ status: "loaded", resolvedList: [] });
      });
      expect(result.current.error).toBeUndefined();
      expect(result.current.isLoading).toBe(false);
    });

    it("should return error when observer.error is called", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      const testError = new Error("test error");

      act(() => {
        capturedObserver?.error(testError);
      });

      expect(result.current.error).toBe(testError);
    });

    it("clears an observer error when a later payload succeeds", () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      act(() => {
        capturedObserver?.error(new Error("temporary failure"));
      });
      expect(result.current.error).toBeDefined();

      const rows = [{ $primaryKey: "1", name: "Recovered" }];
      act(() => {
        capturedObserver?.next({ resolvedList: rows, status: "loaded" });
      });
      expect(result.current.error).toBeUndefined();
      expect(result.current.data).toEqual(rows);
    });

    it("should set isLoading to false on error", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      expect(result.current.isLoading).toBe(true);

      act(() => {
        capturedObserver?.error(new Error("test error"));
      });

      expect(result.current.isLoading).toBe(false);
    });

    it("stops loading when the observer errors during a fetch", () => {
      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper: createWrapper(),
      });

      act(() => {
        capturedObserver?.next({ status: "loading" });
      });
      expect(result.current.isLoading).toBe(true);

      act(() => {
        capturedObserver?.error(new Error("terminal failure"));
      });
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("interface-based object sets", () => {
    it("should accept an InterfaceDefinition-typed object set", () => {
      const wrapper = createWrapper();
      const interfaceObjectSet =
        createMockInterfaceObjectSet(MockInterfaceType);

      const { result } = renderHook(() => useObjectSet(interfaceObjectSet), {
        wrapper,
      });

      expect(mockObserveObjectSet).toHaveBeenCalledTimes(1);
      expect(result.current.data).toBeUndefined();
      expect(result.current.isLoading).toBe(true);
    });
  });

  describe("isLoading when disabled", () => {
    it("should return isLoading false when disabled", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(
        () => useObjectSet(mockObjectSet, { enabled: false }),
        { wrapper },
      );

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("isOptimistic", () => {
    it("should return isOptimistic from payload", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
        isOptimistic: true,
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.isOptimistic).toBe(true);
    });

    it("should default isOptimistic to false", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      expect(result.current.isOptimistic).toBe(false);
    });
  });

  describe("hasMore", () => {
    it("should return hasMore from payload", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      const mockData = {
        resolvedList: [{ $primaryKey: "1", name: "Test" }],
        status: "loaded",
        hasMore: true,
        fetchMore: vitest.fn(),
      };

      act(() => {
        capturedObserver?.next(mockData);
      });

      expect(result.current.hasMore).toBe(true);
    });

    it("should default hasMore to false", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      expect(result.current.hasMore).toBe(false);
    });
  });

  describe("refetch", () => {
    it("should call invalidateObjectOrInterfaceType when refetch is called", async () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(mockObjectSet), {
        wrapper,
      });

      await act(async () => {
        await result.current.refetch();
      });

      expect(mockInvalidateObjectOrInterfaceType).toHaveBeenCalledWith(
        MockObjectType,
      );
    });
  });

  describe("orderBy deduplication", () => {
    it("should only call observeObjectSet once when rerendered with the same orderBy", () => {
      const canonicalizedOrderBy = { name: "asc" as const };
      const observableClient = {
        observeObjectSet: mockObserveObjectSet,
        canonicalizeOptions: vitest.fn((_opts) => ({
          ..._opts,
          orderBy: canonicalizedOrderBy,
        })),
        invalidateObjectOrInterfaceType: mockInvalidateObjectOrInterfaceType,
      } as any;

      const wrapper = ({ children }: React.PropsWithChildren) => (
        <OsdkContext.Provider value={{ observableClient }}>
          {children}
        </OsdkContext.Provider>
      );

      const { rerender } = renderHook(
        ({ orderBy }) => useObjectSet(mockObjectSet, { orderBy }),
        {
          wrapper,
          initialProps: { orderBy: { name: "asc" as const } },
        },
      );

      expect(mockObserveObjectSet).toHaveBeenCalledTimes(1);

      // Rerender with a new object that is structurally identical
      rerender({ orderBy: { name: "asc" as const } });

      expect(mockObserveObjectSet).toHaveBeenCalledTimes(1);
    });
  });

  describe("undefined objectSet", () => {
    it("should not call observeObjectSet when objectSet is undefined", () => {
      const wrapper = createWrapper();

      const { result } = renderHook(() => useObjectSet(undefined), { wrapper });

      expect(mockObserveObjectSet).not.toHaveBeenCalled();
      expect(result.current.isLoading).toBe(false);
    });

    it("should start observing when objectSet becomes defined", () => {
      const wrapper = createWrapper();

      const { rerender } = renderHook(
        ({ objectSet }) => useObjectSet(objectSet),
        {
          wrapper,
          initialProps: {
            objectSet: undefined as typeof mockObjectSet | undefined,
          },
        },
      );

      expect(mockObserveObjectSet).not.toHaveBeenCalled();

      rerender({ objectSet: mockObjectSet });

      expect(mockObserveObjectSet).toHaveBeenCalledTimes(1);
    });
  });
});
