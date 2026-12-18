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

export type { AgentParam } from "../agents/AgentParam.js";
export type { AgentResult } from "../agents/AgentResult.js";
export type {
  AgentDataTypeDefinition,
  AgentDefinition,
  AgentFieldDataTypeDefinition,
  AgentMetadata,
  ObjectAgentDataType,
  ObjectSetAgentDataType,
} from "../agents/AgentDefinition.js";
export { AgentGetStateTimeoutError } from "../agents/AgentGetStateTimeoutError.js";
export { AgentSendEventTimeoutError } from "../agents/AgentSendEventTimeoutError.js";
export type {
  AgentContextItem,
  AgentGetStateOptions,
  AgentSessionState,
  AgentSessionStatus,
  AgentSendEventOptions,
  AgentSession,
} from "../agents/AgentSession.js";
export type { Experiment, ExperimentFns } from "../experimental/Experiment.js";

export { __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction } from "../experimental/executeStreamingFunction.js";
export { __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchOneByRid } from "../experimental/fetchOneByRid.js";
export {
  __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchPageByRid,
  type FetchPageByRidPayload,
} from "../experimental/fetchPageByRid.js";
export { __EXPERIMENTAL__NOT_SUPPORTED_YET__getBulkLinks } from "../experimental/getBulkLinks.js";
export {
  __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory,
  type EditHistoryCreateEdit,
  type EditHistoryDeleteEdit,
  type EditHistoryEdit,
  type EditHistoryEntry,
  type EditHistoryModifyEdit,
  type EditHistoryPropertyValues,
  type GetEditsHistoryOptions,
  type GetEditsHistoryPage,
} from "../experimental/getEditsHistory.js";
export {
  __EXPERIMENTAL__NOT_SUPPORTED_YET__linkSubscriptions,
  type LinkSubscription,
} from "../experimental/subscribeToLinks.js";
export type {
  AnnotateGeometry,
  Annotation,
  ArchiveEncoding,
  AudioEncoding,
  AudioOperation,
  AudioToTextOperation,
  BoundingBox,
  Color,
  ContrastType,
  DicomToImageOperation,
  DocumentEncoding,
  DocumentTextExtractionConfig,
  DocumentToDocumentOperation,
  DocumentToImageOperation,
  DocumentToTextOperation,
  EmailToAttachmentOperation,
  EmailToTextOperation,
  ImageOperation,
  ImagePixelCoordinate,
  ImageRegionPolygon,
  ImageryEncoding,
  ImageSpec,
  ImageToDocumentOperation,
  ImageToEmbeddingOperation,
  ImageToTextOperation,
  LayoutAwareExtractionParameters,
  LlmSpec,
  MediaTransformation,
  OcrLanguage,
  OcrLanguageOrScript,
  OcrOutputFormat,
  OcrParameters,
  OcrScript,
  PageRange,
  SpreadsheetToTextOperation,
  TranscribeOutputFormat,
  TranscriptionLanguage,
  VideoEncoding,
  VideoOperation,
  VideoToArchiveOperation,
  VideoToAudioOperation,
  VideoToImageOperation,
  VideoToTextOperation,
  VlmPreprocessingConfig,
} from "../experimental/MediaTransformation.js";
export { __EXPERIMENTAL__NOT_SUPPORTED_YET__subscribeToNoTypeObjectSet } from "../experimental/subscribeToNoTypeObjectSet.js";
export {
  transformAndWait,
  type TransformOptions,
} from "../experimental/transformAndWait.js";
export {
  MediaTransformationError,
  MediaTransformationFailedError,
  MediaTransformationTimeoutError,
} from "../object/MediaTransformationErrors.js";

export type { EXPERIMENTAL_BulkLinkResult } from "../objectSet/BulkLinkResult.js";
export type { MinimalObjectSet } from "../objectSet/ObjectSet.js";

// Shapes (unstable — will graduate to @osdk/api/shapes when stable)
export {
  configToShapeDefinition,
  createShapeBuilder,
  isSourcePkSymbol,
  ShapeNullabilityError,
  SourcePrimaryKeySymbol,
} from "../shapes/index.js";

export type {
  InferShapeDefinition,
  InlineLinkConfig,
  InlineShapeConfig,
  LinkLoadConfig,
  LinkStatus,
  NullabilityViolation,
  PropertyType,
  RequiredProperty,
  ShapeBaseType,
  ShapeBuilder,
  ShapeDefinition,
  ShapeDerivedLinks,
  ShapeInstance,
  ShapeLinkBuilder,
  ShapeLinkResult,
} from "../shapes/index.js";
