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

import { PalantirApiError } from "@osdk/shared.net.errors";
import type { RequestInitRetryParams } from "fetch-retry";
import fetchRetry from "fetch-retry";

const DEFAULT_INITIAL_DELAY_MS = 1000;
const JITTER_FACTOR = 0.5;
const DEFAULT_MAX_RETRIES = 3;

export interface RetryOptions {
  /**
   * How many times to retry a request that fails with `429` or `503`.
   * `0` turns retries off.
   *
   * @default 3
   */
  maxRetries?: number;

  /**
   * The delay before the first retry, in milliseconds. Each later retry
   * waits twice as long as the one before it, and every delay has random
   * jitter applied.
   *
   * @default 1000
   */
  initialDelayMs?: number;
}

export function createRetryingFetch(
  fetch: typeof globalThis.fetch,
  options: RetryOptions = {},
): (
  input: RequestInfo | URL,
  init?:
    | (RequestInit & RequestInitRetryParams<typeof globalThis.fetch>)
    | undefined,
) => ReturnType<typeof globalThis.fetch> {
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const initialDelayMs = options.initialDelayMs ?? DEFAULT_INITIAL_DELAY_MS;

  return fetchRetry(fetch, {
    retryDelay(attempt) {
      const delay = initialDelayMs * 2 ** attempt;
      const jitter = delay * JITTER_FACTOR * (Math.random() * 2 - 1);
      return delay + jitter;
    },
    retryOn(attempt, error, response) {
      const status = response?.status ?? 0;
      return (
        !(status >= 200 && status < 300) &&
        isRetryable(error) &&
        attempt < maxRetries &&
        response?.headers.get(QOS_RETRY_HINT_HEADER) !== DO_NOT_RETRY_HINT
      );
    },
  });
}

function isRetryable(e: any): boolean {
  if (e instanceof PalantirApiError) {
    if (
      e.statusCode !== SERVICE_UNAVAILABLE &&
      e.statusCode !== TOO_MANY_REQUESTS
    ) {
      return false;
    }
  }
  return true;
}

const SERVICE_UNAVAILABLE = 503;
const TOO_MANY_REQUESTS = 429;
const QOS_RETRY_HINT_HEADER = "QoS-Retry-Hint";
const DO_NOT_RETRY_HINT = "do-not-retry";
