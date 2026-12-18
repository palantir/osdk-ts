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

import { describe, expect, it, vi } from "vitest";
import { z } from "zod/v4";

import { MakerValidationError } from "../../validation.js";
import { expectValidationIssues } from "../test/testUtils.js";
import {
  createResourceRegistry,
  createResourceSnapshot,
  type ResourceSnapshot,
} from "./createResourceRegistry.js";

const schema = z.strictObject({
  id: z.string(),
  fields: z.array(z.string()),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
const createRegistry = () => createResourceRegistry({ tag: "TEST", schema });
type TestSnapshot = ResourceSnapshot<z.infer<typeof schema>, "TEST">;

const definition = { id: "updates", fields: ["id"] };

describe("createResourceRegistry", () => {
  it.each(["local", "imported"])(
    "owns and deeply freezes %s data without freezing caller data",
    (origin) => {
      const registry = createRegistry();
      const input = {
        ...definition,
        fields: ["id"],
        metadata: { labels: ["original"] },
      };
      const snapshot =
        origin === "local"
          ? registry.register(input)
          : registry.wrapImportedSnapshot({
              __type: "TEST",
              id: input.id,
              fields: input.fields,
              metadata: input.metadata,
            });
      expect(snapshot.id).toBe("updates");
      input.fields.push("later");
      input.metadata.labels.push("later");
      expect(registry.get("updates")?.definition).toEqual({
        ...definition,
        metadata: { labels: ["original"] },
      });
      expect(snapshot).toEqual({
        __type: "TEST",
        id: "updates",
        fields: ["id"],
        metadata: { labels: ["original"] },
      });
      expect(() => snapshot.fields.push("mutation")).toThrow(TypeError);
      expect(() =>
        registry.get("updates")!.definition.fields.push("mutation"),
      ).toThrow(TypeError);
      expect(Object.isFrozen(snapshot)).toBe(true);
      expect(Object.isFrozen(snapshot.metadata?.labels)).toBe(true);
      expect(
        Object.isFrozen(registry.get("updates")?.definition.metadata?.labels),
      ).toBe(true);
    },
  );

  it("throws Maker issues immediately without registering malformed data", () => {
    const registry = createRegistry();
    expectValidationIssues(
      () => registry.register({ id: "updates", fields: [42] }),
      [{ path: ["fields", 0] }],
    );
    expect(registry.values()).toEqual([]);
  });

  it("runs semantic validation only after parsing, before storing local or imported data", () => {
    const validate = vi.fn(() => {
      throw new MakerValidationError([
        {
          code: "invalid_fields",
          message: "Fields are invalid",
          path: ["fields"],
        },
      ]);
    });
    const registry = createResourceRegistry({
      tag: "TEST",
      schema,
      validate,
    });
    expect(() => registry.register({ id: "updates", fields: [42] })).toThrow(
      MakerValidationError,
    );
    expect(validate).not.toHaveBeenCalled();
    expect(() => registry.register(definition)).toThrow(MakerValidationError);
    expect(() =>
      registry.importSnapshot(createResourceSnapshot("TEST", definition)),
    ).toThrow(MakerValidationError);
    expect(validate).toHaveBeenCalledTimes(2);
    expect(registry.size).toBe(0);
  });

  it("allows a custom inputSchema while requiring the standard schema for imports", () => {
    const registry = createResourceRegistry({
      tag: "TEST",
      schema,
      inputSchema: schema.partial({ fields: true }),
    });
    registry.register({ id: "local" });
    expect(registry.get("local")).toMatchObject({
      origin: "local",
      definition: { id: "local" },
    });
    const source = createResourceSnapshot("TEST", {
      ...definition,
      id: "imported",
    });
    registry.importSnapshot(source);
    expect(registry.get("imported")).toMatchObject({
      origin: "imported",
      definition: { id: "imported", fields: ["id"] },
    });
    expect(registry.localDefinitions()).toEqual([{ id: "local" }]);
    expect(registry.importedDefinitions()).toEqual([
      { id: "imported", fields: ["id"] },
    ]);
    expect(() =>
      registry.importSnapshot(
        createResourceSnapshot("TEST", { id: "incomplete" }) as TestSnapshot,
      ),
    ).toThrow(MakerValidationError);
    expect(registry.has("incomplete")).toBe(false);
    registry.reset();
    expect(registry.localDefinitions()).toEqual([]);
    expect(registry.importedDefinitions()).toEqual([]);
  });

  it("rejects opaque metadata that cannot be copied with a Maker issue", () => {
    const registry = createRegistry();
    expectValidationIssues(
      () =>
        registry.register({ ...definition, metadata: { callback: () => {} } }),
      [{ code: "invalid_resource_data" }],
    );
    expect(registry.size).toBe(0);
  });

  it("rejects a duplicate local declaration even when its data is identical", () => {
    const registry = createRegistry();
    registry.register(definition);
    expectValidationIssues(
      () => registry.register(definition),
      [{ code: "duplicate_definition", path: ["id"] }],
    );
    expect(registry.size).toBe(1);
  });

  it("rejects ID collisions across local and imported origins in either order", () => {
    const localFirst = createRegistry();
    localFirst.register(definition);
    expectValidationIssues(
      () =>
        localFirst.importSnapshot(createResourceSnapshot("TEST", definition)),
      [{ code: "duplicate_definition", path: ["id"] }],
    );
    expect(localFirst.localDefinitions()).toEqual([definition]);
    expect(localFirst.importedDefinitions()).toEqual([]);

    const importedFirst = createRegistry();
    importedFirst.importSnapshot(createResourceSnapshot("TEST", definition));
    expectValidationIssues(
      () => importedFirst.register(definition),
      [{ code: "duplicate_definition", path: ["id"] }],
    );
    expect(importedFirst.localDefinitions()).toEqual([]);
    expect(importedFirst.importedDefinitions()).toEqual([definition]);
  });

  it("always sets snapshot __type to the registry tag", () => {
    const snapshot = createResourceSnapshot("TEST", {
      ...definition,
      __type: "SPOOFED",
    });
    expect(snapshot.__type).toBe("TEST");
  });

  it("imports the same source repeatedly but rejects another snapshot claiming its ID", () => {
    const registry = createRegistry();
    const source = createResourceSnapshot("TEST", definition);
    const imported = registry.importSnapshot(source);
    expect(registry.importSnapshot(source)).toBe(imported);
    expect(() =>
      registry.importSnapshot(createResourceSnapshot("TEST", definition)),
    ).toThrow(MakerValidationError);
    expect(registry.values()).toMatchObject([
      { origin: "imported", definition },
    ]);
  });

  it.each([
    { __type: "OTHER", id: "updates", fields: ["id"] },
    { __type: "TEST", id: 42, fields: ["id"] },
    { __type: "TEST", id: "updates" },
  ])("validates imported snapshot envelopes and definitions: %j", (source) => {
    const registry = createRegistry();
    expect(() =>
      registry.importSnapshot(source as unknown as TestSnapshot),
    ).toThrow(MakerValidationError);
    expect(registry.size).toBe(0);
  });

  it("lazily registers repeated reads and cached exports after a build reset", () => {
    const registry = createRegistry();
    const source = createResourceSnapshot("TEST", definition);
    const exported = registry.wrapImportedSnapshot(source);
    expect(registry.size).toBe(0);
    expect(exported.id).toBe("updates");
    expect(exported.fields).toEqual(["id"]);
    expect(registry.size).toBe(1);
    registry.reset();
    expect(registry.has("updates")).toBe(false);
    expect(registry.get("updates")).toBeUndefined();
    expect(registry.values()).toEqual([]);
    expect(exported.fields).toEqual(["id"]);
    expect(registry.importedDefinitions()).toEqual([definition]);
  });

  it("rejects separate wrapped exports claiming the same resource ID", () => {
    const registry = createRegistry();
    const source = createResourceSnapshot("TEST", definition);
    const first = registry.wrapImportedSnapshot(source);
    const second = registry.wrapImportedSnapshot(source);
    expect(first.id).toBe("updates");
    expect(() => second.id).toThrow(MakerValidationError);
    expect(registry.size).toBe(1);
  });

  it("parses and validates a wrapped imported snapshot once per build", () => {
    const validate = vi.fn();
    const parseSpy = vi.spyOn(schema, "safeParse");
    const registry = createResourceRegistry({
      tag: "TEST",
      schema,
      validate,
    });
    const exported = registry.wrapImportedSnapshot(
      createResourceSnapshot("TEST", definition),
    );
    expect(exported.id).toBe("updates");
    expect(exported.fields).toEqual(["id"]);
    expect(exported.__type).toBe("TEST");
    expect(validate).toHaveBeenCalledTimes(1);
    expect(parseSpy).toHaveBeenCalledTimes(1);

    registry.reset();
    expect(exported.fields).toEqual(["id"]);
    expect(validate).toHaveBeenCalledTimes(2);
    expect(parseSpy).toHaveBeenCalledTimes(2);
  });
});
