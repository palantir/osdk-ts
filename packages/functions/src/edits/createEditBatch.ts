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

import type { Client } from "@osdk/client";

import type {
  AddLinkApiNames,
  AddLinkSources,
  AddLinkTargets,
  CreatableObjectOrInterfaceTypeProperties,
  CreatableObjectOrInterfaceTypes,
  DeletableObjectOrInterfaceLocators,
  EditBatch,
  RemoveLinkApiNames,
  RemoveLinkSources,
  RemoveLinkTargets,
  UpdatableObjectOrInterfaceLocatorProperties,
  UpdatableObjectOrInterfaceLocators,
} from "./EditBatch.js";
import { toFunctionEditValue } from "./toFunctionEditValue.js";
import type { AnyEdit } from "./types.js";
import { isInterfaceLocator } from "./types.js";

class InMemoryEditBatch<X extends AnyEdit = never> implements EditBatch<X> {
  private edits: X[] = [];

  public link<SOL extends AddLinkSources<X>, A extends AddLinkApiNames<X, SOL>>(
    source: SOL,
    apiName: A,
    target: AddLinkTargets<X, SOL, A>,
  ): void {
    const type = isInterfaceLocator(source) ? "addInterfaceLink" : "addLink";
    if (!Array.isArray(target)) {
      this.edits.push({
        type,
        source,
        apiName,
        target,
      } as unknown as X);
      return;
    }

    for (const elem of target) {
      this.edits.push({
        type,
        source,
        apiName,
        target: elem,
      } as unknown as X);
    }
  }

  public unlink<
    SOL extends RemoveLinkSources<X>,
    A extends RemoveLinkApiNames<X, SOL>,
  >(source: SOL, apiName: A, target: RemoveLinkTargets<X, SOL, A>): void {
    const type = isInterfaceLocator(source)
      ? "removeInterfaceLink"
      : "removeLink";
    if (!Array.isArray(target)) {
      this.edits.push({
        type,
        source,
        apiName,
        target,
      } as unknown as X);
      return;
    }

    for (const elem of target) {
      this.edits.push({
        type,
        source,
        apiName,
        target: elem,
      } as unknown as X);
    }
  }

  public create<OI extends CreatableObjectOrInterfaceTypes<X>>(
    objectOrInterfaceType: OI,
    properties: CreatableObjectOrInterfaceTypeProperties<X, OI>,
  ): void {
    const wireProperties = toFunctionEditValue(properties);
    if (objectOrInterfaceType.type === "interface") {
      this.edits.push({
        type: "createObjectForInterface",
        int: objectOrInterfaceType,
        properties: wireProperties,
      } as unknown as X);
      return;
    }

    this.edits.push({
      type: "createObject",
      obj: objectOrInterfaceType,
      properties: wireProperties,
    } as unknown as X);
  }

  public delete<OL extends DeletableObjectOrInterfaceLocators<X>>(
    obj: OL,
  ): void {
    if (isInterfaceLocator(obj)) {
      this.edits.push({
        type: "deleteObjectForInterface",
        obj,
      } as unknown as X);

      return;
    }

    this.edits.push({
      type: "deleteObject",
      obj,
    } as unknown as X);
  }

  public update<OL extends UpdatableObjectOrInterfaceLocators<X>>(
    obj: OL,
    properties: UpdatableObjectOrInterfaceLocatorProperties<X, OL>,
  ): void {
    const wireProperties = toFunctionEditValue(properties);
    if (Object.keys(wireProperties).length === 0) {
      return;
    }

    if (isInterfaceLocator(obj)) {
      this.edits.push({
        type: "updateObjectForInterface",
        obj,
        properties: wireProperties,
      } as unknown as X);

      return;
    }

    this.edits.push({
      type: "updateObject",
      obj,
      properties: wireProperties,
    } as unknown as X);
  }

  public getEdits(): X[] {
    return [...this.edits];
  }
}

export function createEditBatch<T extends AnyEdit = never>(
  _client: Client,
): EditBatch<T> {
  return new InMemoryEditBatch<T>();
}
