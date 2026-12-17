import{j as r}from"./iframe-BRuylt2i.js";import{O as b}from"./object-table-Clv-WDdt.js";import{E as i}from"./Employee-BAk2o20h.js";import{d as j,o as f,T as h}from"./objectTableStoryHelpers-C4b8Asix.js";import{u as g}from"./useOsdkClient-uu4MR45A.js";import"./preload-helper-Dp1pzeXC.js";import"./Table-qMdtZx9V.js";import"./index-uUL3I1D-.js";import"./NonIdealState-DV8kDc2j.js";import"./Dialog-iNX8A3eM.js";import"./cross-D_fRy8t6.js";import"./svgIconContainer-CRrOiFB7.js";import"./useBaseUiId-Dfkn0Q4M.js";import"./InternalBackdrop-TmYshQth.js";import"./composite-BnKTVggY.js";import"./index-Bs2elPUa.js";import"./index-BEz7m-Vg.js";import"./index-ajwC5ZSd.js";import"./SkeletonBar-D7WhQ35U.js";import"./LoadingCell-N-2-oDxn.js";import"./ColumnConfigDialog-DLSpbCfo.js";import"./DraggableList-D76g4G58.js";import"./search-CnrQgI30.js";import"./Input-B2kXz9aL.js";import"./useControlled-BBllRHHW.js";import"./Button-DxrAPk8S.js";import"./small-cross-Ww9lWX7l.js";import"./ActionButton-D1tYJWf9.js";import"./Checkbox-Dd4aa_oH.js";import"./useValueChanged-B4JZuG03.js";import"./CollapsiblePanel-BZjL0aq2.js";import"./MultiColumnSortDialog-Ceh2Gn6u.js";import"./MenuTrigger-CLLxSHeP.js";import"./CompositeItem-CKTTY0xF.js";import"./ToolbarRootContext-D16kh5La.js";import"./getDisabledMountTransitionStyles-wcKgXBS3.js";import"./getPseudoElementBounds-Cd51FrOd.js";import"./chevron-down-BoOAKNiu.js";import"./index-Cw3_DTLc.js";import"./error-6NlC8YmW.js";import"./BaseCbacBanner-Cucf9avG.js";import"./makeExternalStore-Hd87HsYD.js";import"./Tooltip-DP8Q3lyL.js";import"./PopoverPopup-B0-tOdSI.js";import"./Select-CFeSn1Up.js";import"./tick-ChPZ-h34.js";import"./DropdownField-Cv0lPDZF.js";import"./useDebouncedCallback-Cksipx3V.js";import"./isEqual-DKG4tuwB.js";import"./_baseIsEqual-94MSWJtc.js";import"./stableSerialize-DuX4BocA.js";import"./withOsdkMetrics-BrxGVKcT.js";const u={type:"interface",apiName:"Worker"},{expect:n,within:d}=__STORYBOOK_MODULE_TEST__,ge={...f,title:"Components/ObjectTable/Features/Data Sources"},a={args:{objectType:i,columnDefinitions:j},parameters:{docs:{source:{code:`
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
