import{j as r,M as s}from"./iframe-CtTRhBb0.js";import{P as p}from"./pdf-viewer-CjnBFLWg.js";import{E as d}from"./Employee-BAk2o20h.js";import{u as a}from"./useOsdkObject-Bh5j7LEZ.js";import"./preload-helper-Dp1pzeXC.js";import"./PdfViewer-w1R7CKqp.js";import"./index-DuqpBuY6.js";import"./BasePdfViewer-Db1SUBux.js";import"./BasePdfViewer.module.css-rO36kLTd.js";import"./PdfViewerAnnotationLayer-BM1M1Pcs.js";import"./constants-DsXMS3N3.js";import"./usePdfDocument-Be0nsiq9.js";import"./PdfViewerOutlineSidebar-tybJqnIi.js";import"./PdfViewerSidebarHeader-C3DluZtD.js";import"./useBaseUiId--c6l0YsC.js";import"./useControlled-Bd2njgz_.js";import"./CompositeRoot-Bbl_o000.js";import"./CompositeItem-DqWhsVA_.js";import"./ToolbarRootContext-DvpmSZM0.js";import"./composite-CwvsLHWZ.js";import"./svgIconContainer-DPyk9JcS.js";import"./PdfViewerSearchBar-DLwJaUoX.js";import"./chevron-up-Dr95WMCn.js";import"./chevron-down-CIWIBKrr.js";import"./cross-DlJQI8H8.js";import"./PdfViewerSidebar-9XEfqMRo.js";import"./index-Ba4stH0V.js";import"./index-BkGnP2m9.js";import"./index-XpJw8v4i.js";import"./PdfViewerToolbar-CZf6rNs1.js";import"./Button-BOgkhQ-x.js";import"./chevron-right-BJNRadHL.js";import"./Input-Du7wCsR_.js";import"./search-KE88jJF7.js";import"./spin-CVAvvqRr.js";import"./error-B0MYMNO2.js";import"./withOsdkMetrics-7I20_Svs.js";import"./makeExternalStore-B9dsSeBQ.js";const U={title:"Components/DocumentViewer/Renderers/PdfViewer",component:p,tags:["beta"],parameters:{controls:{expanded:!0}}},o={render:()=>{const{object:e,isLoading:n}=a(d,s);return n||!(e!=null&&e.employeeDocuments)?r.jsx("div",{style:{height:"600px"},children:"Loading OSDK media…"}):r.jsx("div",{style:{height:"600px"},children:r.jsx(p,{media:e.employeeDocuments})})},parameters:{docs:{source:{code:`// Access media from an OSDK object's media reference property
const employee = useOsdkObject(Employee, employeePk);
<PdfViewer media={employee.employeeDocuments} />`}}}};var t,m,i;o.parameters={...o.parameters,docs:{...(t=o.parameters)==null?void 0:t.docs,source:{originalSource:`{
  render: () => {
    const {
      object: employee,
      isLoading
    } = useOsdkObject(Employee, MEDIA_EMPLOYEE_PK);
    if (isLoading || !employee?.employeeDocuments) {
      return <div style={{
        height: "600px"
      }}>Loading OSDK media…</div>;
    }
    return <div style={{
      height: "600px"
    }}>
        <PdfViewer media={employee.employeeDocuments} />
      </div>;
  },
  parameters: {
    docs: {
      source: {
        code: \`// Access media from an OSDK object's media reference property
const employee = useOsdkObject(Employee, employeePk);
<PdfViewer media={employee.employeeDocuments} />\`
      }
    }
  }
}`,...(i=(m=o.parameters)==null?void 0:m.docs)==null?void 0:i.source}}};const W=["Default"];export{o as Default,W as __namedExportsOrder,U as default};
