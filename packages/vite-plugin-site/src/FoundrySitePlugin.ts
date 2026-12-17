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

import { loadFoundryConfig } from "@osdk/foundry-config-json";
import type { Plugin } from "vite";

export function FoundrySitePlugin(): Plugin {
  let root: string;

  return {
    name: "@osdk:site-build-plugin",
    apply: "build",

    configResolved(config) {
      root = config.root;
    },

    async buildStart() {
      const config = await loadFoundryConfig("site", { cwd: root });
      if (config == null) {
        return;
      }

      this.addWatchFile(config.configFilePath);
      const headers = config.foundryConfig.site.headers;
      if (headers != null) {
        this.emitFile({
          type: "asset",
          fileName: ".palantir/headers.config.json",
          source: JSON.stringify(headers, null, 2),
        });
      }
    },
  };
}
