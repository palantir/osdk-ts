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

import type { ObjectTypeDefinition, Osdk } from "@osdk/api";
import { act, renderHook } from "@testing-library/react";
import * as React from "react";
import { beforeEach, describe, expect, it, vitest } from "vitest";

import { OsdkContext } from "../src/new/OsdkContext.js";
import { useLinks } from "../src/new/useLinks.js";

const MockObjectType = {
  apiName: "MockObject",
  primaryKeyType: "string",
} as unknown as ObjectTypeDefinition;

const mockObject: Osdk.Instance<typeof MockObjectType> = {
  $objectType: "MockObject",
  $primaryKey: "obj-123",
  $apiName: "MockObject",
} as any;

describe("useLinks enabled option", () => {
  const mockObserveLinks = vitest.fn();

  const createWrapper = () => {
    const observableClient = {
      observeLinks: mockObserveLinks,
      canonicalizeOptions: vitest.fn((opts) => opts),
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
    mockObserveLinks.mockClear();
    mockObserveLinks.mockReturnValue({ unsubscribe: vitest.fn() });
  });

  it("should NOT call observeLinks when enabled is false", () => {
    const wrapper = createWrapper();

    renderHook(
      () => useLinks(mockObject, "relatedObjects", { enabled: false }),
      { wrapper },
    );

    expect(mockObserveLinks).not.toHaveBeenCalled();
  });

  it("should start observing when enabled changes from false to true", () => {
    const wrapper = createWrapper();

    const { rerender } = renderHook(
      ({ enabled }) => useLinks(mockObject, "relatedObjects", { enabled }),
      {
        wrapper,
        initialProps: { enabled: false },
      },
    );

    expect(mockObserveLinks).not.toHaveBeenCalled();

    rerender({ enabled: true });

    expect(mockObserveLinks).toHaveBeenCalledTimes(1);
  });

  it("should enable links query when parent object becomes available", () => {
    const wrapper = createWrapper();

    const { rerender } = renderHook(
      ({ obj }) => useLinks(obj, "relatedObjects", { enabled: !!obj }),
      {
        wrapper,
        initialProps: { obj: undefined as typeof mockObject | undefined },
      },
    );

    expect(mockObserveLinks).not.toHaveBeenCalled();

    rerender({ obj: mockObject });

    expect(mockObserveLinks).toHaveBeenCalledTimes(1);
  });

  it("should pass dedupeInterval with default of 2000", () => {
    const wrapper = createWrapper();

    renderHook(() => useLinks(mockObject, "relatedObjects"), { wrapper });

    expect(mockObserveLinks).toHaveBeenCalledTimes(1);
    const options = mockObserveLinks.mock.calls[0][2];
    expect(options.dedupeInterval).toBe(2_000);
  });

  it("should pass custom dedupeIntervalMs to observeLinks", () => {
    const wrapper = createWrapper();

    renderHook(
      () =>
        useLinks(mockObject, "relatedObjects", {
          dedupeIntervalMs: 5000,
        }),
      { wrapper },
    );

    expect(mockObserveLinks).toHaveBeenCalledTimes(1);
    const options = mockObserveLinks.mock.calls[0][2];
    expect(options.dedupeInterval).toBe(5000);
  });

  it("should default linkedObjectsBySourcePrimaryKey to empty map before payload", () => {
    const wrapper = createWrapper();

    const { result } = renderHook(
      () => useLinks(mockObject, "relatedObjects"),
      { wrapper },
    );

    expect(result.current.linkedObjectsBySourcePrimaryKey).toBeDefined();
    expect(result.current.linkedObjectsBySourcePrimaryKey.size).toBe(0);
  });

  it("should return linkedObjectsBySourcePrimaryKey from observer payload", () => {
    const wrapper = createWrapper();

    const { result } = renderHook(
      () => useLinks(mockObject, "relatedObjects"),
      { wrapper },
    );

    const observer = mockObserveLinks.mock.calls[0][3];

    const linkedObj = {
      $objectType: "LinkedObject",
      $primaryKey: "linked-1",
      $apiName: "LinkedObject",
    };

    act(() => {
      observer.next({
        resolvedList: [linkedObj],
        linkedObjectsBySourcePrimaryKey: new Map([["obj-123", [linkedObj]]]),
        status: "loaded",
        isOptimistic: false,
        hasMore: false,
      });
    });

    expect(
      result.current.linkedObjectsBySourcePrimaryKey.get("obj-123"),
    ).toEqual([linkedObj]);
  });

  it("exposes a link fetch error from a payload until recovery", () => {
    const { result } = renderHook(
      () => useLinks(mockObject, "relatedObjects"),
      { wrapper: createWrapper() },
    );
    const observer = mockObserveLinks.mock.calls[0][3];
    const fetchError = new Error("link fetch failed");
    const links = [{ $primaryKey: "1", name: "Existing" }];

    act(() => {
      observer.next({
        status: "error",
        error: fetchError,
        resolvedList: links,
      });
    });
    expect(result.current.error).toBe(fetchError);
    expect(result.current.links).toEqual(links);

    act(() => {
      observer.next({ status: "loaded", resolvedList: [] });
    });
    expect(result.current.error).toBeUndefined();
  });

  it("should forward $includeAllBaseObjectProperties to observeLinks", () => {
    const wrapper = createWrapper();

    renderHook(
      () =>
        useLinks(mockObject, "relatedObjects", {
          $includeAllBaseObjectProperties: true,
        }),
      { wrapper },
    );

    expect(mockObserveLinks).toHaveBeenCalledTimes(1);
    const options = mockObserveLinks.mock.calls[0][2];
    expect(options.$includeAllBaseObjectProperties).toBe(true);
  });

  describe("resolveToObjectType", () => {
    it("should pass resolveToObjectType: true to observeLinks when true", () => {
      const wrapper = createWrapper();

      renderHook(
        () =>
          useLinks(mockObject, "relatedObjects", {
            resolveToObjectType: true,
          }),
        { wrapper },
      );

      expect(mockObserveLinks).toHaveBeenCalledTimes(1);
      const options = mockObserveLinks.mock.calls[0][2];
      expect(options.resolveToObjectType).toBe(true);
    });

    it("should not include resolveToObjectType when not set", () => {
      const wrapper = createWrapper();

      renderHook(() => useLinks(mockObject, "relatedObjects"), { wrapper });

      expect(mockObserveLinks).toHaveBeenCalledTimes(1);
      const options = mockObserveLinks.mock.calls[0][2];
      expect(options.resolveToObjectType).toBeUndefined();
    });
  });

  it("re-subscribes when interface instances share $apiName and $primaryKey but differ in $objectType", () => {
    const wrapper = createWrapper();
    const ifaceFromTypeA = {
      ...mockObject,
      $apiName: "SharedInterface",
      $objectType: "TypeA",
      $primaryKey: "shared-pk",
    };
    const ifaceFromTypeB = {
      ...mockObject,
      $apiName: "SharedInterface",
      $objectType: "TypeB",
      $primaryKey: "shared-pk",
    };

    const { rerender } = renderHook(
      ({ items }) => useLinks(items, "relatedObjects"),
      {
        wrapper,
        initialProps: { items: [ifaceFromTypeA] },
      },
    );

    expect(mockObserveLinks).toHaveBeenCalledTimes(1);

    rerender({ items: [ifaceFromTypeA, ifaceFromTypeB] });

    expect(mockObserveLinks).toHaveBeenCalledTimes(2);
    expect(mockObserveLinks.mock.calls[1][0]).toEqual([
      ifaceFromTypeA,
      ifaceFromTypeB,
    ]);
  });
});
