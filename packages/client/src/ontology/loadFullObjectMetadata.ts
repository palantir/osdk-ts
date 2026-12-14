/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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

import type { ObjectMetadata } from "@osdk/api";
import * as ObjectTypesV2 from "@osdk/foundry.ontologies/ObjectTypeV2";

import type { MinimalClient } from "../MinimalClientContext.js";
import {
  type InterfaceLinkMap,
  InterfaceLinkMappings,
} from "./OntologyProvider.js";

export async function loadFullObjectMetadata(
  client: MinimalClient,
  objectType: string,
): Promise<
  ObjectMetadata & { rid: string; [InterfaceLinkMappings]?: InterfaceLinkMap }
> {
  const full = await ObjectTypesV2.getFullMetadata(
    client,
    await client.ontologyRid,
    objectType,
    { preview: true, branch: client.branch },
  );
  const { wireObjectTypeFullMetadataToSdkObjectMetadata } =
    await import("@osdk/generator-converters");
  const ret = { ...wireObjectTypeFullMetadataToSdkObjectMetadata(full, true) };
  if (full.implementsInterfaces2) {
    const linkMap: Record<string, Record<string, readonly string[]>> = {};
    for (const [interfaceApiName, impl] of Object.entries(
      full.implementsInterfaces2,
    )) {
      if (impl.links && Object.keys(impl.links).length > 0) {
        linkMap[interfaceApiName] = impl.links;
      }
    }
    if (Object.keys(linkMap).length > 0) {
      return { ...ret, [InterfaceLinkMappings]: linkMap };
    }
  }
  return ret;
}
