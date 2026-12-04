import{j as r,M as s}from"./iframe-D2OXazHD.js";import{P as p}from"./pdf-viewer-DT5GcX6q.js";import{E as d}from"./Employee-BAk2o20h.js";import{u as a}from"./useOsdkObject-DX50DdIH.js";import"./preload-helper-Dp1pzeXC.js";import"./PdfViewer-DBgUbBe_.js";import"./index-D3m2g-DP.js";import"./BasePdfViewer-BVyAWDZm.js";import"./BasePdfViewer.module.css-B_WdvXFd.js";import"./PdfViewerAnnotationLayer-BrrFJfTr.js";import"./constants-DsXMS3N3.js";import"./usePdfDocument-C0sbrrQu.js";import"./PdfViewerOutlineSidebar-BS-CtmhS.js";import"./PdfViewerSidebarHeader-CM0RE2gi.js";import"./useBaseUiId-DRUki_go.js";import"./useControlled-CZSPYhuO.js";import"./CompositeRoot-B75Kbw-9.js";import"./CompositeItem-BSRzCKWW.js";import"./ToolbarRootContext-BvtlDRho.js";import"./composite-XDbe9fef.js";import"./svgIconContainer-Sn4dCe7D.js";import"./PdfViewerSearchBar-D66aMKmj.js";import"./chevron-up-C7Pjg050.js";import"./chevron-down-CewH4wtl.js";import"./cross-DQtzihhr.js";import"./PdfViewerSidebar-fYPxz2aE.js";import"./index-DLhzWev7.js";import"./index-tVqkS6qO.js";import"./index-Duuqd_YI.js";import"./PdfViewerToolbar-CYr-iTa5.js";import"./Button-BGPl9Gst.js";import"./chevron-right-DiXjxMUd.js";import"./Input-DWZnWppD.js";import"./search-BkTgYIkI.js";import"./spin-BaW6wotK.js";import"./error-BCGvXeOA.js";import"./withOsdkMetrics-BJbp2oc8.js";import"./makeExternalStore-B_skYcvk.js";const U={title:"Components/DocumentViewer/Renderers/PdfViewer",component:p,tags:["beta"],parameters:{controls:{expanded:!0}}},o={render:()=>{const{object:e,isLoading:n}=a(d,s);return n||!(e!=null&&e.employeeDocuments)?r.jsx("div",{style:{height:"600px"},children:"Loading OSDK media…"}):r.jsx("div",{style:{height:"600px"},children:r.jsx(p,{media:e.employeeDocuments})})},parameters:{docs:{source:{code:`// Access media from an OSDK object's media reference property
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
