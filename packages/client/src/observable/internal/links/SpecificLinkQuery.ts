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
  InterfaceDefinition,
  ObjectOrInterfaceDefinition,
  ObjectSet,
  ObjectTypeDefinition,
  Osdk,
  PageResult,
  PrimaryKeyType,
  WhereClause,
} from "@osdk/api";
import deepEqual from "fast-deep-equal";
import { type Subject } from "rxjs";

import { additionalContext } from "../../../Client.js";
import type { InterfaceHolder } from "../../../object/convertWireToOsdkObjects/InterfaceHolder.js";
import type { ObjectHolder } from "../../../object/convertWireToOsdkObjects/ObjectHolder.js";
import type { SpecificLinkPayload } from "../../LinkPayload.js";
import type { Status } from "../../ObservableClient/common.js";
import type { ObserveLinks } from "../../ObservableClient/ObserveLink.js";
import type { CollectionConnectableParams } from "../base-list/BaseCollectionQuery.js";
import { BaseListQuery } from "../base-list/BaseListQuery.js";
import type { BatchContext } from "../BatchContext.js";
import type { CacheKey } from "../CacheKey.js";
import type { Canonical } from "../Canonical.js";
import type { Changes } from "../Changes.js";
import type { Entry } from "../Layer.js";
import type { ObjectCacheKey } from "../object/ObjectCacheKey.js";
import type { OptimisticId } from "../OptimisticId.js";
import type { Rdp } from "../RdpCanonicalizer.js";
import type { SimpleWhereClause } from "../SimpleWhereClause.js";
import { OrderBySortingStrategy } from "../sorting/SortingStrategy.js";
import type { Store } from "../Store.js";
import type { SubjectPayload } from "../SubjectPayload.js";
import { tombstone } from "../tombstone.js";
import { reloadDataAsFullObjects } from "../utils/reloadDataAsFullObjects.js";
import {
  INCLUDE_ALL_BASE_PROPERTIES_IDX as LINK_INCLUDE_ALL_BASE_PROPERTIES_IDX,
  RESOLVE_TO_OBJECT_TYPE_IDX as LINK_RESOLVE_TO_OBJECT_TYPE_IDX,
  SELECT_IDX as LINK_SELECT_IDX,
  type SpecificLinkCacheKey,
} from "./SpecificLinkCacheKey.js";

/**
 * Query implementation for retrieving linked objects from a specific object.
 * - Stores links as ObjectCacheKey[] references
 * - Creates indirect dependencies on linked objects
 * - Supports filtering and sorting of linked collections
 * - Handles proper invalidation of related objects
 */
export class SpecificLinkQuery extends BaseListQuery<
  SpecificLinkCacheKey,
  SpecificLinkPayload,
  ObserveLinks.Options<ObjectOrInterfaceDefinition, string>
> {
  #sourceApiName: string;
  #sourceTypeKind: "object" | "interface";
  #sourceUnderlyingObjectType: string;
  #sourcePk: PrimaryKeyType<ObjectTypeDefinition>;
  #linkName: string;
  #whereClause: Canonical<SimpleWhereClause>;
  #orderBy: Canonical<Record<string, "asc" | "desc" | undefined>>;
  #select: Canonical<readonly string[]> | undefined;
  #resolveToObjectType: boolean;
  #targetInterfaceApiName: string | undefined;
  #subscriberPagination: Map<symbol, boolean> = new Map();

  #wrapTarget(object: ObjectHolder): ObjectHolder | InterfaceHolder {
    if (this.#resolveToObjectType || this.#targetInterfaceApiName == null) {
      return object;
    }
    if (object.$apiName === this.#targetInterfaceApiName) {
      return object;
    }
    try {
      return object.$as(this.#targetInterfaceApiName);
    } catch {
      return object;
    }
  }

  protected override createPayload(
    params: CollectionConnectableParams,
  ): SpecificLinkPayload {
    const resolvedList = params.resolvedData?.map((obj) =>
      this.#wrapTarget(obj),
    );
    return {
      ...super.createPayload(params),
      resolvedList,
      linkedObjectsBySourcePrimaryKey: new Map([
        [this.#sourcePk, resolvedList ?? []],
      ]),
    };
  }

  /** @internal */
  beginSubscriberPagination(hasExplicitPagination: boolean): symbol {
    const token = Symbol();
    this.#subscriberPagination.set(token, hasExplicitPagination);
    return token;
  }

  /** @internal */
  endSubscriberPagination(token: symbol): void {
    this.#subscriberPagination.delete(token);
  }

  #hasExplicitPagination(): boolean {
    if (this.#subscriberPagination.size > 0) {
      for (const paginated of this.#subscriberPagination.values()) {
        if (paginated) {
          return true;
        }
      }
      return false;
    }
    return (
      this.options.pageSize != null ||
      typeof this.options.autoFetchMore === "number"
    );
  }

  #isBulkEligible(): boolean {
    if (Object.keys(this.#whereClause).length > 0) {
      return false;
    }
    if (Object.keys(this.#orderBy).length > 0) {
      return false;
    }
    if (this.#hasExplicitPagination()) {
      return false;
    }
    // loadLinks does not accept scenario or transaction query parameters, so
    // stay on per-origin queries when either is active.
    const clientCtx = this.store.client[additionalContext];
    if (clientCtx.scenarioRid != null || clientCtx.transactionId != null) {
      return false;
    }
    return true;
  }

  protected override async _fetchAndStore(): Promise<void> {
    if (!this.#isBulkEligible()) {
      return super._fetchAndStore();
    }

    const signal = this.abortController?.signal;
    if (signal?.aborted) {
      return;
    }

    const outcome = await this.store.links.bulkLoader.enqueue({
      query: this,
      originApiName: this.#sourceApiName,
      originTypeKind: this.#sourceTypeKind,
      originUnderlyingObjectType: this.#sourceUnderlyingObjectType,
      pk: this.#sourcePk,
      linkName: this.#linkName,
      select: this.#select,
      includeAllBaseObjectProperties: this.includeAllBaseObjectProperties,
      resolveToObjectType: this.#resolveToObjectType,
      signal,
    });

    if (outcome.kind === "loaded" || outcome.kind === "aborted") {
      return;
    }

    if (signal?.aborted) {
      return;
    }

    return super._fetchAndStore();
  }

  /** @internal */
  applyBulkFetchResult(
    objectKeys: ObjectCacheKey[],
    targetInterfaceApiName: string | undefined,
    batch: BatchContext,
  ): void {
    this.#targetInterfaceApiName = targetInterfaceApiName;
    this.nextPageToken = undefined;
    this.currentTotalCount = String(objectKeys.length);
    this._updateList(
      objectKeys,
      "loaded",
      batch,
      { type: "serverOrdered", append: false },
      this.currentTotalCount,
    );
    for (const key of objectKeys) {
      this.fetchedObjects.add(key);
    }
  }

  /** @internal */
  recordBulkFetchError(error: unknown, batch: BatchContext): void {
    this.handleFetchError(error, "error", batch);
  }

  /**
   * Register changes to the cache specific to SpecificLinkQuery
   */
  protected registerCacheChanges(batch: BatchContext): void {
    batch.changes.modified.add(this.cacheKey);
  }

  constructor(
    store: Store,
    subject: Subject<SubjectPayload<SpecificLinkCacheKey>>,
    cacheKey: SpecificLinkCacheKey,
    opts: ObserveLinks.Options<ObjectOrInterfaceDefinition, string>,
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
              msgPrefix: `SpecificLinkQuery<${cacheKey.otherKeys
                .map((x) => JSON.stringify(x))
                .join(", ")}>`,
            },
          )
        : undefined,
    );

    // Extract the necessary parameters from the cache key
    [
      this.#sourceApiName,
      this.#sourceTypeKind,
      this.#sourceUnderlyingObjectType,
      this.#sourcePk,
      this.#linkName,
      this.#whereClause,
      this.#orderBy,
    ] = cacheKey.otherKeys;
    this.#select = cacheKey.otherKeys[LINK_SELECT_IDX];
    this.#resolveToObjectType =
      cacheKey.otherKeys[LINK_RESOLVE_TO_OBJECT_TYPE_IDX] === true;
  }

  protected get rawSelect(): Canonical<readonly string[]> | undefined {
    return this.#select;
  }

  // TODO: wire up RDP support for SpecificLinkCacheKey (needs its own slot).
  public override get rdpConfig(): Canonical<Rdp> | undefined {
    return undefined;
  }

  public override get includeAllBaseObjectProperties(): boolean {
    return (
      this.cacheKey.otherKeys[LINK_INCLUDE_ALL_BASE_PROPERTIES_IDX] === true
    );
  }

  /**
   * Implements fetchPageData from the BaseCollectionQuery template method pattern
   */
  protected async fetchPageData(
    signal: AbortSignal | undefined,
  ): Promise<PageResult<Osdk.Instance<any>>> {
    const client = this.store.client;
    const ontologyProvider = client[additionalContext].ontologyProvider;
    const isInterface = this.#sourceTypeKind === "interface";

    // Resolve the link target's apiName + kind once if needed for sorting or
    // for gating the $includeAllBaseObjectProperties param. The ontology
    // provider caches its lookups, so calling it here is cheap.
    const hasOrderBy = this.#orderBy && Object.keys(this.#orderBy).length > 0;
    const requiresTargetMetadata =
      hasOrderBy ||
      this.includeAllBaseObjectProperties ||
      this.#resolveToObjectType;
    let target: { apiName: string; kind: "object" | "interface" } | undefined;
    if (isInterface || requiresTargetMetadata) {
      if (isInterface) {
        const interfaceMetadata = await ontologyProvider.getInterfaceDefinition(
          this.#sourceApiName,
        );
        const linkDef = interfaceMetadata.links?.[this.#linkName];
        if (!linkDef) {
          if (requiresTargetMetadata) {
            throw new Error(
              `Missing link definition for link '${this.#linkName}' on interface '${this.#sourceApiName}'`,
            );
          }
        } else {
          target = {
            apiName: linkDef.targetTypeApiName,
            kind: linkDef.targetType,
          };
        }
      } else {
        const objectMetadata = await ontologyProvider.getObjectDefinition(
          this.#sourceApiName,
        );
        const linkDef = objectMetadata.links?.[this.#linkName];
        if (!linkDef?.targetType) {
          throw new Error(
            `Missing link definition or targetType for link '${this.#linkName}' on object type '${this.#sourceApiName}'`,
          );
        }
        // Object link defs always target an object type.
        target = { apiName: linkDef.targetType, kind: "object" };
      }
    }

    this.#targetInterfaceApiName =
      target?.kind === "interface" ? target.apiName : undefined;

    if (target && hasOrderBy) {
      this.sortingStrategy = new OrderBySortingStrategy(
        target.apiName,
        this.#orderBy,
      );
    }

    let linkQuery: ObjectSet<ObjectOrInterfaceDefinition>;

    if (isInterface) {
      const objectMetadata = await ontologyProvider.getObjectDefinition(
        this.#sourceUnderlyingObjectType,
      );

      const interfaceSet = client({
        type: "interface",
        apiName: this.#sourceApiName,
      } as InterfaceDefinition) as ObjectSet<ObjectOrInterfaceDefinition>;

      const objectFilteredByPk = client({
        type: "object",
        apiName: this.#sourceUnderlyingObjectType,
      } as ObjectTypeDefinition).where({
        [objectMetadata.primaryKeyApiName]: this.#sourcePk,
      } as WhereClause<any>);

      const filteredSource = interfaceSet.intersect(objectFilteredByPk);

      linkQuery = filteredSource.pivotTo(this.#linkName);
    } else {
      const objectMetadata = await ontologyProvider.getObjectDefinition(
        this.#sourceApiName,
      );

      const sourceSet = client({
        type: "object",
        apiName: this.#sourceApiName,
      } as ObjectTypeDefinition);

      const sourceQuery = sourceSet.where({
        [objectMetadata.primaryKeyApiName]: this.#sourcePk,
      } as WhereClause<any>);

      linkQuery = sourceQuery.pivotTo(this.#linkName);
    }

    if (signal?.aborted) {
      throw new Error("Aborted");
    }

    const queryParams: NonNullable<Parameters<typeof linkQuery.fetchPage>[0]> =
      {
        $pageSize: this.getEffectiveFetchPageSize(),
        $nextPageToken: this.nextPageToken,
        $includeRid: true,
      };

    if (this.#select && this.#select.length > 0) {
      queryParams.$select = this.#select;
    }

    if (this.#orderBy && Object.keys(this.#orderBy).length > 0) {
      queryParams.$orderBy = this.#orderBy;
    }

    if (Object.keys(this.#whereClause).length > 0) {
      linkQuery = linkQuery.where(this.#whereClause);
    }

    // Only forward $includeAllBaseObjectProperties when the link target is an
    // interface — for object targets the flag is a no-op on the server.
    if (this.includeAllBaseObjectProperties && target?.kind === "interface") {
      queryParams.$includeAllBaseObjectProperties = true;
    }

    const response = await linkQuery.fetchPage(queryParams);

    // Store the next page token for pagination
    this.nextPageToken = response.nextPageToken;

    // Honor resolveToObjectType only when the link target is an interface —
    // for concrete object targets the data is already in object form.
    if (this.#resolveToObjectType && target?.kind === "interface") {
      const fullData = await reloadDataAsFullObjects(client, response.data);
      return { ...response, data: fullData };
    }

    return response;
  }

  /**
   * Removes a link query from the store
   */
  deleteFromStore(
    status: Status,
    batch: BatchContext,
  ): Entry<SpecificLinkCacheKey> | undefined {
    const entry = batch.read(this.cacheKey);

    if (entry && deepEqual(tombstone, entry.value)) {
      if (process.env.NODE_ENV !== "production") {
        this.logger
          ?.child({ methodName: "deleteFromStore" })
          .debug(`Links were already deleted, just setting status`);
      }
      return batch.write(this.cacheKey, entry.value, status);
    }

    if (process.env.NODE_ENV !== "production") {
      this.logger
        ?.child({ methodName: "deleteFromStore" })
        .debug(JSON.stringify({ status }));
    }

    // If there is no entry then there is nothing to do
    if (!entry || !entry.value) {
      return;
    }

    const ret = batch.delete(this.cacheKey, status);
    batch.changes.deleted.add(this.cacheKey);

    return ret;
  }

  /**
   * Implements Query.maybeUpdateAndRevalidate to handle cache invalidation
   */
  // TODO(oxc type-aware): the type-aware typescript/require-await rule does not flag this (it returns a Promise); remove this disable once type-aware linting is enabled.
  // oxlint-disable-next-line require-await -- intentionally async: returns a Promise to satisfy its declared/contract type; no await needed
  maybeUpdateAndRevalidate = async (
    changes: Changes,
    _optimisticId: OptimisticId | undefined,
  ): Promise<void> => {
    if (changes.modified.has(this.cacheKey)) {
      return this.revalidate(true);
    }

    return Promise.resolve();
  };

  invalidateObjectOrInterfaceType = (
    objectOrInterfaceDef: ObjectOrInterfaceDefinition,
    changes: Changes | undefined,
  ): Promise<void> => {
    const apiName = objectOrInterfaceDef.apiName;
    const isObjectType = objectOrInterfaceDef.type === "object";
    // We need to invalidate links in multiple cases:
    // 1. When the source object type matches the apiName (direct invalidation)
    // 2. When the source is an interface and the invalidated type implements it
    // 3. When the target type matches the invalidated type
    // 4. When the target is an interface and the invalidated type implements it

    if (
      this.#sourceTypeKind === objectOrInterfaceDef.type &&
      this.#sourceApiName === apiName
    ) {
      changes?.modified.add(this.cacheKey);
      return this.revalidate(true);
    }

    return (async () => {
      try {
        const ontologyProvider =
          this.store.client[additionalContext].ontologyProvider;

        if (isObjectType && this.#sourceTypeKind === "interface") {
          const objectMetadata =
            await ontologyProvider.getObjectDefinition(apiName);
          if (this.#sourceApiName in objectMetadata.interfaceMap) {
            changes?.modified.add(this.cacheKey);
            return void (await this.revalidate(true));
          }
        }

        let targetTypeApiName: string | undefined;

        if (this.#sourceTypeKind === "interface") {
          const interfaceMetadata =
            await ontologyProvider.getInterfaceDefinition(this.#sourceApiName);
          targetTypeApiName =
            interfaceMetadata.links?.[this.#linkName]?.targetTypeApiName;
        } else {
          const objectMetadata = await ontologyProvider.getObjectDefinition(
            this.#sourceApiName,
          );
          // Object link def's `targetType` is the target API name; it can be
          // either an object type or an interface name.
          targetTypeApiName =
            objectMetadata.links?.[this.#linkName]?.targetType;
        }

        if (!targetTypeApiName) return;

        if (targetTypeApiName === apiName) {
          changes?.modified.add(this.cacheKey);
          return void (await this.revalidate(true));
        }

        if (!isObjectType) return;

        // If the target is an interface, revalidate when apiName implements
        // it. For object-typed targets, interfaceMap[objectTypeName] is always
        // false, so this is a safe no-op.
        const objectMetadata =
          await ontologyProvider.getObjectDefinition(apiName);
        if (targetTypeApiName in objectMetadata.interfaceMap) {
          changes?.modified.add(this.cacheKey);
          return void (await this.revalidate(true));
        }
      } catch (e) {
        if (process.env.NODE_ENV !== "production") {
          this.logger?.error(
            "Failed to resolve metadata during invalidation",
            e,
          );
        }
        changes?.modified.add(this.cacheKey);
        return void (await this.revalidate(true));
      }
    })();
  };
}

/**
 * Type guard to check if a cache key is a SpecificLinkCacheKey
 */
export function isSpecificLinkCacheKey(
  key: CacheKey,
): key is SpecificLinkCacheKey {
  return key.type === "specificLink";
}
