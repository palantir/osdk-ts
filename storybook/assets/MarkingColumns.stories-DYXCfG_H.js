import{f as p,j as e}from"./iframe-CtTRhBb0.js";import{O as i}from"./object-table-C5CaMlTF.js";import{E as m}from"./Employee-BAk2o20h.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-CaIF7j8v.js";import"./index-DuqpBuY6.js";import"./NonIdealState-D5TCYupX.js";import"./Dialog-Da-3MrST.js";import"./cross-DlJQI8H8.js";import"./svgIconContainer-DPyk9JcS.js";import"./useBaseUiId--c6l0YsC.js";import"./InternalBackdrop-CRYm3da_.js";import"./composite-CwvsLHWZ.js";import"./index-BkGnP2m9.js";import"./index-XpJw8v4i.js";import"./index-BHHAXeuh.js";import"./SkeletonBar-BEFEP3SG.js";import"./LoadingCell-C-nM64xW.js";import"./ColumnConfigDialog-Dxd6Ny-C.js";import"./DraggableList-CqCgKQyU.js";import"./search-KE88jJF7.js";import"./Input-Du7wCsR_.js";import"./useControlled-Bd2njgz_.js";import"./Button-BOgkhQ-x.js";import"./small-cross-D-HFzj1K.js";import"./ActionButton-D93gCx3g.js";import"./Checkbox-BfCMgU7e.js";import"./useValueChanged-DqQpjKeC.js";import"./CollapsiblePanel-CMQMkbI3.js";import"./MultiColumnSortDialog-CfaEJKqi.js";import"./MenuTrigger-I26mDPqK.js";import"./CompositeItem-DqWhsVA_.js";import"./ToolbarRootContext-DvpmSZM0.js";import"./getDisabledMountTransitionStyles-DuYfjPAF.js";import"./getPseudoElementBounds-DyNyQA43.js";import"./chevron-down-CIWIBKrr.js";import"./index-Ba4stH0V.js";import"./error-B0MYMNO2.js";import"./BaseCbacBanner-D6mzN7Kk.js";import"./makeExternalStore-B9dsSeBQ.js";import"./Tooltip-CGl04fez.js";import"./PopoverPopup-WZ-XTa5K.js";import"./Select-CUEm8SLs.js";import"./useOsdkClient-B2AwP-Ql.js";import"./tick-CBNB6nMA.js";import"./DropdownField-C5TqKiz5.js";import"./useDebouncedCallback-CBHAmYON.js";import"./isEqual-fwxIfwPi.js";import"./_baseIsEqual-Dut8jlwe.js";import"./stableSerialize-DjITMezS.js";import"./withOsdkMetrics-7I20_Svs.js";const ar={title:"Components/ObjectTable/Features/Advanced",component:i,tags:["beta"],parameters:{msw:{handlers:[...p.handlers]},docs:{description:{component:"Exercises the full OSDK metadata → `useColumnDefs` → `renderDefaultCell` chain. The `Employee` mock includes a MANDATORY `classificationMarking` and a CBAC `clearanceMarking` array; `ObjectTable` reads `typeMetadata.markingType` from the wire metadata and routes each cell through the matching renderer (`CbacBanner` for CBAC, one banner per marking for MANDATORY)."}}}},r={args:{objectType:m,columnDefinitions:[{locator:{type:"property",id:"fullName"}},{locator:{type:"property",id:"department"}},{locator:{type:"property",id:"classificationMarking"}},{locator:{type:"property",id:"clearanceMarking"}}]},parameters:{docs:{source:{code:`const columnDefinitions = [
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
