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

import { once } from "node:events";
import https from "node:https";

import { beforeAll, expect, it } from "vitest";

import {
  configureProxies,
  createHmrSocket,
  createSuperrepo,
  createWebSocket,
  generateTlsCertificates,
  readMessage,
  startEchoUpstream,
  startVite,
} from "./testUtils.js";

let tlsCertificates: ReturnType<typeof generateTlsCertificates>;
const subscriptionPath =
  "/api/v2/ontologySubscriptions/subscribe?ontology=local&token=a%2Fb";

beforeAll(() => {
  tlsCertificates = generateTlsCertificates();
});

it("installs ontology proxy prefixes from a live discovery file", () => {
  const repo = createSuperrepo();
  repo.publishDiscovery("ontology", "https://127.0.0.1:51000");

  const proxy = configureProxies(repo.root);

  for (const prefix of ["/ontology-metadata", "/object-set-service"]) {
    expect(proxy[prefix].target).toBe("https://127.0.0.1:51000");
    expect(proxy[prefix].changeOrigin).toBe(true);
    expect(proxy[prefix].secure).toBe(false);
    expect(proxy[prefix].ws).not.toBe(true);
  }
});

it("prefixes proxy contexts with `base` and strips it on rewrite", () => {
  const repo = createSuperrepo();
  repo.publishDiscovery("ontology", "https://127.0.0.1:51000");
  repo.publishDiscovery("typescript-functions", "https://127.0.0.1:51001");
  const base =
    "/foundry-container-service/proxy/ri.fcs.container.abc/port8082/";

  const proxy = configureProxies(repo.root, base);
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
])("enables API upgrades with verified TLS under base %s", (base) => {
  const repo = createSuperrepo();
  const caCertPath = repo.writeFile("ca.pem", tlsCertificates.ca);
  repo.publishDiscovery(
    "platform-api-proxy",
    "https://127.0.0.1:51002",
    caCertPath,
  );

  const proxy = configureProxies(repo.root, base);
  const prefix = base.slice(0, -1);
  const api = proxy[`${prefix}/api`];

  expect(api.target).toBe("https://127.0.0.1:51002");
  expect(api.changeOrigin).toBe(true);
  expect(api.ws).toBe(true);
  expect(api.secure).toBe(true);
  expect(api.agent).toBeInstanceOf(https.Agent);
  expect((api.agent as https.Agent).options.ca).toEqual(tlsCertificates.ca);
  if (prefix) {
    expect(api.rewrite?.(`${prefix}${subscriptionPath}`)).toBe(
      subscriptionPath,
    );
    expect(proxy["/api"]).toBeUndefined();
  } else {
    expect(api.rewrite).toBeUndefined();
  }
});

it.each([
  { base: "/", tls: false },
  { base: "/workspace/proxy/port8082/", tls: false },
  { base: "/", tls: true },
  { base: "/workspace/proxy/port8082/", tls: true },
])(
  "proxies subscriptions and preserves HMR (base: $base, TLS: $tls)",
  async ({ base, tls }) => {
    const repo = createSuperrepo();
    const upstream = await startEchoUpstream({
      protocol: "osdk-subscriptions",
      tls: tls ? tlsCertificates : undefined,
    });
    const caCertPath = tls
      ? repo.writeFile("ca.pem", tlsCertificates.ca)
      : undefined;
    repo.publishDiscovery("platform-api-proxy", upstream.url, caCertPath);
    const vite = await startVite(repo.root, base);

    const hmr = createHmrSocket(vite);
    expect(JSON.parse(await readMessage(hmr))).toEqual({ type: "connected" });

    const subscriptionUrl = new URL(
      `${base.slice(0, -1)}${subscriptionPath}`,
      vite.url,
    );
    subscriptionUrl.protocol = "ws:";
    const origin = "https://untrusted.example.invalid";
    const offeredProtocols = ["osdk-subscriptions", "another-protocol"];
    const socket = createWebSocket(subscriptionUrl, offeredProtocols, {
      origin,
    });
    await once(socket, "open");

    expect(socket.protocol).toBe("osdk-subscriptions");
    expect(upstream.requests).toHaveLength(1);
    expect(upstream.requests[0].url).toBe(subscriptionPath);
    expect(upstream.requests[0].headers["sec-websocket-protocol"]).toBe(
      offeredProtocols.join(","),
    );
    expect(upstream.requests[0].headers.origin).toBe(origin);

    const response = readMessage(socket);
    socket.send("browser frame");
    expect(await response).toBe("browser frame");

    // HTTP requests still use the same route, including base stripping and query strings.
    const httpUrl = new URL(subscriptionUrl);
    httpUrl.protocol = "http:";
    const httpResponse = await fetch(httpUrl);
    expect(httpResponse.status).toBe(200);
    expect(await httpResponse.text()).toBe(subscriptionPath);

    const hotUpdate = readMessage(hmr);
    const payload = {
      type: "custom",
      event: "test:subscription-proxy",
      data: "still connected",
    } as const;
    vite.server.ws.send(payload);
    expect(JSON.parse(await hotUpdate)).toEqual(payload);
  },
);
