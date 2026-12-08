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

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { abortableSleep } from "./abortableSleep.js";

describe("abortableSleep", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves after the requested interval", async () => {
    const start = Date.now();

    const elapsed = abortableSleep(100, undefined).then(
      () => Date.now() - start,
    );
    await vi.runAllTimersAsync();

    await expect(elapsed).resolves.toBe(100);
  });

  it("rejects with the abort reason before the interval elapses", async () => {
    const controller = new AbortController();
    const reason = new Error("Stopped");

    const result = abortableSleep(100, controller.signal);
    vi.advanceTimersByTime(50);
    controller.abort(reason);

    await expect(result).rejects.toBe(reason);
  });

  it("rejects immediately when the signal is already aborted", async () => {
    const reason = new Error("Stopped");
    const signal = AbortSignal.abort(reason);

    const result = abortableSleep(100, signal);

    await expect(result).rejects.toBe(reason);
  });
});
