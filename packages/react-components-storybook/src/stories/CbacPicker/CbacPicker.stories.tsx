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
  BaseCbacBanner,
  BaseCbacPicker,
  CbacPicker,
  CbacPickerDialog,
  computeMarkingStates,
} from "@osdk/react-components/experimental/cbac-picker";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { delay, http, HttpResponse } from "msw";
import { useCallback, useMemo, useState } from "react";

import { fauxFoundry } from "../../mocks/fauxFoundry.js";
import {
  mockBannerGradient,
  mockBannerSecret,
  mockBannerTopSecret,
  mockBannerUnclassified,
  mockCategoryGroups,
} from "./mockData.js";

const meta: Meta<typeof BaseCbacPicker> = {
  title: "Components/CbacPicker",
  component: BaseCbacPicker,
  tags: ["beta"],
  parameters: {
    controls: {
      expanded: true,
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const PICKER_STYLE = { width: 500, height: 500 } as const;
const BANNER_ROW_STYLE = {
  display: "flex",
  flexDirection: "column" as const,
  gap: 12,
  width: 600,
} as const;

const EMPTY_SELECTED: string[] = [];

function InteractivePicker({
  initialSelection,
}: {
  initialSelection?: string[];
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialSelection ?? EMPTY_SELECTED,
  );

  return (
    <div style={PICKER_STYLE}>
      <CbacPicker initialMarkingIds={selectedIds} onChange={setSelectedIds} />
    </div>
  );
}

export const Default: Story = {
  render: () => <InteractivePicker />,
};

export const WithInitialSelection: Story = {
  render: () => (
    <InteractivePicker
      initialSelection={["m-charlie", "m-alpha", "m-rel-usa"]}
    />
  ),
};

function ReadOnlyPicker() {
  return (
    <div style={PICKER_STYLE}>
      <CbacPicker
        initialMarkingIds={["m-charlie", "m-alpha", "m-rel-usa"]}
        onChange={() => {}}
        readOnly={true}
      />
    </div>
  );
}

export const ReadOnly: Story = {
  render: () => <ReadOnlyPicker />,
};

function WithBannerPicker() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "m-charlie",
    "m-alpha",
    "m-bravo",
    "m-no-foreign",
  ]);

  return (
    <div style={PICKER_STYLE}>
      <CbacPicker initialMarkingIds={selectedIds} onChange={setSelectedIds} />
    </div>
  );
}

export const WithBanner: Story = {
  render: () => <WithBannerPicker />,
};

function WithImpliedAndDisallowedPicker() {
  const selectedIds = useMemo(() => ["m-secret"], []);
  const impliedIds = useMemo(() => ["m-rel-usa"], []);
  const disallowedIds = useMemo(() => ["m-top-secret"], []);

  const markingStates = useMemo(
    () => computeMarkingStates(selectedIds, impliedIds, disallowedIds),
    [selectedIds, impliedIds, disallowedIds],
  );

  const noop = useCallback(() => {}, []);

  return (
    <div style={PICKER_STYLE}>
      <BaseCbacPicker
        categories={mockCategoryGroups}
        markingStates={markingStates}
        onMarkingToggle={noop}
      />
    </div>
  );
}

export const WithImpliedAndDisallowed: Story = {
  render: () => <WithImpliedAndDisallowedPicker />,
};

function InDialogPicker() {
  const [isOpen, setIsOpen] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>(EMPTY_SELECTED);

  const handleConfirm = useCallback((ids: string[]) => {
    setSelectedIds(ids);
    setIsOpen(false);
  }, []);

  const handleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return (
    <div>
      <button type="button" onClick={handleOpen}>
        Open Classification Picker
      </button>
      <CbacPickerDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onConfirm={handleConfirm}
        initialMarkingIds={selectedIds}
      />
    </div>
  );
}

const EXTRA_COMPARTMENT_COUNT = 20;

const extraCompartments = Array.from(
  { length: EXTRA_COMPARTMENT_COUNT },
  (_, index) => ({
    id: `m-extra-${index + 1}`,
    categoryId: "cat-compartment",
    name: `EXTRA ${String(index + 1).padStart(2, "0")}`,
    priority: String(index),
    prominence: "COMMON",
    createdTime: "2024-01-01T00:00:00Z",
    deleted: false,
  }),
);

/**
 * Pages CBAC markings by the requested `pageSize`, like the real endpoint,
 * with {@link EXTRA_COMPARTMENT_COUNT} generated compartments added so each
 * "Load more" visibly adds markings. The default mock returns every marking
 * in one response.
 */
const pagedMarkingsHandler = http.get(
  `${fauxFoundry.baseUrl}/api/v2/admin/markings`,
  async ({ request }) => {
    const url = new URL(request.url);
    const pageSize = Number(url.searchParams.get("pageSize") ?? "100");
    const offset = Number(url.searchParams.get("pageToken") ?? "0");
    const admin = fauxFoundry.getAdmin();
    const cbacCategoryIds = new Set(
      admin
        .listMarkingCategories()
        .data.filter((category) => category.markingType === "CBAC")
        .map((category) => category.id),
    );
    const markings = [
      ...admin
        .listMarkings()
        .data.filter((marking) => cbacCategoryIds.has(marking.categoryId)),
      ...extraCompartments,
    ];
    const nextOffset = offset + pageSize;
    await delay(300);
    return HttpResponse.json({
      data: markings.slice(offset, nextOffset),
      nextPageToken:
        nextOffset < markings.length ? String(nextOffset) : undefined,
    });
  },
);

function MoreMarkingsAvailablePicker() {
  const [selectedIds, setSelectedIds] = useState<string[]>(EMPTY_SELECTED);

  return (
    <div style={PICKER_STYLE}>
      <CbacPicker
        initialMarkingIds={selectedIds}
        onChange={setSelectedIds}
        pageSize={1}
      />
    </div>
  );
}

export const MoreMarkingsAvailable: Story = {
  render: () => <MoreMarkingsAvailablePicker />,
  parameters: {
    msw: {
      handlers: [pagedMarkingsHandler, ...fauxFoundry.handlers],
    },
    docs: {
      description: {
        story: `With \`pageSize={1}\`, the picker loads 5 markings, and each "Load more" loads 5 more.`,
      },
      source: {
        code: `<CbacPicker
  initialMarkingIds={selectedIds}
  onChange={setSelectedIds}
  pageSize={1}
/>`,
      },
    },
  },
};

export const InDialog: Story = {
  render: () => <InDialogPicker />,
};

export const BannerOnly: Story = {
  render: () => (
    <div style={BANNER_ROW_STYLE}>
      <BaseCbacBanner
        classificationString={mockBannerUnclassified.classificationString}
        textColor={mockBannerUnclassified.textColor}
        backgroundColors={mockBannerUnclassified.backgroundColors}
      />
      <BaseCbacBanner
        classificationString={mockBannerSecret.classificationString}
        textColor={mockBannerSecret.textColor}
        backgroundColors={mockBannerSecret.backgroundColors}
      />
      <BaseCbacBanner
        classificationString={mockBannerTopSecret.classificationString}
        textColor={mockBannerTopSecret.textColor}
        backgroundColors={mockBannerTopSecret.backgroundColors}
      />
      <BaseCbacBanner
        classificationString={mockBannerGradient.classificationString}
        textColor={mockBannerGradient.textColor}
        backgroundColors={mockBannerGradient.backgroundColors}
      />
    </div>
  ),
};

const EMPTY_BACKGROUND_COLORS: string[] = [];

export const BannerLoading: Story = {
  render: () => (
    <div style={BANNER_ROW_STYLE}>
      <BaseCbacBanner
        classificationString=""
        textColor=""
        backgroundColors={EMPTY_BACKGROUND_COLORS}
        isLoading={true}
      />
      <BaseCbacBanner
        classificationString={mockBannerSecret.classificationString}
        textColor={mockBannerSecret.textColor}
        backgroundColors={mockBannerSecret.backgroundColors}
      />
    </div>
  ),
};
