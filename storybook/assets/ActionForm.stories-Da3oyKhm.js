import{j as m,g as d}from"./iframe-BRuylt2i.js";import{A as l}from"./action-form-Cd3r8N0L.js";import"./preload-helper-Dp1pzeXC.js";import"./useDebouncedCallback-Cksipx3V.js";import"./NonIdealState-DV8kDc2j.js";import"./index-uUL3I1D-.js";import"./isEqual-DKG4tuwB.js";import"./_baseIsEqual-94MSWJtc.js";import"./PopoverPopup-B0-tOdSI.js";import"./InternalBackdrop-TmYshQth.js";import"./useBaseUiId-Dfkn0Q4M.js";import"./composite-BnKTVggY.js";import"./index-Bs2elPUa.js";import"./index-BEz7m-Vg.js";import"./index-ajwC5ZSd.js";import"./getDisabledMountTransitionStyles-wcKgXBS3.js";import"./ToolbarRootContext-D16kh5La.js";import"./Select-CFeSn1Up.js";import"./useOsdkClient-uu4MR45A.js";import"./Input-B2kXz9aL.js";import"./useControlled-BBllRHHW.js";import"./tick-ChPZ-h34.js";import"./svgIconContainer-CRrOiFB7.js";import"./small-cross-Ww9lWX7l.js";import"./search-CnrQgI30.js";import"./cross-D_fRy8t6.js";import"./useValueChanged-B4JZuG03.js";import"./getPseudoElementBounds-Cd51FrOd.js";import"./CompositeItem-CKTTY0xF.js";import"./DropdownField-Cv0lPDZF.js";import"./makeExternalStore-Hd87HsYD.js";import"./BaseForm-BYc_FvMp.js";import"./ActionButton-D1tYJWf9.js";import"./Button-DxrAPk8S.js";import"./SkeletonBar-D7WhQ35U.js";import"./Tooltip-DP8Q3lyL.js";import"./info-sign-DEsFZzwO.js";import"./TimePicker-Cl2N9Me-.js";import"./chevron-up-GEqRLAWn.js";import"./chevron-down-BoOAKNiu.js";import"./iconLoader-BgQkHH_7.js";import"./Switch-Dmz5AWu9.js";import"./CompositeRoot-5avuuJv1.js";import"./CollapsiblePanel-BZjL0aq2.js";import"./error-6NlC8YmW.js";import"./assertUnreachable-tCT10eXl.js";import"./index-6As_0jJu.js";import"./withOsdkMetrics-BrxGVKcT.js";const{expect:n,fn:y,userEvent:t,waitFor:u,within:f}=__STORYBOOK_MODULE_TEST__,h=d.actionDefinition;function b({onSubmit:e}){return m.jsx("div",{className:"osdkFormCard",children:m.jsx(l,{actionDefinition:h,onSubmit:e,showFormTitle:!0})})}const r=y().mockName("onSubmit"),w=e=>{r(e)},ye={title:"Components/ActionForm",component:b,tags:["beta"],parameters:{controls:{expanded:!0},docs:{description:{component:"ActionForm fetches action metadata through @osdk/react, renders fields for each action parameter, validates user input, and submits through useOsdkAction."}}},argTypes:{onSubmit:{control:!1,table:{category:"Events"}}}},o={args:{onSubmit:w},play:async({canvasElement:e})=>{r.mockClear();const a=f(e);await t.type(await a.findByRole("textbox",{name:/Full name/u}),"Ada Lovelace");const i=await a.findByRole("textbox",{name:/Years of experience/u});await t.type(i,"3.7"),await n(i).toHaveValue("3.7"),await t.tab(),await n(i).toHaveValue("3"),await t.type(await a.findByRole("combobox",{name:/Start date/u}),"2026-01-15{Enter}"),await t.click(a.getByRole("button",{name:/submit/iu})),await u(()=>n(r).toHaveBeenCalledWith(n.objectContaining({yearsExperience:3,startDate:new Date(2026,0,15).toISOString()})))},parameters:{docs:{description:{story:"Shows ActionForm's default behavior: it maps action metadata to generated field components when no formFieldDefinitions are provided."},source:{code:`import { ActionForm } from "@osdk/react-components/action-form";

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
