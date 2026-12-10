import{j as m,g as d}from"./iframe-CtTRhBb0.js";import{A as l}from"./action-form-BARCosRK.js";import"./preload-helper-Dp1pzeXC.js";import"./useDebouncedCallback-CBHAmYON.js";import"./NonIdealState-D5TCYupX.js";import"./index-DuqpBuY6.js";import"./isEqual-fwxIfwPi.js";import"./_baseIsEqual-Dut8jlwe.js";import"./PopoverPopup-WZ-XTa5K.js";import"./InternalBackdrop-CRYm3da_.js";import"./useBaseUiId--c6l0YsC.js";import"./composite-CwvsLHWZ.js";import"./index-BkGnP2m9.js";import"./index-XpJw8v4i.js";import"./index-BHHAXeuh.js";import"./getDisabledMountTransitionStyles-DuYfjPAF.js";import"./ToolbarRootContext-DvpmSZM0.js";import"./Select-CUEm8SLs.js";import"./useOsdkClient-B2AwP-Ql.js";import"./Input-Du7wCsR_.js";import"./useControlled-Bd2njgz_.js";import"./tick-CBNB6nMA.js";import"./svgIconContainer-DPyk9JcS.js";import"./small-cross-D-HFzj1K.js";import"./search-KE88jJF7.js";import"./cross-DlJQI8H8.js";import"./useValueChanged-DqQpjKeC.js";import"./getPseudoElementBounds-DyNyQA43.js";import"./CompositeItem-DqWhsVA_.js";import"./DropdownField-C5TqKiz5.js";import"./makeExternalStore-B9dsSeBQ.js";import"./BaseForm-8uyU4jGr.js";import"./ActionButton-D93gCx3g.js";import"./Button-BOgkhQ-x.js";import"./SkeletonBar-BEFEP3SG.js";import"./Tooltip-CGl04fez.js";import"./info-sign-Bl-8VC9Q.js";import"./TimePicker-RhaNXojb.js";import"./chevron-up-Dr95WMCn.js";import"./chevron-down-CIWIBKrr.js";import"./iconLoader-3fUEGFYl.js";import"./Switch-C5Ry1RtP.js";import"./CompositeRoot-Bbl_o000.js";import"./CollapsiblePanel-CMQMkbI3.js";import"./error-B0MYMNO2.js";import"./assertUnreachable-tCT10eXl.js";import"./index-6As_0jJu.js";import"./withOsdkMetrics-7I20_Svs.js";const{expect:n,fn:y,userEvent:t,waitFor:u,within:f}=__STORYBOOK_MODULE_TEST__,h=d.actionDefinition;function b({onSubmit:e}){return m.jsx("div",{className:"osdkFormCard",children:m.jsx(l,{actionDefinition:h,onSubmit:e,showFormTitle:!0})})}const r=y().mockName("onSubmit"),w=e=>{r(e)},ye={title:"Components/ActionForm",component:b,tags:["beta"],parameters:{controls:{expanded:!0},docs:{description:{component:"ActionForm fetches action metadata through @osdk/react, renders fields for each action parameter, validates user input, and submits through useOsdkAction."}}},argTypes:{onSubmit:{control:!1,table:{category:"Events"}}}},o={args:{onSubmit:w},play:async({canvasElement:e})=>{r.mockClear();const a=f(e);await t.type(await a.findByRole("textbox",{name:/Full name/u}),"Ada Lovelace");const i=await a.findByRole("textbox",{name:/Years of experience/u});await t.type(i,"3.7"),await n(i).toHaveValue("3.7"),await t.tab(),await n(i).toHaveValue("3"),await t.type(await a.findByRole("combobox",{name:/Start date/u}),"2026-01-15{Enter}"),await t.click(a.getByRole("button",{name:/submit/iu})),await u(()=>n(r).toHaveBeenCalledWith(n.objectContaining({yearsExperience:3,startDate:new Date(2026,0,15).toISOString()})))},parameters:{docs:{description:{story:"Shows ActionForm's default behavior: it maps action metadata to generated field components when no formFieldDefinitions are provided."},source:{code:`import { ActionForm } from "@osdk/react-components/action-form";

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
