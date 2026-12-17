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

import * as core from "./core.js";

/**
 * Compression helps reduce the size of the data being sent, resulting in lower network usage and
 * storage, at the cost of some additional CPU usage for compression and decompression. This stream type
 * is only recommended if your stream contains a high volume of repetitive strings and is experiencing poor
 * network bandwidth symptoms like non-zero lag, lower than expected throughput, or dropped records.
 */
export type StreamsCompressedDefinition = boolean;

export const StreamsCompressedDefinitionSchema: z.ZodType<StreamsCompressedDefinition> =
  z.lazy(() => z.boolean());

/**
 * The number of partitions for a Foundry stream.
 */
export type StreamsPartitionsCountDefinition = number;

export const StreamsPartitionsCountDefinitionSchema: z.ZodType<StreamsPartitionsCountDefinition> =
  z.lazy(() => z.int32());

export type StreamsStreamDefinition = {
  /**
   * The Foundry schema for this stream.
   */
  schema: core.CoreStreamSchemaDefinition;
  /**
   * The number of partitions for the Foundry stream. Defaults to 1.
   *
   * Generally, each partition can handle about 5 mb/s of data, so for higher volume streams, more partitions
   * are recommended.
   */
  partitionsCount?: StreamsPartitionsCountDefinition | undefined;
  /**
   * A conceptual representation of the expected shape of the data for a stream. HIGH_THROUGHPUT and
   * LOW_LATENCY are not compatible with each other. Defaults to LOW_LATENCY.
   */
  streamType?: StreamsStreamTypeDefinition | undefined;
  /**
   * Whether or not compression is enabled for the stream. Defaults to false.
   */
  compressed?: StreamsCompressedDefinition | undefined;
  id: string;
};

export const StreamsStreamDefinitionSchema: z.ZodType<StreamsStreamDefinition> =
  z.lazy(() =>
    z.strictObject({
      schema: z.lazy(() => core.CoreStreamSchemaDefinitionSchema),
      partitionsCount: z
        .lazy(() => StreamsPartitionsCountDefinitionSchema)
        .optional(),
      streamType: z.lazy(() => StreamsStreamTypeDefinitionSchema).optional(),
      compressed: z.lazy(() => StreamsCompressedDefinitionSchema).optional(),
      id: z.string(),
    }),
  );

/**
 * LOW_LATENCY: The default stream type. Recommended for most use cases.
 *
 * HIGH_THROUGHPUT: Best for streams that send large amounts of data every second. Using this stream type might
 * introduce some non-zero latency at the expense of a higher throughput. This stream type is only
 * recommended if you inspect your stream metrics in-platform and observe that the average batch size is equal
 * to the max match size, or if jobs using the stream are failing due to Kafka producer batches expiring. For
 * additional information on inspecting stream metrics, refer to the
 * [stream monitoring](/docs/foundry/data-integration/stream-monitoring/#viewing-metrics) documentation.
 *
 * For more information, refer to the [stream types](/docs/foundry/data-integration/streams/#stream-types)
 * documentation.
 */
export type StreamsStreamTypeDefinition = "LOW_LATENCY" | "HIGH_THROUGHPUT";

export const StreamsStreamTypeDefinitionSchema: z.ZodType<StreamsStreamTypeDefinition> =
  z.lazy(() => z.enum(["LOW_LATENCY", "HIGH_THROUGHPUT"]));
