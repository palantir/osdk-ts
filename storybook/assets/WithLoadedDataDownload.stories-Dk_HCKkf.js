import{f as b,j as a,r as i}from"./iframe-ZP__dnVo.js";import{O as u}from"./object-table-BzQSATsR.js";import{E as h}from"./Employee-BAk2o20h.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-ui0A6Euq.js";import"./index-BninTkDG.js";import"./NonIdealState-Fgr8LH0r.js";import"./Dialog-CoAC1dHk.js";import"./cross-U0vMdUgU.js";import"./svgIconContainer-CGtNVA3N.js";import"./useBaseUiId-DczHkxWU.js";import"./InternalBackdrop-7e_VOTZU.js";import"./composite-K-bJgVAW.js";import"./index-cC04Ou8s.js";import"./index-BWcBGhtx.js";import"./index-DmqEprzu.js";import"./SkeletonBar-6tv8mcSA.js";import"./LoadingCell-Dd44Bon9.js";import"./ColumnConfigDialog-ChSPi9F4.js";import"./DraggableList-DSSdfITu.js";import"./search-mQrAjw_W.js";import"./Input-BGq89wCW.js";import"./useControlled-BvrZCHbu.js";import"./Button-wHmq8S6X.js";import"./small-cross-bhC2mvDi.js";import"./ActionButton-BJ85Qlbj.js";import"./Checkbox-BF983MBq.js";import"./useValueChanged-CLWej4zg.js";import"./CollapsiblePanel-Bg3PxOf-.js";import"./MultiColumnSortDialog-Du55FHpa.js";import"./MenuTrigger-CmqDHs0C.js";import"./CompositeItem-nQ1keDBJ.js";import"./ToolbarRootContext-BBE4b-t1.js";import"./getDisabledMountTransitionStyles-BnBU8qcg.js";import"./getPseudoElementBounds-DiX_HRjd.js";import"./chevron-down-KfDkh6bs.js";import"./index-AEQNjfRn.js";import"./error-Lh1_Vbjf.js";import"./BaseCbacBanner-CDaYmT2t.js";import"./makeExternalStore-T3gIIjx8.js";import"./Tooltip-C6WoFlWp.js";import"./PopoverPopup-CSc6ISx_.js";import"./Select-C40Kk1uo.js";import"./useOsdkClient-BS09jGEu.js";import"./tick-D0ncSJqV.js";import"./DropdownField-D5jcJ6c5.js";import"./useDebouncedCallback-DqTrtWQw.js";import"./isEqual-CVqgo8Kz.js";import"./_baseIsEqual-CXLdoyZn.js";import"./stableSerialize-DUWpNjzR.js";import"./withOsdkMetrics-Bft79GGj.js";const f=5,y={padding:"8px 16px",backgroundColor:"#3b82f6",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"},w=[{locator:{type:"property",id:"fullName"},columnName:"Full name",renderCell:e=>a.jsx("strong",{children:e.fullName})},{locator:{type:"property",id:"emailPrimaryWork"},columnName:"Email"},{locator:{type:"property",id:"jobTitle"},columnName:"Job title"},{locator:{type:"property",id:"department"},columnName:"Department"},{locator:{type:"property",id:"locationCity"},columnName:"City"}],Ee={title:"Components/ObjectTable/Features/Advanced",component:u,tags:["beta"],parameters:{msw:{handlers:[...b.handlers]}}},l={parameters:{docs:{description:{story:"Uses `tableRef.current.getSnapshot()` to build and download a CSV from the ObjectTable's data. The Full name column uses `renderCell`, but the CSV reads the column's accessor value rather than the rendered React element. Function-backed column failures surface as an `Error` instance from `row.getValue`, which the CSV renders as a literal marker."},source:{code:`const tableRef = useRef<ObjectTableHandle<typeof Employee>>(null);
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
