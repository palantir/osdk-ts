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

// Generated from OmniAPI IR; do not edit.

import { z } from "zod/v4";

export type FilesystemExternalProjectLocator = { id: FilesystemProjectRid };

export const FilesystemExternalProjectLocatorSchema: z.ZodType<FilesystemExternalProjectLocator> =
  z.lazy(() =>
    z.strictObject({ id: z.lazy(() => FilesystemProjectRidSchema) }),
  );

/**
 * The unique resource identifier (RID) of a Project.
 */
export type FilesystemProjectLocator =
  | { type: "local"; id: string }
  | { type: "external"; id: FilesystemProjectRid }
  | { type: "placeholder"; id: string };

export const FilesystemProjectLocatorSchema: z.ZodType<FilesystemProjectLocator> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("local"), id: z.string() }),
      z.strictObject({
        type: z.literal("external"),
        id: z.lazy(() => FilesystemProjectRidSchema),
      }),
      z.strictObject({ type: z.literal("placeholder"), id: z.string() }),
    ]),
  );

/**
 * The unique resource identifier (RID) of a Project.
 */
export type FilesystemProjectRid = string;

export const FilesystemProjectRidSchema: z.ZodType<FilesystemProjectRid> =
  z.lazy(() => z.string());
