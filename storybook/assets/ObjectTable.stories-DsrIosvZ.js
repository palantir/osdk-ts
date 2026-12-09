import{j as i}from"./iframe-ZP__dnVo.js";import{O as p}from"./object-table-BzQSATsR.js";import{E as c}from"./Employee-BAk2o20h.js";import{d as l,o as u,T as d,a as y}from"./objectTableStoryHelpers-1AqKt5Nb.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-ui0A6Euq.js";import"./index-BninTkDG.js";import"./NonIdealState-Fgr8LH0r.js";import"./Dialog-CoAC1dHk.js";import"./cross-U0vMdUgU.js";import"./svgIconContainer-CGtNVA3N.js";import"./useBaseUiId-DczHkxWU.js";import"./InternalBackdrop-7e_VOTZU.js";import"./composite-K-bJgVAW.js";import"./index-cC04Ou8s.js";import"./index-BWcBGhtx.js";import"./index-DmqEprzu.js";import"./SkeletonBar-6tv8mcSA.js";import"./LoadingCell-Dd44Bon9.js";import"./ColumnConfigDialog-ChSPi9F4.js";import"./DraggableList-DSSdfITu.js";import"./search-mQrAjw_W.js";import"./Input-BGq89wCW.js";import"./useControlled-BvrZCHbu.js";import"./Button-wHmq8S6X.js";import"./small-cross-bhC2mvDi.js";import"./ActionButton-BJ85Qlbj.js";import"./Checkbox-BF983MBq.js";import"./useValueChanged-CLWej4zg.js";import"./CollapsiblePanel-Bg3PxOf-.js";import"./MultiColumnSortDialog-Du55FHpa.js";import"./MenuTrigger-CmqDHs0C.js";import"./CompositeItem-nQ1keDBJ.js";import"./ToolbarRootContext-BBE4b-t1.js";import"./getDisabledMountTransitionStyles-BnBU8qcg.js";import"./getPseudoElementBounds-DiX_HRjd.js";import"./chevron-down-KfDkh6bs.js";import"./index-AEQNjfRn.js";import"./error-Lh1_Vbjf.js";import"./BaseCbacBanner-CDaYmT2t.js";import"./makeExternalStore-T3gIIjx8.js";import"./Tooltip-C6WoFlWp.js";import"./PopoverPopup-CSc6ISx_.js";import"./Select-C40Kk1uo.js";import"./useOsdkClient-BS09jGEu.js";import"./tick-D0ncSJqV.js";import"./DropdownField-D5jcJ6c5.js";import"./useDebouncedCallback-DqTrtWQw.js";import"./isEqual-CVqgo8Kz.js";import"./_baseIsEqual-CXLdoyZn.js";import"./stableSerialize-DUWpNjzR.js";import"./withOsdkMetrics-Bft79GGj.js";const{expect:e,screen:t,userEvent:T,within:f}=__STORYBOOK_MODULE_TEST__,Te={...u,title:"Components/ObjectTable"},n={args:{objectType:c,columnDefinitions:l},parameters:{docs:{description:{story:"Minimal setup showing Employee data with default column definitions."},source:{code:"<ObjectTable objectType={Employee} />"}}},render:o=>i.jsx("div",{className:"object-table-container",style:{height:"600px"},children:i.jsx(p,{...o})}),play:async({canvasElement:o})=>{const a=f(o);await a.findByText(d),await y(a,"fullName"),await e(await t.findByRole("menuitem",{name:"Sort ascending"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Sort descending"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Pin column"})).toBeInTheDocument(),await e(t.getByRole("menuitem",{name:"Configure Columns"})).toBeInTheDocument(),await T.keyboard("{Escape}")}};var m,r,s;n.parameters={...n.parameters,docs:{...(m=n.parameters)==null?void 0:m.docs,source:{originalSource:`{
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
