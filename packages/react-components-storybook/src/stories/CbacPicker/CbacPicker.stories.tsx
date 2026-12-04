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

import { FauxFoundry } from "@osdk/faux";
import {
  BaseCbacBanner,
  BaseCbacPicker,
  CbacPicker,
  CbacPickerDialog,
  computeMarkingStates,
} from "@osdk/react-components/experimental/cbac-picker";
import type { Meta, StoryObj } from "@storybook/react-vite";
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

// The picker shows the first 500 CBAC markings (5 pages of 100), then a
// "Load more" button. This story's server has 520.
const manyMarkingsFoundry = new FauxFoundry(fauxFoundry.baseUrl);
manyMarkingsFoundry.getAdmin().registerMarkingCategory({
  id: "cat-compartment",
  name: "Compartments",
  description: "",
  categoryType: "CONJUNCTIVE",
  markingType: "CBAC",
  markings: [],
  createdTime: "2024-01-01T00:00:00Z",
  deleted: false,
});
for (let i = 1; i <= 520; i++) {
  const number = String(i).padStart(3, "0");
  manyMarkingsFoundry.getAdmin().registerMarking({
    id: `m-compartment-${number}`,
    categoryId: "cat-compartment",
    name: `COMPARTMENT ${number}`,
    createdTime: "2024-01-01T00:00:00Z",
    deleted: false,
  });
}

export const ManyMarkings: Story = {
  render: () => <InteractivePicker />,
  parameters: {
    msw: { handlers: manyMarkingsFoundry.handlers },
    docs: {
      description: {
        story: `The server has 520 markings. The picker shows the first 500, then "Load more".`,
      },
      source: {
        code: `<CbacPicker initialMarkingIds={selectedIds} onChange={setSelectedIds} />`,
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
