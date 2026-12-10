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

// cspell:words keyout extfile

import { execFileSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { createServer, type ProxyOptions, type UserConfig } from "vite";
import { onTestFinished } from "vitest";
import { type ClientOptions, WebSocket, WebSocketServer } from "ws";

import { smartClientPlugin } from "./index.js";
import { type DiscoveryService, discoveryPath } from "./public/discovery.js";

export function createSuperrepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vps-plugin-test-"));
  onTestFinished(() => fs.rmSync(root, { recursive: true, force: true }));

  const writeFile = (name: string, contents: string | Uint8Array): string => {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
    return file;
  };
  writeFile("foundry.yml", 'minCliVersion: "0.0.0"\n');

  return {
    root,
    writeFile,
    publishDiscovery(
      service: DiscoveryService,
      url: string,
      caCertPath?: string,
    ) {
      writeFile(
        path.relative(root, discoveryPath(root, service)),
        JSON.stringify({ pid: process.pid, url, caCertPath }),
      );
    },
  };
}

export function configureProxies(
  root: string,
  base = "/",
): Record<string, ProxyOptions> {
  const config: UserConfig = { root, base };
  const hook = smartClientPlugin().config;
  const fn = typeof hook === "function" ? hook : hook?.handler;
  if (!fn) throw new Error("smartClientPlugin must declare a `config` hook");
  Reflect.apply(fn, undefined, [
    config,
    { command: "serve", mode: "development" },
  ]);
  return config.server?.proxy as Record<string, ProxyOptions>;
}

export async function startVite(root: string, base: string) {
  const server = await createServer({
    root,
    base,
    configFile: false,
    logLevel: "silent",
    plugins: [smartClientPlugin()],
    server: { host: "127.0.0.1", port: 0, watch: null },
  });
  onTestFinished(() => server.close());
  await server.listen();
  const url = server.resolvedUrls?.local[0];
  if (url == null) throw new Error("expected a listening Vite server");
  return { server, url };
}

/** Echoes WebSocket frames and responds to HTTP requests with their URL. */
export async function startEchoUpstream({
  protocol,
  tls,
}: {
  protocol: string;
  tls?: ReturnType<typeof generateTlsCertificates>;
}) {
  const respond: http.RequestListener = (req, res) => res.end(req.url);
  const upstream = tls
    ? https.createServer(tls, respond)
    : http.createServer(respond);
  const websocketServer = new WebSocketServer({
    server: upstream,
    handleProtocols: () => protocol,
  });
  onTestFinished(async () => {
    for (const client of websocketServer.clients) client.terminate();
    await Promise.all([
      promisify(websocketServer.close.bind(websocketServer))(),
      promisify(upstream.close.bind(upstream))(),
    ]);
  });

  const requests: IncomingMessage[] = [];
  websocketServer.on("connection", (socket, request) => {
    requests.push(request);
    socket.on("message", (data, isBinary) =>
      socket.send(data, { binary: isBinary }),
    );
  });
  upstream.listen(0, "127.0.0.1");
  await once(upstream, "listening");
  const address = upstream.address();
  if (address == null || typeof address === "string")
    throw new Error("expected a TCP address");
  return {
    url: `${tls ? "https" : "http"}://127.0.0.1:${address.port}`,
    requests,
  };
}

export function createWebSocket(
  url: URL,
  protocols: string | string[],
  options: ClientOptions = {},
): WebSocket {
  const socket = new WebSocket(url, protocols, {
    handshakeTimeout: 2000,
    ...options,
  });
  onTestFinished(() => {
    // Terminating a failed handshake can emit an error after its test listener is gone.
    socket.on("error", () => {});
    socket.terminate();
  });
  return socket;
}

export function createHmrSocket(
  vite: Awaited<ReturnType<typeof startVite>>,
): WebSocket {
  const url = new URL(vite.url);
  url.protocol = "ws:";
  url.searchParams.set("token", vite.server.config.webSocketToken);
  return createWebSocket(url, "vite-hmr");
}

export async function readMessage(socket: WebSocket): Promise<string> {
  const [message] = await once(socket, "message", {
    signal: AbortSignal.timeout(3000),
  });
  return String(message);
}

/** Requires the OpenSSL executable provided by CI's cimg/node images. */
export function generateTlsCertificates(): {
  ca: Buffer;
  cert: Buffer;
  key: Buffer;
} {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vps-test-tls-"));
  try {
    fs.writeFileSync(
      path.join(dir, "extensions.cnf"),
      `[req]
distinguished_name = dn
[dn]
[ca]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
[server]
basicConstraints = critical,CA:FALSE
subjectAltName = IP:127.0.0.1
extendedKeyUsage = serverAuth
keyUsage = critical,digitalSignature,keyEncipherment
`,
    );
    for (const args of [
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-keyout",
        "ca-key.pem",
        "-out",
        "ca.pem",
        "-days",
        "2",
        "-subj",
        "/CN=SuperRepo proxy test CA",
        "-config",
        "extensions.cnf",
        "-extensions",
        "ca",
      ],
      [
        "req",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-keyout",
        "server-key.pem",
        "-out",
        "server.csr",
        "-subj",
        "/CN=127.0.0.1",
        "-config",
        "extensions.cnf",
      ],
      [
        "x509",
        "-req",
        "-in",
        "server.csr",
        "-CA",
        "ca.pem",
        "-CAkey",
        "ca-key.pem",
        "-set_serial",
        "2",
        "-out",
        "server.pem",
        "-days",
        "2",
        "-extfile",
        "extensions.cnf",
        "-extensions",
        "server",
      ],
    ]) {
      execFileSync("openssl", args, { cwd: dir, stdio: "pipe" });
    }
    return {
      ca: fs.readFileSync(path.join(dir, "ca.pem")),
      cert: fs.readFileSync(path.join(dir, "server.pem")),
      key: fs.readFileSync(path.join(dir, "server-key.pem")),
    };
  } finally {
    // Remove the CA key and all intermediate files even if generation fails.
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
