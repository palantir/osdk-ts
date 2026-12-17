import{j as i}from"./iframe-BRuylt2i.js";import{O as p}from"./object-table-Clv-WDdt.js";import{E as c}from"./Employee-BAk2o20h.js";import{d as l,o as u,T as d,a as y}from"./objectTableStoryHelpers-C4b8Asix.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-qMdtZx9V.js";import"./index-uUL3I1D-.js";import"./NonIdealState-DV8kDc2j.js";import"./Dialog-iNX8A3eM.js";import"./cross-D_fRy8t6.js";import"./svgIconContainer-CRrOiFB7.js";import"./useBaseUiId-Dfkn0Q4M.js";import"./InternalBackdrop-TmYshQth.js";import"./composite-BnKTVggY.js";import"./index-Bs2elPUa.js";import"./index-BEz7m-Vg.js";import"./index-ajwC5ZSd.js";import"./SkeletonBar-D7WhQ35U.js";import"./LoadingCell-N-2-oDxn.js";import"./ColumnConfigDialog-DLSpbCfo.js";import"./DraggableList-D76g4G58.js";import"./search-CnrQgI30.js";import"./Input-B2kXz9aL.js";import"./useControlled-BBllRHHW.js";import"./Button-DxrAPk8S.js";import"./small-cross-Ww9lWX7l.js";import"./ActionButton-D1tYJWf9.js";import"./Checkbox-Dd4aa_oH.js";import"./useValueChanged-B4JZuG03.js";import"./CollapsiblePanel-BZjL0aq2.js";import"./MultiColumnSortDialog-Ceh2Gn6u.js";import"./MenuTrigger-CLLxSHeP.js";import"./CompositeItem-CKTTY0xF.js";import"./ToolbarRootContext-D16kh5La.js";import"./getDisabledMountTransitionStyles-wcKgXBS3.js";import"./getPseudoElementBounds-Cd51FrOd.js";import"./chevron-down-BoOAKNiu.js";import"./index-Cw3_DTLc.js";import"./error-6NlC8YmW.js";import"./BaseCbacBanner-Cucf9avG.js";import"./makeExternalStore-Hd87HsYD.js";import"./Tooltip-DP8Q3lyL.js";import"./PopoverPopup-B0-tOdSI.js";import"./Select-CFeSn1Up.js";import"./useOsdkClient-uu4MR45A.js";import"./tick-ChPZ-h34.js";import"./DropdownField-Cv0lPDZF.js";import"./useDebouncedCallback-Cksipx3V.js";import"./isEqual-DKG4tuwB.js";import"./_baseIsEqual-94MSWJtc.js";import"./stableSerialize-DuX4BocA.js";import"./withOsdkMetrics-BrxGVKcT.js";const{expect:e,screen:t,userEvent:T,within:f}=__STORYBOOK_MODULE_TEST__,Te={...u,title:"Components/ObjectTable"},n={args:{objectType:c,columnDefinitions:l},parameters:{docs:{description:{story:"Minimal setup showing Employee data with default column definitions."},source:{code:"<ObjectTable objectType={Employee} />"}}},render:o=>i.jsx("div",{className:"object-table-container",style:{height:"600px"},children:i.jsx(p,{...o})}),play:async({canvasElement:o})=>{const a=f(o);await a.findByText(d),await y(a,"fullName"),await e(await t.findByRole("menuitem",{name:"Sort ascending"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Sort descending"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Pin column"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Configure Columns"})).toBeInTheDocument(),await T.keyboard("{Escape}")}};var m,r,s;n.parameters={...n.parameters,docs:{...(m=n.parameters)==null?void 0:m.docs,source:{originalSource:`{
  args: {
    objectType: Employee,
    columnDefinitions: defaultEmployeeColumns
  },
  parameters: {
    docs: {
      description: {
        story: "Minimal setup showing Employee data with default column definitions."
      },
      source: {
        code: \`<ObjectTable objectType={Employee} />\`
      }
    }
  },
  render: args => <div className="object-table-container" style={{
    height: "600px"
  }}>
      <ObjectTable {...args} />
    </div>,
  // Loads data, then opens a column header menu to confirm the default,
  // out-of-the-box header features are all present.
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);

    // Wait for the (MSW-mocked) rows to load.
    await canvas.findByText(TARGET_DATA);
    await openHeaderMenu(canvas, "fullName");
    await expect(await screen.findByRole("menuitem", {
      name: "Sort ascending"
    })).toBeInTheDocument();
    await expect(screen.getByRole("menuitem", {
      name: "Sort descending"
    })).toBeInTheDocument();
    await expect(screen.getByRole("menuitem", {
      name: "Pin column"
    })).toBeInTheDocument();
    await expect(screen.getByRole("menuitem", {
      name: "Configure Columns"
    })).toBeInTheDocument();

    // Dismiss the menu so the story is left in a clean state.
    await userEvent.keyboard("{Escape}");
  }
}`,...(s=(r=n.parameters)==null?void 0:r.docs)==null?void 0:s.source}}};const fe=["Default"];export{n as Default,fe as __namedExportsOrder,Te as default};
