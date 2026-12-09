import{j as r,M as s}from"./iframe-ZP__dnVo.js";import{P as p}from"./pdf-viewer-Bwn_j11s.js";import{E as d}from"./Employee-BAk2o20h.js";import{u as a}from"./useOsdkObject-S-zwKQ42.js";import"./preload-helper-Dp1pzeXC.js";import"./PdfViewer-BgR-noj_.js";import"./index-BninTkDG.js";import"./BasePdfViewer-h4HKUdka.js";import"./BasePdfViewer.module.css-C6l4ImeU.js";import"./PdfViewerAnnotationLayer-CgUKGyDT.js";import"./constants-DsXMS3N3.js";import"./usePdfDocument-vJwcfV28.js";import"./PdfViewerOutlineSidebar-C86gYarq.js";import"./PdfViewerSidebarHeader-Qby4v_lw.js";import"./useBaseUiId-DczHkxWU.js";import"./useControlled-BvrZCHbu.js";import"./CompositeRoot-CzRMXJ5Q.js";import"./CompositeItem-nQ1keDBJ.js";import"./ToolbarRootContext-BBE4b-t1.js";import"./composite-K-bJgVAW.js";import"./svgIconContainer-CGtNVA3N.js";import"./PdfViewerSearchBar-C269lLVW.js";import"./chevron-up-C4ZL-EwJ.js";import"./chevron-down-KfDkh6bs.js";import"./cross-U0vMdUgU.js";import"./PdfViewerSidebar-8HBP7oOa.js";import"./index-AEQNjfRn.js";import"./index-cC04Ou8s.js";import"./index-BWcBGhtx.js";import"./PdfViewerToolbar-CYG9WMyp.js";import"./Button-wHmq8S6X.js";import"./chevron-right-lk7dzAx7.js";import"./Input-BGq89wCW.js";import"./search-mQrAjw_W.js";import"./spin-Bs-piKiS.js";import"./error-Lh1_Vbjf.js";import"./withOsdkMetrics-Bft79GGj.js";import"./makeExternalStore-T3gIIjx8.js";const U={title:"Components/DocumentViewer/Renderers/PdfViewer",component:p,tags:["beta"],parameters:{controls:{expanded:!0}}},o={render:()=>{const{object:e,isLoading:n}=a(d,s);return n||!(e!=null&&e.employeeDocuments)?r.jsx("div",{style:{height:"600px"},children:"Loading OSDK media…"}):r.jsx("div",{style:{height:"600px"},children:r.jsx(p,{media:e.employeeDocuments})})},parameters:{docs:{source:{code:`// Access media from an OSDK object's media reference property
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
