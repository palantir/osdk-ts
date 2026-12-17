import{j as r,M as s}from"./iframe-BRuylt2i.js";import{P as p}from"./pdf-viewer-BZMFvVho.js";import{E as d}from"./Employee-BAk2o20h.js";import{u as a}from"./useOsdkObject-8qArtVJn.js";import"./preload-helper-Dp1pzeXC.js";import"./PdfViewer-BC2_QmtB.js";import"./index-uUL3I1D-.js";import"./BasePdfViewer-DxEUBhh2.js";import"./BasePdfViewer.module.css-WNTcqh_0.js";import"./PdfViewerAnnotationLayer-UUXZZiR3.js";import"./constants-DsXMS3N3.js";import"./usePdfDocument-Dt4eZGXo.js";import"./PdfViewerOutlineSidebar-kGFR-k9S.js";import"./PdfViewerSidebarHeader-DNuyGS-T.js";import"./useBaseUiId-Dfkn0Q4M.js";import"./useControlled-BBllRHHW.js";import"./CompositeRoot-5avuuJv1.js";import"./CompositeItem-CKTTY0xF.js";import"./ToolbarRootContext-D16kh5La.js";import"./composite-BnKTVggY.js";import"./svgIconContainer-CRrOiFB7.js";import"./PdfViewerSearchBar-DiPyNUl-.js";import"./chevron-up-GEqRLAWn.js";import"./chevron-down-BoOAKNiu.js";import"./cross-D_fRy8t6.js";import"./PdfViewerSidebar-BBfWDmyw.js";import"./index-Cw3_DTLc.js";import"./index-Bs2elPUa.js";import"./index-BEz7m-Vg.js";import"./PdfViewerToolbar-CkkXE61O.js";import"./Button-DxrAPk8S.js";import"./chevron-right-4bZoyMz5.js";import"./Input-B2kXz9aL.js";import"./search-CnrQgI30.js";import"./spin-CEkSEsMm.js";import"./error-6NlC8YmW.js";import"./withOsdkMetrics-BrxGVKcT.js";import"./makeExternalStore-Hd87HsYD.js";const U={title:"Components/DocumentViewer/Renderers/PdfViewer",component:p,tags:["beta"],parameters:{controls:{expanded:!0}}},o={render:()=>{const{object:e,isLoading:n}=a(d,s);return n||!(e!=null&&e.employeeDocuments)?r.jsx("div",{style:{height:"600px"},children:"Loading OSDK media…"}):r.jsx("div",{style:{height:"600px"},children:r.jsx(p,{media:e.employeeDocuments})})},parameters:{docs:{source:{code:`// Access media from an OSDK object's media reference property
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
