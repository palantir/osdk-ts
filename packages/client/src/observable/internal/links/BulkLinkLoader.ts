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

import type {
  ObjectTypeDefinition,
  Osdk,
  PrimaryKeyType,
  WhereClause,
} from "@osdk/api";
import { PalantirApiError } from "@osdk/shared.net.errors";
import type { DeferredPromise } from "p-defer";
import pDefer from "p-defer";

import { additionalContext, type Client } from "../../../Client.js";
import { InterfaceLinkMappings } from "../../../ontology/OntologyProvider.js";
import type { Canonical } from "../Canonical.js";
import { DefaultMap } from "../collections/DefaultMap.js";
import { DefaultWeakMap } from "../collections/DefaultWeakMap.js";

const CHUNK_SIZE = 1_000;

export interface BulkLinkRequest {
  readonly originApiName: string;
  readonly originTypeKind: "object" | "interface";
  readonly originObjectType: string;
  readonly pk: PrimaryKeyType<ObjectTypeDefinition>;
  readonly linkName: string;
  readonly targetInterfaceApiName: string | undefined;
  readonly select: Canonical<readonly string[]> | undefined;
}

type HydratedObject = Osdk.Instance<ObjectTypeDefinition>;

interface PendingEntry {
  readonly request: BulkLinkRequest;
  readonly deferred: DeferredPromise<HydratedObject[] | undefined>;
}

const weakCache = new DefaultWeakMap<Client, BulkLinkLoader>(
  (c) => new BulkLinkLoader(c),
);

export function getBulkLinkLoader(client: Client): BulkLinkLoader {
  return weakCache.get(client);
}

const keyOf = (type: string, pk: string | number) => `${type}\0${String(pk)}`;

function pkWhere(
  pkApiName: string,
  pks: readonly (string | number)[],
): WhereClause<ObjectTypeDefinition> {
  return pks.length === 1
    ? { [pkApiName]: { $eq: pks[0] } }
    : { [pkApiName]: { $in: [...pks] } };
}

/** @internal */
export class BulkLinkLoader {
  #client: Client;
  #pending = new DefaultMap<string, PendingEntry[]>(() => []);

  constructor(client: Client) {
    this.#client = client;
  }

  public fetch(
    request: BulkLinkRequest,
  ): Promise<HydratedObject[] | undefined> {
    const deferred = pDefer<HydratedObject[] | undefined>();
    const selectKey = request.select?.length
      ? [...request.select].sort().join(",")
      : "";
    const batchKey = `${request.originApiName}\0${request.originTypeKind}\0${request.linkName}\0${selectKey}`;
    const entries = this.#pending.get(batchKey);
    entries.push({ request, deferred });

    if (entries.length === 1) {
      queueMicrotask(() => {
        const batch = this.#pending.get(batchKey);
        this.#pending.delete(batchKey);
        this.#flush(batch).catch((err: unknown) => {
          for (const entry of batch) {
            entry.deferred.reject(err);
          }
        });
      });
    }

    return deferred.promise;
  }

  async #flush(entries: PendingEntry[]): Promise<void> {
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
        const edges = await this.#loadEdges(objectType, first, groupEntries);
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
        this.#hydrateTargets(targetType, [...pkMap.values()], first, hydrated),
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

  async #loadEdges(
    objectType: string,
    first: BulkLinkRequest,
    groupEntries: readonly PendingEntry[],
  ): Promise<Array<readonly [string, string, string | number]> | undefined> {
    const meta =
      await this.#client[
        additionalContext
      ].ontologyProvider.getObjectDefinition(objectType);
    const mapped =
      first.originTypeKind === "interface"
        ? meta[InterfaceLinkMappings]?.[first.originApiName]?.[first.linkName]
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
    const originDef: ObjectTypeDefinition = {
      type: "object",
      apiName: objectType,
    };
    const edges: Array<readonly [string, string, string | number]> = [];

    try {
      for (let i = 0; i < pks.length; i += CHUNK_SIZE) {
        const iter = this.#client(originDef)
          .where(pkWhere(meta.primaryKeyApiName, pks.slice(i, i + CHUNK_SIZE)))
          .experimental_asyncIterLinks([...linkNames]);
        for await (const edge of iter) {
          const targetType =
            edge.target.$apiName || meta.links[edge.linkType]?.targetType;
          if (targetType) {
            edges.push([
              keyOf(
                edge.source.$apiName || objectType,
                edge.source.$primaryKey,
              ),
              targetType,
              edge.target.$primaryKey,
            ]);
          }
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

  async #hydrateTargets(
    targetType: string,
    pks: readonly (string | number)[],
    first: BulkLinkRequest,
    hydrated: Map<string, HydratedObject>,
  ): Promise<void> {
    const meta =
      await this.#client[
        additionalContext
      ].ontologyProvider.getObjectDefinition(targetType);
    let select: readonly string[] | undefined = first.select?.length
      ? first.select
      : undefined;
    if (select && first.targetInterfaceApiName) {
      const propMap = meta.interfaceMap[first.targetInterfaceApiName];
      const mapped = select.map((p) => propMap?.[p]);
      // Drop $select if any requested interface property isn't a local concrete property.
      select = mapped.every((p): p is string => Boolean(p))
        ? mapped
        : undefined;
    }
    const targetDef: ObjectTypeDefinition = {
      type: "object",
      apiName: targetType,
    };

    for (let i = 0; i < pks.length; i += CHUNK_SIZE) {
      const chunk = pks.slice(i, i + CHUNK_SIZE);
      const objectSet = this.#client(targetDef).where(
        pkWhere(meta.primaryKeyApiName, chunk),
      );
      let $nextPageToken: string | undefined;
      do {
        const page = await objectSet.fetchPage({
          $nextPageToken,
          $pageSize: chunk.length,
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
}
