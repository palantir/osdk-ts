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
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  BaseObjectEditHistory,
  type BaseObjectEditHistoryProps,
} from "../BaseObjectEditHistory.js";
import type { ObjectEditEvent } from "../ObjectEditHistoryApi.js";

const MAYA = { id: "maya", displayName: "Maya Chen" };
const JON = { id: "jon", displayName: "Jon Bell" };

const MULTI_CHANGE: ObjectEditEvent = {
  id: "multi",
  timestamp: "2026-12-14T15:42:00Z",
  actor: MAYA,
  actionDisplayName: "Complete maintenance",
  edit: {
    type: "modify",
    changes: [
      {
        propertyName: "Status",
        previousValue: "In progress",
        newValue: "Complete",
      },
      { propertyName: "Hours logged", previousValue: 0, newValue: 2.5 },
    ],
  },
};

const SINGLE_CHANGE: ObjectEditEvent = {
  id: "single",
  timestamp: "2026-12-14T13:08:00Z",
  actor: JON,
  edit: {
    type: "modify",
    changes: [
      {
        propertyName: "Assignee",
        previousValue: "Jon Bell",
        newValue: "Maya Chen",
      },
    ],
  },
};

const CREATED: ObjectEditEvent = {
  id: "created",
  timestamp: "2026-12-12T08:25:00Z",
  actor: JON,
  edit: {
    type: "create",
    properties: [
      { propertyName: "Title", value: "Replace sensor" },
      { propertyName: "Status", value: "Open" },
    ],
  },
};

const DELETED: ObjectEditEvent = {
  id: "deleted",
  timestamp: "2026-12-14T16:00:00Z",
  actor: JON,
  edit: { type: "delete" },
};

function renderHistory(props: Partial<BaseObjectEditHistoryProps>) {
  return render(<BaseObjectEditHistory events={[]} {...props} />);
}

/** Summary sentence of each event card, in display order. */
function getSummaries(): Array<string | null> {
  return screen
    .getAllByRole("article")
    .map((card) => card.querySelector("p")?.textContent ?? null);
}

describe("BaseObjectEditHistory", () => {
  beforeEach(() => {
    // Only fake the clock so "Today" is deterministic; tests run in UTC.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-14T18:00:00Z"));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  describe("event list", () => {
    it("shows events newest first under day separators", () => {
      renderHistory({ events: [CREATED, SINGLE_CHANGE, MULTI_CHANGE] });

      expect(
        screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
      ).toEqual(["Today", "Dec 12"]);
      expect(getSummaries()).toEqual([
        "2 edits by Maya Chen",
        "Assignee changed from Jon Bell to Maya Chen by Jon Bell",
        "Created by Jon Bell",
      ]);
    });

    it("shows the time and action name for each edit", () => {
      renderHistory({ events: [MULTI_CHANGE] });

      const card = screen.getByRole("article");
      expect(
        within(card).getByText("2 hours ago").getAttribute("datetime"),
      ).toBe(MULTI_CHANGE.timestamp);
      expect(within(card).getByText("Complete maintenance")).toBeDefined();
    });

    it("names the object in create, delete, and multi-edit summaries", () => {
      renderHistory({
        events: [DELETED, MULTI_CHANGE, CREATED],
        objectDisplayName: "WO-1042",
      });

      expect(getSummaries()).toEqual([
        "WO-1042 deleted by Jon Bell",
        "2 edits to WO-1042 by Maya Chen",
        "WO-1042 created by Jon Bell",
      ]);
    });
  });

  describe("expansion", () => {
    it("summarizes a single change inline without an expand toggle", () => {
      renderHistory({ events: [SINGLE_CHANGE, DELETED] });

      expect(
        screen.queryByRole("button", { name: /property changes/u }),
      ).toBeNull();
    });

    it("expands one event at a time", () => {
      renderHistory({ events: [MULTI_CHANGE, CREATED] });
      const [multiToggle, createdToggle] = screen.getAllByRole("button", {
        name: "Show property changes",
      });

      fireEvent.click(multiToggle);
      expect(multiToggle.getAttribute("aria-expanded")).toBe("true");
      expect(screen.getByText("In progress")).toBeDefined();

      fireEvent.click(createdToggle);
      expect(createdToggle.getAttribute("aria-expanded")).toBe("true");
      expect(multiToggle.getAttribute("aria-expanded")).toBe("false");
      expect(screen.getByText("Replace sensor")).toBeDefined();
    });

    it("opens the default expanded event on mount", () => {
      renderHistory({
        events: [MULTI_CHANGE, CREATED],
        defaultExpandedEventId: MULTI_CHANGE.id,
      });

      expect(
        screen.getByRole("button", { name: "Hide property changes" }),
      ).toBeDefined();
      expect(screen.getByText("Complete")).toBeDefined();
    });

    it("shows the first three changes until See all is pressed", () => {
      const manyChanges: ObjectEditEvent = {
        ...MULTI_CHANGE,
        edit: {
          type: "modify",
          changes: ["A", "B", "C", "D"].map((name) => ({
            propertyName: `Property ${name}`,
            previousValue: "old",
            newValue: "new",
          })),
        },
      };
      renderHistory({
        events: [manyChanges],
        defaultExpandedEventId: manyChanges.id,
      });

      expect(screen.queryByText("Property D")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "See all" }));
      expect(screen.getByText("Property D")).toBeDefined();
    });
  });

  describe("property values", () => {
    it("keeps unavailable, false, zero, and empty-text values distinct", () => {
      const event: ObjectEditEvent = {
        ...MULTI_CHANGE,
        edit: {
          type: "modify",
          changes: [
            { propertyName: "Notes", previousValue: undefined, newValue: "x" },
            { propertyName: "On hold", previousValue: false, newValue: true },
            { propertyName: "Hours", previousValue: 0, newValue: 1 },
          ],
        },
      };
      renderHistory({ events: [event], defaultExpandedEventId: event.id });

      expect(
        screen.getAllByRole("listitem").map((row) => row.textContent),
      ).toEqual([
        // Each row's text runs the name, values, and screen-reader text together.
        // cspell:disable
        "NotesUnavailable→changed tox",
        "On holdfalse→changed totrue",
        "Hours0→changed to1",
        // cspell:enable
      ]);
      expect(screen.getByText("Unavailable").tagName).toBe("EM");
    });

    it.each([
      [
        { previousValue: null, newValue: "Jon" },
        "Assignee set to Jon by Maya Chen",
      ],
      [
        { previousValue: "Jon", newValue: null },
        "Assignee cleared (was Jon) by Maya Chen",
      ],
      [
        { previousValue: undefined, newValue: "Jon" },
        "Assignee changed from Unavailable to Jon by Maya Chen",
      ],
    ] as const)("summarizes a single change %o", (values, expected) => {
      renderHistory({
        events: [
          {
            id: "event",
            timestamp: "2026-12-14T10:00:00Z",
            actor: MAYA,
            edit: {
              type: "modify",
              changes: [{ propertyName: "Assignee", ...values }],
            },
          },
        ],
      });

      expect(getSummaries()).toEqual([expected]);
    });

    it("uses custom actor and value renderers", () => {
      renderHistory({
        events: [SINGLE_CHANGE],
        renderActor: (actor) => <a href={`/users/${actor.id}`}>@{actor.id}</a>,
        renderPropertyValue: (value) =>
          typeof value === "string" ? value.toUpperCase() : undefined,
      });

      expect(screen.getByRole("link", { name: "@jon" })).toBeDefined();
      expect(screen.getByText("MAYA CHEN")).toBeDefined();
    });
  });

  describe("loading and pagination", () => {
    it("shows a loading status before the first page arrives", () => {
      renderHistory({ isLoading: true });

      expect(screen.getByRole("status").textContent).toContain(
        "Loading edit history",
      );
      expect(screen.queryByText("No recorded edits")).toBeNull();
    });

    it("shows an empty state when there are no edits", () => {
      renderHistory({ events: [] });

      expect(screen.getByText("No recorded edits")).toBeDefined();
    });

    it("retries a failed first load", () => {
      const onRetry = vi.fn();
      renderHistory({ error: new Error("boom"), onRetry });

      expect(screen.getByRole("alert").textContent).toBe(
        "Couldn’t load edit history.",
      );
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it("loads older edits on request", () => {
      const fetchNextPage = vi.fn();
      renderHistory({
        events: [SINGLE_CHANGE],
        hasNextPage: true,
        fetchNextPage,
      });

      fireEvent.click(screen.getByRole("button", { name: "Load older edits" }));
      expect(fetchNextPage).toHaveBeenCalledTimes(1);
    });

    it("keeps loaded edits visible when loading older edits fails", () => {
      const fetchNextPage = vi.fn();
      renderHistory({
        events: [SINGLE_CHANGE],
        hasNextPage: true,
        fetchNextPageError: new Error("boom"),
        fetchNextPage,
      });

      expect(screen.getByRole("article")).toBeDefined();
      fireEvent.click(
        screen.getByRole("button", { name: /Couldn’t load older edits/u }),
      );
      expect(fetchNextPage).toHaveBeenCalledTimes(1);
    });

    it("shows the end of history when no pages remain", () => {
      renderHistory({ events: [SINGLE_CHANGE], hasNextPage: false });

      expect(screen.getByText("Beginning of history")).toBeDefined();
    });
  });

  describe("refresh", () => {
    it("collapses the expanded event and asks the caller to reload", () => {
      const onRefresh = vi.fn();
      renderHistory({
        events: [MULTI_CHANGE],
        defaultExpandedEventId: MULTI_CHANGE.id,
        onRefresh,
      });

      fireEvent.click(screen.getByRole("button", { name: "Refresh history" }));

      expect(onRefresh).toHaveBeenCalledTimes(1);
      expect(
        screen
          .getByRole("button", { name: "Show property changes" })
          .getAttribute("aria-expanded"),
      ).toBe("false");
    });

    it("disables refresh while loading and hides it without a handler", () => {
      const { rerender } = renderHistory({
        events: [SINGLE_CHANGE],
        isLoading: true,
        onRefresh: vi.fn(),
      });
      expect(
        screen
          .getByRole("button", { name: "Refresh history" })
          .hasAttribute("disabled"),
      ).toBe(true);

      rerender(<BaseObjectEditHistory events={[SINGLE_CHANGE]} />);
      expect(
        screen.queryByRole("button", { name: "Refresh history" }),
      ).toBeNull();
    });
  });
});
