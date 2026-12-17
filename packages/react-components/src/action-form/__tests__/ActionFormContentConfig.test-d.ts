/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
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

import type { ActionDefinition } from "@osdk/api";

import type {
  ActionFormContentItem,
  ActionFormProps,
  FormFieldDefinition,
} from "../../public/action-form.js";

declare const action: ActionDefinition<unknown>;
declare const fields: ReadonlyArray<
  FormFieldDefinition<ActionDefinition<unknown>>
>;
declare const content: ReadonlyArray<
  ActionFormContentItem<ActionDefinition<unknown>>
>;

({ actionDefinition: action }) satisfies ActionFormProps<
  ActionDefinition<unknown>
>;
({
  actionDefinition: action,
  formFieldDefinitions: fields,
}) satisfies ActionFormProps<ActionDefinition<unknown>>;
({
  actionDefinition: action,
  formContentDefinitions: content,
}) satisfies ActionFormProps<ActionDefinition<unknown>>;
({
  actionDefinition: action,
  formFieldDefinitions: undefined,
  formContentDefinitions: undefined,
}) satisfies ActionFormProps<ActionDefinition<unknown>>;

// Wrappers commonly forward an optional prop for a generic action unchanged.
export function forwardOptionalDefinitions<A extends ActionDefinition<unknown>>(
  actionDefinition: A,
  formFieldDefinitions: ReadonlyArray<FormFieldDefinition<A>> | undefined,
  formContentDefinitions: ReadonlyArray<ActionFormContentItem<A>> | undefined,
): [ActionFormProps<A>, ActionFormProps<A>] {
  return [
    { actionDefinition, formFieldDefinitions },
    { actionDefinition, formContentDefinitions },
  ];
}

({
  actionDefinition: action,
  formFieldDefinitions: fields,
  formContentDefinitions: content,
  // @ts-expect-error Only one of formFieldDefinitions and formContentDefinitions may be set
}) satisfies ActionFormProps<ActionDefinition<unknown>>;

({
  actionDefinition: action,
  // @ts-expect-error null is not an accepted value
  formFieldDefinitions: null,
}) satisfies ActionFormProps<ActionDefinition<unknown>>;
