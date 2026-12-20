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

import { z } from "zod/v4";

import { MakerValidationError, parseModel } from "../../validation.js";

export type ResourceSnapshot<
  T extends { id: string },
  Tag extends string,
> = T & {
  /** Resource discriminator used by dependency proxies. */
  readonly __type: Tag;
};

/** Copies JSON-like resource data before freezing, including metadata left opaque by Zod. */
function frozenResourceCopy<T>(value: T): T {
  let copy: T;
  try {
    copy = structuredClone(value);
  } catch (error) {
    throw new MakerValidationError([
      {
        code: "invalid_resource_data",
        message: `Resource definitions must contain cloneable data: ${error instanceof Error ? error.message : String(error)}`,
        path: [],
      },
    ]);
  }
  deepFreeze(copy);
  return copy;
}

function deepFreeze(value: unknown): void {
  if (value == null || typeof value !== "object" || Object.isFrozen(value))
    return;
  Object.freeze(value);
  for (const child of Object.values(value)) deepFreeze(child);
}

/** Shared by registration and codegen so snapshots have one representation. */
export function createResourceSnapshot<
  T extends { id: string },
  Tag extends string,
>(tag: Tag, definition: T): ResourceSnapshot<T, Tag> {
  return frozenResourceCopy({
    ...definition,
    __type: tag,
  });
}

export type ResourceRegistration<
  T extends { id: string },
  Tag extends string,
  Input extends { id: string } = T,
> =
  | {
      origin: "local";
      definition: Input;
      snapshot: ResourceSnapshot<Input, Tag>;
    }
  | {
      origin: "imported";
      definition: T;
      snapshot: ResourceSnapshot<T, Tag>;
      /** Repeated reads of this dependency export are idempotent until reset. */
      source: ResourceSnapshot<T, Tag>;
    };

/** Build-scoped local and imported resources sharing one ID namespace (used by builders and generated modules). */
export interface ResourceRegistry<
  T extends { id: string },
  Tag extends string,
  Input extends { id: string } = T,
> {
  readonly tag: Tag;
  register(input: unknown): ResourceSnapshot<Input, Tag>;
  importSnapshot(source: ResourceSnapshot<T, Tag>): ResourceSnapshot<T, Tag>;
  /** Lazily registers an immutable dependency export, including after build resets. */
  wrapImportedSnapshot<S extends ResourceSnapshot<T, Tag>>(source: S): S;
  get(id: string): ResourceRegistration<T, Tag, Input> | undefined;
  has(id: string): boolean;
  values(): readonly ResourceRegistration<T, Tag, Input>[];
  localDefinitions(): readonly Input[];
  importedDefinitions(): readonly T[];
  readonly size: number;
  reset(): void;
}

/** Owns local and imported registrations in one ID namespace for a build. */
export function createResourceRegistry<
  T extends { id: string },
  Tag extends string,
  Input extends { id: string } = T,
>({
  tag,
  schema,
  inputSchema,
  validate,
}: {
  tag: Tag;
  /** Standard (resolved) resource definition schema used for imports and, by default, local declarations. */
  schema: z.ZodType<T>;
  /** Optional schema for `register(input)` when user-authored declarations differ from the standard definition. */
  inputSchema?: z.ZodType<Input>;
  /** Semantic validation for either origin, after parsing and before freezing. */
  validate?: (definition: T | Input) => void;
}): ResourceRegistry<T, Tag, Input> {
  const registrations = new Map<string, ResourceRegistration<T, Tag, Input>>();
  const resolvedInputSchema = (inputSchema ??
    schema) as unknown as z.ZodType<Input>;
  const snapshotSchema = z.looseObject({
    __type: z.literal(tag),
    id: z.string(),
  });

  function prepare<Definition extends T | Input>(
    definition: Definition,
  ): Definition {
    validate?.(definition);
    return frozenResourceCopy(definition);
  }

  function importSnapshot(
    source: ResourceSnapshot<T, Tag>,
  ): ResourceSnapshot<T, Tag> {
    // Fast path for repeated property reads on an already-registered proxy target.
    if (
      source != null &&
      typeof source === "object" &&
      "id" in source &&
      typeof source.id === "string"
    ) {
      const cached = registrations.get(source.id);
      if (cached?.origin === "imported" && cached.source === source) {
        return cached.snapshot;
      }
    }
    const { __type: _type, ...definitionInput } = parseModel(
      snapshotSchema,
      source,
    );
    if (registrations.has(definitionInput.id)) {
      throw new MakerValidationError([
        {
          code: "duplicate_definition",
          message: `${tag} "${definitionInput.id}" is already registered from a different declaration or snapshot`,
          path: ["id"],
        },
      ]);
    }
    const definition = prepare(parseModel(schema, definitionInput));
    const snapshot = createResourceSnapshot(tag, definition);
    registrations.set(
      definition.id,
      Object.freeze({ origin: "imported", definition, snapshot, source }),
    );
    return snapshot;
  }

  return {
    get tag(): Tag {
      return tag;
    },
    register(input: unknown): ResourceSnapshot<Input, Tag> {
      const definition = parseModel(resolvedInputSchema, input);
      if (registrations.has(definition.id)) {
        throw new MakerValidationError([
          {
            code: "duplicate_definition",
            message: `${tag} "${definition.id}" is already defined`,
            path: ["id"],
          },
        ]);
      }

      const owned = prepare(definition);
      const snapshot = createResourceSnapshot(tag, owned);
      registrations.set(
        owned.id,
        Object.freeze({ origin: "local", definition: owned, snapshot }),
      );
      return snapshot;
    },
    importSnapshot,
    wrapImportedSnapshot<S extends ResourceSnapshot<T, Tag>>(source: S): S {
      return new Proxy(frozenResourceCopy(source), {
        get(target, prop, receiver) {
          importSnapshot(target);
          return Reflect.get(target, prop, receiver);
        },
      });
    },
    get(id: string): ResourceRegistration<T, Tag, Input> | undefined {
      return registrations.get(id);
    },
    has(id: string): boolean {
      return registrations.has(id);
    },
    values(): readonly ResourceRegistration<T, Tag, Input>[] {
      return Array.from(registrations.values());
    },
    localDefinitions(): readonly Input[] {
      return Array.from(registrations.values()).flatMap((registration) =>
        registration.origin === "local" ? [registration.definition] : [],
      );
    },
    importedDefinitions(): readonly T[] {
      return Array.from(registrations.values()).flatMap((registration) =>
        registration.origin === "imported" ? [registration.definition] : [],
      );
    },
    get size(): number {
      return registrations.size;
    },
    reset(): void {
      registrations.clear();
    },
  };
}
