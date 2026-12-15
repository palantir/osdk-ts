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

import type { ObjectMetadata, OsdkBase } from "@osdk/api";
import { useOsdkMetadata } from "@osdk/react";
import {
  useObjectEditHistory,
  type UseObjectEditHistoryResult,
} from "@osdk/react/experimental/object-edit-history";
import { useFoundryUser } from "@osdk/react/platform-apis";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ObjectEditHistory } from "../ObjectEditHistory.js";

vi.mock("@osdk/react", () => ({ useOsdkMetadata: vi.fn() }));
vi.mock("@osdk/react/experimental/object-edit-history", () => ({
  useObjectEditHistory: vi.fn(),
}));
vi.mock("@osdk/react/platform-apis", () => ({ useFoundryUser: vi.fn() }));

const EMPLOYEE = {
  $apiName: "Employee",
  $objectType: "Employee",
  $primaryKey: 50030,
  $title: "Jon Bell",
} as unknown as OsdkBase<{ type: "object"; apiName: "Employee" }>;

const METADATA = {
  displayName: "Employee",
  icon: { type: "blueprint", name: "person", color: "#2D72D2" },
  properties: { office: { displayName: "Office", type: "string" } },
} as unknown as ObjectMetadata;

const refetch = vi.fn();
const fetchNextPage = vi.fn();

function mockHistory(overrides: Partial<UseObjectEditHistoryResult> = {}) {
  vi.mocked(useObjectEditHistory).mockReturnValue({
    edits: [
      {
        operationId: "ri.actions.main.action.1",
        actionTypeRid: "ri.actions.main.action-type.move",
        userId: "user-1",
        timestamp: "2026-12-14T15:42:00Z",
        edit: {
          type: "modifyEdit",
          previousProperties: { office: "NYC" },
          properties: { office: "London" },
        },
      },
    ],
    isLoading: false,
    error: undefined,
    hasNextPage: true,
    fetchNextPage,
    isFetchingNextPage: false,
    fetchNextPageError: undefined,
    refetch,
    ...overrides,
  });
}

function getSummary(): string | null | undefined {
  return screen.queryByRole("article")?.querySelector("p")?.textContent;
}

describe("ObjectEditHistory", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-14T18:00:00Z"));
    vi.clearAllMocks();
    vi.mocked(useOsdkMetadata).mockReturnValue({
      loading: false,
      metadata: METADATA,
    } as ReturnType<typeof useOsdkMetadata>);
    vi.mocked(useFoundryUser).mockReturnValue({
      user: undefined,
      isLoading: true,
      error: undefined,
      refetch: vi.fn(),
    });
    mockHistory();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("loads the object's history by its concrete type and primary key", () => {
    render(<ObjectEditHistory object={EMPLOYEE} pageSize={5} />);

    expect(useObjectEditHistory).toHaveBeenCalledWith(
      { type: "object", apiName: "Employee" },
      50030,
      { pageSize: 5 },
    );
  });

  it("describes each edit with the object's title and property labels", () => {
    vi.mocked(useFoundryUser).mockReturnValue({
      user: {
        id: "user-1",
        username: "jon.bell",
        givenName: "Jon",
        familyName: "Bell",
      } as ReturnType<typeof useFoundryUser>["user"],
      isLoading: false,
      error: undefined,
      refetch: vi.fn(),
    });

    render(<ObjectEditHistory object={EMPLOYEE} />);

    expect(getSummary()).toBe(
      "Jon Bell Office changed from NYC to London by Jon Bell",
    );
    expect(useFoundryUser).toHaveBeenCalledWith("user-1");
  });

  it("shows the user ID until the user's name loads", () => {
    render(<ObjectEditHistory object={EMPLOYEE} />);

    expect(getSummary()).toBe(
      "Jon Bell Office changed from NYC to London by user-1",
    );
  });

  it("uses a custom actor renderer instead of looking up users", () => {
    render(
      <ObjectEditHistory
        object={EMPLOYEE}
        renderActor={(actor) => `@${actor.id}`}
      />,
    );

    expect(getSummary()).toBe(
      "Jon Bell Office changed from NYC to London by @user-1",
    );
    expect(useFoundryUser).not.toHaveBeenCalled();
  });

  it("loads older edits on request", () => {
    render(<ObjectEditHistory object={EMPLOYEE} />);

    fireEvent.click(screen.getByRole("button", { name: "Load older edits" }));

    expect(fetchNextPage).toHaveBeenCalled();
  });

  it("retries a failed first load", () => {
    mockHistory({ edits: [], error: new Error("Forbidden") });

    render(<ObjectEditHistory object={EMPLOYEE} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(refetch).toHaveBeenCalled();
  });
});
