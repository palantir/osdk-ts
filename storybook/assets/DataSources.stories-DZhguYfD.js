import{j as r}from"./iframe-CtTRhBb0.js";import{O as b}from"./object-table-C5CaMlTF.js";import{E as i}from"./Employee-BAk2o20h.js";import{d as j,o as f,T as h}from"./objectTableStoryHelpers-BXwd6fjE.js";import{u as g}from"./useOsdkClient-B2AwP-Ql.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-CaIF7j8v.js";import"./index-DuqpBuY6.js";import"./NonIdealState-D5TCYupX.js";import"./Dialog-Da-3MrST.js";import"./cross-DlJQI8H8.js";import"./svgIconContainer-DPyk9JcS.js";import"./useBaseUiId--c6l0YsC.js";import"./InternalBackdrop-CRYm3da_.js";import"./composite-CwvsLHWZ.js";import"./index-BkGnP2m9.js";import"./index-XpJw8v4i.js";import"./index-BHHAXeuh.js";import"./SkeletonBar-BEFEP3SG.js";import"./LoadingCell-C-nM64xW.js";import"./ColumnConfigDialog-Dxd6Ny-C.js";import"./DraggableList-CqCgKQyU.js";import"./search-KE88jJF7.js";import"./Input-Du7wCsR_.js";import"./useControlled-Bd2njgz_.js";import"./Button-BOgkhQ-x.js";import"./small-cross-D-HFzj1K.js";import"./ActionButton-D93gCx3g.js";import"./Checkbox-BfCMgU7e.js";import"./useValueChanged-DqQpjKeC.js";import"./CollapsiblePanel-CMQMkbI3.js";import"./MultiColumnSortDialog-CfaEJKqi.js";import"./MenuTrigger-I26mDPqK.js";import"./CompositeItem-DqWhsVA_.js";import"./ToolbarRootContext-DvpmSZM0.js";import"./getDisabledMountTransitionStyles-DuYfjPAF.js";import"./getPseudoElementBounds-DyNyQA43.js";import"./chevron-down-CIWIBKrr.js";import"./index-Ba4stH0V.js";import"./error-B0MYMNO2.js";import"./BaseCbacBanner-D6mzN7Kk.js";import"./makeExternalStore-B9dsSeBQ.js";import"./Tooltip-CGl04fez.js";import"./PopoverPopup-WZ-XTa5K.js";import"./Select-CUEm8SLs.js";import"./tick-CBNB6nMA.js";import"./DropdownField-C5TqKiz5.js";import"./useDebouncedCallback-CBHAmYON.js";import"./isEqual-fwxIfwPi.js";import"./_baseIsEqual-Dut8jlwe.js";import"./stableSerialize-DjITMezS.js";import"./withOsdkMetrics-7I20_Svs.js";const u={type:"interface",apiName:"Worker"},{expect:n,within:d}=__STORYBOOK_MODULE_TEST__,ge={...f,title:"Components/ObjectTable/Features/Data Sources"},a={args:{objectType:i,columnDefinitions:j},parameters:{docs:{source:{code:`
const client = useOsdkClient();
const employeeObjectSet = client(Employee).where({
  jobProfile: "Marketing Manager",
});
return <ObjectTable objectType={Employee} objectSet={employeeObjectSet} />`}}},render:t=>{const T=g()(i).where({jobProfile:"Marketing Manager"});return r.jsx("div",{className:"object-table-container",style:{height:"600px"},children:r.jsx(b,{...t,objectType:i,objectSet:T})})},play:async({canvasElement:t})=>{const e=d(t);await e.findAllByText("Marketing Manager"),await n(e.getAllByText("Marketing Manager").length).toBeGreaterThan(1),await n(e.queryByText("Content Manager")).not.toBeInTheDocument()}},o={args:{objectType:u},parameters:{docs:{description:{story:"Pass an interface type instead of an object type. The table shows the interface's properties (email, name, employeeNumber) and any object implementing the interface will be displayed."},source:{code:`import { WorkerInterface } from "./types/WorkerInterface";

<ObjectTable objectType={WorkerInterface} />`}}},render:t=>r.jsx("div",{className:"object-table-container",style:{height:"600px"},children:r.jsx(b,{...t})}),play:async({canvasElement:t})=>{const e=d(t);await e.findByText(h),await n(e.getByText("Name")).toBeInTheDocument(),await n(e.getByText("Email")).toBeInTheDocument()}};var c,s,m;a.parameters={...a.parameters,docs:{...(c=a.parameters)==null?void 0:c.docs,source:{originalSource:`{
  args: {
    objectType: Employee,
    columnDefinitions: defaultEmployeeColumns
  },
  parameters: {
    docs: {
      source: {
        code: \`
const client = useOsdkClient();
const employeeObjectSet = client(Employee).where({
  jobProfile: "Marketing Manager",
});
return <ObjectTable objectType={Employee} objectSet={employeeObjectSet} />\`
      }
    }
  },
  render: args => {
    const client = useOsdkClient();
    const employeeObjectSet = client(Employee).where({
      jobProfile: "Marketing Manager"
    });
    return <div className="object-table-container" style={{
      height: "600px"
    }}>
        <ObjectTable {...args} objectType={Employee} objectSet={employeeObjectSet} />
      </div>;
  },
  // The object set is filtered to \`jobProfile: "Marketing Manager"\`
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    // Wait for the (MSW-mocked) rows to load.
    await canvas.findAllByText("Marketing Manager");
    await expect(canvas.getAllByText("Marketing Manager").length).toBeGreaterThan(1);
    await expect(canvas.queryByText("Content Manager")).not.toBeInTheDocument();
  }
}`,...(m=(s=a.parameters)==null?void 0:s.docs)==null?void 0:m.source}}};var p,l,y;o.parameters={...o.parameters,docs:{...(p=o.parameters)==null?void 0:p.docs,source:{originalSource:`{
  args: {
    objectType: WorkerInterface as unknown as typeof Employee
  },
  parameters: {
    docs: {
      description: {
        story: "Pass an interface type instead of an object type. The table shows the interface's " + "properties (email, name, employeeNumber) and any object implementing the interface " + "will be displayed."
      },
      source: {
        code: \`import { WorkerInterface } from "./types/WorkerInterface";

<ObjectTable objectType={WorkerInterface} />\`
      }
    }
  },
  render: args => <div className="object-table-container" style={{
    height: "600px"
  }}>
      <ObjectTable {...args} />
    </div>,
  // The interface exposes name/email/employeeNumber; objects implementing it
  // (Employees) render with those mapped properties (name ← fullName).
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);

    // Interface "name" maps to the Employee's fullName.
    await canvas.findByText(TARGET_DATA);

    // The interface's columns are shown by their display names.
    await expect(canvas.getByText("Name")).toBeInTheDocument();
    await expect(canvas.getByText("Email")).toBeInTheDocument();
  }
}`,...(y=(l=o.parameters)==null?void 0:l.docs)==null?void 0:y.source}}};const ue=["WithObjectSet","WithInterfaceType"];export{o as WithInterfaceType,a as WithObjectSet,ue as __namedExportsOrder,ge as default};
