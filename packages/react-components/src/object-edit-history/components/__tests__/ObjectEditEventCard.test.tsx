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

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ObjectEditEventData,
  PropertyChange,
} from "../../ObjectEditHistoryApi.js";
import {
  ObjectEditEventCard,
  type ObjectEditEventCardProps,
} from "../ObjectEditEventCard.js";

const ACTOR = { id: "jon", displayName: "Jon Bell" };

function renderCard(props: Partial<ObjectEditEventCardProps>) {
  return render(
    <ObjectEditEventCard
      eventData={{ type: "delete" }}
      timestamp="2026-12-14T15:42:00Z"
      actor={ACTOR}
      {...props}
    />,
  );
}

function modify(...changes: PropertyChange[]): ObjectEditEventData {
  return { type: "modify", changes };
}

function getSummary(): string | null | undefined {
  return screen.queryByRole("article")?.querySelector("p")?.textContent;
}

function getRows(): Array<string | null> {
  return screen.getAllByRole("listitem").map((row) => row.textContent);
}

describe("ObjectEditEventCard", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-14T18:00:00Z"));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  describe("summary", () => {
    it.each<[string, ObjectEditEventData, string]>([
      [
        "a create",
        { type: "create", properties: [] },
        "WO-1 created by Jon Bell",
      ],
      ["a delete", { type: "delete" }, "WO-1 deleted by Jon Bell"],
      [
        "a modified property",
        modify({
          propertyName: "Status",
          previousValue: "Open",
          newValue: "Done",
        }),
        "WO-1 Status changed from Open to Done by Jon Bell",
      ],
      [
        "an added property",
        modify({
          propertyName: "Owner",
          previousValue: null,
          newValue: "Maya",
        }),
        "WO-1 Owner set to Maya by Jon Bell",
      ],
      [
        "a deleted property",
        modify({
          propertyName: "Owner",
          previousValue: "Maya",
          newValue: null,
        }),
        "WO-1 Owner cleared (was Maya) by Jon Bell",
      ],
      [
        "an unavailable previous value",
        modify({
          propertyName: "Owner",
          previousValue: undefined,
          newValue: "Maya",
        }),
        "WO-1 Owner changed from Unavailable to Maya by Jon Bell",
      ],
      [
        "one real change among unchanged properties",
        modify(
          { propertyName: "Status", previousValue: "Open", newValue: "Done" },
          { propertyName: "Owner", previousValue: "Maya", newValue: "Maya" },
        ),
        "WO-1 Status changed from Open to Done by Jon Bell",
      ],
      [
        "several real changes",
        modify(
          { propertyName: "Status", previousValue: "Open", newValue: "Done" },
          { propertyName: "Owner", previousValue: "Maya", newValue: "Jon" },
        ),
        "2 edits to WO-1 by Jon Bell",
      ],
      [
        "a single unchanged property",
        modify({
          propertyName: "Status",
          previousValue: "Open",
          newValue: "Open",
        }),
        "WO-1 Status kept Open by Jon Bell",
      ],
      [
        "several unchanged properties",
        modify(
          { propertyName: "Status", previousValue: "Open", newValue: "Open" },
          { propertyName: "Owner", previousValue: null, newValue: null },
        ),
        "2 properties on WO-1 kept unchanged by Jon Bell",
      ],
    ])("describes %s", (_, eventData, expected) => {
      renderCard({ eventData, objectDisplayName: "WO-1" });

      expect(getSummary()).toBe(expected);
    });

    it("leaves the object out when it has no name", () => {
      renderCard({ eventData: { type: "create", properties: [] } });

      expect(getSummary()).toBe("Created by Jon Bell");
    });

    it("renders nothing for a modify without changes", () => {
      renderCard({ eventData: modify() });

      expect(screen.queryByRole("article")).toBeNull();
    });

    it("shows the relative time and action name", () => {
      renderCard({ actionDisplayName: "Close work order" });

      expect(screen.getByText("2 hours ago").getAttribute("datetime")).toBe(
        "2026-12-14T15:42:00Z",
      );
      expect(screen.getByText("Close work order")).toBeDefined();
    });

    it("renders the actor and values with custom renderers", () => {
      renderCard({
        eventData: modify({
          propertyName: "Owner",
          previousValue: "maya",
          newValue: "jon",
        }),
        renderActor: (actor) => <a href={`/users/${actor.id}`}>@{actor.id}</a>,
        renderPropertyValue: (value) =>
          typeof value === "string" ? value.toUpperCase() : undefined,
      });

      expect(getSummary()).toBe("Owner changed from MAYA to JON by @jon");
      expect(screen.getByRole("link", { name: "@jon" })).toBeDefined();
    });
  });

  describe("property changes", () => {
    it("lists every changed property, styled by how it changed", () => {
      renderCard({
        eventData: modify(
          { propertyName: "Status", previousValue: "Open", newValue: "Done" },
          { propertyName: "Owner", previousValue: null, newValue: "Maya" },
          { propertyName: "Notes", previousValue: "Old", newValue: null },
          { propertyName: "Priority", previousValue: "High", newValue: "High" },
        ),
        defaultExpanded: true,
      });
      fireEvent.click(screen.getByRole("button", { name: "See all" }));

      expect(getRows()).toEqual([
        "StatusOpen→changed toDone",
        "OwnerMaya",
        "NotesOld(cleared)",
        "PriorityHigh(no change)",
      ]);
    });

    it("lists a create's initial values, including unset ones, as added", () => {
      renderCard({
        eventData: {
          type: "create",
          properties: [
            { propertyName: "Title", value: "Sensor" },
            { propertyName: "Owner", value: null },
          ],
        },
        defaultExpanded: true,
      });

      expect(getRows()).toEqual(["TitleSensor", "OwnerNot set"]);
    });

    it("hides rows after the third until See all is pressed", () => {
      renderCard({
        eventData: modify(
          ...["A", "B", "C", "D"].map((name) => ({
            propertyName: name,
            previousValue: "old",
            newValue: "new",
          })),
        ),
        defaultExpanded: true,
      });

      expect(getRows()).toHaveLength(3);
      fireEvent.click(screen.getByRole("button", { name: "See all" }));
      expect(getRows()).toHaveLength(4);
      expect(screen.queryByRole("button", { name: "See all" })).toBeNull();
    });

    it("shortens long names and values", () => {
      renderCard({
        eventData: modify(
          {
            propertyName: "N".repeat(40),
            previousValue: "v".repeat(80),
            newValue: "short",
          },
          { propertyName: "Other", previousValue: "a", newValue: "b" },
        ),
        defaultExpanded: true,
      });

      expect(screen.getByText(`${"N".repeat(30)}…`)).toBeDefined();
      expect(screen.getByText(`${"v".repeat(70)}…`)).toBeDefined();
    });

    it("has no toggle for a single change, which the summary describes", () => {
      renderCard({
        eventData: modify({
          propertyName: "Status",
          previousValue: "Open",
          newValue: "Done",
        }),
      });

      expect(screen.queryByRole("button")).toBeNull();
    });
  });

  describe("expansion", () => {
    const TWO_CHANGES = modify(
      { propertyName: "Status", previousValue: "Open", newValue: "Done" },
      { propertyName: "Owner", previousValue: "Maya", newValue: "Jon" },
    );

    it("toggles on its own when uncontrolled and reports changes", () => {
      const onExpandedChange = vi.fn();
      renderCard({ eventData: TWO_CHANGES, onExpandedChange });

      fireEvent.click(
        screen.getByRole("button", { name: "Show property changes" }),
      );

      expect(onExpandedChange).toHaveBeenCalledWith(true);
      expect(screen.getAllByRole("listitem")).toHaveLength(2);
    });

    it("follows isExpanded when controlled", () => {
      const onExpandedChange = vi.fn();
      renderCard({
        eventData: TWO_CHANGES,
        isExpanded: false,
        onExpandedChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Show property changes" }),
      );

      expect(onExpandedChange).toHaveBeenCalledWith(true);
      expect(screen.queryByRole("listitem")).toBeNull();
    });
  });
});
