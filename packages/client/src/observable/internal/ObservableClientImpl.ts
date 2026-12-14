/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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
  ActionDefinition,
  ActionEditResponse,
  ActionValidationResponse,
  AggregateOpts,
  CompileTimeMetadata,
  ObjectOrInterfaceDefinition,
  ObjectSet,
  ObjectTypeDefinition,
  Osdk,
  PrimaryKeyType,
  QueryDefinition,
  SimplePropertyDef,
  WhereClause,
  WirePropertyTypes,
} from "@osdk/api";
import type { AgentDefinition } from "@osdk/api/unstable";
import { Subscription } from "rxjs";

import type { ActionSignatureFromDef } from "../../actions/applyAction.js";
import { additionalContext, type Client } from "../../Client.js";
import {
  getWireObjectSet,
  isObjectSet,
} from "../../objectSet/createObjectSet.js";
import { extractObjectOrInterfaceType } from "../../util/extractObjectOrInterfaceType.js";
import type { FunctionPayload } from "../FunctionPayload.js";
import type { SpecificLinkPayload } from "../LinkPayload.js";
import type { ListPayload } from "../ListPayload.js";
import type { ObjectPayload } from "../ObjectPayload.js";
import type { ObjectSetPayload } from "../ObjectSetPayload.js";
import type {
  CacheSnapshot,
  CanonicalizedOptions,
  CanonicalizeOptionsInput,
  ObservableClient,
  ObserveAgentSessionStateCallbackArgs,
  ObserveAgentSessionStateOptions,
  AgentSessionFromDef,
  ObserveAggregationArgs,
  ObserveAggregationOptions,
  ObserveAggregationOptionsWithObjectSet,
  ObserveFunctionCallbackArgs,
  ObserveFunctionOptions,
  ObserveListOptions,
  ObserveObjectCallbackArgs,
  ObserveObjectOptions,
  ObserveObjectsCallbackArgs,
  ObserveObjectSetArgs,
  Unsubscribable,
} from "../ObservableClient.js";
import type { Observer } from "../ObservableClient/common.js";
import type {
  MediaMetadataObserveOptions,
  MediaMetadataPayload,
} from "../ObservableClient/MediaObservableTypes.js";
import type { MediaPropertyLocation } from "../ObservableClient/MediaTypes.js";
import type { ObserveLinks } from "../ObservableClient/ObserveLink.js";
import type { AgentSessionPayload } from "./agent/AgentSessionQuery.js";
import type { AggregationPayloadBase } from "./aggregation/AggregationQuery.js";
import type { Canonical } from "./Canonical.js";
import type { ObserveObjectSetOptions } from "./objectset/ObjectSetQueryOptions.js";
import type { Rdp } from "./RdpCanonicalizer.js";
import type { Store } from "./Store.js";
import { UnsubscribableWrapper } from "./UnsubscribableWrapper.js";

/**
 * Implementation of the public ObservableClient interface.
 * - Delegates all operations to the Store for consistency
 * - Serves as the entry point for reactive data management
 * - Ensures proper method binding and API exposure
 *
 * @internal
 */
export class ObservableClientImpl implements ObservableClient {
  __experimentalStore: Store;

  #unionCache = new WeakMap<Canonical<string[]>, ReadonlyArray<any>>();
  #intersectCache = new WeakMap<Canonical<string[]>, ReadonlyArray<any>>();
  #subtractCache = new WeakMap<Canonical<string[]>, ReadonlyArray<any>>();

  constructor(
    store: Store,
    private readonly userAgents = new Map<symbol, string>(),
  ) {
    this.__experimentalStore = store;

    this.applyAction = store.applyAction.bind(
      store,
    ) as ObservableClient["applyAction"];
    this.validateAction = store.validateAction.bind(store);
  }

  getClient(): Client {
    return this.__experimentalStore.client;
  }

  registerUserAgent(agent: string): () => void {
    const registration = Symbol();
    this.userAgents.set(registration, agent);
    return () => {
      this.userAgents.delete(registration);
    };
  }

  public observeObject: <T extends ObjectOrInterfaceDefinition>(
    apiName: T["apiName"] | T,
    pk: PrimaryKeyType<T>,
    options: Omit<ObserveObjectOptions<T>, "apiName" | "pk">,
    subFn: Observer<ObserveObjectCallbackArgs<T>>,
  ) => Unsubscribable = (apiName, pk, options, subFn) => {
    return this.__experimentalStore.objects.observe(
      {
        ...options,
        apiName,
        pk,
      },
      // cast to cross typed to untyped barrier
      subFn as unknown as Observer<ObjectPayload>,
    );
  };

  public observeList: <
    T extends ObjectOrInterfaceDefinition,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options: ObserveListOptions<T, RDPs>,
    subFn: Observer<ObserveObjectsCallbackArgs<T, RDPs>>,
  ) => Unsubscribable = (options, subFn) => {
    return this.__experimentalStore.lists.observe(
      options,
      // cast to cross typed to untyped barrier
      subFn as unknown as Observer<ListPayload>,
    );
  };

  public observeAggregation<
    T extends ObjectOrInterfaceDefinition,
    A extends AggregateOpts<T>,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options: ObserveAggregationOptions<T, A, RDPs>,
    subFn: Observer<ObserveAggregationArgs<T, A>>,
  ): Unsubscribable;
  public observeAggregation<
    T extends ObjectOrInterfaceDefinition,
    A extends AggregateOpts<T>,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options: ObserveAggregationOptionsWithObjectSet<T, A, RDPs>,
    subFn: Observer<ObserveAggregationArgs<T, A>>,
  ): Promise<Unsubscribable>;
  public observeAggregation<
    T extends ObjectOrInterfaceDefinition,
    A extends AggregateOpts<T>,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options:
      | ObserveAggregationOptions<T, A, RDPs>
      | ObserveAggregationOptionsWithObjectSet<T, A, RDPs>,
    subFn: Observer<ObserveAggregationArgs<T, A>>,
  ): Unsubscribable | Promise<Unsubscribable> {
    if (options.objectSet) {
      return new Promise<Unsubscribable>((resolve) =>
        resolve(
          this.__experimentalStore.aggregations.observe(
            options,
            subFn as Observer<AggregationPayloadBase>,
          ),
        ),
      );
    }
    return this.__experimentalStore.aggregations.observe(
      options,
      subFn as Observer<AggregationPayloadBase>,
    );
  }

  public experimental_observeAgentSessionState: <
    D extends AgentDefinition<unknown>,
  >(
    agentDef: D,
    session: string | AgentSessionFromDef<D>,
    options: ObserveAgentSessionStateOptions,
    subFn: Observer<ObserveAgentSessionStateCallbackArgs<D>>,
  ) => Unsubscribable = (
    agentDef,
    session,
    { mode, pollIntervalMs },
    subFn,
  ) => {
    return this.__experimentalStore.agentSessions.observe(
      { agentDef, session, mode, pollIntervalMs },
      subFn as Observer<AgentSessionPayload>,
    );
  };

  public observeFunction: <Q extends QueryDefinition<unknown>>(
    queryDef: Q,
    params: Record<string, unknown> | undefined,
    options: ObserveFunctionOptions,
    subFn: Observer<ObserveFunctionCallbackArgs<Q>>,
  ) => Unsubscribable = (queryDef, params, options, subFn) => {
    const dependsOn = options.dependsOn?.map((dep) =>
      typeof dep === "string" ? dep : dep.apiName,
    );

    // Partition dependsOnObjects into instances vs ObjectSets
    type ObjectDependency = { $apiName: string; $primaryKey: string | number };
    const instances: ObjectDependency[] = [];
    const objectSetWires: Array<ReturnType<typeof getWireObjectSet>> = [];

    for (const item of options.dependsOnObjects ?? []) {
      if (isObjectSet(item)) {
        objectSetWires.push(getWireObjectSet(item));
      } else {
        instances.push({
          $apiName: item.$objectType ?? item.$apiName,
          $primaryKey: item.$primaryKey,
        });
      }
    }

    // Start async extraction of ObjectSet types
    const objectSetTypesPromise =
      objectSetWires.length > 0
        ? Promise.all(
            objectSetWires.map((wire) =>
              extractObjectOrInterfaceType(
                this.__experimentalStore.client[additionalContext],
                wire,
              ),
            ),
          ).then((types) =>
            types
              .filter((t): t is NonNullable<typeof t> => t != null)
              .map((t) => t.apiName),
          )
        : undefined;

    return this.__experimentalStore.functions.observe(
      {
        ...options,
        queryDef,
        params,
        dependsOn,
        dependsOnObjects: instances,
        objectSetTypesPromise,
      },
      subFn as unknown as Observer<FunctionPayload>,
    );
  };

  public observeLinks: <
    T extends ObjectOrInterfaceDefinition,
    L extends keyof CompileTimeMetadata<T>["links"] & string,
  >(
    objects: Osdk.Instance<T> | Array<Osdk.Instance<T>>,
    linkName: L,
    options: ObserveLinks.Options<T, L>,
    subFn: Observer<
      ObserveLinks.CallbackArgs<
        CompileTimeMetadata<T>["links"][L]["targetType"]
      >
    >,
  ) => Unsubscribable = (objects, linkName, options, subFn) => {
    const rawObjects = Array.isArray(objects) ? objects : [objects];
    const uniqueObjects: Array<Osdk.Instance<ObjectOrInterfaceDefinition>> = [];
    const seenOrigins = new Set<string>();
    for (const obj of rawObjects) {
      const originKey = `${obj.$apiName}\0${obj.$objectType ?? obj.$apiName}\0${typeof obj.$primaryKey}:${String(obj.$primaryKey)}`;
      if (!seenOrigins.has(originKey)) {
        seenOrigins.add(originKey);
        uniqueObjects.push(obj);
      }
    }
    const observer = subFn as unknown as Observer<SpecificLinkPayload>;

    return uniqueObjects.length <= 1
      ? observeSingleLink(
          this.__experimentalStore,
          uniqueObjects,
          linkName,
          options,
          observer,
        )
      : observeMultiLinks(
          this.__experimentalStore,
          uniqueObjects,
          linkName,
          options,
          observer,
        );
  };

  public applyAction: ObservableClient["applyAction"];

  public validateAction: <Q extends ActionDefinition<any>>(
    action: Q,
    args: Parameters<ActionSignatureFromDef<Q>["applyAction"]>[0],
  ) => Promise<ActionValidationResponse>;

  public observeObjectSet<
    T extends ObjectOrInterfaceDefinition,
    RDPs extends Record<
      string,
      WirePropertyTypes | undefined | Array<WirePropertyTypes>
    > = {},
  >(
    baseObjectSet: ObjectSet<T>,
    options: ObserveObjectSetOptions<T, RDPs>,
    subFn: Observer<ObserveObjectSetArgs<T, RDPs>>,
  ): Unsubscribable {
    return this.__experimentalStore.objectSets.observe(
      { baseObjectSet, ...options },
      // cast to cross typed to untyped barrier
      subFn as unknown as Observer<ObjectSetPayload>,
    );
  }

  public invalidateAll(): Promise<void> {
    return this.__experimentalStore.invalidateAll();
  }

  public invalidateObjects(
    objects:
      | Osdk.Instance<ObjectOrInterfaceDefinition>
      | ReadonlyArray<Osdk.Instance<ObjectOrInterfaceDefinition>>,
  ): Promise<void> {
    return this.__experimentalStore.invalidateObjects(objects);
  }

  public invalidateObjectType<T extends ObjectTypeDefinition>(
    type: T | T["apiName"],
  ): Promise<void> {
    if (typeof type !== "string") {
      return this.invalidateObjectOrInterfaceType(type);
    }
    return Promise.all([
      this.invalidateObjectOrInterfaceType({ type: "object", apiName: type }),
      this.invalidateObjectOrInterfaceType({
        type: "interface",
        apiName: type,
      }),
    ]).then(() => undefined);
  }

  public invalidateObjectOrInterfaceType(
    objectOrInterfaceDef: ObjectOrInterfaceDefinition,
  ): Promise<void> {
    return this.__experimentalStore.invalidateObjectOrInterfaceType(
      objectOrInterfaceDef,
      undefined,
    );
  }

  public experimental_invalidateAgentSession(
    agent: AgentDefinition<unknown>,
    sessionId: string,
  ): Promise<void> {
    return this.__experimentalStore.invalidateAgentSession(agent, sessionId);
  }

  public invalidateFunction(
    apiName: string | QueryDefinition<unknown>,
    params?: Record<string, unknown>,
  ): Promise<void> {
    return this.__experimentalStore.invalidateFunction(apiName, params);
  }

  public invalidateFunctionsByObject(
    apiName: string,
    primaryKey: string | number,
  ): Promise<void> {
    return this.__experimentalStore.invalidateFunctionsByObject(
      apiName,
      primaryKey,
    );
  }

  public canonicalizeWhereClause<
    T extends ObjectOrInterfaceDefinition,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(where: WhereClause<T, RDPs>): Canonical<WhereClause<T, RDPs>> {
    return this.__experimentalStore.whereCanonicalizer.canonicalize(
      where,
    ) as Canonical<WhereClause<T, RDPs>>;
  }

  public canonicalizeOptions<OS, T extends CanonicalizeOptionsInput<OS>>(
    options: T,
  ): CanonicalizedOptions<T> {
    const store = this.__experimentalStore;
    const result = { ...options };

    result.where = store.whereCanonicalizer.canonicalize(result.where);
    result.withProperties = store.rdpCanonicalizer.canonicalize(
      result.withProperties as Rdp | undefined,
    );
    result.orderBy = store.orderByCanonicalizer.canonicalize(result.orderBy);
    result.aggregate = store.genericCanonicalizer.canonicalize(
      result.aggregate,
    );
    result.intersectWith = store.genericCanonicalizer.canonicalize(
      result.intersectWith,
    );
    result.$select = store.selectCanonicalizer.canonicalize(result.$select);

    result.union = this.#canonObjectSetArray(
      result.union,
      store.objectSetArrayCanonicalizer.canonicalizeUnion.bind(
        store.objectSetArrayCanonicalizer,
      ),
      this.#unionCache,
    );
    result.intersect = this.#canonObjectSetArray(
      result.intersect,
      store.objectSetArrayCanonicalizer.canonicalizeIntersect.bind(
        store.objectSetArrayCanonicalizer,
      ),
      this.#intersectCache,
    );
    result.subtract = this.#canonObjectSetArray(
      result.subtract,
      store.objectSetArrayCanonicalizer.canonicalizeSubtract.bind(
        store.objectSetArrayCanonicalizer,
      ),
      this.#subtractCache,
    );

    return result as CanonicalizedOptions<T>;
  }

  #canonObjectSetArray<T>(
    arr: ReadonlyArray<T> | undefined,
    canonicalize: (wireStrings: string[]) => Canonical<string[]>,
    cache: WeakMap<Canonical<string[]>, ReadonlyArray<T>>,
  ): ReadonlyArray<T> | undefined {
    if (!arr || arr.length === 0) {
      return arr;
    }
    const wireStrings = arr.map((os) =>
      JSON.stringify(getWireObjectSet(os as ObjectSet<any, any>)),
    );
    const canonKey = canonicalize(wireStrings);
    let cached = cache.get(canonKey);
    if (!cached) {
      cached = arr;
      cache.set(canonKey, cached);
    }
    return cached;
  }

  public observeMediaMetadata(
    coords: MediaPropertyLocation,
    options: MediaMetadataObserveOptions,
    observer: Observer<MediaMetadataPayload>,
  ): Unsubscribable {
    return this.__experimentalStore.media.observeMediaMetadata(
      coords,
      options,
      observer,
    );
  }

  // oxlint-disable-next-line require-await -- intentionally async: returns a Promise to satisfy its declared/contract type; no await needed
  public async getCacheSnapshot(): Promise<CacheSnapshot> {
    return this.__experimentalStore.getCacheSnapshot();
  }
}

function observeSingleLink(
  store: Store,
  objectsArray: ReadonlyArray<Osdk.Instance<ObjectOrInterfaceDefinition>>,
  linkName: string,
  options: ObserveLinks.Options<ObjectOrInterfaceDefinition, string>,
  observer: Observer<SpecificLinkPayload>,
): Unsubscribable {
  if (objectsArray.length === 0) {
    observer.next({
      resolvedList: [],
      linkedObjectsBySourcePrimaryKey: new Map(),
      isOptimistic: false,
      lastUpdated: 0,
      fetchMore: async () => {},
      hasMore: false,
      status: "loaded",
      totalCount: "0",
    });
    return new UnsubscribableWrapper(new Subscription());
  }

  const parentSub = new Subscription();

  for (const obj of objectsArray) {
    const pk = obj.$primaryKey;
    const sourceType: "object" | "interface" =
      obj.$apiName === obj.$objectType ? "object" : "interface";

    parentSub.add(
      store.links.observe(
        {
          ...options,
          srcType: {
            type: sourceType,
            apiName: obj.$apiName,
          },
          sourceUnderlyingObjectType: obj.$objectType,
          linkName,
          pk,
        },
        observer,
      ),
    );
  }

  return new UnsubscribableWrapper(parentSub);
}

function observeMultiLinks(
  store: Store,
  objectsArray: ReadonlyArray<Osdk.Instance<ObjectOrInterfaceDefinition>>,
  linkName: string,
  options: ObserveLinks.Options<ObjectOrInterfaceDefinition, string>,
  observer: Observer<SpecificLinkPayload>,
): Unsubscribable {
  const parentSub = new Subscription();
  const totalExpected = objectsArray.length;
  const perObjectData = new Map<
    string,
    { payload: SpecificLinkPayload; pk: string | number }
  >();
  let errored = false;
  let emitScheduled = false;

  function mergeAndEmit() {
    if (errored || parentSub.closed) {
      return;
    }

    const seen = new Map<
      string,
      NonNullable<SpecificLinkPayload["resolvedList"]>[number]
    >();
    const linkedObjectsBySourcePrimaryKey = new Map<
      string | number,
      ReadonlyArray<NonNullable<SpecificLinkPayload["resolvedList"]>[number]>
    >();
    const fetchMores: Array<() => Promise<void>> = [];
    let latestUpdated = 0;
    let hasMore = false;
    let isOptimistic = false;

    for (const { payload, pk } of perObjectData.values()) {
      linkedObjectsBySourcePrimaryKey.set(pk, payload.resolvedList ?? []);

      for (const obj of payload.resolvedList ?? []) {
        seen.set(`${obj.$objectType}:${obj.$primaryKey}`, obj);
      }
      if (payload.lastUpdated > latestUpdated) {
        latestUpdated = payload.lastUpdated;
      }
      if (payload.isOptimistic) {
        isOptimistic = true;
      }
      if (payload.hasMore) {
        hasMore = true;
        fetchMores.push(payload.fetchMore);
      }
    }

    const payloads = [...perObjectData.values()].map((d) => d.payload);
    const loading =
      perObjectData.size < totalExpected ||
      payloads.some((p) => p.status === "init" || p.status === "loading");
    const error = payloads.find((p) => p.error !== undefined)?.error;

    observer.next({
      resolvedList: Array.from(seen.values()),
      linkedObjectsBySourcePrimaryKey,
      isOptimistic,
      lastUpdated: latestUpdated,
      fetchMore: hasMore
        ? () => Promise.all(fetchMores.map((fn) => fn())).then(() => {})
        : async () => {},
      hasMore,
      status: loading
        ? "loading"
        : payloads.some((p) => p.status === "error")
          ? "error"
          : "loaded",
      ...(error === undefined ? {} : { error }),
      ...(!hasMore ? { totalCount: String(seen.size) } : {}),
    });
  }

  // Coalesce emissions within a microtask so bulk updates across many origins
  // trigger one merged emission instead of one per origin.
  function scheduleMergeAndEmit() {
    if (emitScheduled || errored || parentSub.closed) {
      return;
    }
    emitScheduled = true;
    queueMicrotask(() => {
      emitScheduled = false;
      mergeAndEmit();
    });
  }

  for (const obj of objectsArray) {
    const objKey = `${obj.$objectType ?? obj.$apiName}:${obj.$primaryKey}`;
    const pk = obj.$primaryKey;

    const sourceType: "object" | "interface" =
      obj.$apiName === obj.$objectType ? "object" : "interface";

    parentSub.add(
      store.links.observe(
        {
          ...options,
          srcType: {
            type: sourceType,
            apiName: obj.$apiName,
          },
          sourceUnderlyingObjectType: obj.$objectType,
          linkName,
          pk,
        },
        {
          next: (payload: SpecificLinkPayload) => {
            if (errored) {
              return;
            }
            perObjectData.set(objKey, { payload, pk });
            scheduleMergeAndEmit();
          },
          error: (err: unknown) => {
            if (errored) {
              return;
            }
            errored = true;
            parentSub.unsubscribe();
            observer.error(err);
          },
          // store link queries are long-lived and do not complete
          complete: () => {},
        },
      ),
    );
  }

  return new UnsubscribableWrapper(parentSub);
}
