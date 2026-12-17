import{f as b,j as a,r as i}from"./iframe-BRuylt2i.js";import{O as u}from"./object-table-Clv-WDdt.js";import{E as h}from"./Employee-BAk2o20h.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-qMdtZx9V.js";import"./index-uUL3I1D-.js";import"./NonIdealState-DV8kDc2j.js";import"./Dialog-iNX8A3eM.js";import"./cross-D_fRy8t6.js";import"./svgIconContainer-CRrOiFB7.js";import"./useBaseUiId-Dfkn0Q4M.js";import"./InternalBackdrop-TmYshQth.js";import"./composite-BnKTVggY.js";import"./index-Bs2elPUa.js";import"./index-BEz7m-Vg.js";import"./index-ajwC5ZSd.js";import"./SkeletonBar-D7WhQ35U.js";import"./LoadingCell-N-2-oDxn.js";import"./ColumnConfigDialog-DLSpbCfo.js";import"./DraggableList-D76g4G58.js";import"./search-CnrQgI30.js";import"./Input-B2kXz9aL.js";import"./useControlled-BBllRHHW.js";import"./Button-DxrAPk8S.js";import"./small-cross-Ww9lWX7l.js";import"./ActionButton-D1tYJWf9.js";import"./Checkbox-Dd4aa_oH.js";import"./useValueChanged-B4JZuG03.js";import"./CollapsiblePanel-BZjL0aq2.js";import"./MultiColumnSortDialog-Ceh2Gn6u.js";import"./MenuTrigger-CLLxSHeP.js";import"./CompositeItem-CKTTY0xF.js";import"./ToolbarRootContext-D16kh5La.js";import"./getDisabledMountTransitionStyles-wcKgXBS3.js";import"./getPseudoElementBounds-Cd51FrOd.js";import"./chevron-down-BoOAKNiu.js";import"./index-Cw3_DTLc.js";import"./error-6NlC8YmW.js";import"./BaseCbacBanner-Cucf9avG.js";import"./makeExternalStore-Hd87HsYD.js";import"./Tooltip-DP8Q3lyL.js";import"./PopoverPopup-B0-tOdSI.js";import"./Select-CFeSn1Up.js";import"./useOsdkClient-uu4MR45A.js";import"./tick-ChPZ-h34.js";import"./DropdownField-Cv0lPDZF.js";import"./useDebouncedCallback-Cksipx3V.js";import"./isEqual-DKG4tuwB.js";import"./_baseIsEqual-94MSWJtc.js";import"./stableSerialize-DuX4BocA.js";import"./withOsdkMetrics-BrxGVKcT.js";const f=5,y={padding:"8px 16px",backgroundColor:"#3b82f6",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"},w=[{locator:{type:"property",id:"fullName"},columnName:"Full name",renderCell:e=>a.jsx("strong",{children:e.fullName})},{locator:{type:"property",id:"emailPrimaryWork"},columnName:"Email"},{locator:{type:"property",id:"jobTitle"},columnName:"Job title"},{locator:{type:"property",id:"department"},columnName:"Department"},{locator:{type:"property",id:"locationCity"},columnName:"City"}],Ee={title:"Components/ObjectTable/Features/Advanced",component:u,tags:["beta"],parameters:{msw:{handlers:[...b.handlers]}}},l={parameters:{docs:{description:{story:"Uses `tableRef.current.getSnapshot()` to build and download a CSV from the ObjectTable's data. The Full name column uses `renderCell`, but the CSV reads the column's accessor value rather than the rendered React element. Function-backed column failures surface as an `Error` instance from `row.getValue`, which the CSV renders as a literal marker."},source:{code:`const tableRef = useRef<ObjectTableHandle<typeof Employee>>(null);
const PAGE_SIZE = ${f};

const handleDownload = async () => {
  const snapshot = await tableRef.current?.getSnapshot();
  if (!snapshot) {
    return;
  }

  const csv = toCsv(snapshot.columns, snapshot.rows);
  downloadCsv(csv, "employees.csv");
};

return (
  <>
    <button onClick={handleDownload}>Download as CSV</button>
    <ObjectTable
      objectType={Employee}
      columnDefinitions={employeeColumns}
      pageSize={PAGE_SIZE}
      tableRef={tableRef}
    />
  </>
);`}}},render:()=>a.jsx(C,{})};function C(){const e=i.useRef(null),[n,t]=i.useState(!1),r=i.useCallback(async()=>{var o;t(!0);try{const s=await((o=e.current)==null?void 0:o.getSnapshot());if(!s)return;await g(E(s.columns,s.rows),"employees.csv")}finally{t(!1)}},[]);return a.jsxs("div",{className:"object-table-container",style:{height:"600px",display:"flex",flexDirection:"column"},children:[a.jsx("div",{style:{padding:"8px 0",marginBottom:8},children:a.jsx("button",{disabled:n,onClick:r,type:"button",style:{...y,...n?{cursor:"not-allowed",opacity:.6}:null},children:n?"Downloading…":"Download as CSV"})}),a.jsx(u,{objectType:h,columnDefinitions:w,pageSize:f,tableRef:e})]})}function E(e,n){return[e.map(t=>c(t.name)).join(","),...n.map(t=>e.map(r=>c(S(t.getValue(r.id)))).join(","))].join(`
`)}function S(e){if(e==null)return"";if(e instanceof Error)return"Error";if(typeof e=="string")return e;if(typeof e=="number"||typeof e=="boolean")return String(e);try{return JSON.stringify(e)??""}catch{return String(e)}}function c(e){return/[",\n\r]/u.test(e)?`"${e.replaceAll('"','""')}"`:e}async function g(e,n){const t=new Blob([e],{type:"text/csv;charset=utf-8"}),r=URL.createObjectURL(t),o=document.createElement("a");o.href=r,o.download=n,document.body.append(o),o.click(),o.remove(),await new Promise(s=>setTimeout(s,0)),URL.revokeObjectURL(r)}var p,m,d;l.parameters={...l.parameters,docs:{...(p=l.parameters)==null?void 0:p.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: "Uses \`tableRef.current.getSnapshot()\` to build and download a CSV from the ObjectTable's data. The Full name column uses \`renderCell\`, but the CSV reads the column's accessor value rather than the rendered React element. Function-backed column failures surface as an \`Error\` instance from \`row.getValue\`, which the CSV renders as a literal marker."
      },
      source: {
        code: \`const tableRef = useRef<ObjectTableHandle<typeof Employee>>(null);
const PAGE_SIZE = \${PAGE_SIZE};

const handleDownload = async () => {
  const snapshot = await tableRef.current?.getSnapshot();
  if (!snapshot) {
    return;
  }

  const csv = toCsv(snapshot.columns, snapshot.rows);
  downloadCsv(csv, "employees.csv");
};

return (
  <>
    <button onClick={handleDownload}>Download as CSV</button>
    <ObjectTable
      objectType={Employee}
      columnDefinitions={employeeColumns}
      pageSize={PAGE_SIZE}
      tableRef={tableRef}
    />
  </>
);\`
      }
    }
  },
  render: () => <LoadedDataDownloadExample />
}`,...(d=(m=l.parameters)==null?void 0:m.docs)==null?void 0:d.source}}};const Se=["WithLoadedDataDownload"];export{l as WithLoadedDataDownload,Se as __namedExportsOrder,Ee as default};
