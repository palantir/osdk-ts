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

import type { ObjectTypeDefinition, Osdk, PrimaryKeyType } from "@osdk/api";
import * as OntologyObjectsV2 from "@osdk/foundry.ontologies/OntologyObjectV2";
import { PalantirApiError } from "@osdk/shared.net.errors";
import type { DeferredPromise } from "p-defer";
import pDefer from "p-defer";

import { additionalContext, type Client } from "../../../Client.js";
import { InterfaceLinkMappings } from "../../../ontology/OntologyProvider.js";
import type { Canonical } from "../Canonical.js";
import { DefaultMap } from "../collections/DefaultMap.js";
import { DefaultWeakMap } from "../collections/DefaultWeakMap.js";

const LOAD_LINKS_PK_CHUNK_SIZE = 5_000;
const LOAD_LINKS_LINK_CHUNK_SIZE = 50;
const HYDRATE_CHUNK_SIZE = 1_000;

export interface BulkLinkRequest {
  readonly originObjectType: string;
  readonly originInterface: string | undefined;
  readonly pk: PrimaryKeyType<ObjectTypeDefinition>;
  readonly linkName: string;
  readonly targetInterface: string | undefined;
  readonly select: Canonical<readonly string[]> | undefined;
}

type HydratedObject = Osdk.Instance<ObjectTypeDefinition>;
type PendingEntry = {
  readonly request: BulkLinkRequest;
  readonly deferred: DeferredPromise<HydratedObject[] | undefined>;
};

const pendingByClient = new DefaultWeakMap<
  Client,
  DefaultMap<string, PendingEntry[]>
>(() => new DefaultMap(() => []));

const keyOf = (type: string, pk: string | number) => `${type}\0${String(pk)}`;

/** @internal */
export function fetchBulkLinks(
  client: Client,
  request: BulkLinkRequest,
): Promise<HydratedObject[] | undefined> {
  const deferred = pDefer<HydratedObject[] | undefined>();
  const selectKey = request.select?.length
    ? [...request.select].sort().join(",")
    : "";
  const batchKey = `${request.originInterface ?? request.originObjectType}\0${request.linkName}\0${selectKey}`;
  const pending = pendingByClient.get(client);
  const entries = pending.get(batchKey);
  entries.push({ request, deferred });

  if (entries.length === 1) {
    queueMicrotask(() => {
      const batch = pending.get(batchKey);
      pending.delete(batchKey);
      flush(client, batch).catch((err: unknown) => {
        for (const entry of batch) {
          entry.deferred.reject(err);
        }
      });
    });
  }

  return deferred.promise;
}

async function flush(client: Client, entries: PendingEntry[]): Promise<void> {
  const distinctOrigins = new Set(
    entries.map((e) => keyOf(e.request.originObjectType, e.request.pk)),
  );
  if (distinctOrigins.size <= 1) {
    for (const entry of entries) {
      entry.deferred.resolve(undefined);
    }
    return;
  }

  const first = entries[0].request;
  const groups = new DefaultMap<string, PendingEntry[]>(() => []);
  for (const entry of entries) {
    groups.get(entry.request.originObjectType).push(entry);
  }

  const originTargets = new DefaultMap<string, Set<string>>(() => new Set());
  const uniqueTargets = new DefaultMap<string, Map<string, string | number>>(
    () => new Map(),
  );
  const fallbackTypes = new Set<string>();

  await Promise.all(
    [...groups.entries()].map(async ([objectType, groupEntries]) => {
      const edges = await loadEdges(client, objectType, first, groupEntries);
      if (edges === undefined) {
        fallbackTypes.add(objectType);
        return;
      }
      for (const [originKey, targetType, targetPk] of edges) {
        const targetKey = keyOf(targetType, targetPk);
        originTargets.get(originKey).add(targetKey);
        uniqueTargets.get(targetType).set(targetKey, targetPk);
      }
    }),
  );

  const hydrated = new Map<string, HydratedObject>();
  await Promise.all(
    [...uniqueTargets.entries()].map(([targetType, pkMap]) =>
      hydrateTargets(client, targetType, [...pkMap.values()], first, hydrated),
    ),
  );

  for (const { request, deferred } of entries) {
    if (fallbackTypes.has(request.originObjectType)) {
      deferred.resolve(undefined);
    } else {
      const keys = originTargets.get(
        keyOf(request.originObjectType, request.pk),
      );
      deferred.resolve(
        [...keys]
          .map((k) => hydrated.get(k))
          .filter((o): o is HydratedObject => o !== undefined),
      );
    }
  }
}

async function loadEdges(
  client: Client,
  objectType: string,
  first: BulkLinkRequest,
  groupEntries: readonly PendingEntry[],
): Promise<Array<readonly [string, string, string | number]> | undefined> {
  const clientCtx = client[additionalContext];
  const meta = await clientCtx.ontologyProvider.getObjectDefinition(objectType);
  const mapped =
    first.originInterface != null
      ? meta[InterfaceLinkMappings]?.[first.originInterface]?.[first.linkName]
      : undefined;
  const linkNames = mapped
    ? mapped.filter((name) => name in meta.links)
    : [first.linkName];
  if (linkNames.length === 0) {
    return [];
  }

  const pks = [
    ...new Map(
      groupEntries.map((e) => [String(e.request.pk), e.request.pk]),
    ).values(),
  ];

  await clientCtx.flushEdits?.();
  const ontologyRid = await clientCtx.ontologyRid;
  const edges: Array<readonly [string, string, string | number]> = [];

  try {
    for (let i = 0; i < pks.length; i += LOAD_LINKS_PK_CHUNK_SIZE) {
      const primaryKeys = pks.slice(i, i + LOAD_LINKS_PK_CHUNK_SIZE);
      for (let j = 0; j < linkNames.length; j += LOAD_LINKS_LINK_CHUNK_SIZE) {
        const links = linkNames.slice(j, j + LOAD_LINKS_LINK_CHUNK_SIZE);
        let pageToken: string | undefined;
        do {
          const page = await OntologyObjectsV2.loadLinks(
            clientCtx,
            ontologyRid,
            objectType,
            { primaryKeys, links, pageToken },
            { branch: clientCtx.branch, preview: true },
          );
          for (const { sourceObject, linkedObjects } of page.data) {
            if (sourceObject?.__primaryKey == null) {
              continue;
            }
            const originType =
              typeof sourceObject.__apiName === "string" &&
              sourceObject.__apiName
                ? sourceObject.__apiName
                : objectType;
            const originKey = keyOf(originType, sourceObject.__primaryKey);
            for (const { targetObject, linkType } of linkedObjects) {
              if (targetObject?.__primaryKey == null) {
                continue;
              }
              const targetType =
                typeof targetObject.__apiName === "string" &&
                targetObject.__apiName
                  ? targetObject.__apiName
                  : linkType
                    ? meta.links[linkType]?.targetType
                    : undefined;
              if (targetType) {
                edges.push([originKey, targetType, targetObject.__primaryKey]);
              }
            }
          }
          pageToken = page.nextPageToken;
        } while (pageToken != null);
      }
    }
  } catch (err: unknown) {
    if (
      err instanceof PalantirApiError &&
      (err.statusCode === 400 ||
        err.statusCode === 404 ||
        err.statusCode === 501)
    ) {
      return undefined;
    }
    throw err;
  }
  return edges;
}

async function hydrateTargets(
  client: Client,
  targetType: string,
  pks: readonly (string | number)[],
  first: BulkLinkRequest,
  hydrated: Map<string, HydratedObject>,
): Promise<void> {
  const meta =
    await client[additionalContext].ontologyProvider.getObjectDefinition(
      targetType,
    );
  let select: readonly string[] | undefined = first.select?.length
    ? first.select
    : undefined;
  if (select && first.targetInterface) {
    const mapped = select.map(
      (p) => meta.interfaceMap[first.targetInterface!]?.[p],
    );
    // Drop $select if any requested interface property isn't a local concrete property.
    select = mapped.every((p): p is string => Boolean(p)) ? mapped : undefined;
  }

  const def: ObjectTypeDefinition = { type: "object", apiName: targetType };
  const baseSet = client(def);
  for (let i = 0; i < pks.length; i += HYDRATE_CHUNK_SIZE) {
    const slice = pks.slice(i, i + HYDRATE_CHUNK_SIZE);
    const objectSet = baseSet.where({
      [meta.primaryKeyApiName]:
        slice.length === 1 ? { $eq: slice[0] } : { $in: slice },
    });
    let $nextPageToken: string | undefined;
    do {
      const page = await objectSet.fetchPage({
        $nextPageToken,
        $pageSize: slice.length,
        $includeRid: true,
        ...(select ? { $select: select } : {}),
      });
      for (const obj of page.data) {
        hydrated.set(
          keyOf(obj.$objectType ?? obj.$apiName, obj.$primaryKey),
          obj,
        );
      }
      $nextPageToken = page.nextPageToken;
    } while ($nextPageToken != null);
  }
}
