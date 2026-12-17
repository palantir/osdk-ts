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

import { PalantirApiError } from "@osdk/shared.net.errors";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createRetryingFetch } from "./createRetryingFetch.js";

function failingFetch(statusCode: number) {
  return vi.fn<typeof globalThis.fetch>(() =>
    Promise.reject(
      new PalantirApiError(
        "failed",
        undefined,
        undefined,
        undefined,
        statusCode,
      ),
    ),
  );
}

async function settle(promise: Promise<unknown>) {
  const settled = promise.catch((error: unknown) => error);
  await vi.runAllTimersAsync();
  return settled;
}

describe(createRetryingFetch, () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0.5); // no jitter
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("retries three times by default", async () => {
    const fetchFn = failingFetch(503);

    const error = await settle(createRetryingFetch(fetchFn)("https://foo"));

    expect(error).toBeInstanceOf(PalantirApiError);
    expect(fetchFn).toHaveBeenCalledTimes(4);
  });

  it("retries maxRetries times", async () => {
    const fetchFn = failingFetch(429);

    await settle(
      createRetryingFetch(fetchFn, { maxRetries: 5 })("https://foo"),
    );

    expect(fetchFn).toHaveBeenCalledTimes(6);
  });

  it("does not retry when maxRetries is 0", async () => {
    const fetchFn = failingFetch(503);

    await settle(
      createRetryingFetch(fetchFn, { maxRetries: 0 })("https://foo"),
    );

    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("doubles the delay from initialDelayMs", async () => {
    const fetchFn = failingFetch(503);

    const settled = createRetryingFetch(fetchFn, { initialDelayMs: 100 })(
      "https://foo",
    ).catch((error: unknown) => error);

    await vi.advanceTimersByTimeAsync(99);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchFn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(200);
    expect(fetchFn).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(400);
    expect(fetchFn).toHaveBeenCalledTimes(4);

    await settled;
  });

  it("does not retry errors that are not 429 or 503", async () => {
    const fetchFn = failingFetch(400);

    await settle(
      createRetryingFetch(fetchFn, { maxRetries: 5 })("https://foo"),
    );

    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});
