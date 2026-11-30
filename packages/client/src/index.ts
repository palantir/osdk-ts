/*
 * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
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

/* eslint-disable @typescript-eslint/no-deprecated */

export { isOk } from "@osdk/api";
export type {
  ActionDefinition,
  ActionEditResponse,
  ActionMetadata,
  ActionParam,
  ActionResult,
  ActionReturnTypeForOptions,
  ActionReturnValue,
  ActionValidationResponse,
  ApplyActionOptions,
  ApplyBatchActionOptions,
  Attachment,
  CipherText,
  CipherTextValue,
  CompileTimeMetadata,
  CreateCipherText,
  DerivedProperty,
  InterfaceDefinition,
  InterfaceMetadata,
  Logger,
  Media,
  MediaFullMetadata,
  MediaItemMetadata,
  MediaMetadata,
  MediaReference,
  MediaUpload,
  ObjectMetadata,
  ObjectSet,
  ObjectSpecifier,
  ObjectTypeDefinition,
  Osdk,
  OsdkObject,
  OsdkObjectCreatePropertyType,
  OsdkObjectCreateWirePropertyType,
  OsdkObjectPropertyType,
  OsdkObjectUpdatePropertyType,
  OsdkObjectUpdateWirePropertyType,
  PageResult,
  PropertyDef,
  PropertyKeys,
  PropertyValueWireToClient,
  QueryDefinition,
  QueryParam,
  QueryResult,
  Range,
  Result,
  SingleLinkAccessor,
  ThreeDimensionalAggregation,
  TwoDimensionalAggregation,
  UnknownMediaItemMetadata,
  UpdateCipherText,
  VersionBound,
  WhereClause,
} from "@osdk/api";
export { PalantirApiError } from "@osdk/shared.net.errors";

export { ActionReturnValueError } from "./actions/ActionReturnValueError.js";
export { ActionValidationError } from "./actions/ActionValidationError.js";
export type { Client } from "./Client.js";
export { createClient } from "./createClient.js";
export { createPlatformClient } from "./createPlatformClient.js";
export type { PlatformClient } from "./createPlatformClient.js";
export { createAttachmentUpload } from "./object/AttachmentUpload.js";
export type { ResultOrError } from "./ResultOrError.js";
export { createScenario } from "./scenarios/createScenario.js";
export type {
  EditedLinksForObjectType,
  EditedLinksPage,
  EditedObjectsPage,
  EXPERIMENTAL_DO_NOT_USE_ConflictingObjectsPage,
  ScenarioClient,
  ScenarioEditedEntityTypes,
} from "./scenarios/ScenarioClient.js";
export { withScenario } from "./scenarios/withScenario.js";

export type { ObjectSet as WireObjectSet } from "@osdk/foundry.ontologies";
export { getWireObjectSet, isObjectSet } from "./objectSet/createObjectSet.js";

export {
  extractDate,
  extractDateInLocalTime,
  extractDateInUTC,
} from "./util/datetimeConverters.js";

export {
  createObjectSpecifierFromPrimaryKey,
  extractPrimaryKeyFromObjectSpecifier,
} from "./util/objectSpecifierUtils.js";
