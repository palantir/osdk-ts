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

import {
  access,
  mkdtemp,
  readFile,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { build } from "vite";
import { afterEach, beforeEach, expect, it } from "vitest";

import { FoundrySitePlugin } from "../FoundrySitePlugin.js";

let root: string;

beforeEach(async () => {
  root = await realpath(
    await mkdtemp(path.join(tmpdir(), "osdk-site-plugin-")),
  );
  await writeFile(
    path.join(root, "index.html"),
    "<html><body>Site</body></html>",
  );
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

async function writeConfig(headers?: unknown) {
  await writeFile(
    path.join(root, "foundry.config.json"),
    JSON.stringify({
      foundryUrl: "https://example.palantirfoundry.com",
      site: { application: "test-app", directory: "dist", headers },
    }),
  );
}

function buildSite(outDir?: string) {
  return build({
    root,
    configFile: false,
    logLevel: "silent",
    plugins: [FoundrySitePlugin()],
    build: { outDir },
  });
}

it.each([undefined, "build/site"])(
  "emits headers with outDir=%s",
  async (outDir) => {
    const headers = {
      "Cache-Control": [
        { path: "/index.html", value: "no-cache" },
        { path: "/assets/**", value: "max-age=604800, immutable" },
      ],
      "CDN-Cache-Control": [{ path: "/index.html", value: "max-age=60" }],
      "Cloudflare-CDN-Cache-Control": [
        { path: "/index.html", value: "max-age=300" },
      ],
    };
    await writeConfig(headers);

    await buildSite(outDir);

    const contents = await readFile(
      path.join(root, outDir ?? "dist", ".palantir/headers.config.json"),
      "utf-8",
    );
    expect(JSON.parse(contents)).toEqual(headers);
  },
);

async function expectNoHeadersFile() {
  await expect(
    access(path.join(root, "dist/.palantir/headers.config.json")),
  ).rejects.toMatchObject({ code: "ENOENT" });
}

it("emits no headers file without configuration", async () => {
  await buildSite();

  await expectNoHeadersFile();
});

it("emits no headers file without site.headers", async () => {
  await writeConfig();

  await buildSite();

  await expectNoHeadersFile();
});

it.each(["Cache-Control", "CDN-Cache-Control", "Cloudflare-CDN-Cache-Control"])(
  "fails the build for invalid %s rules",
  async (header) => {
    await writeConfig({ [header]: [{ path: 123, value: "no-cache" }] });

    await expect(buildSite()).rejects.toThrow("path must be string");
  },
);
