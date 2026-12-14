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

import { useEffect, useState } from "react";

import type { PortalContainer } from "./PortalDismissLayer.js";

export function blueprintPortalContainer(
  container: PortalContainer | undefined,
): HTMLElement | undefined {
  const resolved =
    container != null && "current" in container ? container.current : container;
  // Blueprint accepts ShadowRoot at runtime, although its public type only names HTMLElement.
  return resolved == null ? undefined : (resolved as HTMLElement);
}

export function useBlueprintPortalContainer(
  container: PortalContainer | undefined,
): { portalContainer: HTMLElement | undefined; ready: boolean } {
  const [resolvedRef, setResolvedRef] = useState<HTMLElement>();
  useEffect(() => {
    setResolvedRef(blueprintPortalContainer(container));
  }, [container]);

  if (container != null && "current" in container) {
    return { portalContainer: resolvedRef, ready: resolvedRef != null };
  }
  return { portalContainer: blueprintPortalContainer(container), ready: true };
}
