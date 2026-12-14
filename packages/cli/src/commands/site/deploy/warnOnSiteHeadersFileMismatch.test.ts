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

import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { SiteHeadersConfig } from "@osdk/foundry-config-json";
import { consola } from "consola";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SITE_HEADERS_FILE,
  warnOnSiteHeadersFileMismatch,
} from "./warnOnSiteHeadersFileMismatch.js";

const headers: SiteHeadersConfig = {
  "Cache-Control": [{ path: "/index.html", value: "no-cache" }],
  "CDN-Cache-Control": [{ path: "/index.html", value: "max-age=60" }],
  "Cloudflare-CDN-Cache-Control": [
    { path: "/index.html", value: "max-age=300" },
  ],
};

describe("warnOnSiteHeadersFileMismatch", () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), "osdk-site-headers-"));
    vi.spyOn(consola, "warn").mockImplementation(() => {});
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(directory, { recursive: true, force: true });
  });

  async function writeHeadersFile(contents: string) {
    await mkdir(path.join(directory, ".palantir"));
    await writeFile(path.join(directory, SITE_HEADERS_FILE), contents);
  }

  it("does not warn when neither headers nor the file are present", async () => {
    await warnOnSiteHeadersFileMismatch(directory, undefined);

    expect(consola.warn).not.toHaveBeenCalled();
  });

  it("does not warn when the file matches the configured headers", async () => {
    await writeHeadersFile(JSON.stringify(headers, null, 2));

    await warnOnSiteHeadersFileMismatch(directory, headers);

    expect(consola.warn).not.toHaveBeenCalled();
  });

  it("warns when headers are configured but the file is missing", async () => {
    await warnOnSiteHeadersFileMismatch(directory, headers);

    expect(consola.warn).toHaveBeenCalledWith(
      expect.stringContaining("was not found"),
    );
  });

  it("warns when the file exists but headers are not configured", async () => {
    await writeHeadersFile(JSON.stringify(headers));

    await warnOnSiteHeadersFileMismatch(directory, undefined);

    expect(consola.warn).toHaveBeenCalledWith(
      expect.stringContaining("left over from a previous build"),
    );
  });

  it.each([
    "Cache-Control",
    "CDN-Cache-Control",
    "Cloudflare-CDN-Cache-Control",
  ])("warns when the file contains different %s rules", async (header) => {
    await writeHeadersFile(
      JSON.stringify({
        ...headers,
        [header]: [{ path: "/index.html", value: "no-store" }],
      }),
    );

    await warnOnSiteHeadersFileMismatch(directory, headers);

    expect(consola.warn).toHaveBeenCalledWith(
      expect.stringContaining("does not match"),
    );
  });

  it("warns when the file contains invalid JSON", async () => {
    await writeHeadersFile("{");

    await warnOnSiteHeadersFileMismatch(directory, headers);

    expect(consola.warn).toHaveBeenCalledWith(
      expect.stringContaining("does not match"),
    );
  });
});
