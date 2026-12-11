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

import type { ObjectTypeStreamDatasource } from "@osdk/foundry.ontologies";
import { beforeEach, describe, expect, it } from "vitest";

import type { CoreFieldDefinition as Field } from "../../generated/core.js";
import type { StreamsStreamDefinition } from "../../generated/streams.js";
import { MakerValidationError } from "../../validation.js";
import { defineLink } from "../defineLink.js";
import { defineObject } from "../defineObject.js";
import {
  defineOntology,
  getOntologyDefinition,
  initializeOntologyState,
} from "../defineOntology.js";
import type { ObjectTypeDefinition } from "../object/ObjectTypeDefinition.js";
import {
  defineStream,
  resolveStreams,
  type StreamDefinition,
} from "../stream/defineStream.js";
import {
  defineStreamBackedObject,
  streamField,
  streamObjectDefinition as object,
} from "./streamTestUtils.js";

function resolve() {
  return resolveStreams(Object.values(getOntologyDefinition().OBJECT_TYPE));
}

describe("managed streams", () => {
  beforeEach(() => initializeOntologyState("com.example."));

  it.each([
    [{ id: "updates", branchName: "master" }, ["branchName"]],
    [{ id: "updates", streamType: "INVALID" }, ["streamType"]],
    [{ id: "updates", partitionsCount: 2147483648 }, ["partitionsCount"]],
    [{ id: "updates", schema: null }, ["schema"]],
    [
      {
        id: "updates",
        schema: {
          fields: [
            {
              name: "id",
              schema: {
                nullable: true,
                dataType: { type: "string", extra: true },
              },
            },
          ],
        },
      },
      ["schema", "fields", 0, "schema", "dataType", "extra"],
    ],
  ])("validates the generated resource-definition shape: %j", (input, path) => {
    expect(() =>
      defineStream(input as unknown as StreamDefinition),
    ).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: expect.arrayContaining([expect.objectContaining({ path })]),
      }),
    );
    expect(resolve()).toEqual([]);
  });

  it("collects independent declaration and nested-schema issues without registering the stream", () => {
    expect(() =>
      defineStream({
        id: "",
        partitionsCount: 0,
        schema: {
          fields: [
            {
              name: "payload",
              schema: {
                nullable: true,
                dataType: {
                  type: "struct",
                  subFields: [
                    {
                      name: "bad-name",
                      schema: {
                        nullable: true,
                        dataType: { type: "decimal", precision: 0, scale: -1 },
                      },
                    },
                  ],
                },
              },
            },
          ],
          keyFieldNames: ["missing"],
        },
      }),
    ).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: expect.arrayContaining([
          expect.objectContaining({ code: "invalid_stream_id", path: ["id"] }),
          expect.objectContaining({
            code: "invalid_stream_partitions",
            path: ["partitionsCount"],
          }),
          expect.objectContaining({
            code: "invalid_stream_column_name",
            path: [
              "schema",
              "fields",
              0,
              "schema",
              "dataType",
              "subFields",
              0,
              "name",
            ],
          }),
          expect.objectContaining({
            code: "invalid_decimal_precision",
            path: [
              "schema",
              "fields",
              0,
              "schema",
              "dataType",
              "subFields",
              0,
              "schema",
              "dataType",
              "precision",
            ],
          }),
          expect.objectContaining({
            code: "invalid_decimal_scale",
            path: [
              "schema",
              "fields",
              0,
              "schema",
              "dataType",
              "subFields",
              0,
              "schema",
              "dataType",
              "scale",
            ],
          }),
          expect.objectContaining({
            code: "invalid_stream_key",
            path: ["schema", "keyFieldNames", 0],
          }),
        ]),
      }),
    );
    expect(resolve()).toEqual([]);
  });

  it.each(["same build", "carried", "redeclared"])(
    "resolves snapshots independently of declaration key order (%s)",
    (context) => {
      const snapshot = defineStream({ partitionsCount: 2, id: "updates" });
      if (context !== "same build") initializeOntologyState("com.example.");
      if (context === "redeclared") {
        defineStream({ id: "updates", partitionsCount: 2 });
      }
      defineStreamBackedObject(snapshot);
      expect(resolve()).toMatchObject([
        {
          id: "updates",
          partitionsCount: 2,
          schema: {
            fields: ["id", "updatedAt", "deleted", "labels"].map((name) => ({
              name,
            })),
          },
        },
      ]);
      expect(snapshot.schema?.fields).toBeUndefined();
      expect(snapshot.apiName).toBe("updates");
    },
  );

  it.each(["declaration", "carried snapshot"])(
    "rejects API names that collide with a %s",
    (source) => {
      const snapshot = defineStream({ id: "first", apiName: "shared" });
      if (source === "carried snapshot")
        initializeOntologyState("com.example.");
      defineStreamBackedObject(snapshot);
      defineStream({
        id: "second",
        apiName: "shared",
        schema: { fields: [streamField("id")] },
      });
      expect(resolve).toThrowError(
        expect.objectContaining({
          issues: [
            expect.objectContaining({ code: "duplicate_stream_api_name" }),
          ],
        }),
      );
    },
  );

  it("does not use API-name metadata to identify installation inputs", () => {
    defineObject(object({ datasources: [{ type: "stream" }] }));
    defineStreamBackedObject(
      defineStream({ id: "updates", apiName: "com.example.Plan" }),
      { apiName: "Other" },
    );
    expect(resolve()).toMatchObject([
      { id: "updates", apiName: "com.example.Plan" },
    ]);
  });

  it.each([false, true])(
    "rejects output resource/column collisions, including unbound streams (reverse: %s)",
    (reverse) => {
      const ids = ["orders", "column-orders-id"];
      if (reverse) ids.reverse();
      for (const [index, id] of ids.entries()) {
        defineStream({
          id,
          apiName: `metadata${index}`,
          schema: { fields: [streamField("id")] },
        });
      }
      expect(resolve).toThrowError(
        expect.objectContaining({
          issues: [
            expect.objectContaining({
              code: "duplicate_stream_readable_id",
              message: expect.stringContaining(
                "produced-stream-column-orders-id",
              ),
            }),
          ],
        }),
      );
    },
  );

  it.each(["com.example.Plan", "column-com.example.Plan-id"])(
    "rejects managed input %s that collides with an implicit stream input",
    (id) => {
      defineObject(object({ datasources: [{ type: "stream" }] }));
      defineStreamBackedObject(defineStream({ id }), { apiName: "Other" });
      expect(resolve).toThrowError(
        expect.objectContaining({
          issues: expect.arrayContaining([
            expect.objectContaining({
              code: "duplicate_stream_readable_id",
              message: expect.stringContaining(`stream-datasource-${id}`),
            }),
          ]),
        }),
      );
    },
  );

  it("does not conflate input and output readable-ID namespaces", () => {
    defineObject(object({ datasources: [{ type: "stream" }] }));
    defineStream({
      id: "column-com.example.Plan-id",
      schema: { fields: [streamField("id")] },
    });
    expect(resolve()).toHaveLength(1);
  });

  it("rejects a carried snapshot that conflicts with the current build's declaration", () => {
    const previous = defineStream({ id: "updates", partitionsCount: 2 });
    initializeOntologyState("com.example.");
    defineStream({ id: "updates", partitionsCount: 3 });
    defineStreamBackedObject(previous);
    expect(resolve).toThrowError(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ code: "conflicting_stream_definition" }),
        ],
      }),
    );
  });

  it("collects resolution issues across streams and missing or incompatible columns", () => {
    defineStream({ id: "first" });
    defineStream({ id: "second" });
    defineObject(
      object({
        datasources: [
          {
            type: "stream",
            stream: { type: "id", id: "mapped" },
            propertyMapping: {
              id: { type: "column", column: "id" },
              updatedAt: { type: "column", column: "updatedAt" },
              deleted: { type: "column", column: "deleted" },
              labels: { type: "column", column: "labels" },
            },
          },
        ],
      }),
    );
    defineStream({
      id: "mapped",
      schema: { fields: [streamField("id", { type: "long" }, false)] },
    });
    expect(resolve).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "missing_stream_schema",
            path: ["streams", "first", "schema", "fields"],
          }),
          expect.objectContaining({
            code: "missing_stream_schema",
            path: ["streams", "second", "schema", "fields"],
          }),
          expect.objectContaining({
            code: "incompatible_stream_column",
            path: [
              "streams",
              "mapped",
              "schema",
              "fields",
              0,
              "schema",
              "dataType",
            ],
          }),
          expect.objectContaining({
            code: "missing_stream_column",
            message: 'Stream "mapped" is missing column "updatedAt"',
          }),
          expect.objectContaining({
            code: "missing_stream_column",
            message: 'Stream "mapped" is missing column "labels"',
          }),
        ]),
      }),
    );
  });

  it("collects unsupported property types during schema inference", () => {
    const stream = defineStream({ id: "updates" });
    defineStreamBackedObject(stream, {
      properties: {
        id: { type: "string" },
        attachment: { type: "attachment" },
        media: { type: "mediaReference" },
      },
    });
    expect(resolve).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "unsupported_stream_property",
            path: [
              "objects",
              "com.example.Plan",
              "properties",
              "attachment",
              "type",
            ],
          }),
          expect.objectContaining({
            code: "unsupported_stream_property",
            path: [
              "objects",
              "com.example.Plan",
              "properties",
              "media",
              "type",
            ],
          }),
        ]),
      }),
    );
  });

  it("collects stream binding errors with the object's other validation issues", () => {
    expect(() =>
      defineObject(
        object({
          includeEmptyBackingDatasource: true,
          datasources: [
            {
              type: "stream",
              stream: { type: "id", id: "" },
              retentionPeriod: "invalid",
            },
          ],
        }),
      ),
    ).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: expect.arrayContaining([
          expect.objectContaining({
            code: "invalid_stream_locator",
            path: ["datasources", 0, "stream"],
          }),
          expect.objectContaining({
            message: expect.stringContaining(
              "unsupported datasources (stream)",
            ),
          }),
          expect.objectContaining({
            message:
              'Retention period "invalid" on object "Plan" is not a valid ISO 8601 duration string',
          }),
        ]),
      }),
    );
  });

  it("excludes derived and edit-only properties from inferred schemas", () => {
    defineObject(object({ apiName: "Parent" }));
    const link = defineLink({
      apiName: "parentToPlan",
      one: { object: "com.example.Parent", metadata: { apiName: "plans" } },
      toMany: { object: "com.example.Plan", metadata: { apiName: "parent" } },
      manyForeignKeyProperty: "parentId",
    });
    defineObject(
      object({
        properties: {
          id: { type: "string" },
          updatedAt: { type: "timestamp" },
          parentId: { type: "string" },
          result: { type: "timestamp" },
          note: { type: "string", editOnly: true },
        },
        datasources: [
          { type: "stream", stream: defineStream({ id: "updates" }) },
          {
            type: "derived",
            linkDefinition: [{ linkType: link }],
            propertyMapping: { result: "updatedAt" },
          },
        ],
      }),
    );
    expect(resolve()[0].schema.fields.map((field) => field.name)).toEqual([
      "id",
      "updatedAt",
      "parentId",
    ]);
  });

  it("uses Maker's decimal defaults in inferred schemas", () => {
    const stream = defineStream({ id: "updates" });
    defineStreamBackedObject(stream, {
      properties: { id: { type: "string" }, amount: { type: "decimal" } },
    });
    expect(
      resolve()[0].schema.fields.find((field) => field.name === "amount")
        ?.schema.dataType,
    ).toEqual({ type: "decimal", precision: 5, scale: 2 });
  });

  it("derives columns and nullability without mutating the snapshot", () => {
    const stream = defineStream({
      id: "updates",
      schema: {
        keyFieldNames: ["id"],
        changeDataCapture: {
          type: "fullRow",
          deletionFieldName: "deleted",
          orderingFieldName: "updatedAt",
        },
      },
    });
    defineStreamBackedObject(stream);
    const [resolved] = resolve();
    expect(stream.schema?.fields).toBeUndefined();
    expect(resolved.schema).toEqual({
      keyFieldNames: ["id"],
      changeDataCapture: {
        type: "fullRow",
        deletionFieldName: "deleted",
        orderingFieldName: "updatedAt",
      },
      fields: [
        {
          name: "id",
          schema: { dataType: { type: "string" }, nullable: false },
        },
        {
          name: "updatedAt",
          schema: { dataType: { type: "timestamp" }, nullable: true },
        },
        {
          name: "deleted",
          schema: { dataType: { type: "boolean" }, nullable: true },
        },
        {
          name: "labels",
          schema: {
            dataType: {
              type: "array",
              itemsSchema: { dataType: { type: "string" }, nullable: true },
            },
            nullable: true,
          },
        },
      ],
    });
    expect(resolve()).toEqual([resolved]);
  });

  it.each([
    [
      { type: "decimal" },
      ["invalid_decimal_precision", "invalid_decimal_scale"],
    ],
    [{ type: "decimal", precision: 18 }, ["invalid_decimal_scale"]],
    [{ type: "decimal", scale: 2 }, ["invalid_decimal_precision"]],
  ] as const)(
    "requires explicit decimal precision and scale: %j",
    (dataType, codes) => {
      expect(() =>
        defineStream({
          id: "updates",
          schema: {
            fields: [streamField("amount", dataType)],
          },
        }),
      ).toThrowError(
        expect.objectContaining({
          name: "MakerValidationError",
          issues: codes.map((code) => expect.objectContaining({ code })),
        }),
      );
    },
  );

  it("infers primitive and structured property types directly", () => {
    const stream = defineStream({ id: "updates" });
    defineObject(
      object({
        properties: {
          id: { type: "string" },
          text: { type: { type: "string", isLongText: true } },
          point: { type: "geopoint" },
          shape: { type: "geoshape" },
          vector: {
            type: {
              type: "vector",
              dimension: 3,
              supportsSearchWith: "COSINE_SIMILARITY",
            },
          },
          record: {
            type: {
              type: "struct",
              structDefinition: {
                shorthand: "decimal",
                configured: { type: "decimal", precision: 12, scale: 3 },
                full: {
                  fieldType: { type: "decimal", precision: 9 },
                  displayMetadata: { displayName: "Full decimal" },
                },
              },
            },
          },
        },
        datasources: [{ type: "stream", stream }],
      }),
    );
    expect(
      Object.fromEntries(
        resolve()[0].schema.fields.map((field) => [
          field.name,
          field.schema.dataType,
        ]),
      ),
    ).toEqual({
      id: { type: "string" },
      text: { type: "string" },
      point: { type: "string" },
      shape: { type: "string" },
      vector: {
        type: "array",
        itemsSchema: { dataType: { type: "float" }, nullable: false },
      },
      record: {
        type: "struct",
        subFields: [
          {
            name: "shorthand",
            schema: {
              nullable: true,
              dataType: { type: "decimal", precision: 5, scale: 2 },
            },
          },
          {
            name: "configured",
            schema: {
              nullable: true,
              dataType: { type: "decimal", precision: 12, scale: 3 },
            },
          },
          {
            name: "full",
            schema: {
              nullable: true,
              dataType: { type: "decimal", precision: 9, scale: 2 },
            },
          },
        ],
      },
    });
  });

  it("keeps nested nullability independent of a non-null property constraint", () => {
    const stream = defineStream({ id: "updates" });
    const nullability = { noNulls: true, noEmptyCollections: false };
    defineObject(
      object({
        properties: {
          id: { type: "string" },
          labels: { type: "string", array: true, nullability },
          vector: {
            type: {
              type: "vector",
              dimension: 3,
              supportsSearchWith: "COSINE_SIMILARITY",
            },
            nullability,
          },
          record: {
            type: { type: "struct", structDefinition: { value: "string" } },
            nullability,
          },
        },
        datasources: [{ type: "stream", stream }],
      }),
    );
    expect(resolve()[0].schema.fields.slice(1)).toMatchObject([
      {
        name: "labels",
        schema: {
          nullable: false,
          dataType: { type: "array", itemsSchema: { nullable: true } },
        },
      },
      {
        name: "vector",
        schema: {
          nullable: false,
          dataType: { type: "array", itemsSchema: { nullable: false } },
        },
      },
      {
        name: "record",
        schema: {
          nullable: false,
          dataType: {
            type: "struct",
            subFields: [{ name: "value", schema: { nullable: true } }],
          },
        },
      },
    ]);
  });

  it.each(["", "1column", "v1_internal_partition", "v1_internal_offset"])(
    "rejects invalid Avro stream field name %j",
    (name) => {
      expect(() =>
        defineStream({
          id: "updates",
          schema: {
            fields: [
              {
                name,
                schema: { nullable: true, dataType: { type: "string" } },
              },
            ],
          },
        }),
      ).toThrowError(
        expect.objectContaining({
          name: "MakerValidationError",
          issues: [
            expect.objectContaining({
              code: "invalid_stream_column_name",
              path: ["schema", "fields", 0, "name"],
            }),
          ],
        }),
      );
    },
  );

  it("resolves an unbound stream to a definition rather than a snapshot", () => {
    const definition: StreamDefinition = {
      id: "independent",
      schema: { fields: [streamField("bytes", { type: "binary" }, false)] },
    };
    defineStream(definition);
    expect(resolve()).toEqual([{ ...definition, apiName: definition.id }]);
  });

  it("accepts the generated stream resource-definition body without reshaping", () => {
    const schema: StreamsStreamDefinition["schema"] = {
      fields: [
        {
          name: "payload",
          schema: {
            nullable: false,
            customMetadata: {
              description: "Payload",
              attributes: { version: 1 },
            },
            dataType: {
              type: "struct",
              subFields: [
                {
                  name: "amounts",
                  schema: {
                    nullable: true,
                    dataType: {
                      type: "array",
                      itemsSchema: {
                        nullable: false,
                        customMetadata: { unit: "USD" },
                        dataType: { type: "decimal", precision: 18, scale: 2 },
                      },
                    },
                  },
                },
                {
                  name: "labels",
                  schema: {
                    nullable: true,
                    dataType: {
                      type: "map",
                      keySchema: {
                        nullable: false,
                        dataType: { type: "string" },
                      },
                      valueSchema: {
                        nullable: true,
                        dataType: { type: "string" },
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      ],
    };
    const configuration: StreamsStreamDefinition = {
      id: "from-api",
      schema,
      streamType: "HIGH_THROUGHPUT",
      partitionsCount: 4,
      compressed: true,
    };
    const snapshot = defineStream(configuration);
    const { id, ...settings } = configuration;
    expect(snapshot).toEqual({
      locator: { type: "id", id },
      apiName: id,
      ...settings,
    });
    expect(resolve()[0].schema).toEqual(schema);
  });

  it.each([true, false])(
    "compares nested V2 field types (compatible: %s)",
    (compatible) => {
      const stream = defineStream({
        id: "updates",
        schema: {
          fields: [
            {
              name: "id",
              schema: { nullable: true, dataType: { type: "string" } },
            },
            {
              name: "records",
              schema: {
                nullable: true,
                dataType: {
                  type: "array",
                  itemsSchema: {
                    nullable: true,
                    dataType: {
                      type: "struct",
                      subFields: [
                        {
                          name: "amount",
                          schema: {
                            nullable: true,
                            dataType: compatible
                              ? { type: "decimal", precision: 38, scale: 0 }
                              : { type: "string" },
                          },
                        },
                      ],
                    },
                  },
                },
              },
            },
          ],
        },
      });
      const bind = () =>
        defineObject(
          object({
            properties: {
              id: { type: "string" },
              records: {
                type: {
                  type: "struct",
                  structDefinition: {
                    amount: { type: "decimal", precision: 38, scale: 0 },
                  },
                },
                array: true,
              },
            },
            datasources: [
              {
                type: "stream",
                stream,
                propertyMapping: {
                  id: { type: "column", column: "id" },
                  records: { type: "column", column: "records" },
                },
              },
            ],
          }),
        );
      if (compatible) {
        bind();
        expect(resolve()[0].schema).toEqual(stream.schema);
      } else {
        expect(bind).toThrow(
          'column "records" does not match its object property type',
        );
      }
    },
  );

  it("requires a binding when fields are omitted", () => {
    defineStream({ id: "unbound" });
    expect(resolve).toThrow("needs an explicit schema");
  });

  it("does not treat an explicitly empty schema as inference", () => {
    const stream = defineStream({ id: "updates", schema: { fields: [] } });
    expect(() =>
      defineStreamBackedObject(stream, {
        properties: { id: { type: "string" } },
        datasources: [
          {
            type: "stream",
            stream,
            propertyMapping: { id: { type: "column", column: "id" } },
          },
        ],
      }),
    ).toThrow('missing column "id"');
  });

  it.each(["snapshot", "id"] as const)(
    "rejects incompatible explicit column types at %s binding time",
    (reference) => {
      const stream = defineStream({
        id: "updates",
        schema: {
          fields: [
            {
              name: "id",
              schema: { nullable: false, dataType: { type: "long" } },
            },
          ],
        },
      });
      expect(() =>
        defineObject(
          object({
            datasources: [
              {
                type: "stream",
                stream: reference === "snapshot" ? stream : stream.locator,
                propertyMapping: {
                  id: { type: "column", column: "id" },
                  updatedAt: { type: "column", column: "updatedAt" },
                  deleted: { type: "column", column: "deleted" },
                  labels: { type: "column", column: "labels" },
                },
                retentionPeriod: "invalid",
              },
            ],
          }),
        ),
      ).toThrowError(
        expect.objectContaining({
          name: "MakerValidationError",
          issues: expect.arrayContaining([
            expect.objectContaining({ code: "incompatible_stream_column" }),
            expect.objectContaining({ code: "missing_stream_column" }),
            expect.objectContaining({
              message:
                'Retention period "invalid" on object "Plan" is not a valid ISO 8601 duration string',
            }),
          ]),
        }),
      );
      expect(Object.values(getOntologyDefinition().OBJECT_TYPE)).toEqual([]);
    },
  );

  it.each([false, true])(
    "rejects sharing a declaration, including bare locator bindings (explicit schema: %s)",
    (explicit) => {
      const stream = defineStream({
        id: "updates",
        schema: explicit
          ? {
              fields: [
                {
                  name: "id",
                  schema: { nullable: false, dataType: { type: "string" } },
                },
              ],
            }
          : undefined,
      });
      defineObject(
        object({
          properties: { id: { type: "string" } },
          datasources: [
            {
              type: "stream",
              stream,
              propertyMapping: explicit
                ? { id: { type: "column", column: "id" } }
                : undefined,
            },
          ],
        }),
      );
      defineObject(
        object({
          apiName: "Other",
          properties: { id: { type: "string" } },
          datasources: [
            {
              type: "stream",
              stream: stream.locator,
              propertyMapping: explicit
                ? { id: { type: "column", column: "id" } }
                : undefined,
            },
          ],
        }),
      );
      expect(resolve).toThrow("cannot be shared by multiple object types");
    },
  );

  it("resolves a bare local ID against its declaration", () => {
    defineStream({ id: "plan-updates" });
    defineObject(
      object({
        datasources: [
          { type: "stream", stream: { type: "id", id: "plan-updates" } },
        ],
      }),
    );
    expect(resolve()[0].schema.fields.map((field) => field.name)).toEqual([
      "id",
      "updatedAt",
      "deleted",
      "labels",
    ]);
  });

  it("rejects local ID references without a declaration", () => {
    defineObject(
      object({
        datasources: [
          { type: "stream", stream: { type: "id", id: "missing" } },
        ],
      }),
    );
    expect(resolve).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: [
          expect.objectContaining({
            code: "undefined_stream",
            path: ["streams", "missing"],
          }),
        ],
      }),
    );
  });

  it.each([
    { type: "apiName", apiName: "updatesSource" },
    { type: "rid", rid: "ri.foundry.main.dataset.existing" },
  ])("rejects unsupported authored stream references: %j", (stream) => {
    expect(() => {
      // @ts-expect-error Unsupported references must also fail validation at runtime.
      defineStreamBackedObject(stream);
    }).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: [expect.objectContaining({ code: "invalid_stream_locator" })],
      }),
    );
  });

  it("does not create resources for an implicit installation input", () => {
    defineObject(object({ datasources: [{ type: "stream" }] }));
    expect(resolve()).toEqual([]);
  });

  it.each(["implicit", "snapshot", "id"] as const)(
    "rejects the empty-backing flag with a %s stream reference",
    (kind) => {
      const stream =
        kind === "implicit"
          ? undefined
          : kind === "snapshot"
            ? defineStream({ id: "updates" })
            : { type: "id" as const, id: "updates" };
      expect(() =>
        defineObject(
          object({
            datasources: [{ type: "stream", stream }],
            includeEmptyBackingDatasource: true,
          }),
        ),
      ).toThrow("unsupported datasources (stream)");
    },
  );

  it("rejects a boolean CDC ordering column", () => {
    const stream = defineStream({
      id: "updates",
      schema: {
        keyFieldNames: ["id"],
        changeDataCapture: {
          type: "fullRow",
          deletionFieldName: "deleted",
          orderingFieldName: "deleted",
        },
      },
    });
    defineStreamBackedObject(stream);
    expect(resolve).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: [
          expect.objectContaining({ code: "invalid_cdc_ordering_column" }),
        ],
      }),
    );
  });

  it("validates keys after deriving columns", () => {
    const stream = defineStream({
      id: "updates",
      schema: { keyFieldNames: ["missing"] },
    });
    defineStreamBackedObject(stream);
    expect(resolve).toThrow('Stream key "missing"');
  });

  it("isolates declarations between ontology builds", async () => {
    defineStream({ id: "unbound" });
    await defineOntology("com.other.", () => {}, undefined);
    expect(resolve()).toEqual([]);
  });

  it.each<StreamDefinition>([
    { id: "updates", apiName: "" },
    { id: "updates", partitionsCount: 0 },
    { id: "updates", partitionsCount: 1.5 },
    {
      id: "updates",
      schema: {
        fields: [
          {
            name: "amount",
            schema: {
              nullable: true,
              dataType: { type: "decimal", precision: 39, scale: 0 },
            },
          },
        ],
      },
    },
    {
      id: "updates",
      schema: {
        fields: [
          {
            name: "bad-name",
            schema: { nullable: true, dataType: { type: "string" } },
          },
        ],
      },
    },
    {
      id: "updates",
      schema: {
        fields: [
          {
            name: "amount",
            schema: {
              nullable: true,
              dataType: { type: "decimal", precision: 2, scale: 3 },
            },
          },
        ],
      },
    },
    { id: "updates", schema: { fields: [], keyFieldNames: ["missing"] } },
    {
      id: "updates",
      schema: {
        fields: [
          {
            name: "id",
            schema: { nullable: true, dataType: { type: "string" } },
          },
        ],
        keyFieldNames: ["id", "id"],
      },
    },
    {
      id: "updates",
      schema: {
        fields: [],
        changeDataCapture: {
          type: "fullRow",
          deletionFieldName: "deleted",
          orderingFieldName: "updatedAt",
        },
      },
    },
  ])("validates authored stream settings and schemas: %j", (definition) => {
    expect(() => defineStream(definition)).toThrow(MakerValidationError);
  });
});

const definition: ObjectTypeDefinition = {
  apiName: "Plan",
  displayName: "Plan",
  pluralDisplayName: "Plans",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: { type: "string" },
    myColumn: { type: "string" },
    address: {
      type: {
        type: "struct",
        structDefinition: { cityName: "string", zipCode: "integer" },
      },
    },
    note: { type: "string", editOnly: true },
    actionNote: { type: "string" },
  },
};
const propertyMapping: ObjectTypeStreamDatasource["propertyMapping"] = {
  id: { type: "column", column: "record_id" },
  myColumn: { type: "column", column: "my_column" },
  address: {
    type: "struct",
    column: "address_data",
    fields: {
      city_name: { apiName: "cityName" },
      zip_code: { apiName: "zipCode" },
    },
  },
  actionNote: { type: "editOnly" },
};
const fields: Field[] = [
  streamField("record_id"),
  streamField("my_column"),
  streamField("address_data", {
    type: "struct",
    subFields: [
      streamField("city_name"),
      streamField("zip_code", { type: "integer" }),
    ],
  }),
];

describe("stream property mappings", () => {
  beforeEach(() => initializeOntologyState("com.example."));

  it.each(["snapshot", "id", "forward"] as const)(
    "requires explicit mappings for authored schema fields through a %s reference",
    (reference) => {
      const stream =
        reference === "forward"
          ? undefined
          : defineStream({ id: "updates", schema: { fields } });
      const bind = () =>
        defineObject({
          ...definition,
          datasources: [
            {
              type: "stream",
              stream:
                reference === "snapshot"
                  ? stream
                  : { type: "id", id: "updates" },
              propertyMapping: {
                id: propertyMapping.id,
                actionNote: propertyMapping.actionNote,
              },
            },
          ],
        });
      const expected = expect.objectContaining({
        name: "MakerValidationError",
        issues: ["myColumn", "address"].map((name) =>
          expect.objectContaining({
            code: "missing_stream_property_mapping",
            path: ["objects", "com.example.Plan", "properties", name],
          }),
        ),
      });
      if (reference === "forward") {
        bind();
        defineStream({ id: "updates", schema: { fields } });
        expect(resolve).toThrowError(expected);
      } else {
        expect(bind).toThrowError(expected);
        expect(Object.values(getOntologyDefinition().OBJECT_TYPE)).toEqual([]);
      }
    },
  );

  it("does not infer same-name bindings when an explicit schema has no mapping", () => {
    const stream = defineStream({
      id: "updates",
      schema: { fields: [streamField("id")] },
    });
    expect(() =>
      defineStreamBackedObject(stream, {
        properties: { id: { type: "string" } },
      }),
    ).toThrowError(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ code: "missing_stream_property_mapping" }),
        ],
      }),
    );
  });

  it("uses public mappings with an explicit schema", () => {
    const stream = defineStream({ id: "updates", schema: { fields } });
    defineObject({
      ...definition,
      datasources: [{ type: "stream", stream, propertyMapping }],
    });
    expect(resolve()[0].schema.fields).toEqual(fields);
    expect(stream.schema?.fields).toEqual(fields);
  });

  it.each(["snapshot", "id", "forward"] as const)(
    "rejects mappings for inferred schemas through a %s reference",
    (reference) => {
      const stream =
        reference === "forward" ? undefined : defineStream({ id: "updates" });
      const bind = () =>
        defineObject({
          ...definition,
          datasources: [
            {
              type: "stream",
              stream:
                reference === "snapshot"
                  ? stream
                  : { type: "id", id: "updates" },
              propertyMapping,
            },
          ],
        });
      const expected = expect.objectContaining({
        issues: [
          expect.objectContaining({
            code: "unexpected_stream_property_mapping",
          }),
        ],
      });
      if (reference === "forward") {
        bind();
        defineStream({ id: "updates" });
        expect(resolve).toThrowError(expected);
      } else {
        expect(bind).toThrowError(expected);
      }
    },
  );

  it("rejects even an empty mapping when schema fields are inferred", () => {
    const stream = defineStream({
      id: "updates",
      schema: { keyFieldNames: ["id"] },
    });
    expect(() =>
      defineObject({
        ...definition,
        datasources: [{ type: "stream", stream, propertyMapping: {} }],
      }),
    ).toThrowError(
      expect.objectContaining({
        issues: [
          expect.objectContaining({
            code: "unexpected_stream_property_mapping",
          }),
        ],
      }),
    );
  });

  it("matches struct fields by their mapped names, allowing extra source fields and a different order", () => {
    const stream = defineStream({
      id: "updates",
      schema: {
        fields: [
          ...fields.slice(0, 2),
          {
            name: "address_data",
            schema: {
              nullable: true,
              dataType: {
                type: "struct",
                subFields: [
                  {
                    name: "zip_code",
                    schema: { nullable: false, dataType: { type: "integer" } },
                  },
                  {
                    name: "unused",
                    schema: { nullable: true, dataType: { type: "boolean" } },
                  },
                  {
                    name: "city_name",
                    schema: { nullable: false, dataType: { type: "string" } },
                  },
                ],
              },
            },
          },
        ],
      },
    });
    defineObject({
      ...definition,
      datasources: [{ type: "stream", stream, propertyMapping }],
    });
    expect(resolve()[0].schema).toEqual(stream.schema);
  });

  it("rejects incompatible renamed fields when the object is bound", () => {
    const stream = defineStream({
      id: "updates",
      schema: {
        fields: [
          fields[0],
          streamField("my_column", { type: "long" }),
          fields[2],
        ],
      },
    });
    expect(() =>
      defineObject({
        ...definition,
        datasources: [{ type: "stream", stream, propertyMapping }],
      }),
    ).toThrow('column "my_column" does not match its object property type');
  });

  it.each<{
    mapping: ObjectTypeStreamDatasource["propertyMapping"];
    code: string;
  }>([
    {
      mapping: { missing: { type: "column", column: "source" } },
      code: "invalid_stream_property_mapping",
    },
    {
      mapping: { note: { type: "column", column: "source" } },
      code: "conflicting_stream_property_mapping",
    },
    {
      mapping: { myColumn: { type: "column", column: "v1_internal_offset" } },
      code: "invalid_stream_column_name",
    },
    {
      mapping: { myColumn: { type: "struct", column: "source", fields: {} } },
      code: "invalid_stream_struct_mapping",
    },
    {
      mapping: {
        address: {
          type: "struct",
          column: "source",
          fields: { field: { apiName: "missing" } },
        },
      },
      code: "invalid_stream_struct_mapping",
    },
    {
      mapping: {
        address: {
          type: "struct",
          column: "source",
          fields: {
            first: { apiName: "cityName" },
            second: { apiName: "cityName" },
          },
        },
      },
      code: "invalid_stream_struct_mapping",
    },
  ])(
    "validates mappings before an external schema is available: $code",
    ({ mapping, code }) => {
      expect(() =>
        defineObject({
          ...definition,
          datasources: [{ type: "stream", propertyMapping: mapping }],
        }),
      ).toThrowError(
        expect.objectContaining({
          name: "MakerValidationError",
          issues: expect.arrayContaining([expect.objectContaining({ code })]),
        }),
      );
    },
  );

  it.each(["float", "double", "binary"] as const)(
    "allows %s partition keys without CDC, but rejects them as CDC primary keys",
    (type) => {
      const schema = {
        fields: [
          { name: "key", schema: { nullable: false, dataType: { type } } },
          {
            name: "deleted",
            schema: { nullable: true, dataType: { type: "boolean" as const } },
          },
          {
            name: "updated",
            schema: {
              nullable: true,
              dataType: { type: "timestamp" as const },
            },
          },
        ],
        keyFieldNames: ["key"],
      };
      defineStream({ id: "partitioned", schema });
      expect(() =>
        defineStream({
          id: "cdc",
          schema: {
            ...schema,
            changeDataCapture: {
              type: "fullRow",
              deletionFieldName: "deleted",
              orderingFieldName: "updated",
            },
          },
        }),
      ).toThrowError(
        expect.objectContaining({
          name: "MakerValidationError",
          issues: [expect.objectContaining({ code: "invalid_cdc_key_type" })],
        }),
      );
    },
  );

  it.each([
    { type: "date" },
    { type: "decimal", precision: 5, scale: 2 },
  ] as const)(
    "rejects partition keys unsupported by the stream writer: %j",
    (dataType) => {
      expect(() =>
        defineStream({
          id: "updates",
          schema: {
            fields: [streamField("key", dataType, false)],
            keyFieldNames: ["key"],
          },
        }),
      ).toThrowError(
        expect.objectContaining({
          name: "MakerValidationError",
          issues: [expect.objectContaining({ code: "invalid_stream_key" })],
        }),
      );
    },
  );
});
