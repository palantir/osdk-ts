import{j as r}from"./iframe-ZP__dnVo.js";import{O as b}from"./object-table-BzQSATsR.js";import{E as i}from"./Employee-BAk2o20h.js";import{d as j,o as f,T as h}from"./objectTableStoryHelpers-1AqKt5Nb.js";import{u as g}from"./useOsdkClient-BS09jGEu.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-ui0A6Euq.js";import"./index-BninTkDG.js";import"./NonIdealState-Fgr8LH0r.js";import"./Dialog-CoAC1dHk.js";import"./cross-U0vMdUgU.js";import"./svgIconContainer-CGtNVA3N.js";import"./useBaseUiId-DczHkxWU.js";import"./InternalBackdrop-7e_VOTZU.js";import"./composite-K-bJgVAW.js";import"./index-cC04Ou8s.js";import"./index-BWcBGhtx.js";import"./index-DmqEprzu.js";import"./SkeletonBar-6tv8mcSA.js";import"./LoadingCell-Dd44Bon9.js";import"./ColumnConfigDialog-ChSPi9F4.js";import"./DraggableList-DSSdfITu.js";import"./search-mQrAjw_W.js";import"./Input-BGq89wCW.js";import"./useControlled-BvrZCHbu.js";import"./Button-wHmq8S6X.js";import"./small-cross-bhC2mvDi.js";import"./ActionButton-BJ85Qlbj.js";import"./Checkbox-BF983MBq.js";import"./useValueChanged-CLWej4zg.js";import"./CollapsiblePanel-Bg3PxOf-.js";import"./MultiColumnSortDialog-Du55FHpa.js";import"./MenuTrigger-CmqDHs0C.js";import"./CompositeItem-nQ1keDBJ.js";import"./ToolbarRootContext-BBE4b-t1.js";import"./getDisabledMountTransitionStyles-BnBU8qcg.js";import"./getPseudoElementBounds-DiX_HRjd.js";import"./chevron-down-KfDkh6bs.js";import"./index-AEQNjfRn.js";import"./error-Lh1_Vbjf.js";import"./BaseCbacBanner-CDaYmT2t.js";import"./makeExternalStore-T3gIIjx8.js";import"./Tooltip-C6WoFlWp.js";import"./PopoverPopup-CSc6ISx_.js";import"./Select-C40Kk1uo.js";import"./tick-D0ncSJqV.js";import"./DropdownField-D5jcJ6c5.js";import"./useDebouncedCallback-DqTrtWQw.js";import"./isEqual-CVqgo8Kz.js";import"./_baseIsEqual-CXLdoyZn.js";import"./stableSerialize-DUWpNjzR.js";import"./withOsdkMetrics-Bft79GGj.js";const u={type:"interface",apiName:"Worker"},{expect:n,within:d}=__STORYBOOK_MODULE_TEST__,ge={...f,title:"Components/ObjectTable/Features/Data Sources"},a={args:{objectType:i,columnDefinitions:j},parameters:{docs:{source:{code:`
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
