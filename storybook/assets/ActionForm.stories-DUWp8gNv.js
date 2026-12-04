import{j as m,g as d}from"./iframe-D2OXazHD.js";import{A as l}from"./action-form-BtRs4oD3.js";import"./preload-helper-Dp1pzeXC.js";import"./useDebouncedCallback-BDnx9LJl.js";import"./NonIdealState-BvHEDnTy.js";import"./index-D3m2g-DP.js";import"./isEqual-B9698kRw.js";import"./_baseIsEqual-BUvfXQOK.js";import"./PopoverPopup-DIAvDfhN.js";import"./InternalBackdrop-CvlaqoLQ.js";import"./useBaseUiId-DRUki_go.js";import"./composite-XDbe9fef.js";import"./index-tVqkS6qO.js";import"./index-Duuqd_YI.js";import"./index-DDmc2Hwt.js";import"./getDisabledMountTransitionStyles-D7eCw7Kf.js";import"./ToolbarRootContext-BvtlDRho.js";import"./Select-8AO7suYq.js";import"./useOsdkClient-B6VgoIK-.js";import"./Input-DWZnWppD.js";import"./useControlled-CZSPYhuO.js";import"./tick-BkxVIuJx.js";import"./svgIconContainer-Sn4dCe7D.js";import"./small-cross-Dg-uKhK2.js";import"./search-BkTgYIkI.js";import"./cross-DQtzihhr.js";import"./useValueChanged-BQpFz_QB.js";import"./getPseudoElementBounds-Bgv3tLT1.js";import"./CompositeItem-BSRzCKWW.js";import"./DropdownField-BSkIh5Ar.js";import"./makeExternalStore-B_skYcvk.js";import"./BaseForm-CZSx_-HM.js";import"./ActionButton-C_QqOawT.js";import"./Button-BGPl9Gst.js";import"./SkeletonBar-kuSCyxB0.js";import"./Tooltip-CYtM9MgX.js";import"./info-sign-D9lgeY9C.js";import"./TimePicker-C7p2IgVS.js";import"./chevron-up-C7Pjg050.js";import"./chevron-down-CewH4wtl.js";import"./iconLoader-IgmI63pZ.js";import"./Switch-BjyFejWV.js";import"./CompositeRoot-B75Kbw-9.js";import"./CollapsiblePanel-BHgimlQq.js";import"./error-BCGvXeOA.js";import"./assertUnreachable-tCT10eXl.js";import"./index-6As_0jJu.js";import"./withOsdkMetrics-BJbp2oc8.js";const{expect:n,fn:y,userEvent:t,waitFor:u,within:f}=__STORYBOOK_MODULE_TEST__,h=d.actionDefinition;function b({onSubmit:e}){return m.jsx("div",{className:"osdkFormCard",children:m.jsx(l,{actionDefinition:h,onSubmit:e,showFormTitle:!0})})}const r=y().mockName("onSubmit"),w=e=>{r(e)},ye={title:"Components/ActionForm",component:b,tags:["beta"],parameters:{controls:{expanded:!0},docs:{description:{component:"ActionForm fetches action metadata through @osdk/react, renders fields for each action parameter, validates user input, and submits through useOsdkAction."}}},argTypes:{onSubmit:{control:!1,table:{category:"Events"}}}},o={args:{onSubmit:w},play:async({canvasElement:e})=>{r.mockClear();const a=f(e);await t.type(await a.findByRole("textbox",{name:/Full name/u}),"Ada Lovelace");const i=await a.findByRole("textbox",{name:/Years of experience/u});await t.type(i,"3.7"),await n(i).toHaveValue("3.7"),await t.tab(),await n(i).toHaveValue("3"),await t.type(await a.findByRole("combobox",{name:/Start date/u}),"2026-01-15{Enter}"),await t.click(a.getByRole("button",{name:/submit/iu})),await u(()=>n(r).toHaveBeenCalledWith(n.objectContaining({yearsExperience:3,startDate:new Date(2026,0,15).toISOString()})))},parameters:{docs:{description:{story:"Shows ActionForm's default behavior: it maps action metadata to generated field components when no formFieldDefinitions are provided."},source:{code:`import { ActionForm } from "@osdk/react-components/action-form";

// ActionForm reads the action definition metadata and chooses default
// field components for supported parameter types.
//
// This story uses an action with this shape:
//
// {
//   apiName: "generatedFieldsStoryAction",
//   displayName: "Create employee profile",
//   parameters: {
//     fullName: {
//       displayName: "Full name",
//       dataType: { type: "string" },
//       required: true,
//     },
//     yearsExperience: {
//       displayName: "Years of experience",
//       dataType: { type: "integer" },
//     },
//     isRemote: {
//       displayName: "Remote employee",
//       dataType: { type: "boolean" },
//     },
//     startDate: {
//       displayName: "Start date",
//       dataType: { type: "timestamp" },
//     },
//     document: {
//       displayName: "Document",
//       dataType: { type: "attachment" },
//     },
//     manager: {
//       displayName: "Manager",
//       dataType: {
//         type: "object",
//         objectTypeApiName: "Employee",
//       },
//     },
//     reviewPool: {
//       displayName: "Review pool",
//       dataType: {
//         type: "objectSet",
//         objectTypeApiName: "Employee",
//       },
//     },
//   },
// }
//
// No formFieldDefinitions are passed here; the fields are generated from the
// action metadata above.
<ActionForm
  actionDefinition={generatedFieldsStoryAction.actionDefinition}
  showFormTitle={true}
/>`}}}};var p,s,c;o.parameters={...o.parameters,docs:{...(p=o.parameters)==null?void 0:p.docs,source:{originalSource:`{
  args: {
    onSubmit: handleSubmittedValues
  },
  play: async ({
    canvasElement
  }) => {
    submittedValuesSpy.mockClear();
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByRole("textbox", {
      name: /Full name/u
    }), "Ada Lovelace");

    // Integer fields keep fractional input while editing and truncate on blur.
    const yearsInput = await canvas.findByRole("textbox", {
      name: /Years of experience/u
    });
    await userEvent.type(yearsInput, "3.7");
    await expect(yearsInput).toHaveValue("3.7");
    await userEvent.tab();
    await expect(yearsInput).toHaveValue("3");
    await userEvent.type(await canvas.findByRole("combobox", {
      name: /Start date/u
    }), "2026-01-15{Enter}");
    await userEvent.click(canvas.getByRole("button", {
      name: /submit/iu
    }));

    // The date picker stores local midnight; submission converts it to ISO.
    await waitFor(() => expect(submittedValuesSpy).toHaveBeenCalledWith(expect.objectContaining({
      yearsExperience: 3,
      startDate: new Date(2026, 0, 15).toISOString()
    })));
  },
  parameters: {
    docs: {
      description: {
        story: "Shows ActionForm's default behavior: it maps action metadata to generated field components when no formFieldDefinitions are provided."
      },
      source: {
        code: \`import { ActionForm } from "@osdk/react-components/action-form";

// ActionForm reads the action definition metadata and chooses default
// field components for supported parameter types.
//
// This story uses an action with this shape:
//
// {
//   apiName: "generatedFieldsStoryAction",
//   displayName: "Create employee profile",
//   parameters: {
//     fullName: {
//       displayName: "Full name",
//       dataType: { type: "string" },
//       required: true,
//     },
//     yearsExperience: {
//       displayName: "Years of experience",
//       dataType: { type: "integer" },
//     },
//     isRemote: {
//       displayName: "Remote employee",
//       dataType: { type: "boolean" },
//     },
//     startDate: {
//       displayName: "Start date",
//       dataType: { type: "timestamp" },
//     },
//     document: {
//       displayName: "Document",
//       dataType: { type: "attachment" },
//     },
//     manager: {
//       displayName: "Manager",
//       dataType: {
//         type: "object",
//         objectTypeApiName: "Employee",
//       },
//     },
//     reviewPool: {
//       displayName: "Review pool",
//       dataType: {
//         type: "objectSet",
//         objectTypeApiName: "Employee",
//       },
//     },
//   },
// }
//
// No formFieldDefinitions are passed here; the fields are generated from the
// action metadata above.
<ActionForm
  actionDefinition={generatedFieldsStoryAction.actionDefinition}
  showFormTitle={true}
/>\`
      }
    }
  }
}`,...(c=(s=o.parameters)==null?void 0:s.docs)==null?void 0:c.source}}};const ue=["Default"];export{o as Default,ue as __namedExportsOrder,ye as default};
