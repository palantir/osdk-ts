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
import { afterEach, describe, expect, it, vi } from "vitest";

import { MultiSelectInput } from "../MultiSelectInput.js";
import { RelativeDateBoundInput } from "../RelativeDateBoundInput.js";
import { SingleSelectInput } from "../SingleSelectInput.js";
import { TextTagsInput } from "../TextTagsInput.js";

afterEach(cleanup);

const VALUES = [
  { value: "Engineering", count: 3 },
  { value: "Design", count: 2 },
];

async function clickOption(name: string | RegExp): Promise<void> {
  const option = await screen.findByRole("option", { name });
  const link = option.querySelector("a");
  if (link == null) throw new Error(`Expected an interactive option: ${name}`);
  fireEvent.click(link);
}

describe("Blueprint filter selections", () => {
  it("selects a single value", async () => {
    const onChange = vi.fn();
    render(
      <SingleSelectInput
        values={VALUES}
        isLoading={false}
        error={null}
        selectedValue={undefined}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Select value" }));
    await clickOption("Engineering");
    expect(onChange).toHaveBeenCalledWith("Engineering");
  });

  it("toggles values in the Blueprint multi-select popover", async () => {
    const onChange = vi.fn();
    render(
      <MultiSelectInput
        values={VALUES}
        isLoading={false}
        error={null}
        selectedValues={["Design"]}
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Search values" }), {
      target: { value: "Eng" },
    });
    await clickOption(/Engineering/u);
    expect(onChange).toHaveBeenCalledWith(["Design", "Engineering"]);
  });

  it("filters and toggles values in the inline layout", async () => {
    const onChange = vi.fn();
    render(
      <MultiSelectInput
        values={VALUES}
        isLoading={false}
        error={null}
        selectedValues={[]}
        onChange={onChange}
        layout="inline"
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Search values" }), {
      target: { value: "Eng" },
    });
    expect(screen.queryByRole("option", { name: "Design" })).toBeNull();
    await clickOption("Engineering");
    expect(onChange).toHaveBeenCalledWith(["Engineering"]);
  });

  it("selects a suggested tag and accepts a custom tag", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TextTagsInput
        suggestions={VALUES}
        isLoading={false}
        error={null}
        tags={[]}
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Add tag" }), {
      target: { value: "Eng" },
    });
    await clickOption(/Engineering/u);
    expect(onChange).toHaveBeenCalledWith(["Engineering"]);

    rerender(
      <TextTagsInput
        suggestions={VALUES}
        isLoading={false}
        error={null}
        tags={["Engineering"]}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Add tag" }), {
      target: { value: "Research" },
    });
    await clickOption('Add "Research"');
    expect(onChange).toHaveBeenCalledWith(["Engineering", "Research"]);
  });

  it("changes a relative date unit through Blueprint Select", async () => {
    const onChange = vi.fn();
    render(
      <RelativeDateBoundInput
        value={{ count: 2, unit: "days", direction: "ago" }}
        onChange={onChange}
        placeholder="From"
      />,
    );

    const trigger = document.querySelector(".bp6-popover-target > button");
    if (!(trigger instanceof HTMLElement))
      throw new Error("Expected date trigger");
    fireEvent.click(trigger);
    const unitTrigger = await screen.findByRole("button", { name: "day(s)" });
    fireEvent.click(unitTrigger);
    await clickOption("week(s)");
    expect(onChange).toHaveBeenCalledWith({
      count: 2,
      unit: "weeks",
      direction: "ago",
    });
  });
});
