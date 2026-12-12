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

import type { SharedClientContext } from "@osdk/shared.client2";
import { PalantirApiError } from "@osdk/shared.net.errors";
import type { RetryOptions } from "@osdk/shared.net.fetch";
import {
  createFetchHeaderMutator,
  createFetchOrThrow,
  createRetryingFetch,
} from "@osdk/shared.net.fetch";

import { createConcurrencyTrackingFetch } from "./createConcurrencyTrackingFetch.js";

// eslint-disable-next-line @typescript-eslint/consistent-type-imports
type OldSharedClientContext = import("@osdk/shared.client").SharedClientContext;
export const USER_AGENT_HEADER = "Fetch-User-Agent";

export function createSharedClientContext(
  baseUrl: string,
  tokenProvider: () => Promise<string>,
  userAgent: string,
  fetchFn: typeof globalThis.fetch = fetch,
  customHeaders?: Record<string, string>,
  retryOptions?: RetryOptions,
): SharedClientContext & OldSharedClientContext {
  if (baseUrl.length === 0) {
    throw new Error("baseUrl cannot be empty");
  }

  const parsedBaseUrl = new URL(baseUrl);
  if (!parsedBaseUrl.pathname.endsWith("/")) {
    parsedBaseUrl.pathname += "/";
  }
  const normalizedBaseUrl = parsedBaseUrl.toString();

  const retryingFetchWithAuthOrThrow = createFetchHeaderMutator(
    createRetryingFetch(
      createFetchOrThrow(createConcurrencyTrackingFetch(fetchFn)),
      retryOptions,
    ),
    async (headers) => {
      if (customHeaders != null) {
        for (const [key, value] of Object.entries(customHeaders)) {
          if (key.toLowerCase() !== USER_AGENT_HEADER.toLowerCase()) {
            headers.set(key, value);
          }
        }
      }

      const token = await tokenProvider();
      headers.set("Authorization", `Bearer ${token}`);

      const customUserAgent = customHeaders
        ? Object.entries(customHeaders).find(
            ([k]) => k.toLowerCase() === USER_AGENT_HEADER.toLowerCase(),
          )?.[1]
        : undefined;

      headers.set(
        USER_AGENT_HEADER,
        [headers.get(USER_AGENT_HEADER), userAgent, customUserAgent]
          .filter((x) => x && x?.length > 0)
          .join(" "),
      );
      return headers;
    },
  );

  // because this is async await it preserves stack traces, which the retrying fetch does not
  const fetchWrapper = async (
    input: RequestInfo | URL,
    init?: RequestInit | undefined,
  ) => {
    try {
      return await retryingFetchWithAuthOrThrow(input, init);
    } catch (error: any) {
      const betterError =
        error instanceof PalantirApiError
          ? new PalantirApiError(
              error.message,
              error.errorName,
              error.errorCode,
              error.errorDescription,
              error.statusCode,
              error.errorInstanceId,
              error.parameters,
            )
          : new Error(
              `Captured stack trace for error: ${error.message ?? error}`,
            );

      (betterError as any).cause = error;
      throw betterError;
    }
  };

  return {
    baseUrl: normalizedBaseUrl,
    fetch: fetchWrapper,
    tokenProvider,
  };
}
