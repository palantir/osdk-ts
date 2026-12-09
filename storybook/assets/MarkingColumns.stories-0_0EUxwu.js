import{f as p,j as e}from"./iframe-ZP__dnVo.js";import{O as i}from"./object-table-BzQSATsR.js";import{E as m}from"./Employee-BAk2o20h.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-ui0A6Euq.js";import"./index-BninTkDG.js";import"./NonIdealState-Fgr8LH0r.js";import"./Dialog-CoAC1dHk.js";import"./cross-U0vMdUgU.js";import"./svgIconContainer-CGtNVA3N.js";import"./useBaseUiId-DczHkxWU.js";import"./InternalBackdrop-7e_VOTZU.js";import"./composite-K-bJgVAW.js";import"./index-cC04Ou8s.js";import"./index-BWcBGhtx.js";import"./index-DmqEprzu.js";import"./SkeletonBar-6tv8mcSA.js";import"./LoadingCell-Dd44Bon9.js";import"./ColumnConfigDialog-ChSPi9F4.js";import"./DraggableList-DSSdfITu.js";import"./search-mQrAjw_W.js";import"./Input-BGq89wCW.js";import"./useControlled-BvrZCHbu.js";import"./Button-wHmq8S6X.js";import"./small-cross-bhC2mvDi.js";import"./ActionButton-BJ85Qlbj.js";import"./Checkbox-BF983MBq.js";import"./useValueChanged-CLWej4zg.js";import"./CollapsiblePanel-Bg3PxOf-.js";import"./MultiColumnSortDialog-Du55FHpa.js";import"./MenuTrigger-CmqDHs0C.js";import"./CompositeItem-nQ1keDBJ.js";import"./ToolbarRootContext-BBE4b-t1.js";import"./getDisabledMountTransitionStyles-BnBU8qcg.js";import"./getPseudoElementBounds-DiX_HRjd.js";import"./chevron-down-KfDkh6bs.js";import"./index-AEQNjfRn.js";import"./error-Lh1_Vbjf.js";import"./BaseCbacBanner-CDaYmT2t.js";import"./makeExternalStore-T3gIIjx8.js";import"./Tooltip-C6WoFlWp.js";import"./PopoverPopup-CSc6ISx_.js";import"./Select-C40Kk1uo.js";import"./useOsdkClient-BS09jGEu.js";import"./tick-D0ncSJqV.js";import"./DropdownField-D5jcJ6c5.js";import"./useDebouncedCallback-DqTrtWQw.js";import"./isEqual-CVqgo8Kz.js";import"./_baseIsEqual-CXLdoyZn.js";import"./stableSerialize-DUWpNjzR.js";import"./withOsdkMetrics-Bft79GGj.js";const ar={title:"Components/ObjectTable/Features/Advanced",component:i,tags:["beta"],parameters:{msw:{handlers:[...p.handlers]},docs:{description:{component:"Exercises the full OSDK metadata → `useColumnDefs` → `renderDefaultCell` chain. The `Employee` mock includes a MANDATORY `classificationMarking` and a CBAC `clearanceMarking` array; `ObjectTable` reads `typeMetadata.markingType` from the wire metadata and routes each cell through the matching renderer (`CbacBanner` for CBAC, one banner per marking for MANDATORY)."}}}},r={args:{objectType:m,columnDefinitions:[{locator:{type:"property",id:"fullName"}},{locator:{type:"property",id:"department"}},{locator:{type:"property",id:"classificationMarking"}},{locator:{type:"property",id:"clearanceMarking"}}]},parameters:{docs:{source:{code:`const columnDefinitions = [
  { locator: { type: "property", id: "fullName" } },
  { locator: { type: "property", id: "department" } },
  // MANDATORY marking — rendered as one banner per marking
  { locator: { type: "property", id: "classificationMarking" } },
  // CBAC marking — rendered with CbacBanner
  { locator: { type: "property", id: "clearanceMarking" } },
];

<ObjectTable objectType={Employee} columnDefinitions={columnDefinitions} />`}}},render:a=>e.jsx("div",{style:{height:480},children:e.jsx(i,{...a})})};var t,o,n;r.parameters={...r.parameters,docs:{...(t=r.parameters)==null?void 0:t.docs,source:{originalSource:`{
  args: {
    objectType: Employee,
    columnDefinitions: [{
      locator: {
        type: "property",
        id: "fullName"
      }
    }, {
      locator: {
        type: "property",
        id: "department"
      }
    }, {
      locator: {
        type: "property",
        id: "classificationMarking"
      }
    }, {
      locator: {
        type: "property",
        id: "clearanceMarking"
      }
    }]
  },
  parameters: {
    docs: {
      source: {
        code: \`const columnDefinitions = [
  { locator: { type: "property", id: "fullName" } },
  { locator: { type: "property", id: "department" } },
  // MANDATORY marking — rendered as one banner per marking
  { locator: { type: "property", id: "classificationMarking" } },
  // CBAC marking — rendered with CbacBanner
  { locator: { type: "property", id: "clearanceMarking" } },
];

<ObjectTable objectType={Employee} columnDefinitions={columnDefinitions} />\`
      }
    }
  },
  render: args => <div style={{
    height: 480
  }}>
      <ObjectTable {...args} />
    </div>
}`,...(n=(o=r.parameters)==null?void 0:o.docs)==null?void 0:n.source}}};const pr=["MarkingColumns"];export{r as MarkingColumns,pr as __namedExportsOrder,ar as default};
