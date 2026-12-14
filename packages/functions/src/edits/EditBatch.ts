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
  CompileTimeMetadata,
  InterfaceDefinition,
  ObjectTypeDefinition,
} from "@osdk/client";

import type {
  AddInterfaceLink,
  AddLink,
  AnyEdit,
  CreateInterfaceInputProps,
  CreateObject,
  CreateObjectForInterface,
  CreateObjectInputProps,
  DeleteObject,
  DeleteObjectForInterface,
  InterfaceLocator,
  ObjectLocator,
  RemoveInterfaceLink,
  RemoveLink,
  UpdateInterfaceInputProps,
  UpdateObject,
  UpdateObjectForInterface,
  UpdateObjectInputProps,
} from "./types.js";

// Keep each link name paired with its source, target, and cardinality.
// Separate parameter unions would accept a target valid for only one possible name.
type LinkArgs<X extends AnyEdit> = X extends
  | AddLink<infer OTD, infer L>
  | RemoveLink<infer OTD, infer L>
  ? {
      [K in L]: [
        source: ObjectLocator<OTD>,
        apiName: K,
        target: CompileTimeMetadata<OTD>["links"][K]["multiplicity"] extends true
          ? AddLink<OTD, K>["target"] | Array<AddLink<OTD, K>["target"]>
          : AddLink<OTD, K>["target"],
      ];
    }[L]
  : X extends
        | AddInterfaceLink<infer ID, infer L>
        | RemoveInterfaceLink<infer ID, infer L>
    ? {
        [K in L]: [
          source: InterfaceLocator<ID>,
          apiName: K,
          target: CompileTimeMetadata<ID>["links"][K]["multiplicity"] extends true
            ?
                | AddInterfaceLink<ID, K>["target"]
                | Array<AddInterfaceLink<ID, K>["target"]>
            : AddInterfaceLink<ID, K>["target"],
        ];
      }[L]
    : never;

export type AddLinkArgs<X extends AnyEdit> = LinkArgs<
  Extract<X, { type: "addLink" }>
>;

export type RemoveLinkArgs<X extends AnyEdit> = LinkArgs<
  Extract<X, { type: "removeLink" }>
>;

export type AddInterfaceLinkArgs<X extends AnyEdit> = LinkArgs<
  Extract<X, { type: "addInterfaceLink" }>
>;

export type RemoveInterfaceLinkArgs<X extends AnyEdit> = LinkArgs<
  Extract<X, { type: "removeInterfaceLink" }>
>;

// CreateObject helper types
export type CreatableObjectOrInterfaceTypes<X extends AnyEdit> =
  X extends CreateObject<infer OTD>
    ? OTD
    : X extends CreateObjectForInterface<infer ID>
      ? ID
      : never;

// Returns the friendly INPUT property type callers pass to `create`, computed
// from the resolved definition. This is distinct from the edit's stored
// `properties` (the wire type returned by `getEdits()`).
export type CreatableObjectOrInterfaceTypeProperties<
  X extends AnyEdit,
  OI extends ObjectTypeDefinition | InterfaceDefinition,
> =
  X extends CreateObject<infer OTD>
    ? OTD extends OI
      ? CreateObjectInputProps<OTD>
      : never
    : X extends CreateObjectForInterface<infer ID>
      ? ID extends OI
        ? CreateInterfaceInputProps<ID>
        : never
      : never;

// DeleteObject helper types
export type DeletableObjectOrInterfaceLocators<X extends AnyEdit> =
  X extends DeleteObject<infer OTD>
    ? ObjectLocator<OTD>
    : X extends DeleteObjectForInterface<infer ID>
      ? InterfaceLocator<ID>
      : never;

// UpdateObject and UpdateInterface helper types
export type UpdatableObjectOrInterfaceLocators<X extends AnyEdit> =
  X extends UpdateObject<infer OTD>
    ? ObjectLocator<OTD>
    : X extends UpdateObjectForInterface<infer ID>
      ? InterfaceLocator<ID>
      : never;

// Returns the friendly INPUT property type callers pass to `update`. Match the
// edit by API name and explicitly require an interface locator for interface
// edits, then compute the input properties from the concrete definition.
export type UpdatableObjectOrInterfaceLocatorProperties<
  X extends AnyEdit,
  OL extends ObjectLocator<any>,
> = X extends UpdateObject<any> | UpdateObjectForInterface<any>
  ? OL["$apiName"] extends X["obj"]["$apiName"]
    ? X["obj"] extends InterfaceLocator<any>
      ? OL extends { $objectType: unknown }
        ? X extends UpdateObjectForInterface<infer ID>
          ? UpdateInterfaceInputProps<ID>
          : never
        : never
      : X extends UpdateObject<infer OTD>
        ? UpdateObjectInputProps<OTD>
        : never
    : never
  : never;

export interface EditBatch<X extends AnyEdit = never> {
  link: (...args: AddLinkArgs<X> | AddInterfaceLinkArgs<X>) => void;

  unlink: (...args: RemoveLinkArgs<X> | RemoveInterfaceLinkArgs<X>) => void;

  create: <OI extends CreatableObjectOrInterfaceTypes<X>>(
    objectOrInterfaceType: OI,
    properties: CreatableObjectOrInterfaceTypeProperties<X, OI>,
  ) => void;

  delete: <OL extends DeletableObjectOrInterfaceLocators<X>>(obj: OL) => void;

  update: <OL extends UpdatableObjectOrInterfaceLocators<X>>(
    obj: OL,
    properties: UpdatableObjectOrInterfaceLocatorProperties<X, OL>,
  ) => void;

  getEdits: () => X[];
}
