/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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
  OntologyIrBaseFormatter,
  OntologyIrValueTypeReferenceWithMetadata,
  SharedPropertyTypeGothamMapping,
  Visibility,
} from "@osdk/client.unstable";

import { createValidationIssueCollector } from "../validation.js";
import { cloneDefinition } from "./cloneDefinition.js";
import type { EntityPermission } from "./common/EntityPermission.js";
import { asEntityStableId } from "./common/OntologyEntityBase.js";
import { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import {
  namespace,
  ontologyDefinition,
  updateOntology,
} from "./defineOntology.js";
import type { Nullability } from "./properties/Nullability.js";
import { type PropertyTypeType } from "./properties/PropertyTypeType.js";
import type { ReducerType } from "./properties/ReducerType.js";
import { type SharedPropertyType } from "./properties/SharedPropertyType.js";
import {
  defaultTypeClasses,
  getPropertyTypeName,
  hasRenderHints,
  shouldNotHaveRenderHints,
} from "./propertyConversionUtils.js";
import {
  validateDisplayMetadataLengths,
  validateStructFieldMetadata,
} from "./validateMetadataLengths.js";

export interface SharedPropertyTypeDefinition {
  apiName: string;
  /**
   * Stable identifier that uniquely identifies this shared property type across renames.
   * Defaults to `apiName` when omitted. Do not change after deployment, or it
   * will be treated as a new shared property type.
   */
  id?: string;
  type: PropertyTypeType;
  array?: boolean;
  reducers?: Array<ReducerType>;
  description?: string;
  displayName?: string;
  valueType?: OntologyIrValueTypeReferenceWithMetadata;
  visibility?: Visibility;
  nullability?: Nullability;
  typeClasses?: SharedPropertyType["typeClasses"];
  aliases?: Array<string>;
  gothamMapping?: SharedPropertyTypeGothamMapping;
  baseFormatter?: OntologyIrBaseFormatter;
  permission?: EntityPermission;
}

export function defineSharedPropertyType(
  sptDefInput: SharedPropertyTypeDefinition,
): SharedPropertyType {
  const collector = createValidationIssueCollector();
  const sptDef = cloneDefinition(sptDefInput);
  const apiName = namespace + sptDef.apiName;
  const sptId = asEntityStableId(sptDef.id ?? apiName);
  collector.check(
    ontologyDefinition[OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE][apiName] ===
      undefined,
    {
      code: "duplicate_definition",
      message: `Shared property type ${apiName} already exists`,
      path: ["apiName"],
    },
  );
  collector.check(
    !Object.values(
      ontologyDefinition[OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE],
    ).some((existing) => existing.apiName !== apiName && existing.id === sptId),
    {
      code: "duplicate_definition",
      message: `Shared property type with id "${sptId}" already exists`,
      path: ["id"],
    },
  );

  collector.check(
    !shouldNotHaveRenderHints(sptDef.type) ||
      !hasRenderHints(sptDef.typeClasses),
    `Shared property type ${apiName} of type '${getPropertyTypeName(
      sptDef.type,
    )}' should not have render hints`,
  );

  const fullSpt: SharedPropertyType = {
    ...sptDef,
    apiName,
    id: sptId,
    nonNameSpacedApiName: sptDef.apiName,
    displayName: sptDef.displayName ?? sptDef.apiName, // This way the non-namespaced api name is the display name (maybe not ideal)
    typeClasses:
      sptDef.typeClasses ??
      (shouldNotHaveRenderHints(sptDef.type) ? [] : defaultTypeClasses),
    __type: OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
  };
  const context = `Shared property type "${apiName}"`;
  validateDisplayMetadataLengths(fullSpt, context, collector);
  validateStructFieldMetadata(fullSpt.type, context, collector);
  collector.throwIfAnyIssues();
  updateOntology(fullSpt);
  return fullSpt;
}
