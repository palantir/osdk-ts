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
  AggregationsResults,
  CompileTimeMetadata,
  DerivedProperty,
  ObjectOrInterfaceDefinition,
  ObjectSet,
  ObjectTypeDefinition,
  Osdk,
  PrimaryKeyType,
  PropertyKeys,
  QueryDefinition,
  SimplePropertyDef,
  WhereClause,
  WirePropertyTypes,
} from "@osdk/api";
import type { AgentDefinition } from "@osdk/api/unstable";
import { createFetchHeaderMutator } from "@osdk/shared.net.fetch";

import type {
  ActionReturnValueFromDef,
  ActionSignatureFromDef,
} from "../actions/applyAction.js";
import type { AgentSignatureFromDef } from "../agents/types.js";
import { additionalContext, type Client } from "../Client.js";
import { createClientFromContext } from "../createClient.js";
import type { QueryReturnType } from "../queries/types.js";
import { OBSERVABLE_USER_AGENT } from "../util/UserAgent.js";
import type { Canonical } from "./internal/Canonical.js";
import type { ObserveObjectSetOptions } from "./internal/objectset/ObjectSetQueryOptions.js";
import { ObservableClientImpl } from "./internal/ObservableClientImpl.js";
import { Store } from "./internal/Store.js";
import type {
  CommonObserveOptions,
  InvalidationMode,
  ObserveOptions,
  Observer,
  Status,
} from "./ObservableClient/common.js";
import type {
  MediaMetadataObserveOptions,
  MediaMetadataPayload,
} from "./ObservableClient/MediaObservableTypes.js";
import type { MediaPropertyLocation } from "./ObservableClient/MediaTypes.js";
import type { ObserveLinks } from "./ObservableClient/ObserveLink.js";
import type { OptimisticBuilder } from "./OptimisticBuilder.js";

export namespace ObservableClient {
  export interface ApplyActionOptions {
    optimisticUpdate?: (ctx: OptimisticBuilder) => void;
  }

  /**
   * The edits from applying a single action, plus its `returnValue` when the
   * action returns a value.
   */
  export type ApplyActionResult<Q extends ActionDefinition<any>> =
    ActionEditResponse<ActionReturnValueFromDef<Q>>;
}

export interface CacheSnapshot {
  entries: CacheEntry[];
  stats: {
    totalEntries: number;
    totalSize: number;
    totalHits?: number;
  };
}

interface CacheEntryMetadata {
  timestamp: number;
  status: "init" | "loading" | "loaded" | "error";
  hitCount?: number;
  size: number;
  isOptimistic?: boolean;
}

interface CacheEntryBase {
  key: string;
  objectType: string;
  metadata: CacheEntryMetadata;
  data?: unknown;
}

export type CacheEntry =
  | (CacheEntryBase & { type: "object" })
  | (CacheEntryBase & {
      type: "list";
      where?: unknown;
      orderBy?: unknown;
      pageSize?: number;
    })
  | (CacheEntryBase & { type: "link"; linkName?: string })
  | (CacheEntryBase & { type: "objectSet" });

export interface ObserveObjectOptions<
  T extends ObjectOrInterfaceDefinition,
> extends ObserveOptions {
  apiName: T["apiName"] | T;
  pk: PrimaryKeyType<T>;
  select?: readonly PropertyKeys<T>[];
  $loadPropertySecurityMetadata?: boolean;

  /**
   * When true, includes all properties of the underlying concrete object type
   * for interface queries. Has no effect for non-interface queries.
   */
  $includeAllBaseObjectProperties?: boolean;
}

export type OrderBy<Q extends ObjectOrInterfaceDefinition> = {
  [K in PropertyKeys<Q>]?: "asc" | "desc" | undefined;
};

export interface ObserveListOptions<
  Q extends ObjectOrInterfaceDefinition,
  RDPs extends Record<string, SimplePropertyDef> = {},
>
  extends CommonObserveOptions, ObserveOptions {
  type: Pick<Q, "apiName" | "type">;
  where?: WhereClause<Q, RDPs>;
  pageSize?: number;
  orderBy?: OrderBy<Q>;
  invalidationMode?: InvalidationMode;
  expectedLength?: number;

  /**
   * Enable streaming updates via websocket subscription.
   *
   * Cannot be combined with `pivotTo`. The server does not support
   * websocket subscriptions for link-traversal queries.
   *
   * Cannot be combined with `withProperties`. The server does not support
   * websocket subscriptions for object sets that include derived properties;
   * in that case `streamUpdates` is ignored and a warning is logged in
   * development.
   */
  streamUpdates?: boolean;
  withProperties?: DerivedProperty.Clause<Q>;

  /**
   * Fetch objects by their Resource Identifiers (RIDs).
   * When provided, starts with a static objectset containing these RIDs.
   * Can be combined with `where` to filter the RID set, and with `orderBy` to sort results.
   *
   * @example
   * ```ts
   * // Fetch specific objects by RID
   * observeList({ type: Employee, rids: ['ri.foo.123', 'ri.foo.456'] }, observer);
   * ```
   *
   * @example
   * ```ts
   * // Fetch specific objects by RID, filtered by status
   * observeList({
   *   type: Employee,
   *   rids: ['ri.foo.123', 'ri.foo.456', 'ri.foo.789'],
   *   where: { status: 'active' },
   * }, observer);
   * ```
   */
  rids?: readonly string[];

  /**
   * Restrict which properties are returned for each object.
   * When provided, only the specified properties will be fetched,
   * reducing payload sizes for list views.
   */
  select?: readonly PropertyKeys<Q>[];

  /**
   * When true, loads per-property security metadata (marking requirements)
   * alongside each object. The returned objects will have `$propertySecurities`
   * populated with conjunctive/disjunctive marking requirements per property.
   */
  $loadPropertySecurityMetadata?: boolean;

  /**
   * When true, includes all properties of the underlying concrete object type
   * for interface queries. Has no effect for non-interface queries.
   */
  $includeAllBaseObjectProperties?: boolean;

  /**
   * Automatically fetch additional pages on initial load.
   *
   * - `true`: Fetch all available pages automatically
   * - `number`: Fetch pages until at least this many items are loaded
   * - `undefined` (default): Only fetch the first page, user must call fetchMore()
   *
   * @example
   * ```ts
   * // Fetch all todos at once
   * observeList({ type: Todo, autoFetchMore: true }, observer);
   * ```
   *
   * @example
   * ```ts
   * // Fetch at least 100 todos
   * observeList({ type: Todo, autoFetchMore: 100, pageSize: 25 }, observer);
   * ```
   */
  autoFetchMore?: boolean | number;
  intersectWith?: Array<{
    where: WhereClause<Q, RDPs>;
  }>;

  /**
   * Traverse to linked objects. Cannot be combined with `streamUpdates`.
   * The server does not support websocket subscriptions for link-traversal
   * queries.
   */
  pivotTo?: string;

  /**
   * When loading objects via an interface type, return the full concrete
   * object type instances instead of interface views.
   *
   * By default, interface queries return objects narrowed to interface
   * properties only. With `resolveToObjectType: true`, returned objects
   * include all properties from the implementing object type (e.g. `$title`,
   * custom properties not on the interface).
   *
   * Only has an effect when `type` is an interface.
   *
   * @default false
   */
  resolveToObjectType?: boolean;
}

export interface ObserveObjectCallbackArgs<
  T extends ObjectOrInterfaceDefinition,
> {
  object: Osdk.Instance<T, "$allBaseProperties"> | undefined;
  isOptimistic: boolean;
  status: Status;
  lastUpdated: number;
}

export interface ObserveObjectsCallbackArgs<
  T extends ObjectOrInterfaceDefinition,
  RDPs extends Record<
    string,
    WirePropertyTypes | undefined | Array<WirePropertyTypes>
  > = {},
> {
  resolvedList:
    | Array<Osdk.Instance<T, "$allBaseProperties", PropertyKeys<T>, RDPs>>
    | undefined;
  isOptimistic: boolean;
  lastUpdated: number;
  fetchMore: () => Promise<void>;
  hasMore: boolean;
  status: Status;
  /** Last fetch error, retained during a retry until a fetch succeeds. */
  error?: Error;
  totalCount?: string;
  objectSet: ObjectSet<T, RDPs>;
}

export interface ObserveObjectSetArgs<
  T extends ObjectOrInterfaceDefinition,
  RDPs extends Record<
    string,
    WirePropertyTypes | undefined | Array<WirePropertyTypes>
  > = {},
> {
  resolvedList:
    | Array<Osdk.Instance<T, "$allBaseProperties", PropertyKeys<T>, RDPs>>
    | undefined;
  isOptimistic: boolean;
  lastUpdated: number;
  fetchMore: () => Promise<void>;
  hasMore: boolean;
  status: Status;
  /** Last fetch error, retained during a retry until a fetch succeeds. */
  error?: Error;
  objectSet: ObjectSet<T, RDPs>;
  totalCount?: string;
}

interface ObserveAggregationBaseOptions<
  T extends ObjectOrInterfaceDefinition,
  A extends AggregateOpts<T>,
  RDPs extends Record<string, SimplePropertyDef> = {},
>
  extends CommonObserveOptions, ObserveOptions {
  type: T;
  where?: WhereClause<T, RDPs>;
  withProperties?: DerivedProperty.Clause<T>;
  intersectWith?: Array<{
    where: WhereClause<T, RDPs>;
  }>;
  aggregate: A;
}

/**
 * Options for observeAggregation without an ObjectSet (synchronous).
 */
export interface ObserveAggregationOptions<
  T extends ObjectOrInterfaceDefinition,
  A extends AggregateOpts<T>,
  RDPs extends Record<string, SimplePropertyDef> = {},
> extends ObserveAggregationBaseOptions<T, A, RDPs> {
  objectSet?: undefined;
}

/**
 * Options for observeAggregation with an ObjectSet (asynchronous).
 *
 * When objectSet is provided, the aggregation is performed on that ObjectSet
 * instead of the base type, enabling aggregation on pivoted or filtered sets.
 */
export interface ObserveAggregationOptionsWithObjectSet<
  T extends ObjectOrInterfaceDefinition,
  A extends AggregateOpts<T>,
  RDPs extends Record<string, SimplePropertyDef> = {},
> extends ObserveAggregationBaseOptions<T, A, RDPs> {
  objectSet: ObjectSet<T>;
}

export interface ObserveAggregationArgs<
  T extends ObjectOrInterfaceDefinition,
  A extends AggregateOpts<T>,
> {
  result: AggregationsResults<T, A> | undefined;
  status: Status;
  lastUpdated: number;
  error?: Error;
}

/** @beta */
export interface ObserveAgentSessionStateOptions extends ObserveOptions {
  /**
   * The delay in milliseconds between reads.
   *
   * Defaults to 2 seconds.
   */
  pollIntervalMs?: number;
}

/** @beta */
export type AgentSessionFromDef<D extends AgentDefinition<unknown>> = Awaited<
  ReturnType<AgentSignatureFromDef<D>["experimental_getSession"]>
>;

/** @beta */
export interface ObserveAgentSessionStateCallbackArgs<
  D extends AgentDefinition<unknown>,
> {
  result:
    | Awaited<ReturnType<AgentSessionFromDef<D>["experimental_getState"]>>
    | undefined;
  status: Status;
  lastUpdated: number;
  error?: Error;
}

export interface ObserveFunctionOptions extends CommonObserveOptions {
  /**
   * Object types this function depends on.
   * When actions modify these types, the function will refetch.
   */
  dependsOn?: Array<ObjectTypeDefinition | string>;

  /**
   * Specific object instances or ObjectSets this function depends on.
   * When these objects change, the function will refetch.
   *
   * For ObjectSets, the object type is extracted asynchronously and added
   * to the dependency list. Changes to any object of that type will trigger
   * a refetch.
   */
  dependsOnObjects?: Array<
    Osdk.Instance<ObjectTypeDefinition> | ObjectSet<ObjectTypeDefinition>
  >;
}

export interface ObserveFunctionCallbackArgs<
  Q extends QueryDefinition<unknown>,
> {
  result: QueryReturnType<CompileTimeMetadata<Q>["output"]> | undefined;
  status: Status;
  lastUpdated: number;
  error?: Error;
}

/**
 * User facing callback args for `observeLink`
 */
export interface ObserveLinkCallbackArgs<
  T extends ObjectOrInterfaceDefinition,
> {
  resolvedList: Osdk.Instance<T, "$allBaseProperties">[] | undefined;
  linkedObjectsBySourcePrimaryKey: ReadonlyMap<
    string | number,
    ReadonlyArray<Osdk.Instance<T, "$allBaseProperties">>
  >;
  isOptimistic: boolean;
  lastUpdated: number;
  fetchMore: () => Promise<void>;
  hasMore: boolean;
  status: Status;
  /** Last fetch error, retained during a retry until a fetch succeeds. */
  error?: Error;
  totalCount?: string;
}

/**
 * Public interface for reactive data management with automatic updates.
 *
 * The ObservableClient provides a reactive data layer with:
 * - Real-time object and collection observation
 * - Automatic cache updates when data changes
 * - Optimistic updates for immediate UI feedback
 * - Pagination support for large collections
 * - Link traversal for relationship navigation
 */
export interface ObservableClient extends ObserveLinks {
  /**
   * Observe a single object or interface instance with automatic updates when it changes.
   *
   * @param apiName - The object type or interface definition, or its API name
   * @param pk - The object's primary key
   * @param options - Observation options including deduplication interval
   * @param subFn - Observer that receives object state updates
   * @returns Subscription that can be unsubscribed to stop updates
   *
   * The observer will receive:
   * - Initial loading state if data not cached
   * - Loaded state with the object data
   * - Updates when the object changes
   * - Error state if fetch fails
   */
  observeObject<T extends ObjectOrInterfaceDefinition>(
    apiName: T["apiName"] | T,
    pk: PrimaryKeyType<T>,
    options: ObserveOptions & Omit<ObserveObjectOptions<T>, "apiName" | "pk">,
    subFn: Observer<ObserveObjectCallbackArgs<T>>,
  ): Unsubscribable;

  /**
   * Observe a filtered and sorted collection of objects.
   *
   * @param options - Filter, sort, and pagination options
   * @param subFn - Observer that receives collection state updates
   * @returns Subscription that can be unsubscribed to stop updates
   *
   * Supports:
   * - Filtering with where clauses
   * - Sorting with orderBy
   * - Pagination via fetchMore() in the payload
   * - Automatic updates when any matching object changes
   */
  observeList<
    T extends ObjectOrInterfaceDefinition,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options: ObserveListOptions<T, RDPs>,
    subFn: Observer<ObserveObjectsCallbackArgs<T, RDPs>>,
  ): Unsubscribable;

  /**
   * Observe an ObjectSet with automatic updates when matching objects change.
   *
   * @param baseObjectSet - The base ObjectSet to observe
   * @param options - Options for transforming and observing the ObjectSet
   * @param subFn - Observer that receives ObjectSet state updates
   * @returns Subscription that can be unsubscribed to stop updates
   *
   * Supports all ObjectSet operations:
   * - Filtering with where clauses
   * - Derived properties with withProperties
   * - Set operations (union, intersect, subtract)
   * - Link traversal with pivotTo
   * - Sorting and pagination
   */
  observeObjectSet<
    T extends ObjectOrInterfaceDefinition,
    RDPs extends Record<
      string,
      WirePropertyTypes | undefined | Array<WirePropertyTypes>
    > = {},
  >(
    baseObjectSet: ObjectSet<T>,
    options: ObserveObjectSetOptions<T, RDPs>,
    subFn: Observer<ObserveObjectSetArgs<T, RDPs>>,
  ): Unsubscribable;

  /**
   * @deprecated Use the async overload with `objectSet` parameter instead.
   * Pass `objectSet: client(YourType)` to get the base object set.
   */
  observeAggregation<
    T extends ObjectOrInterfaceDefinition,
    A extends AggregateOpts<T>,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options: ObserveAggregationOptions<T, A, RDPs>,
    subFn: Observer<ObserveAggregationArgs<T, A>>,
  ): Unsubscribable;

  /**
   * Observe an aggregation query on a custom ObjectSet with automatic updates.
   *
   * This overload accepts an ObjectSet parameter, enabling aggregation on pivoted,
   * filtered, or composed ObjectSets. Returns a Promise resolving to the subscription.
   *
   * @param options - Aggregation configuration including objectSet, where, aggregate spec
   * @param subFn - Observer that receives aggregation result updates
   * @returns Promise resolving to subscription that can be unsubscribed
   *
   * @example
   * ```typescript
   * const sub = await observableClient.observeAggregation(
   *   {
   *     type: Office,
   *     objectSet: $(Employee).pivotTo("primaryOffice"),
   *     aggregate: { $select: { $count: "unordered" } }
   *   },
   *   observer
   * );
   * ```
   */
  observeAggregation<
    T extends ObjectOrInterfaceDefinition,
    A extends AggregateOpts<T>,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    options: ObserveAggregationOptionsWithObjectSet<T, A, RDPs>,
    subFn: Observer<ObserveAggregationArgs<T, A>>,
  ): Promise<Unsubscribable>;

  /**
   * Observe an agent session.
   *
   * @param agentDef - Agent definition for the session.
   * @param session - Session ID or an existing session handle.
   * @param options - Observation options.
   * @param subFn - Observer that receives session state updates.
   * @returns Subscription that can be unsubscribed to stop updates
   * @beta
   */
  experimental_observeAgentSessionState<D extends AgentDefinition<unknown>>(
    agentDef: D,
    session: string | AgentSessionFromDef<D>,
    options: ObserveAgentSessionStateOptions,
    subFn: Observer<ObserveAgentSessionStateCallbackArgs<D>>,
  ): Unsubscribable;

  /**
   * Observe a function execution with automatic updates.
   *
   * @param queryDef - The QueryDefinition to execute
   * @param params - Parameters to pass to the function (undefined if no params)
   * @param options - Observation options including invalidation configuration
   * @param subFn - Observer that receives function result updates
   * @returns Subscription that can be unsubscribed to stop updates
   *
   * Supports:
   * - Automatic caching and deduplication
   * - Dependency-based invalidation (dependsOn object types)
   * - Instance-based invalidation (dependsOnObjects)
   * - Manual refetch via invalidateFunction()
   */
  observeFunction<Q extends QueryDefinition<unknown>>(
    queryDef: Q,
    params: Record<string, unknown> | undefined,
    options: ObserveFunctionOptions,
    subFn: Observer<ObserveFunctionCallbackArgs<Q>>,
  ): Unsubscribable;

  /**
   * Execute an action with optional optimistic updates.
   *
   * @param action - Action definition to execute
   * @param args - Arguments for the action
   * @param opts - Options including optimistic updates
   * @returns Promise that resolves to the action's edits and, when the action
   * returns a value, its `returnValue`. Batches never include a return value.
   *
   * When providing optimistic updates:
   * - Changes appear immediately in the UI
   * - Server request still happens in background
   * - On success, server data replaces optimistic data
   * - On failure, optimistic changes automatically roll back
   */
  applyAction: {
    <Q extends ActionDefinition<any>>(
      action: Q,
      args: Parameters<ActionSignatureFromDef<Q>["applyAction"]>[0],
      opts?: ObservableClient.ApplyActionOptions,
    ): Promise<ObservableClient.ApplyActionResult<Q>>;
    <Q extends ActionDefinition<any>>(
      action: Q,
      args:
        | Parameters<ActionSignatureFromDef<Q>["applyAction"]>[0]
        | Array<Parameters<ActionSignatureFromDef<Q>["applyAction"]>[0]>,
      opts?: ObservableClient.ApplyActionOptions,
    ): Promise<ActionEditResponse>;
  };

  /**
   * Validate action parameters without executing the action.
   *
   * @param action - Action definition to validate
   * @param args - Arguments to validate
   * @returns Promise with validation result
   *
   * Use this to:
   * - Pre-validate forms before submission
   * - Display warnings or errors in the UI
   * - Enable/disable action buttons based on validity
   */
  validateAction: <Q extends ActionDefinition<any>>(
    action: Q,
    args: Parameters<ActionSignatureFromDef<Q>["applyAction"]>[0],
  ) => Promise<ActionValidationResponse>;

  /**
   * Invalidates the entire cache, forcing all queries to refetch.
   * Use sparingly as this can cause significant network traffic.
   */
  invalidateAll(): Promise<void>;

  /**
   * Invalidates specific objects in the cache.
   *
   * Interface instances invalidate their backing concrete object.
   * @param objects - Single object or array of objects to invalidate
   */
  invalidateObjects(
    objects:
      | Osdk.Instance<ObjectOrInterfaceDefinition>
      | ReadonlyArray<Osdk.Instance<ObjectOrInterfaceDefinition>>,
  ): Promise<void>;

  /**
   * Invalidates all cached data for a specific object type.
   * This includes:
   * - All objects of the specified type
   * - All lists containing objects of this type
   * - All links where the source is of this type
   *
   * @param type - Object type definition, or an API name that refreshes both
   * the object type and the interface with that name
   * @returns Promise that resolves when invalidation is complete
   * @deprecated Use invalidateObjectOrInterfaceType instead.
   */
  invalidateObjectType<T extends ObjectTypeDefinition>(
    type: T | T["apiName"],
  ): Promise<void>;

  /**
   * Invalidates cached queries that depend on an object or interface type.
   *
   * @param objectOrInterfaceDef - Object or interface type definition
   */
  invalidateObjectOrInterfaceType(
    objectOrInterfaceDef: ObjectOrInterfaceDefinition,
  ): Promise<void>;

  /**
   * Invalidate agent sessions.
   * @beta
   */
  experimental_invalidateAgentSession(
    agent: AgentDefinition<unknown>,
    sessionId: string,
  ): Promise<void>;

  /**
   * Invalidate function queries.
   * - If params undefined, invalidates ALL queries for this function
   * - If params provided, invalidates only the query with exact params match
   *
   * @param apiName - Function API name string or QueryDefinition
   * @param params - Optional params for exact match
   */
  invalidateFunction(
    apiName: string | QueryDefinition<unknown>,
    params?: Record<string, unknown>,
  ): Promise<void>;

  /**
   * Invalidate functions that depend on a specific object instance.
   *
   * @param apiName - Object type API name
   * @param primaryKey - Object primary key
   */
  invalidateFunctionsByObject(
    apiName: string,
    primaryKey: string | number,
  ): Promise<void>;

  getCacheSnapshot(): Promise<CacheSnapshot>;

  canonicalizeWhereClause: <
    T extends ObjectOrInterfaceDefinition,
    RDPs extends Record<string, SimplePropertyDef> = {},
  >(
    where: WhereClause<T, RDPs>,
  ) => Canonical<WhereClause<T, RDPs>>;

  canonicalizeOptions: <OS, T extends CanonicalizeOptionsInput<OS>>(
    options: T,
  ) => CanonicalizedOptions<T>;

  observeMediaMetadata(
    coords: MediaPropertyLocation,
    options: MediaMetadataObserveOptions,
    observer: Observer<MediaMetadataPayload>,
  ): Unsubscribable;

  /** Returns the underlying client used by the store. */
  getClient(): Client;

  /** Adds a request user agent until the returned cleanup function is called. */
  registerUserAgent(agent: string): () => void;
}

export interface CanonicalizeOptionsInput<OS = ObjectSet<any, any>> {
  where?: object;
  withProperties?: object;
  orderBy?: Record<string, "asc" | "desc" | undefined>;
  aggregate?: object;
  intersectWith?: Array<{ where: object }>;
  union?: ReadonlyArray<OS>;
  intersect?: ReadonlyArray<OS>;
  subtract?: ReadonlyArray<OS>;
  $select?: ReadonlyArray<string>;
}

export type CanonicalizedOptions<T extends CanonicalizeOptionsInput<any>> = {
  [K in keyof T]: T[K];
};

export interface ObservableClientOptions {
  /**
   * Dev-only behaviors of the observable client. These options have no effect
   * in production builds, where the relevant code is stripped at build time.
   */
  devMode?: {
    /**
     * Artificial delay, in milliseconds, applied to single action results in
     * dev mode so optimistic updates are visible before the server response
     * lands. Only applied when an optimistic update is provided to the action.
     * Set to 0 to disable. Defaults to 1000.
     */
    actionDelayMs?: number;

    /**
     * Log level for the observable client in dev mode. The client's loggers
     * default to `"error"`, which hides the `debug`-level tracing the observable
     * layer emits; set this to `"debug"` (or lower) to surface that tracing.
     * Inherited by every child logger the observable client creates.
     */
    logLevel?: ObservableClientLogLevel;

    /**
     * Verbose cache-internals logging in dev mode, off by default. These logs
     * are written with `console` directly and are stripped from production
     * builds.
     */
    debug?: {
      /**
       * Logs cache-entry reference-count lifecycle: creation, live counts,
       * time-to-live countdown, cleanup, and finalization. Also shortens the
       * retention window so cleanup is observable sooner.
       */
      refCounts?: boolean;

      /**
       * Logs cache-key canonicalization lookups, reporting whether each looked
       * up key already existed in the trie.
       */
      cacheKeys?: boolean;
    };
  };
}

/**
 * Log levels accepted by {@link ObservableClientOptions.devMode}'s `logLevel`,
 * ordered from most to least verbose.
 */
export type ObservableClientLogLevel =
  | "trace"
  | "debug"
  | "info"
  | "warn"
  | "error"
  | "fatal";

export function createObservableClient(
  client: Client,
  extraUserAgents?: () => string[],
  options?: ObservableClientOptions,
): ObservableClient {
  const userAgents = new Map<symbol, string>();
  // First we need a modified client that adds an extra header so we know its
  // an observable client
  const tweakedClient = createClientFromContext({
    ...client[additionalContext],

    fetch: createFetchHeaderMutator(
      client[additionalContext].fetch,
      (headers) => {
        headers.set(
          "Fetch-User-Agent",
          [
            headers.get("Fetch-User-Agent"),
            OBSERVABLE_USER_AGENT,
            ...(extraUserAgents?.() ?? []),
            ...new Set(userAgents.values()),
          ]
            .filter((x) => x && x?.length > 0)
            .join(" "),
        );
        return headers;
      },
    ),
  });

  // Then we use that client instead. Because the `client` does not hold
  // any real state, this whole thing works.
  return new ObservableClientImpl(
    new Store(tweakedClient, options),
    userAgents,
  );
}

export interface Unsubscribable {
  unsubscribe: () => void;
}
