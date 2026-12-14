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

import type { Visibility } from "@osdk/client.unstable";

import type { BlueprintIcon } from "../common/BlueprintIcons.js";
import type { EntityPermission } from "../common/EntityPermission.js";
import type { EditsHistoryConfig } from "./EditsHistoryConfig.js";
import type { InterfaceImplementation } from "./InterfaceImplementation.js";
import type { MediaReferenceSource } from "./MediaReference.js";
import type { ObjectPropertyTypeUserDefinition } from "./ObjectPropertyTypeUserDefinition.js";
import type { ObjectTypeDatasourceDefinition } from "./ObjectTypeDatasourceDefinition.js";
import type { ObjectTypeStatus } from "./ObjectTypeStatus.js";

export type ObjectTypeDefinition = {
  apiName: string;
  /**
   * Stable identifier that uniquely identifies this object type across renames.
   * Defaults to `apiName` when omitted. Do not change after deployment, or it
   * will be treated as a new object type.
   */
  id?: string;
  primaryKeyPropertyApiName: string;
  displayName: string;
  pluralDisplayName: string;
  titlePropertyApiName: string;
  properties?: { [key: string]: ObjectPropertyTypeUserDefinition };
  implementsInterfaces?: Array<InterfaceImplementation>;
  description?: string;
  icon?: { locator: BlueprintIcon; color: string };
  visibility?: Visibility;
  editsEnabled?: boolean;
  editsHistoryConfig?: EditsHistoryConfig;
  /**
   * Whether actions with interface logic rules may edit objects of this type.
   * When omitted, the package leaves the setting unset and the ontology's default applies.
   */
  interfaceActionsEnabled?: boolean;
  status?: ObjectTypeStatus;
  datasources?: Array<ObjectTypeDatasourceDefinition>;
  referenceSources?: readonly MediaReferenceSource[];
  aliases?: Array<string>;
  includeEmptyBackingDatasource?: boolean;
  permission?: EntityPermission;
};
