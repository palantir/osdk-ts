import{j as i}from"./iframe-D2OXazHD.js";import{O as p}from"./object-table-le1-PsrY.js";import{E as c}from"./Employee-BAk2o20h.js";import{d as l,o as u,T as d,a as y}from"./objectTableStoryHelpers-BLa9ZZsR.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-MsLnOcUe.js";import"./index-D3m2g-DP.js";import"./NonIdealState-BvHEDnTy.js";import"./Dialog-D6K7wU-j.js";import"./cross-DQtzihhr.js";import"./svgIconContainer-Sn4dCe7D.js";import"./useBaseUiId-DRUki_go.js";import"./InternalBackdrop-CvlaqoLQ.js";import"./composite-XDbe9fef.js";import"./index-tVqkS6qO.js";import"./index-Duuqd_YI.js";import"./index-DDmc2Hwt.js";import"./SkeletonBar-kuSCyxB0.js";import"./LoadingCell-DS_OqFPh.js";import"./ColumnConfigDialog-DHLDvGsI.js";import"./DraggableList-DM4VXyv2.js";import"./search-BkTgYIkI.js";import"./Input-DWZnWppD.js";import"./useControlled-CZSPYhuO.js";import"./Button-BGPl9Gst.js";import"./small-cross-Dg-uKhK2.js";import"./ActionButton-C_QqOawT.js";import"./Checkbox-CK8E3L7x.js";import"./useValueChanged-BQpFz_QB.js";import"./CollapsiblePanel-BHgimlQq.js";import"./MultiColumnSortDialog-Bkor4DS5.js";import"./MenuTrigger-Dra13bIy.js";import"./CompositeItem-BSRzCKWW.js";import"./ToolbarRootContext-BvtlDRho.js";import"./getDisabledMountTransitionStyles-D7eCw7Kf.js";import"./getPseudoElementBounds-Bgv3tLT1.js";import"./chevron-down-CewH4wtl.js";import"./index-DLhzWev7.js";import"./error-BCGvXeOA.js";import"./BaseCbacBanner-Cvh6OdH8.js";import"./makeExternalStore-B_skYcvk.js";import"./Tooltip-CYtM9MgX.js";import"./PopoverPopup-DIAvDfhN.js";import"./Select-8AO7suYq.js";import"./useOsdkClient-B6VgoIK-.js";import"./tick-BkxVIuJx.js";import"./DropdownField-BSkIh5Ar.js";import"./useDebouncedCallback-BDnx9LJl.js";import"./isEqual-B9698kRw.js";import"./_baseIsEqual-BUvfXQOK.js";import"./stableSerialize-c-vUprts.js";import"./withOsdkMetrics-BJbp2oc8.js";const{expect:e,screen:t,userEvent:T,within:f}=__STORYBOOK_MODULE_TEST__,Te={...u,title:"Components/ObjectTable"},n={args:{objectType:c,columnDefinitions:l},parameters:{docs:{description:{story:"Minimal setup showing Employee data with default column definitions."},source:{code:"<ObjectTable objectType={Employee} />"}}},render:o=>i.jsx("div",{className:"object-table-container",style:{height:"600px"},children:i.jsx(p,{...o})}),play:async({canvasElement:o})=>{const a=f(o);await a.findByText(d),await y(a,"fullName"),await e(await t.findByRole("menuitem",{name:"Sort ascending"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Sort descending"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Pin column"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Configure Columns"})).toBeInTheDocument(),await T.keyboard("{Escape}")}};var m,r,s;n.parameters={...n.parameters,docs:{...(m=n.parameters)==null?void 0:m.docs,source:{originalSource:`{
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
