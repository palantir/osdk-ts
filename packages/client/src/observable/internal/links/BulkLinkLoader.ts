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
  FetchPageArgs,
  FetchPageResult,
  NullabilityAdherence,
  ObjectTypeDefinition,
  PrimaryKeyType,
} from "@osdk/api";
import type {
  ObjectSet as WireObjectSet,
  SearchJsonQueryV2,
} from "@osdk/foundry.ontologies";
import { PalantirApiError } from "@osdk/shared.net.errors";
import type { DeferredPromise } from "p-defer";
import pDefer from "p-defer";

import { additionalContext } from "../../../Client.js";
import { fetchPageInternal } from "../../../object/fetchPage.js";
import { fetchLinksPage } from "../../../objectSet/fetchLinksPage.js";
import {
  type FetchedObjectTypeDefinition,
  getInterfaceLinkMap,
} from "../../../ontology/OntologyProvider.js";
import type { Canonical } from "../Canonical.js";
import { DefaultMap } from "../collections/DefaultMap.js";
import type { ObjectCacheKey } from "../object/ObjectCacheKey.js";
import type { Store } from "../Store.js";
import type { SpecificLinkQuery } from "./SpecificLinkQuery.js";

const BULK_LINK_PK_CHUNK_SIZE = 1_000;
const MAX_HYDRATION_PAGES_PER_CHUNK = 100;

const UNSUPPORTED_ERROR_NAMES = new Set([
  "NotImplemented",
  "UnsupportedOperation",
  "InvalidArgument",
  "LinkTypeNotFound",
]);

const UNSUPPORTED_MESSAGE_PATTERN =
  /\b(?:400|404|501)\b|not supported|unsupported|not implemented|OSv1/iu;

export interface BulkLinkRequest {
  readonly query: SpecificLinkQuery;
  readonly originApiName: string;
  readonly originTypeKind: "object" | "interface";
  readonly originUnderlyingObjectType: string;
  readonly pk: PrimaryKeyType<ObjectTypeDefinition>;
  readonly linkName: string;
  readonly select: Canonical<readonly string[]> | undefined;
  readonly includeAllBaseObjectProperties: boolean;
  readonly resolveToObjectType: boolean;
  readonly signal: AbortSignal | undefined;
}

export type BulkLinkLoadOutcome =
  | { readonly kind: "loaded" }
  | { readonly kind: "fallback" }
  | { readonly kind: "aborted" };

interface PendingBulkEntry {
  readonly request: BulkLinkRequest;
  readonly deferred: DeferredPromise<BulkLinkLoadOutcome>;
}

interface PendingBatch {
  readonly entries: PendingBulkEntry[];
  scheduled: boolean;
}

interface TargetRef {
  readonly targetType: string;
  readonly targetPk: string | number;
  readonly targetTypedKey: string;
}

type HydratedTargetInstance = FetchPageResult<
  ObjectTypeDefinition,
  string,
  true,
  NullabilityAdherence.Default
>["data"][number];

interface HydratedTargetGroup {
  readonly items: HydratedTargetInstance[];
  readonly selectSet: ReadonlySet<string> | undefined;
}

function isValidPrimaryKey(value: unknown): value is string | number {
  return typeof value === "string" || typeof value === "number";
}

function formatTypedKey(typeName: string, pk: string | number): string {
  return `${typeName}\0${typeof pk}:${String(pk)}`;
}

function formatLooseKey(typeName: string, pk: string | number): string {
  return `${typeName}\0${String(pk)}`;
}

function buildBatchKey(request: BulkLinkRequest): string {
  const selectKey =
    request.select && request.select.length > 0
      ? [...request.select].sort().join(",")
      : "";
  return [
    request.originApiName,
    request.originTypeKind,
    request.linkName,
    selectKey,
    request.includeAllBaseObjectProperties ? "1" : "0",
    request.resolveToObjectType ? "1" : "0",
  ].join("\0");
}

function chunkArray<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function isUnsupportedStatusCode(code: unknown): boolean {
  return code === 400 || code === 404 || code === 501;
}

/** @internal */
export function isUnsupportedBulkLinkError(err: unknown): boolean {
  if (err instanceof PalantirApiError) {
    if (isUnsupportedStatusCode(err.statusCode)) {
      return true;
    }
    if (err.errorName != null && UNSUPPORTED_ERROR_NAMES.has(err.errorName)) {
      return true;
    }
  }
  if (typeof err === "object" && err != null) {
    if (
      isUnsupportedStatusCode(Reflect.get(err, "statusCode")) ||
      isUnsupportedStatusCode(Reflect.get(err, "status"))
    ) {
      return true;
    }
  }
  return err instanceof Error && UNSUPPORTED_MESSAGE_PATTERN.test(err.message);
}

/** @internal */
export function resolveConcreteLinkNames(
  meta: FetchedObjectTypeDefinition,
  linkName: string,
  originInterfaceApiName: string | undefined,
): readonly string[] {
  const links = meta.links ?? {};

  if (originInterfaceApiName !== undefined) {
    const interfaceLinkMap = getInterfaceLinkMap(meta);
    const mappedLinks = interfaceLinkMap?.[originInterfaceApiName]?.[linkName];
    if (mappedLinks !== undefined) {
      if (mappedLinks.length === 0) {
        return [];
      }
      const resolved = Array.from(
        new Set(
          mappedLinks.filter((name) =>
            Object.prototype.hasOwnProperty.call(links, name),
          ),
        ),
      );
      if (resolved.length > 0) {
        return resolved;
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(links, linkName)) {
    return [linkName];
  }

  const interfaceMap = meta.interfaceMap;
  if (interfaceMap != null) {
    if (originInterfaceApiName !== undefined) {
      const mapped = interfaceMap[originInterfaceApiName]?.[linkName];
      if (
        typeof mapped === "string" &&
        Object.prototype.hasOwnProperty.call(links, mapped)
      ) {
        return [mapped];
      }
    }
    for (const mapping of Object.values(interfaceMap)) {
      const mapped = mapping[linkName];
      if (
        typeof mapped === "string" &&
        Object.prototype.hasOwnProperty.call(links, mapped)
      ) {
        return [mapped];
      }
    }
  }

  const shortName = linkName.includes(".")
    ? linkName.slice(linkName.lastIndexOf(".") + 1)
    : linkName;
  if (Object.prototype.hasOwnProperty.call(links, shortName)) {
    return [shortName];
  }

  const suffix = `.${shortName}`;
  const suffixMatches = Object.keys(links).filter((k) => k.endsWith(suffix));
  if (suffixMatches.length === 1) {
    return [suffixMatches[0]];
  }

  return [linkName];
}

/** @internal */
export function mapTargetSelect(
  select: readonly string[] | undefined,
  targetType: string,
  targetInterfaceApiName: string | undefined,
  targetMeta: FetchedObjectTypeDefinition,
  includeAllBaseObjectProperties: boolean,
): readonly string[] | undefined {
  if (includeAllBaseObjectProperties) {
    return undefined;
  }
  if (select === undefined || select.length === 0) {
    return undefined;
  }
  if (
    targetInterfaceApiName === undefined ||
    targetType === targetInterfaceApiName
  ) {
    return select;
  }

  const propMap = targetMeta.interfaceMap?.[targetInterfaceApiName];
  if (propMap == null) {
    return undefined;
  }

  const mapped: string[] = [];
  for (const prop of select) {
    const concreteProp = propMap[prop];
    if (typeof concreteProp !== "string" || concreteProp.length === 0) {
      // Non-local interface property implementations (such as struct fields or
      // reduced properties) cannot be projected directly as a single concrete
      // property; omit $select so the full concrete object is loaded safely.
      return undefined;
    }
    mapped.push(concreteProp);
  }
  return Array.from(new Set(mapped));
}

function buildPkFilterObjectSet(
  objectType: string,
  primaryKeyApiName: string,
  pks: readonly (string | number)[],
): WireObjectSet {
  const where: SearchJsonQueryV2 =
    pks.length === 1
      ? { type: "eq", field: primaryKeyApiName, value: pks[0] }
      : { type: "in", field: primaryKeyApiName, value: [...pks] };
  return {
    type: "filter",
    objectSet: { type: "base", objectType },
    where,
  };
}

/**
 * Coalesces eligible SpecificLinkQuery fetches within the same microtask into
 * chunked OntologyObjectSets.loadLinks requests grouped by concrete object
 * type, followed by deduplicated target hydration directly into the Store.
 *
 * @internal
 */
export class BulkLinkLoader {
  #store: Store;
  #pending = new DefaultMap<string, PendingBatch>(() => ({
    entries: [],
    scheduled: false,
  }));

  constructor(store: Store) {
    this.#store = store;
  }

  public enqueue(request: BulkLinkRequest): Promise<BulkLinkLoadOutcome> {
    const deferred = pDefer<BulkLinkLoadOutcome>();
    const batchKey = buildBatchKey(request);
    const batch = this.#pending.get(batchKey);
    batch.entries.push({ request, deferred });

    if (!batch.scheduled) {
      batch.scheduled = true;
      queueMicrotask(() => {
        void this.#flush(batchKey);
      });
    }

    return deferred.promise;
  }

  async #flush(batchKey: string): Promise<void> {
    const batch = this.#pending.get(batchKey);
    this.#pending.delete(batchKey);

    const activeEntries: PendingBulkEntry[] = [];
    const distinctOrigins = new Set<string>();
    for (const entry of batch.entries) {
      if (entry.request.signal?.aborted) {
        entry.deferred.resolve({ kind: "aborted" });
        continue;
      }
      activeEntries.push(entry);
      distinctOrigins.add(
        formatTypedKey(
          entry.request.originUnderlyingObjectType,
          entry.request.pk,
        ),
      );
    }

    if (distinctOrigins.size <= 1) {
      for (const entry of activeEntries) {
        entry.deferred.resolve({ kind: "fallback" });
      }
      return;
    }

    const first = activeEntries[0].request;
    const clientCtx = this.#store.client[additionalContext];
    const ontologyProvider = clientCtx.ontologyProvider;

    let targetInterfaceApiName: string | undefined;
    if (first.originTypeKind === "interface") {
      try {
        const interfaceMeta = await ontologyProvider.getInterfaceDefinition(
          first.originApiName,
        );
        const linkDef = interfaceMeta.links?.[first.linkName];
        if (linkDef?.targetType === "interface") {
          targetInterfaceApiName = linkDef.targetTypeApiName;
        }
      } catch (err: unknown) {
        if (isUnsupportedBulkLinkError(err)) {
          for (const entry of activeEntries) {
            entry.deferred.resolve({ kind: "fallback" });
          }
          return;
        }
        this.#store.batch({}, (storeBatch) => {
          for (const entry of activeEntries) {
            if (entry.request.signal?.aborted) {
              entry.deferred.resolve({ kind: "aborted" });
              continue;
            }
            entry.request.query.recordBulkFetchError(err, storeBatch);
            entry.deferred.resolve({ kind: "loaded" });
          }
        });
        return;
      }
    }

    const groupsByConcreteType = new Map<string, PendingBulkEntry[]>();
    for (const entry of activeEntries) {
      const concreteType = entry.request.originUnderlyingObjectType;
      let group = groupsByConcreteType.get(concreteType);
      if (group === undefined) {
        group = [];
        groupsByConcreteType.set(concreteType, group);
      }
      group.push(entry);
    }

    const originTargetRefs = new Map<string, TargetRef[]>();
    const uniqueTargetsByType = new Map<string, Map<string, string | number>>();
    const fallbackOriginTypes = new Set<string>();
    const groupErrors = new Map<string, unknown>();

    await Promise.all(
      [...groupsByConcreteType.entries()].map(
        async ([concreteType, groupEntries]) => {
          if (groupEntries.every((e) => e.request.signal?.aborted)) {
            return;
          }

          let meta: FetchedObjectTypeDefinition;
          try {
            meta = await ontologyProvider.getObjectDefinition(concreteType);
          } catch (err: unknown) {
            if (isUnsupportedBulkLinkError(err)) {
              fallbackOriginTypes.add(concreteType);
              return;
            }
            groupErrors.set(concreteType, err);
            return;
          }

          const primaryKeyApiName = String(meta.primaryKeyApiName);
          if (primaryKeyApiName.length === 0) {
            fallbackOriginTypes.add(concreteType);
            return;
          }

          const originInterfaceApiName =
            first.originTypeKind === "interface"
              ? first.originApiName
              : undefined;
          const concreteLinkNames = resolveConcreteLinkNames(
            meta,
            first.linkName,
            originInterfaceApiName,
          );

          if (concreteLinkNames.length === 0) {
            return;
          }

          const originKeyByExact = new Map<string, string>();
          const originKeyByLoose = new Map<string, string>();
          const uniquePks: Array<string | number> = [];
          for (const entry of groupEntries) {
            if (entry.request.signal?.aborted) {
              continue;
            }
            const exactKey = formatTypedKey(concreteType, entry.request.pk);
            if (!originKeyByExact.has(exactKey)) {
              originKeyByExact.set(exactKey, exactKey);
              originKeyByLoose.set(
                formatLooseKey(concreteType, entry.request.pk),
                exactKey,
              );
              uniquePks.push(entry.request.pk);
            }
          }

          if (uniquePks.length === 0) {
            return;
          }

          const originDef: ObjectTypeDefinition = {
            type: "object",
            apiName: concreteType,
          };
          const localOriginRefs = new Map<string, TargetRef[]>();
          const localSeenPerOrigin = new Map<string, Set<string>>();
          const pkChunks = chunkArray(uniquePks, BULK_LINK_PK_CHUNK_SIZE);

          for (const pkChunk of pkChunks) {
            if (groupEntries.every((e) => e.request.signal?.aborted)) {
              return;
            }

            const wireObjectSet = buildPkFilterObjectSet(
              concreteType,
              primaryKeyApiName,
              pkChunk,
            );

            let pageToken: string | undefined;
            try {
              do {
                const page = await fetchLinksPage(
                  clientCtx,
                  originDef,
                  wireObjectSet,
                  [...concreteLinkNames],
                  pageToken,
                );

                for (const edge of page.data) {
                  const rawOriginType: unknown = edge.source.$apiName;
                  const rawOriginPk: unknown = edge.source.$primaryKey;
                  if (!isValidPrimaryKey(rawOriginPk)) {
                    continue;
                  }
                  const originType =
                    typeof rawOriginType === "string" &&
                    rawOriginType.length > 0
                      ? rawOriginType
                      : concreteType;
                  const resolvedOriginKey =
                    originKeyByExact.get(
                      formatTypedKey(originType, rawOriginPk),
                    ) ??
                    originKeyByLoose.get(
                      formatLooseKey(originType, rawOriginPk),
                    );
                  if (resolvedOriginKey === undefined) {
                    continue;
                  }

                  const rawTargetType: unknown = edge.target.$apiName;
                  const rawTargetPk: unknown = edge.target.$primaryKey;
                  if (!isValidPrimaryKey(rawTargetPk)) {
                    continue;
                  }
                  const fallbackTargetType =
                    meta.links?.[edge.linkType]?.targetType;
                  const targetType =
                    typeof rawTargetType === "string" &&
                    rawTargetType.length > 0
                      ? rawTargetType
                      : fallbackTargetType;
                  if (
                    typeof targetType !== "string" ||
                    targetType.length === 0
                  ) {
                    continue;
                  }

                  const targetTypedKey = formatTypedKey(
                    targetType,
                    rawTargetPk,
                  );

                  let seenForOrigin = localSeenPerOrigin.get(resolvedOriginKey);
                  if (seenForOrigin === undefined) {
                    seenForOrigin = new Set<string>();
                    localSeenPerOrigin.set(resolvedOriginKey, seenForOrigin);
                  }
                  if (seenForOrigin.has(targetTypedKey)) {
                    continue;
                  }
                  seenForOrigin.add(targetTypedKey);

                  let refs = localOriginRefs.get(resolvedOriginKey);
                  if (refs === undefined) {
                    refs = [];
                    localOriginRefs.set(resolvedOriginKey, refs);
                  }
                  refs.push({
                    targetType,
                    targetPk: rawTargetPk,
                    targetTypedKey,
                  });
                }

                pageToken = page.nextPageToken;
              } while (pageToken != null);
            } catch (err: unknown) {
              if (isUnsupportedBulkLinkError(err)) {
                fallbackOriginTypes.add(concreteType);
                return;
              }
              groupErrors.set(concreteType, err);
              return;
            }
          }

          for (const [originKey, refs] of localOriginRefs) {
            originTargetRefs.set(originKey, refs);
            for (const ref of refs) {
              let pksForType = uniqueTargetsByType.get(ref.targetType);
              if (pksForType === undefined) {
                pksForType = new Map<string, string | number>();
                uniqueTargetsByType.set(ref.targetType, pksForType);
              }
              pksForType.set(ref.targetTypedKey, ref.targetPk);
            }
          }
        },
      ),
    );

    const hydratedByTargetType = new Map<string, HydratedTargetGroup>();
    const fallbackTargetTypes = new Set<string>();
    const targetErrors = new Map<string, unknown>();

    if (
      uniqueTargetsByType.size > 0 &&
      !activeEntries.every((e) => e.request.signal?.aborted)
    ) {
      await Promise.all(
        [...uniqueTargetsByType.entries()].map(async ([targetType, pkMap]) => {
          let targetMeta: FetchedObjectTypeDefinition;
          try {
            targetMeta = await ontologyProvider.getObjectDefinition(targetType);
          } catch (err: unknown) {
            if (isUnsupportedBulkLinkError(err)) {
              fallbackTargetTypes.add(targetType);
              return;
            }
            targetErrors.set(targetType, err);
            return;
          }

          const targetPkApiName = String(targetMeta.primaryKeyApiName);
          if (targetPkApiName.length === 0) {
            fallbackTargetTypes.add(targetType);
            return;
          }

          const targetSelect = mapTargetSelect(
            first.select,
            targetType,
            first.resolveToObjectType ? undefined : targetInterfaceApiName,
            targetMeta,
            first.includeAllBaseObjectProperties,
          );
          const targetDef: ObjectTypeDefinition = {
            type: "object",
            apiName: targetType,
          };
          const hydratedItems: HydratedTargetInstance[] = [];
          const pkChunks = chunkArray(
            [...pkMap.values()],
            BULK_LINK_PK_CHUNK_SIZE,
          );

          for (const pkChunk of pkChunks) {
            if (activeEntries.every((e) => e.request.signal?.aborted)) {
              return;
            }

            const wireObjectSet = buildPkFilterObjectSet(
              targetType,
              targetPkApiName,
              pkChunk,
            );

            let nextPageToken: string | undefined;
            let pageGuard = 0;
            try {
              do {
                const fetchArgs: FetchPageArgs<
                  ObjectTypeDefinition,
                  string,
                  true
                > = {
                  $pageSize: pkChunk.length,
                  $includeRid: true,
                  ...(nextPageToken !== undefined
                    ? { $nextPageToken: nextPageToken }
                    : {}),
                  ...(targetSelect !== undefined && targetSelect.length > 0
                    ? { $select: targetSelect }
                    : {}),
                };
                const page = await fetchPageInternal(
                  clientCtx,
                  targetDef,
                  wireObjectSet,
                  fetchArgs,
                );
                hydratedItems.push(...page.data);
                nextPageToken = page.nextPageToken;
                pageGuard += 1;
              } while (
                nextPageToken != null &&
                pageGuard < MAX_HYDRATION_PAGES_PER_CHUNK
              );
            } catch (err: unknown) {
              if (isUnsupportedBulkLinkError(err)) {
                fallbackTargetTypes.add(targetType);
                return;
              }
              targetErrors.set(targetType, err);
              return;
            }
          }

          hydratedByTargetType.set(targetType, {
            items: hydratedItems,
            selectSet:
              targetSelect !== undefined && targetSelect.length > 0
                ? new Set(targetSelect)
                : undefined,
          });
        }),
      );
    }

    const outcomes = new Map<PendingBulkEntry, BulkLinkLoadOutcome>();

    this.#store.batch({}, (storeBatch) => {
      const targetKeyByExact = new Map<string, ObjectCacheKey>();
      const targetKeyByLoose = new Map<string, ObjectCacheKey>();

      for (const { items, selectSet } of hydratedByTargetType.values()) {
        if (items.length === 0) {
          continue;
        }
        const keys = this.#store.objects.storeOsdkInstances(
          items,
          storeBatch,
          undefined,
          selectSet,
          first.includeAllBaseObjectProperties,
        );
        for (let i = 0; i < items.length; i += 1) {
          const item = items[i];
          const key = keys[i];
          const itemType = item.$objectType ?? item.$apiName;
          targetKeyByExact.set(formatTypedKey(itemType, item.$primaryKey), key);
          targetKeyByLoose.set(formatLooseKey(itemType, item.$primaryKey), key);
        }
      }

      for (const entry of activeEntries) {
        if (entry.request.signal?.aborted) {
          outcomes.set(entry, { kind: "aborted" });
          continue;
        }

        const concreteType = entry.request.originUnderlyingObjectType;
        if (fallbackOriginTypes.has(concreteType)) {
          outcomes.set(entry, { kind: "fallback" });
          continue;
        }

        if (groupErrors.has(concreteType)) {
          entry.request.query.recordBulkFetchError(
            groupErrors.get(concreteType),
            storeBatch,
          );
          outcomes.set(entry, { kind: "loaded" });
          continue;
        }

        const originKey = formatTypedKey(concreteType, entry.request.pk);
        const refs = originTargetRefs.get(originKey) ?? [];

        let needsFallback = false;
        let hydrationError: unknown;
        let hasHydrationError = false;
        for (const ref of refs) {
          if (fallbackTargetTypes.has(ref.targetType)) {
            needsFallback = true;
            break;
          }
          if (targetErrors.has(ref.targetType)) {
            hydrationError = targetErrors.get(ref.targetType);
            hasHydrationError = true;
            break;
          }
        }

        if (needsFallback) {
          outcomes.set(entry, { kind: "fallback" });
          continue;
        }

        if (hasHydrationError) {
          entry.request.query.recordBulkFetchError(hydrationError, storeBatch);
          outcomes.set(entry, { kind: "loaded" });
          continue;
        }

        const objectKeys: ObjectCacheKey[] = [];
        for (const ref of refs) {
          const cacheKey =
            targetKeyByExact.get(ref.targetTypedKey) ??
            targetKeyByLoose.get(formatLooseKey(ref.targetType, ref.targetPk));
          if (cacheKey !== undefined) {
            objectKeys.push(cacheKey);
          }
        }

        entry.request.query.applyBulkFetchResult(
          objectKeys,
          targetInterfaceApiName,
          storeBatch,
        );
        outcomes.set(entry, { kind: "loaded" });
      }
    });

    for (const [entry, outcome] of outcomes) {
      entry.deferred.resolve(outcome);
    }
  }
}
