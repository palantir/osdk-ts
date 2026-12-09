import{j as m,g as d}from"./iframe-ZP__dnVo.js";import{A as l}from"./action-form-B18uVnjj.js";import"./preload-helper-Dp1pzeXC.js";import"./useDebouncedCallback-DqTrtWQw.js";import"./NonIdealState-Fgr8LH0r.js";import"./index-BninTkDG.js";import"./isEqual-CVqgo8Kz.js";import"./_baseIsEqual-CXLdoyZn.js";import"./PopoverPopup-CSc6ISx_.js";import"./InternalBackdrop-7e_VOTZU.js";import"./useBaseUiId-DczHkxWU.js";import"./composite-K-bJgVAW.js";import"./index-cC04Ou8s.js";import"./index-BWcBGhtx.js";import"./index-DmqEprzu.js";import"./getDisabledMountTransitionStyles-BnBU8qcg.js";import"./ToolbarRootContext-BBE4b-t1.js";import"./Select-C40Kk1uo.js";import"./useOsdkClient-BS09jGEu.js";import"./Input-BGq89wCW.js";import"./useControlled-BvrZCHbu.js";import"./tick-D0ncSJqV.js";import"./svgIconContainer-CGtNVA3N.js";import"./small-cross-bhC2mvDi.js";import"./search-mQrAjw_W.js";import"./cross-U0vMdUgU.js";import"./useValueChanged-CLWej4zg.js";import"./getPseudoElementBounds-DiX_HRjd.js";import"./CompositeItem-nQ1keDBJ.js";import"./DropdownField-D5jcJ6c5.js";import"./makeExternalStore-T3gIIjx8.js";import"./BaseForm-BvH3Tirv.js";import"./ActionButton-BJ85Qlbj.js";import"./Button-wHmq8S6X.js";import"./SkeletonBar-6tv8mcSA.js";import"./Tooltip-C6WoFlWp.js";import"./info-sign-CfU5Gmm6.js";import"./TimePicker-CD38h5V8.js";import"./chevron-up-C4ZL-EwJ.js";import"./chevron-down-KfDkh6bs.js";import"./iconLoader-j3gzrL1p.js";import"./Switch-DpczhNpV.js";import"./CompositeRoot-CzRMXJ5Q.js";import"./CollapsiblePanel-Bg3PxOf-.js";import"./error-Lh1_Vbjf.js";import"./assertUnreachable-tCT10eXl.js";import"./index-6As_0jJu.js";import"./withOsdkMetrics-Bft79GGj.js";const{expect:n,fn:y,userEvent:t,waitFor:u,within:f}=__STORYBOOK_MODULE_TEST__,h=d.actionDefinition;function b({onSubmit:e}){return m.jsx("div",{className:"osdkFormCard",children:m.jsx(l,{actionDefinition:h,onSubmit:e,showFormTitle:!0})})}const r=y().mockName("onSubmit"),w=e=>{r(e)},ye={title:"Components/ActionForm",component:b,tags:["beta"],parameters:{controls:{expanded:!0},docs:{description:{component:"ActionForm fetches action metadata through @osdk/react, renders fields for each action parameter, validates user input, and submits through useOsdkAction."}}},argTypes:{onSubmit:{control:!1,table:{category:"Events"}}}},o={args:{onSubmit:w},play:async({canvasElement:e})=>{r.mockClear();const a=f(e);await t.type(await a.findByRole("textbox",{name:/Full name/u}),"Ada Lovelace");const i=await a.findByRole("textbox",{name:/Years of experience/u});await t.type(i,"3.7"),await n(i).toHaveValue("3.7"),await t.tab(),await n(i).toHaveValue("3"),await t.type(await a.findByRole("combobox",{name:/Start date/u}),"2026-01-15{Enter}"),await t.click(a.getByRole("button",{name:/submit/iu})),await u(()=>n(r).toHaveBeenCalledWith(n.objectContaining({yearsExperience:3,startDate:new Date(2026,0,15).toISOString()})))},parameters:{docs:{description:{story:"Shows ActionForm's default behavior: it maps action metadata to generated field components when no formFieldDefinitions are provided."},source:{code:`import { ActionForm } from "@osdk/react-components/action-form";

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
