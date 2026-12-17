import{f as p,j as e}from"./iframe-BRuylt2i.js";import{O as i}from"./object-table-Clv-WDdt.js";import{E as m}from"./Employee-BAk2o20h.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-qMdtZx9V.js";import"./index-uUL3I1D-.js";import"./NonIdealState-DV8kDc2j.js";import"./Dialog-iNX8A3eM.js";import"./cross-D_fRy8t6.js";import"./svgIconContainer-CRrOiFB7.js";import"./useBaseUiId-Dfkn0Q4M.js";import"./InternalBackdrop-TmYshQth.js";import"./composite-BnKTVggY.js";import"./index-Bs2elPUa.js";import"./index-BEz7m-Vg.js";import"./index-ajwC5ZSd.js";import"./SkeletonBar-D7WhQ35U.js";import"./LoadingCell-N-2-oDxn.js";import"./ColumnConfigDialog-DLSpbCfo.js";import"./DraggableList-D76g4G58.js";import"./search-CnrQgI30.js";import"./Input-B2kXz9aL.js";import"./useControlled-BBllRHHW.js";import"./Button-DxrAPk8S.js";import"./small-cross-Ww9lWX7l.js";import"./ActionButton-D1tYJWf9.js";import"./Checkbox-Dd4aa_oH.js";import"./useValueChanged-B4JZuG03.js";import"./CollapsiblePanel-BZjL0aq2.js";import"./MultiColumnSortDialog-Ceh2Gn6u.js";import"./MenuTrigger-CLLxSHeP.js";import"./CompositeItem-CKTTY0xF.js";import"./ToolbarRootContext-D16kh5La.js";import"./getDisabledMountTransitionStyles-wcKgXBS3.js";import"./getPseudoElementBounds-Cd51FrOd.js";import"./chevron-down-BoOAKNiu.js";import"./index-Cw3_DTLc.js";import"./error-6NlC8YmW.js";import"./BaseCbacBanner-Cucf9avG.js";import"./makeExternalStore-Hd87HsYD.js";import"./Tooltip-DP8Q3lyL.js";import"./PopoverPopup-B0-tOdSI.js";import"./Select-CFeSn1Up.js";import"./useOsdkClient-uu4MR45A.js";import"./tick-ChPZ-h34.js";import"./DropdownField-Cv0lPDZF.js";import"./useDebouncedCallback-Cksipx3V.js";import"./isEqual-DKG4tuwB.js";import"./_baseIsEqual-94MSWJtc.js";import"./stableSerialize-DuX4BocA.js";import"./withOsdkMetrics-BrxGVKcT.js";const ar={title:"Components/ObjectTable/Features/Advanced",component:i,tags:["beta"],parameters:{msw:{handlers:[...p.handlers]},docs:{description:{component:"Exercises the full OSDK metadata → `useColumnDefs` → `renderDefaultCell` chain. The `Employee` mock includes a MANDATORY `classificationMarking` and a CBAC `clearanceMarking` array; `ObjectTable` reads `typeMetadata.markingType` from the wire metadata and routes each cell through the matching renderer (`CbacBanner` for CBAC, one banner per marking for MANDATORY)."}}}},r={args:{objectType:m,columnDefinitions:[{locator:{type:"property",id:"fullName"}},{locator:{type:"property",id:"department"}},{locator:{type:"property",id:"classificationMarking"}},{locator:{type:"property",id:"clearanceMarking"}}]},parameters:{docs:{source:{code:`const columnDefinitions = [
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
