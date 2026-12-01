/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import type {
  ActionDefinition,
  ActionEditResponse,
  ActionValidationResponse,
} from "@osdk/api";

import type {
  FieldKey,
  FieldValueType,
  FormFieldDefinition,
  RendererFieldDefinition,
} from "./FormFieldApi.js";

/**
 * Props for the ActionForm component.
 *
 * A discriminated union ensures that controlled mode (formState provided)
 * always requires onFormStateChange, and uncontrolled mode makes `onFormStateChange` optional
 */
export type ActionFormProps<Q extends ActionDefinition<unknown>> =
  | (ActionFormConfigProps<Q> & {
      /**
       * The current form values.
       * If provided, the form state is controlled.
       */
      formState: FormState<Q>;
      /**
       * Called when a field value changes, with a state updater.
       * Required when the form state is controlled; also fires in
       * uncontrolled mode so callers can observe changes.
       */
      onFormStateChange: (
        updater: (prevState: FormState<Q>) => FormState<Q>,
      ) => void;
    })
  | (ActionFormConfigProps<Q> & {
      formState?: undefined;
      onFormStateChange?: (
        updater: (prevState: FormState<Q>) => FormState<Q>,
      ) => void;
    });

/**
 * Determines how the form fields are specified. At most one of the two props
 * may be non-nullish:
 *
 * 1. Neither prop — fields are auto-generated from action metadata.
 * 2. `formFieldDefinitions` — a flat list of field definitions.
 * 3. `formContentDefinitions` — fields and sections for richer layout.
 *
 * Both props accept `null` or `undefined` so callers can forward an optional
 * value without branching on it.
 */
type ActionFormContentConfig<Q extends ActionDefinition<unknown>> =
  | {
      /** Custom flat list of field definitions. */
      formFieldDefinitions?: ReadonlyArray<FormFieldDefinition<Q>> | null;
      formContentDefinitions?: null;
    }
  | {
      /** Ordered list of fields and sections that define the form layout. */
      formContentDefinitions?: ReadonlyArray<ActionFormContentItem<Q>> | null;
      formFieldDefinitions?: null;
    };

type ActionFormConfigProps<Q extends ActionDefinition<unknown>> =
  ActionFormBaseConfigProps<Q> & ActionFormContentConfig<Q>;

interface ActionFormBaseConfigProps<
  Q extends ActionDefinition<unknown>,
> extends Pick<BaseFormProps, "formTitle" | "isSubmitDisabled"> {
  /**
   * The OSDK action definition. Its parameters drive the rendered fields
   * and the submission.
   */
  actionDefinition: Q;

  /**
   * Whether to show the form title.
   *
   * @default false
   */
  showFormTitle?: boolean;

  /**
   * If supplied, this will override the default submit action.
   * By default, the action's applyAction will be called.
   *
   * @param formState all field values when onSubmit is called
   * @param applyAction the function to execute the action
   * @returns a promise of the submission response
   */
  onSubmit?: (
    formState: FormState<Q>,
    applyAction: (
      formState: FormState<Q>,
    ) => Promise<ActionEditResponse | undefined>,
  ) => Promise<unknown> | void;

  /**
   * Called with the validation response each time the form validates the action:
   * 500 ms after a field change and before submit. Not called when `onSubmit` is provided.
   *
   * @param results the validation response
   */
  onValidationResponse?: (results: ActionValidationResponse) => void;

  /**
   * Called when the action is successfully executed from a non-validateOnly submission
   *
   * @param results the submission response
   */
  onSuccess?: (results: ActionEditResponse | undefined) => void;

  /**
   * Called when action metadata fails to load or form submission fails.
   *
   * @param error the error that occurred
   */
  onError?: (error: FormError) => void;
}

/**
 * Form values mapping parameter names to their values
 */
export type FormState<Q extends ActionDefinition<unknown>> = {
  [K in FieldKey<Q>]?: FieldValueType<Q, K>;
};

/**
 * Form error discriminated union
 */
export type FormError =
  | { type: "submission"; error: unknown }
  | { type: "unknown"; error: unknown };

/**
 * Generic content item parameterized by its field-definition type.
 * Both the OSDK-typed and renderer-level content items derive from this
 * so their structure cannot diverge.
 */
type BaseContentItem<F, S extends BaseSectionDefinition<F>> =
  | { type: "field"; definition: F }
  | { type: "section"; key: string; definition: S };

/**
 * Generic section definition parameterized by its field-definition type.
 */
interface BaseSectionDefinition<F> {
  /** Section heading. */
  title: string;
  /** Optional description below the heading. */
  description?: string;
  /** The fields rendered inside this section. */
  fields: ReadonlyArray<F>;
  /**
   * Whether the section starts collapsed.
   * @default false
   */
  collapsedByDefault?: boolean;
  /**
   * Whether to show the title bar.
   * @default true
   */
  showTitleBar?: boolean;
  /**
   * Number of columns for fields.
   * @default 1
   */
  columnCount?: 1 | 2;
  /**
   * Visual style. `"box"` = bordered card, `"minimal"` = heading only.
   * @default "box"
   */
  style?: "box" | "minimal";
}

/**
 * A single item in the ActionForm content array — either a standalone
 * field or a section that groups multiple fields.
 */
export type ActionFormContentItem<Q extends ActionDefinition<unknown>> =
  BaseContentItem<FormFieldDefinition<Q>, ActionFormSectionDefinition<Q>>;

/**
 * Configuration for a section in the ActionForm.
 */
export interface ActionFormSectionDefinition<
  Q extends ActionDefinition<unknown>,
> extends BaseSectionDefinition<FormFieldDefinition<Q>> {}

/**
 * A single item in the form content array — either a standalone field
 * or a section that groups multiple fields.
 */
export type FormContentItem = BaseContentItem<
  RendererFieldDefinition,
  FormSectionDefinition
>;

/**
 * Configuration for a form section — a visual group of fields with
 * optional title bar, collapse behavior, and multi-column layout.
 */
export interface FormSectionDefinition extends BaseSectionDefinition<RendererFieldDefinition> {}

/**
 * Props for the `BaseForm` component, which renders a form without
 * OSDK data fetching.
 *
 * Uses a discriminated union so that controlled mode (`formState` provided)
 * always requires `onFieldValueChange`; uncontrolled mode omits `formState`
 * (`onFieldValueChange` stays optional).
 * `onSubmit` receives the current form state so callers can access values
 * even in uncontrolled mode.
 */
export type BaseFormProps = BaseFormCommonProps &
  (
    | {
        /**
         * The current field values keyed by field key.
         * If provided, the form state is controlled.
         */
        formState: Record<string, unknown>;
        /**
         * Called when a field value changes.
         * Required when the form state is controlled; also fires in
         * uncontrolled mode so callers can observe changes.
         */
        onFieldValueChange: (fieldKey: string, value: unknown) => void;
      }
    | {
        formState?: undefined;
        onFieldValueChange?: (fieldKey: string, value: unknown) => void;
      }
  );

/**
 * A message surfaced in the form footer error indicator.
 * The label is optional — omit it for errors not tied to a specific field.
 */
export interface FormErrorEntry {
  label?: string;
  message: string;
}

interface BaseFormCommonProps {
  /** Title shown in the form header. Omit to hide the header. */
  formTitle?: string;
  /** The fields and sections to render, in order. */
  formContent: ReadonlyArray<FormContentItem>;
  /** Called when the form is submitted with valid values. Receives the current form state. */
  onSubmit: (formState: Record<string, unknown>) => Promise<void> | void;
  /** Whether the submit button is disabled. Default `false`. */
  isSubmitDisabled?: boolean;
  /** Whether a submission is in progress. Shows the submit button in a pending state. Default `false`. */
  isPending?: boolean;
  /** Whether the form is loading its fields. Shows a skeleton placeholder. Default `false`. */
  isLoading?: boolean;
  /** Additional CSS class name for the root element. */
  className?: string;
  /** Label for the submit button. Default `"Submit"`. */
  submitButtonText?: string;
  /** Visual variant of the submit button. Default `"primary"`. */
  submitButtonVariant?: "primary" | "secondary";
  /**
   * External validation errors to display in the footer error indicator
   * alongside field errors. Controlled: the caller owns the array and is
   * responsible for clearing it (e.g. on field change). BaseForm never
   * modifies this value.
   *
   * @default undefined (no external errors)
   */
  validationErrors?: ReadonlyArray<FormErrorEntry>;
}
