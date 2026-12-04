import{f as p,j as e}from"./iframe-D2OXazHD.js";import{O as i}from"./object-table-le1-PsrY.js";import{E as m}from"./Employee-BAk2o20h.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-MsLnOcUe.js";import"./index-D3m2g-DP.js";import"./NonIdealState-BvHEDnTy.js";import"./Dialog-D6K7wU-j.js";import"./cross-DQtzihhr.js";import"./svgIconContainer-Sn4dCe7D.js";import"./useBaseUiId-DRUki_go.js";import"./InternalBackdrop-CvlaqoLQ.js";import"./composite-XDbe9fef.js";import"./index-tVqkS6qO.js";import"./index-Duuqd_YI.js";import"./index-DDmc2Hwt.js";import"./SkeletonBar-kuSCyxB0.js";import"./LoadingCell-DS_OqFPh.js";import"./ColumnConfigDialog-DHLDvGsI.js";import"./DraggableList-DM4VXyv2.js";import"./search-BkTgYIkI.js";import"./Input-DWZnWppD.js";import"./useControlled-CZSPYhuO.js";import"./Button-BGPl9Gst.js";import"./small-cross-Dg-uKhK2.js";import"./ActionButton-C_QqOawT.js";import"./Checkbox-CK8E3L7x.js";import"./useValueChanged-BQpFz_QB.js";import"./CollapsiblePanel-BHgimlQq.js";import"./MultiColumnSortDialog-Bkor4DS5.js";import"./MenuTrigger-Dra13bIy.js";import"./CompositeItem-BSRzCKWW.js";import"./ToolbarRootContext-BvtlDRho.js";import"./getDisabledMountTransitionStyles-D7eCw7Kf.js";import"./getPseudoElementBounds-Bgv3tLT1.js";import"./chevron-down-CewH4wtl.js";import"./index-DLhzWev7.js";import"./error-BCGvXeOA.js";import"./BaseCbacBanner-Cvh6OdH8.js";import"./makeExternalStore-B_skYcvk.js";import"./Tooltip-CYtM9MgX.js";import"./PopoverPopup-DIAvDfhN.js";import"./Select-8AO7suYq.js";import"./useOsdkClient-B6VgoIK-.js";import"./tick-BkxVIuJx.js";import"./DropdownField-BSkIh5Ar.js";import"./useDebouncedCallback-BDnx9LJl.js";import"./isEqual-B9698kRw.js";import"./_baseIsEqual-BUvfXQOK.js";import"./stableSerialize-c-vUprts.js";import"./withOsdkMetrics-BJbp2oc8.js";const ar={title:"Components/ObjectTable/Features/Advanced",component:i,tags:["beta"],parameters:{msw:{handlers:[...p.handlers]},docs:{description:{component:"Exercises the full OSDK metadata → `useColumnDefs` → `renderDefaultCell` chain. The `Employee` mock includes a MANDATORY `classificationMarking` and a CBAC `clearanceMarking` array; `ObjectTable` reads `typeMetadata.markingType` from the wire metadata and routes each cell through the matching renderer (`CbacBanner` for CBAC, one banner per marking for MANDATORY)."}}}},r={args:{objectType:m,columnDefinitions:[{locator:{type:"property",id:"fullName"}},{locator:{type:"property",id:"department"}},{locator:{type:"property",id:"classificationMarking"}},{locator:{type:"property",id:"clearanceMarking"}}]},parameters:{docs:{source:{code:`const columnDefinitions = [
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
