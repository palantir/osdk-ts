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

import type { SharedClientContext } from "@osdk/shared.client2";

/**
 * These scenario endpoints became public in the platform SDK, but older gateways
 * still require preview=true. Wrap only the promoted endpoint calls so they keep
 * working without changing the parent client's transport or other requests.
 */
export function withScenarioPreview(
  client: SharedClientContext,
): SharedClientContext {
  return {
    ...client,
    fetch: (input, init) => {
      const url = new URL(
        input instanceof Request ? input.url : input,
        client.baseUrl,
      );
      url.searchParams.set("preview", "true");
      return client.fetch(
        input instanceof Request ? new Request(url, input) : url.toString(),
        init,
      );
    },
  };
}
