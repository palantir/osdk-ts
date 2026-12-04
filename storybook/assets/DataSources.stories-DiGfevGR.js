import{j as r}from"./iframe-D2OXazHD.js";import{O as b}from"./object-table-le1-PsrY.js";import{E as i}from"./Employee-BAk2o20h.js";import{d as j,o as f,T as h}from"./objectTableStoryHelpers-BLa9ZZsR.js";import{u as g}from"./useOsdkClient-B6VgoIK-.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-MsLnOcUe.js";import"./index-D3m2g-DP.js";import"./NonIdealState-BvHEDnTy.js";import"./Dialog-D6K7wU-j.js";import"./cross-DQtzihhr.js";import"./svgIconContainer-Sn4dCe7D.js";import"./useBaseUiId-DRUki_go.js";import"./InternalBackdrop-CvlaqoLQ.js";import"./composite-XDbe9fef.js";import"./index-tVqkS6qO.js";import"./index-Duuqd_YI.js";import"./index-DDmc2Hwt.js";import"./SkeletonBar-kuSCyxB0.js";import"./LoadingCell-DS_OqFPh.js";import"./ColumnConfigDialog-DHLDvGsI.js";import"./DraggableList-DM4VXyv2.js";import"./search-BkTgYIkI.js";import"./Input-DWZnWppD.js";import"./useControlled-CZSPYhuO.js";import"./Button-BGPl9Gst.js";import"./small-cross-Dg-uKhK2.js";import"./ActionButton-C_QqOawT.js";import"./Checkbox-CK8E3L7x.js";import"./useValueChanged-BQpFz_QB.js";import"./CollapsiblePanel-BHgimlQq.js";import"./MultiColumnSortDialog-Bkor4DS5.js";import"./MenuTrigger-Dra13bIy.js";import"./CompositeItem-BSRzCKWW.js";import"./ToolbarRootContext-BvtlDRho.js";import"./getDisabledMountTransitionStyles-D7eCw7Kf.js";import"./getPseudoElementBounds-Bgv3tLT1.js";import"./chevron-down-CewH4wtl.js";import"./index-DLhzWev7.js";import"./error-BCGvXeOA.js";import"./BaseCbacBanner-Cvh6OdH8.js";import"./makeExternalStore-B_skYcvk.js";import"./Tooltip-CYtM9MgX.js";import"./PopoverPopup-DIAvDfhN.js";import"./Select-8AO7suYq.js";import"./tick-BkxVIuJx.js";import"./DropdownField-BSkIh5Ar.js";import"./useDebouncedCallback-BDnx9LJl.js";import"./isEqual-B9698kRw.js";import"./_baseIsEqual-BUvfXQOK.js";import"./stableSerialize-c-vUprts.js";import"./withOsdkMetrics-BJbp2oc8.js";const u={type:"interface",apiName:"Worker"},{expect:n,within:d}=__STORYBOOK_MODULE_TEST__,ge={...f,title:"Components/ObjectTable/Features/Data Sources"},a={args:{objectType:i,columnDefinitions:j},parameters:{docs:{source:{code:`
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
