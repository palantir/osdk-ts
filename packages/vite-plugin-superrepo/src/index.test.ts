/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import fs from "node:fs";
import https from "node:https";
import os from "node:os";
import path from "node:path";

import type { ProxyOptions, UserConfig } from "vite";
import { afterEach, beforeEach, expect, it } from "vitest";

import { smartClientPlugin } from "./index.js";
import {
  type DiscoveryEntry,
  type DiscoveryService,
  discoveryPath,
  DISCOVERY_DIR,
} from "./public/discovery.js";

let workDir: string;

beforeEach(() => {
  workDir = fs.mkdtempSync(path.join(os.tmpdir(), "vps-plugin-test-"));
  fs.writeFileSync(
    path.join(workDir, "foundry.yml"),
    'minCliVersion: "0.0.0"\n',
  );
  fs.mkdirSync(path.join(workDir, DISCOVERY_DIR));
});
afterEach(() => {
  fs.rmSync(workDir, { recursive: true, force: true });
});

function publishDiscovery(
  service: DiscoveryService,
  entry: Omit<DiscoveryEntry, "pid">,
): void {
  fs.writeFileSync(
    discoveryPath(workDir, service),
    JSON.stringify({ pid: process.pid, ...entry }),
  );
}

function configureProxies(base = "/"): Record<string, ProxyOptions> {
  const config: UserConfig = { root: workDir, base };
  const hook = smartClientPlugin().config;
  const fn = typeof hook === "function" ? hook : hook?.handler;
  if (!fn) throw new Error("smartClientPlugin must declare a `config` hook");
  Reflect.apply(fn, undefined, [
    config,
    { command: "serve", mode: "development" },
  ]);
  return config.server?.proxy as Record<string, ProxyOptions>;
}

it("installs ontology proxy prefixes from a live discovery file", () => {
  publishDiscovery("ontology", { url: "https://127.0.0.1:51000" });

  const proxy = configureProxies();

  for (const prefix of ["/ontology-metadata", "/object-set-service"]) {
    expect(proxy[prefix].target).toBe("https://127.0.0.1:51000");
    expect(proxy[prefix].changeOrigin).toBe(true);
    expect(proxy[prefix].secure).toBe(false);
    expect(proxy[prefix].ws).not.toBe(true);
  }
});

it("prefixes proxy contexts with `base` and strips it on rewrite", () => {
  publishDiscovery("ontology", { url: "https://127.0.0.1:51000" });
  publishDiscovery("typescript-functions", { url: "https://127.0.0.1:51001" });
  const base =
    "/foundry-container-service/proxy/ri.fcs.container.abc/port8082/";

  const proxy = configureProxies(base);
  const prefix = base.slice(0, -1);

  expect(proxy["/ontology-metadata"]).toBeUndefined();

  // Keep the route prefix when the backend is mounted under it.
  const ontology = proxy[`${prefix}/ontology-metadata`];
  expect(ontology.target).toBe("https://127.0.0.1:51000");
  expect(ontology.rewrite?.(`${prefix}/ontology-metadata/foo`)).toBe(
    "/ontology-metadata/foo",
  );

  // Strip both the base and route prefix for function runtimes.
  const fns = proxy[`${prefix}/local-functions`];
  expect(fns.target).toBe("https://127.0.0.1:51001");
  expect(fns.rewrite?.(`${prefix}/local-functions/bar`)).toBe("/bar");
  expect(fns.ws).not.toBe(true);
});

it.each([
  "/",
  "/foundry-container-service/proxy/ri.fcs.container.abc/port8082/",
])("enables API upgrades and configures CA trust under base %s", (base) => {
  // Only forwarding CA contents is under test; no TLS connection is made.
  const ca = Buffer.from("test CA contents");
  const caCertPath = path.join(workDir, "ca.pem");
  fs.writeFileSync(caCertPath, ca);
  publishDiscovery("platform-api-proxy", {
    url: "https://127.0.0.1:51002",
    caCertPath,
  });

  const proxy = configureProxies(base);
  const prefix = base.slice(0, -1);
  const api = proxy[`${prefix}/api`];

  expect(api.target).toBe("https://127.0.0.1:51002");
  expect(api.changeOrigin).toBe(true);
  expect(api.ws).toBe(true);
  expect(api.secure).toBe(true);
  expect(api.agent).toBeInstanceOf(https.Agent);
  expect((api.agent as https.Agent).options.ca).toEqual(ca);
  if (prefix) {
    const subscriptionPath =
      "/api/v2/ontologySubscriptions/subscribe?ontology=local&token=a%2Fb";
    expect(api.rewrite?.(`${prefix}${subscriptionPath}`)).toBe(
      subscriptionPath,
    );
    expect(proxy["/api"]).toBeUndefined();
  } else {
    expect(api.rewrite).toBeUndefined();
  }
});
