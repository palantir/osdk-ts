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
  ObjectSet,
  ObjectTypeDefinition,
  Osdk,
  PrimaryKeyType,
  WhereClause,
} from "@osdk/api";
import type { DeferredPromise } from "p-defer";
import pDefer from "p-defer";

import { additionalContext, type Client } from "../../../Client.js";
import type { Canonical } from "../Canonical.js";
import { DefaultWeakMap } from "../collections/DefaultWeakMap.js";
import type { SimpleWhereClause } from "../SimpleWhereClause.js";

export interface BulkLinkLoadParams {
  sourceApiName: string;
  linkName: string;
  where: Canonical<SimpleWhereClause>;
  orderBy: Canonical<Record<string, "asc" | "desc" | undefined>>;
  select: Canonical<readonly string[]> | undefined;
}

type LinkedObject = Osdk.Instance<ObjectTypeDefinition>;

interface PendingLoad {
  sourcePk: PrimaryKeyType<ObjectTypeDefinition>;
  pageSize: number;
  deferred: DeferredPromise<LinkedObject[] | undefined>;
}

interface Batch {
  key: string;
  params: BulkLinkLoadParams;
  loads: PendingLoad[];
  timer?: ReturnType<typeof setTimeout>;
}

const LOAD_LINKS_LINK_LIMIT = 100_000;
const MAX_TARGET_PAGE_SIZE = 1_000;

const loaders = new DefaultWeakMap<Client, BulkLinkLoader>(
  (client) => new BulkLinkLoader(client),
);

export function getBulkLinkLoader(client: Client): BulkLinkLoader {
  return loaders.get(client);
}

export class BulkLinkLoader {
  #client: Client;
  #maxWait: number;
  #maxEntries: number;
  #batches = new Map<string, Batch>();
  #nextId = 0;
  #ids = new DefaultWeakMap<object, number>(() => this.#nextId++);

  constructor(client: Client, maxWait = 10, maxEntries = 100) {
    this.#client = client;
    this.#maxWait = maxWait;
    this.#maxEntries = maxEntries;
  }

  fetch(
    params: BulkLinkLoadParams,
    sourcePk: PrimaryKeyType<ObjectTypeDefinition>,
    pageSize: number,
  ): Promise<LinkedObject[] | undefined> {
    const key = this.#batchKey(params);
    let batch = this.#batches.get(key);
    if (batch == null) {
      const newBatch: Batch = { key, params, loads: [] };
      newBatch.timer = setTimeout(() => this.#fire(newBatch), this.#maxWait);
      this.#batches.set(key, newBatch);
      batch = newBatch;
    }

    const deferred = pDefer<LinkedObject[] | undefined>();
    batch.loads.push({ sourcePk, pageSize, deferred });

    if (batch.loads.length >= this.#maxEntries) {
      clearTimeout(batch.timer);
      this.#fire(batch);
    }

    return deferred.promise;
  }

  #batchKey(params: BulkLinkLoadParams): string {
    return [
      params.sourceApiName,
      params.linkName,
      this.#ids.get(params.where),
      this.#ids.get(params.orderBy),
      params.select ? this.#ids.get(params.select) : "",
    ].join("\0");
  }

  #fire(batch: Batch): void {
    if (this.#batches.get(batch.key) === batch) {
      this.#batches.delete(batch.key);
    }

    this.#load(batch.params, batch.loads).catch((e: unknown) => {
      this.#client[additionalContext].logger?.warn(
        "Bulk link load failed, loading links per source object",
        e,
      );
      for (const { deferred } of batch.loads) {
        deferred.resolve(undefined);
      }
    });
  }

  async #load(params: BulkLinkLoadParams, loads: PendingLoad[]) {
    const sourcePks = new Map<string, PrimaryKeyType<ObjectTypeDefinition>>();
    for (const { sourcePk } of loads) {
      sourcePks.set(String(sourcePk), sourcePk);
    }

    if (sourcePks.size < 2) {
      for (const { deferred } of loads) {
        deferred.resolve(undefined);
      }
      return;
    }

    const sourceDef = {
      type: "object",
      apiName: params.sourceApiName,
    } as ObjectTypeDefinition;
    const { primaryKeyApiName } = await this.#client.fetchMetadata(sourceDef);
    const sourcesWhere = (
      pks: Array<PrimaryKeyType<ObjectTypeDefinition>>,
    ): ObjectSet<ObjectTypeDefinition> =>
      this.#client(sourceDef).where({
        [primaryKeyApiName]: { $in: pks },
      } as WhereClause<ObjectTypeDefinition>);

    const targetsBySource = new Map<string, Set<string>>();
    let linkCount = 0;
    for await (const { source, target } of sourcesWhere([
      ...sourcePks.values(),
    ]).experimental_asyncIterLinks([params.linkName])) {
      if (++linkCount >= LOAD_LINKS_LINK_LIMIT) {
        for (const { deferred } of loads) {
          deferred.resolve(undefined);
        }
        return;
      }
      const sourceKey = String(source.$primaryKey);
      let targets = targetsBySource.get(sourceKey);
      if (targets == null) {
        targets = new Set();
        targetsBySource.set(sourceKey, targets);
      }
      targets.add(String(target.$primaryKey));
    }

    const loadsWithTargets: PendingLoad[] = [];
    const pivotSourcePks = new Map<
      string,
      PrimaryKeyType<ObjectTypeDefinition>
    >();
    const pivotTargets = new Set<string>();
    for (const load of loads) {
      const sourceKey = String(load.sourcePk);
      const targets = targetsBySource.get(sourceKey);
      if (targets == null || targets.size === 0) {
        load.deferred.resolve([]);
      } else if (targets.size > load.pageSize) {
        load.deferred.resolve(undefined);
      } else {
        loadsWithTargets.push(load);
        pivotSourcePks.set(sourceKey, load.sourcePk);
        for (const target of targets) {
          pivotTargets.add(target);
        }
      }
    }

    if (loadsWithTargets.length === 0) {
      return;
    }

    let targetSet: ObjectSet<ObjectTypeDefinition> = sourcesWhere([
      ...pivotSourcePks.values(),
    ]).pivotTo(params.linkName);
    if (Object.keys(params.where).length > 0) {
      targetSet = targetSet.where(params.where);
    }

    const fetchPageArgs: NonNullable<
      Parameters<typeof targetSet.fetchPage>[0]
    > = {
      $pageSize: Math.min(pivotTargets.size, MAX_TARGET_PAGE_SIZE),
      $includeRid: true,
    };
    if (params.select && params.select.length > 0) {
      fetchPageArgs.$select = params.select;
    }
    if (Object.keys(params.orderBy).length > 0) {
      fetchPageArgs.$orderBy = params.orderBy;
    }

    const orderedTargets: LinkedObject[] = [];
    let nextPageToken: string | undefined;
    do {
      const page = await targetSet.fetchPage({
        ...fetchPageArgs,
        $nextPageToken: nextPageToken,
      });
      orderedTargets.push(...page.data);
      nextPageToken = page.nextPageToken;
    } while (nextPageToken != null);

    for (const load of loadsWithTargets) {
      const targets = targetsBySource.get(String(load.sourcePk))!;
      load.deferred.resolve(
        orderedTargets.filter((obj) => targets.has(String(obj.$primaryKey))),
      );
    }
  }
}
