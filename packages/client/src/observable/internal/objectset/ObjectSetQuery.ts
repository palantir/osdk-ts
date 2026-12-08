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
  ObjectOrInterfaceDefinition,
  ObjectSet,
  Osdk,
  PageResult,
} from "@osdk/api";
import type { ObjectSet as WireObjectSet } from "@osdk/foundry.ontologies";
import type { Observable, Subscription } from "rxjs";

import { additionalContext } from "../../../Client.js";
import { getWireObjectSet } from "../../../objectSet/createObjectSet.js";
import { extractRdpDefinition } from "../../../util/extractRdpDefinition.js";
import type { ObjectSetPayload } from "../../ObjectSetPayload.js";
import type { Status } from "../../ObservableClient/common.js";
import type { CollectionConnectableParams } from "../base-list/BaseCollectionQuery.js";
import { BaseListQuery } from "../base-list/BaseListQuery.js";
import {
  getListMembershipChanges,
  type ListObjectChanges,
  reconcileListChanges,
} from "../base-list/reconcileListChanges.js";
import type { BatchContext } from "../BatchContext.js";
import type { CacheKey } from "../CacheKey.js";
import type { Canonical } from "../Canonical.js";
import { type Changes, DEBUG_ONLY__changesToString } from "../Changes.js";
import { getInvalidationSet } from "../getInvalidationSet.js";
import type { Entry } from "../Layer.js";
import { API_NAME_IDX as OBJECT_API_NAME_IDX } from "../object/ObjectCacheKey.js";
import type { OptimisticId } from "../OptimisticId.js";
import type { Rdp } from "../RdpCanonicalizer.js";
import { OrderBySortingStrategy } from "../sorting/SortingStrategy.js";
import type { Store } from "../Store.js";
import type { SubjectPayload } from "../SubjectPayload.js";
import type {
  ObjectSetCacheKey,
  ObjectSetOperations,
} from "./ObjectSetCacheKey.js";
import type { ObjectSetQueryOptions } from "./ObjectSetQueryOptions.js";

type InvalidationTypes = Record<
  ObjectOrInterfaceDefinition["type"],
  ReadonlySet<string>
>;

export class ObjectSetQuery extends BaseListQuery<
  ObjectSetCacheKey,
  ObjectSetPayload,
  ObjectSetQueryOptions
> {
  #baseObjectSetWire: string;
  #operations: ObjectSetOperations;
  #composedObjectSet: ObjectSet<any, any>;
  #objectTypes: Set<string>;
  #requiresServerEvaluation: boolean;
  #resultTypeApiName: string;

  // Object types this query's RDPs traverse; an edit to any of these triggers
  // revalidation. Lazily populated on first fetch when `withProperties` is set.
  #rdpInvalidationSet: ReadonlySet<string> | undefined;
  #invalidationTypesPromise: Promise<InvalidationTypes | undefined> | undefined;

  constructor(
    store: Store,
    subject: Observable<SubjectPayload<ObjectSetCacheKey>>,
    baseObjectSetWire: string,
    operations: ObjectSetOperations,
    cacheKey: ObjectSetCacheKey,
    opts: ObjectSetQueryOptions,
  ) {
    super(
      store,
      subject,
      opts,
      cacheKey,
      process.env.NODE_ENV !== "production"
        ? store.client[additionalContext].logger?.child(
            {},
            {
              msgPrefix: `ObjectSetQuery<${cacheKey.otherKeys
                .map((x) => JSON.stringify(x))
                .join(", ")}>`,
            },
          )
        : undefined,
    );

    this.#baseObjectSetWire = baseObjectSetWire;
    this.#operations = operations;
    this.#composedObjectSet = this.#composeObjectSet(opts);

    const baseWire: WireObjectSet = JSON.parse(baseObjectSetWire);
    this.#objectTypes = this.#extractObjectTypes(baseWire, opts);

    this.#requiresServerEvaluation = !!(
      operations.pivotTo ||
      (operations.union && operations.union.length > 0) ||
      (operations.intersect && operations.intersect.length > 0) ||
      (operations.subtract && operations.subtract.length > 0)
    );

    this.#resultTypeApiName =
      ObjectSetQuery.#extractTypeFromWireObjectSet(baseWire) ?? "";

    if (opts.autoFetchMore === true) {
      this.minResultsToLoad = Number.MAX_SAFE_INTEGER;
    } else if (typeof opts.autoFetchMore === "number") {
      this.minResultsToLoad = Math.max(0, opts.autoFetchMore);
    } else {
      this.minResultsToLoad = opts.pageSize || 0;
    }
  }

  get objectTypes(): ReadonlySet<string> {
    return this.#objectTypes;
  }

  public override get rdpConfig(): Canonical<Rdp> | undefined {
    return this.#operations.withProperties;
  }

  public get selectFields(): Canonical<readonly string[]> | undefined {
    return this.#operations.select;
  }

  protected get rawSelect(): Canonical<readonly string[]> | undefined {
    return this.#operations.select;
  }

  #composeObjectSet(opts: ObjectSetQueryOptions): ObjectSet<any, any> {
    let result = opts.baseObjectSet;

    if (opts.withProperties) {
      result = result.withProperties(opts.withProperties);
    }
    if (opts.where) {
      result = result.where(opts.where);
    }
    if (opts.union && opts.union.length > 0) {
      result = result.union(...opts.union);
    }
    if (opts.intersect && opts.intersect.length > 0) {
      result = result.intersect(...opts.intersect);
    }
    if (opts.subtract && opts.subtract.length > 0) {
      result = result.subtract(...opts.subtract);
    }
    if (opts.pivotTo) {
      result = result.pivotTo(opts.pivotTo);
    }

    return result;
  }

  #extractObjectTypes(
    baseWire: WireObjectSet,
    opts: ObjectSetQueryOptions,
  ): Set<string> {
    const types = new Set<string>();
    const baseTypeName = ObjectSetQuery.#extractTypeFromWireObjectSet(baseWire);
    if (baseTypeName) {
      types.add(baseTypeName);
    }
    ObjectSetQuery.#addTypesFromObjectSets(opts.union, types);
    ObjectSetQuery.#addTypesFromObjectSets(opts.intersect, types);
    ObjectSetQuery.#addTypesFromObjectSets(opts.subtract, types);
    return types;
  }

  static #addTypesFromObjectSets(
    sets: ReadonlyArray<ObjectSet<any, any>> | undefined,
    types: Set<string>,
  ): void {
    if (!sets) {
      return;
    }
    for (const os of sets) {
      const typeName = ObjectSetQuery.#extractTypeFromWireObjectSet(
        getWireObjectSet(os),
      );
      if (typeName) {
        types.add(typeName);
      }
    }
  }

  static #extractTypeFromWireObjectSet(
    wire: WireObjectSet,
  ): string | undefined {
    if (wire.type === "base") {
      return wire.objectType;
    }
    if (wire.type === "interfaceBase") {
      return wire.interfaceType;
    }
    return undefined;
  }

  /**
   * Register changes to the cache specific to ObjectSetQuery
   */
  protected registerCacheChanges(batch: BatchContext): void {
    batch.changes.registerObjectSet(this.cacheKey);
  }

  /**
   * Implements fetchPageData from BaseListQuery template method
   * Fetches a page of data from the composed ObjectSet
   */
  protected async fetchPageData(
    signal: AbortSignal | undefined,
  ): Promise<PageResult<Osdk.Instance<any>>> {
    if (
      this.#operations.orderBy &&
      Object.keys(this.#operations.orderBy).length > 0 &&
      !(this.sortingStrategy instanceof OrderBySortingStrategy)
    ) {
      const wireObjectSet = getWireObjectSet(this.#composedObjectSet);
      const { resultType, objectInvalidationSet } = await getInvalidationSet(
        this.store.client[additionalContext],
        wireObjectSet,
      );
      this.sortingStrategy = new OrderBySortingStrategy(
        resultType.apiName,
        this.#operations.orderBy,
        await extractRdpDefinition(
          this.store.client[additionalContext],
          wireObjectSet,
        ),
      );
      this.#rdpInvalidationSet = objectInvalidationSet;
    }

    if (
      this.#rdpInvalidationSet == null &&
      this.#operations.withProperties != null
    ) {
      const wireObjectSet = getWireObjectSet(this.#composedObjectSet);
      this.#rdpInvalidationSet =
        await this.#computeInvalidationTypes(wireObjectSet);
    }

    // Fetch the data with pagination
    const resp = await this.#composedObjectSet.fetchPage({
      $nextPageToken: this.nextPageToken,
      $pageSize: this.getEffectiveFetchPageSize(),
      $includeRid: true,
      ...(this.#operations.select && this.#operations.select.length > 0
        ? { $select: this.#operations.select }
        : {}),
      // OrderBy is already applied in the composed ObjectSet
      ...(this.#operations.orderBy &&
      Object.keys(this.#operations.orderBy).length > 0
        ? { $orderBy: this.#operations.orderBy }
        : {}),
      ...(this.options.$loadPropertySecurityMetadata
        ? { $loadPropertySecurityMetadata: true }
        : {}),
    });

    if (signal?.aborted) {
      throw new Error("Aborted");
    }

    this.nextPageToken = resp.nextPageToken;

    return resp;
  }

  protected handleFetchError(
    error: unknown,
    _status: Status,
    batch: BatchContext,
  ): Entry<ObjectSetCacheKey> {
    this.logger?.error("error", error);
    this.store.subjects.get(this.cacheKey).error(error);

    const existingTotalCount = batch.read(this.cacheKey)?.value?.totalCount;
    return this.writeToStore(
      { data: [], totalCount: existingTotalCount },
      "error",
      batch,
    );
  }

  registerStreamUpdates(sub: Subscription): void {
    this.createWebsocketSubscription(
      this.#composedObjectSet,
      sub,
      "observeObjectSet",
    );
  }

  maybeUpdateAndRevalidate = (
    changes: Changes,
    optimisticId: OptimisticId | undefined,
  ): Promise<void> | undefined => {
    if (process.env.NODE_ENV !== "production") {
      this.logger
        ?.child({ methodName: "maybeUpdateAndRevalidate" })
        .debug(DEBUG_ONLY__changesToString(changes));
      this.logger
        ?.child({ methodName: "maybeUpdateAndRevalidate" })
        .debug(`Already in changes? ${changes.modified.has(this.cacheKey)}`);
    }

    if (changes.modified.has(this.cacheKey)) {
      return;
    }
    changes.modified.add(this.cacheKey);

    try {
      if (this.#requiresServerEvaluation) {
        return this.#handleServerRevalidation(changes);
      }
      return this.#handleLocalUpdate(changes, optimisticId);
    } finally {
      if (process.env.NODE_ENV !== "production") {
        this.logger
          ?.child({ methodName: "maybeUpdateAndRevalidate" })
          .debug("in finally");
      }
    }
  };

  #handleServerRevalidation(changes: Changes): Promise<void> | undefined {
    for (const objectType of this.#objectTypes) {
      const added = changes.addedObjects.get(objectType);
      const modified = changes.modifiedObjects.get(objectType);
      if ((added && added.length > 0) || (modified && modified.length > 0)) {
        return this.revalidate(true);
      }
    }

    for (const deletedKey of changes.deleted) {
      if (
        deletedKey.type === "object" &&
        this.#objectTypes.has(deletedKey.otherKeys[OBJECT_API_NAME_IDX])
      ) {
        return this.revalidate(true);
      }
    }

    return undefined;
  }

  #getRelevantChanges(changes: Changes): ListObjectChanges | undefined {
    const resultApiName = this.#resultTypeApiName;
    const addedObjects = changes.addedObjects.get(resultApiName) ?? [];
    const modifiedObjects = changes.modifiedObjects.get(resultApiName) ?? [];

    let hasRelevantDeletions = false;
    for (const key of changes.deleted) {
      if (
        key.type === "object" &&
        key.otherKeys[OBJECT_API_NAME_IDX] === resultApiName
      ) {
        hasRelevantDeletions = true;
        break;
      }
    }

    if (
      addedObjects.length === 0 &&
      modifiedObjects.length === 0 &&
      !hasRelevantDeletions
    ) {
      return undefined;
    }

    return { added: addedObjects, modified: modifiedObjects };
  }

  #handleLocalUpdate(
    changes: Changes,
    optimisticId: OptimisticId | undefined,
  ): Promise<void> | undefined {
    const effectiveWhere =
      this.#operations.where ??
      this.store.whereCanonicalizer.canonicalize({ $and: [] });

    const relevant = this.#getRelevantChanges(changes);
    if (!relevant) {
      return undefined;
    }

    const { retVal: needsRevalidation } = this.store.batch(
      { optimisticId, changes },
      (batch) => {
        const membership = getListMembershipChanges(
          relevant,
          effectiveWhere,
          batch.optimisticWrite,
        );
        const existingEntry = batch.read(this.cacheKey);
        const existingKeys = new Set(existingEntry?.value?.data);
        const { keys, hasMissingObjects } =
          this.store.objects.getAvailableCacheKeys(
            [...membership.added, ...membership.modified],
            this.rdpConfig,
            batch,
          );
        const keysToRemove = new Set<CacheKey>(changes.deleted);
        for (const obj of membership.removed) {
          keysToRemove.add(this.store.objects.getCacheKey(obj, this.rdpConfig));
        }
        const newList = reconcileListChanges(existingKeys, {
          keysToInsert: Array.from(keys).filter(
            (key) => !existingKeys.has(key),
          ),
          keysToRemove,
        });
        const requiresRefresh =
          membership.needsRevalidation || hasMissingObjects;

        const isPendingFetchLoading =
          this.pendingFetch != null && existingEntry?.status === "loading";
        const shouldBeLoading =
          isPendingFetchLoading ||
          requiresRefresh ||
          optimisticId != null ||
          membership.hasUncertainMatches;
        const status = shouldBeLoading ? "loading" : "loaded";

        const existingTotalCount = existingEntry?.value?.totalCount;
        this._updateList(
          newList,
          status,
          batch,
          { type: "clientOrdered" },
          existingTotalCount,
        );

        return requiresRefresh;
      },
    );

    if (needsRevalidation && !optimisticId) {
      return this.revalidate(true);
    }
    return undefined;
  }

  async #computeInvalidationTypes(
    wireObjectSet: WireObjectSet,
  ): Promise<Set<string>> {
    try {
      const { objectInvalidationSet } = await getInvalidationSet(
        this.store.client[additionalContext],
        wireObjectSet,
      );
      return objectInvalidationSet;
    } catch (error) {
      this.store.logger?.error(
        "Failed to compute invalidation types for object set query, falling back to empty set",
        error,
      );
      return new Set();
    }
  }

  #getInvalidationTypes(): Promise<InvalidationTypes | undefined> {
    this.#invalidationTypesPromise ??= getInvalidationSet(
      this.store.client[additionalContext],
      getWireObjectSet(this.#composedObjectSet),
    ).then(
      ({ objectInvalidationSet, interfaceInvalidationSet }) => ({
        object: objectInvalidationSet,
        interface: interfaceInvalidationSet,
      }),
      (error: unknown) => {
        this.store.logger?.error(
          "Failed to compute invalidation types for object set query, falling back to its base types",
          error,
        );
        return undefined;
      },
    );
    return this.#invalidationTypesPromise;
  }

  async #dependsOn({
    type,
    apiName,
  }: ObjectOrInterfaceDefinition): Promise<boolean> {
    if (
      this.#objectTypes.has(apiName) ||
      (this.#rdpInvalidationSet?.has(apiName) ?? false)
    ) {
      return true;
    }
    const invalidationTypes = await this.#getInvalidationTypes();
    return invalidationTypes?.[type].has(apiName) ?? false;
  }

  invalidateObjectOrInterfaceType = async (
    objectOrInterfaceDef: ObjectOrInterfaceDefinition,
    changes: Changes | undefined,
  ): Promise<void> => {
    if (await this.#dependsOn(objectOrInterfaceDef)) {
      changes?.modified.add(this.cacheKey);
      return this.revalidate(true);
    }
  };

  protected createPayload(
    params: CollectionConnectableParams,
  ): ObjectSetPayload {
    return {
      resolvedList: params.resolvedData,
      isOptimistic: params.isOptimistic,
      fetchMore: this.fetchMore,
      hasMore: this.nextPageToken != null,
      status: params.status,
      lastUpdated: params.lastUpdated,
      objectSet: this.#composedObjectSet,
      totalCount: params.totalCount,
    };
  }
}
