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

import type {
  ActionDefinition,
  FetchPageArgs,
  InterfaceDefinition,
  LinkTypeApiNamesFor,
  Logger,
  Media,
  NullabilityAdherence,
  ObjectOrInterfaceDefinition,
  ObjectSet,
  ObjectSetSubscription,
  ObjectTypeDefinition,
  Osdk,
  OsdkBase,
  PrimaryKeyType,
  PropertyKeys,
  QueryDefinition,
  SelectArg,
} from "@osdk/api";
import type {
  AgentDefinition,
  Experiment,
  ExperimentFns,
  GetEditsHistoryOptions,
  LinkSubscription,
  MediaTransformation,
  MinimalObjectSet,
  TransformOptions,
} from "@osdk/api/unstable";
import {
  __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction,
  __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchOneByRid,
  __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchPageByRid,
  __EXPERIMENTAL__NOT_SUPPORTED_YET__getBulkLinks,
  __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory,
  __EXPERIMENTAL__NOT_SUPPORTED_YET__linkSubscriptions,
  __EXPERIMENTAL__NOT_SUPPORTED_YET__subscribeToNoTypeObjectSet,
  transformAndWait,
} from "@osdk/api/unstable";
import type { ObjectSet as WireObjectSet } from "@osdk/foundry.ontologies";
import { symbolClientContext as oldSymbolClientContext } from "@osdk/shared.client";

import type { ActionSignatureFromDef } from "./actions/applyAction.js";
import { applyAction } from "./actions/applyAction.js";
import { createAgentSession } from "./agents/createAgentSession.js";
import { getAgentSession } from "./agents/getAgentSession.js";
import type { AgentSignatureFromDef } from "./agents/types.js";
import { additionalContext, type Client } from "./Client.js";
import { createMinimalClient } from "./createMinimalClient.js";
import { fetchMetadataInternal } from "./fetchMetadata.js";
import { makeMediaTransformation } from "./internal/conversions/makeMediaTransformation.js";
import { MinimalLogger } from "./logger/MinimalLogger.js";
import type { MinimalClient } from "./MinimalClientContext.js";
import { fetchPage, fetchStaticRidPage } from "./object/fetchPage.js";
import { fetchSingle } from "./object/fetchSingle.js";
import { createObjectSet } from "./objectSet/createObjectSet.js";
import type { ObjectSetFactory } from "./objectSet/ObjectSetFactory.js";
import { ObjectSetListenerWebsocket } from "./objectSet/ObjectSetListenerWebsocket.js";
import { applyQuery } from "./queries/applyQuery.js";
import type { QuerySignatureFromDef } from "./queries/types.js";
import type { CreateSubscriptionConnectionFn } from "./SubscriptionConnection.js";
import { resolveBranch } from "./util/resolveBranch.js";

// We import it this way to keep compatible with CJS. If we referenced the
// value of `symbolClientContext` directly, then we would have to a dynamic import
// in `createClientInternal` which would make it async and a break.
// Since this is just a string in `@osdk/shared.client2` instead of a symbol,
// we can safely perform this trick.
type newSymbolClientContext =
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports
  typeof import("@osdk/shared.client2").symbolClientContext;

class ActionInvoker<
  Q extends ActionDefinition<any>,
> implements ActionSignatureFromDef<Q> {
  constructor(clientCtx: MinimalClient, actionDef: ActionDefinition<any>) {
    // We type the property as a generic function as binding `applyAction`
    // doesn't return a type thats all that useful anyway
    // The implements covers us for the most part here as this exact type doesn't
    // escape this file
    this.applyAction = applyAction.bind(undefined, clientCtx, actionDef);
    this.batchApplyAction = applyAction.bind(undefined, clientCtx, actionDef);
  }

  applyAction: (...args: any[]) => any;
  batchApplyAction: (...args: any[]) => any;
}

class QueryInvoker<
  Q extends QueryDefinition<any>,
> implements QuerySignatureFromDef<Q> {
  constructor(clientCtx: MinimalClient, queryDef: QueryDefinition<any>) {
    this.executeFunction = applyQuery.bind(undefined, clientCtx, queryDef);
  }

  executeFunction: (...args: any[]) => any;
}

class AgentClient<
  D extends AgentDefinition<unknown>,
> implements AgentSignatureFromDef<D> {
  constructor(clientCtx: MinimalClient, agentDef: AgentDefinition<unknown>) {
    this.experimental_getSession = getAgentSession.bind(
      undefined,
      clientCtx,
      agentDef,
    );
    this.experimental_createSession = createAgentSession.bind(
      undefined,
      clientCtx,
      agentDef,
    );
  }

  experimental_getSession: AgentSignatureFromDef<D>["experimental_getSession"];

  experimental_createSession: (...args: any[]) => any;
}

/** @internal */
export function createClientInternal(
  objectSetFactory: ObjectSetFactory<any, any>,
  transactionRid: string | undefined,
  flushEdits: (() => Promise<void>) | undefined,
  scenarioRid: string | undefined,
  subscribeConnectionFn: CreateSubscriptionConnectionFn | undefined,
  baseUrl: string,
  ontologyRid: string | Promise<string>,
  tokenProvider: () => Promise<string>,
  options:
    | {
        logger?: Logger;
        UNSTABLE_DO_NOT_USE_BRANCH?: string | null;
        headers?: Record<string, string>;
      }
    | undefined = undefined,
  fetchFn: typeof globalThis.fetch = fetch,
): Client {
  if (typeof ontologyRid === "string") {
    if (!ontologyRid.startsWith("ri.")) {
      throw new Error("Invalid ontology RID");
    }
  } else {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    ontologyRid.then((ontologyRid) => {
      if (!ontologyRid.startsWith("ri.")) {
        // FIXME this promise is not await so this just shows up as an unhandled promise rejection
        throw new Error("Invalid ontology RID");
      }
    });
  }

  const clientCtx: MinimalClient = createMinimalClient(
    { ontologyRid },
    baseUrl,
    tokenProvider,
    {
      ...options,
      logger: options?.logger ?? new MinimalLogger(),
      transactionId: transactionRid,
      flushEdits,
      scenarioRid,
      branch: resolveBranch(options?.UNSTABLE_DO_NOT_USE_BRANCH),
      createSubscriptionConnection: subscribeConnectionFn,
    },
    fetchFn,
    objectSetFactory,
  );

  return createClientFromContext(clientCtx);
}

/**
 * @internal
 */
export function createClientFromContext(clientCtx: MinimalClient) {
  function clientFn<
    T extends
      | ObjectOrInterfaceDefinition
      | ActionDefinition<any>
      | QueryDefinition<any>
      | AgentDefinition<unknown>
      | Experiment<"2.0.8">
      | Experiment<"2.1.0">
      | Experiment<"2.59.0">
      | Experiment<"2.8.0">
      | Experiment<"2.19.0">
      | Experiment<"2.107.0">,
  >(
    o: T,
  ): T extends ObjectTypeDefinition
    ? ObjectSet<T>
    : T extends InterfaceDefinition
      ? MinimalObjectSet<T>
      : T extends ActionDefinition<any>
        ? ActionSignatureFromDef<T>
        : T extends QueryDefinition<any>
          ? QuerySignatureFromDef<T>
          : T extends AgentDefinition<unknown>
            ? AgentSignatureFromDef<T>
            : T extends
                  | Experiment<"2.0.8">
                  | Experiment<"2.1.0">
                  | Experiment<"2.59.0">
                  | Experiment<"2.8.0">
                  | Experiment<"2.19.0">
                  | Experiment<"2.107.0">
              ? { invoke: ExperimentFns<T> }
              : never {
    if (o.type === "object" || o.type === "interface") {
      return clientCtx.objectSetFactory(o, clientCtx) as any;
    } else if (o.type === "action") {
      return new ActionInvoker(clientCtx, o) as T extends ActionDefinition<any>
        ? // first `as` to the action definition for our "real" typecheck
          ActionSignatureFromDef<T>
        : never as any; // then as any for dealing with the conditional return value
    } else if (o.type === "query") {
      return new QueryInvoker(clientCtx, o) as T extends QueryDefinition<any>
        ? QuerySignatureFromDef<T>
        : never as any;
    } else if (o.type === "agent") {
      return new AgentClient(clientCtx, o) as T extends AgentDefinition<unknown>
        ? AgentSignatureFromDef<T>
        : never as any;
    } else if (o.type === "experiment") {
      switch (o.name) {
        case __EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction.name:
          return {
            async *executeStreamingFunction(
              query: QueryDefinition<any>,
              params?: Record<string, any>,
            ) {
              const { applyStreamingQuery } =
                await import("./queries/applyStreamingQuery.js");
              yield* applyStreamingQuery(clientCtx, query, params);
            },
          } as any;
        case __EXPERIMENTAL__NOT_SUPPORTED_YET__getBulkLinks.name:
          return {
            async *getBulkLinks(
              objs: Array<OsdkBase<any>>,
              linkTypes: string[],
            ) {
              const { createBulkLinksAsyncIterFactory } =
                await import("./__unstable/createBulkLinksAsyncIterFactory.js");
              yield* createBulkLinksAsyncIterFactory(clientCtx)(
                objs,
                linkTypes,
              );
            },
          } as any;
        case __EXPERIMENTAL__NOT_SUPPORTED_YET__linkSubscriptions.name:
          return {
            subscribeToLinks: (
              objectType: ObjectTypeDefinition,
              args: LinkSubscription.Args<
                ObjectTypeDefinition,
                LinkTypeApiNamesFor<ObjectTypeDefinition>
              >,
            ) => {
              const pendingSubscription =
                import("./objectSet/LinkSubscriptionWebsocket.js").then(
                  ({ LinkSubscriptionWebsocket }) =>
                    LinkSubscriptionWebsocket.getInstance(clientCtx).subscribe(
                      objectType,
                      args,
                    ),
                );
              return {
                unsubscribe: async () => (await pendingSubscription)(),
              };
            },
          } as any;
        case __EXPERIMENTAL__NOT_SUPPORTED_YET__getEditsHistory.name:
          return {
            getEditsHistory: async (
              objectType: ObjectTypeDefinition,
              primaryKey: PrimaryKeyType<ObjectTypeDefinition>,
              options?: GetEditsHistoryOptions,
            ) => {
              const { getEditsHistory } =
                await import("./object/getEditsHistory.js");
              return getEditsHistory(
                clientCtx,
                objectType,
                primaryKey,
                options,
              );
            },
          } as any;
        case __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchOneByRid.name:
          return {
            fetchOneByRid: async <
              Q extends ObjectOrInterfaceDefinition,
              const L extends PropertyKeys<Q>,
              const R extends boolean,
              const S extends false | "throw" = NullabilityAdherence.Default,
            >(
              objectType: Q,
              rid: string,
              options: SelectArg<Q, L, R, S>,
            ) => {
              return (await fetchSingle(
                clientCtx,
                objectType,
                options,
                createWithRid([rid]),
              )) as Osdk<Q>;
            },
          } as any;
        case __EXPERIMENTAL__NOT_SUPPORTED_YET__fetchPageByRid.name:
          return {
            fetchPageByRid: async <
              Q extends ObjectOrInterfaceDefinition,
              const L extends PropertyKeys<Q>,
              const R extends boolean,
              const S extends false | "throw" = NullabilityAdherence.Default,
              const T extends boolean = false,
              const PROPERTY_SECURITIES extends boolean = false,
            >(
              objectOrInterfaceType: Q,
              rids: string[],
              options: FetchPageArgs<
                Q,
                L,
                R,
                any,
                S,
                T,
                never,
                {},
                PROPERTY_SECURITIES
              > = {},
            ) => {
              return await fetchPage(
                clientCtx,
                objectOrInterfaceType,
                options,
                createWithRid(rids),
              );
            },
            fetchPageByRidNoType: async <
              const R extends boolean,
              const S extends NullabilityAdherence,
              const T extends boolean,
              const PROPERTY_SECURITIES extends boolean = false,
            >(
              rids: readonly string[],
              options?: FetchPageArgs<
                ObjectOrInterfaceDefinition,
                any,
                R,
                any,
                S,
                T,
                never,
                {},
                PROPERTY_SECURITIES
              >,
            ) => {
              return await fetchStaticRidPage(clientCtx, rids, options ?? {});
            },
          } as any;

        case __EXPERIMENTAL__NOT_SUPPORTED_YET__subscribeToNoTypeObjectSet.name:
          return {
            subscribeToNoTypeObjectSet: <R extends boolean = false>(
              rid: string,
              listener: ObjectSetSubscription.Listener<
                ObjectOrInterfaceDefinition,
                never,
                R
              >,
              opts?: { includeRid?: R },
            ) => {
              const unsubscribe = ObjectSetListenerWebsocket.getInstance(
                clientCtx,
              ).subscribeWithoutType(
                { type: "reference", reference: rid },
                listener as ObjectSetSubscription.Listener<
                  ObjectOrInterfaceDefinition,
                  never
                >,
                opts?.includeRid ?? false,
              );
              return { unsubscribe };
            },
          } as any;

        case transformAndWait.name:
          return {
            transformAndWait: async (args: {
              media: Media;
              transformation: MediaTransformation;
              options?: TransformOptions;
            }) => {
              const { transformAndWaitInternal } =
                await import("./util/transformAndWaitInternal.js");
              const { mediaSetRid, mediaItemRid, token } =
                args.media.getMediaReference().reference.mediaSetViewItem;
              return transformAndWaitInternal(
                clientCtx,
                mediaSetRid,
                mediaItemRid,
                makeMediaTransformation(args.transformation),
                token,
                args.options,
              );
            },
          } as any;
      }

      throw new Error("not implemented");
    } else {
      throw new Error("not implemented");
    }
  }

  const fetchMetadata = fetchMetadataInternal.bind(undefined, clientCtx);

  const symbolClientContext: newSymbolClientContext = "__osdkClientContext";

  const client: Client = Object.defineProperties<Client>(clientFn as Client, {
    [oldSymbolClientContext]: {
      value: clientCtx,
    },
    [symbolClientContext]: {
      value: clientCtx,
    },
    [additionalContext]: {
      value: clientCtx,
    },
    fetchMetadata: {
      value: fetchMetadata,
    },
  } satisfies Record<keyof Client, PropertyDescriptor>);

  return client;
}

/**
 * Creates a {@link Client} for interacting with a Foundry Ontology. This is the primary entry point for
 * the OSDK and is typically called once per application during setup. The returned client is then used
 * to load object sets, apply actions, and execute queries against the configured ontology.
 * @param baseUrl - The base URL of the Foundry stack (e.g. `"https://example.palantirfoundry.com"`).
 * @param ontologyRid - The ontology RID to scope the client to. May be provided directly or as a `Promise`
 *   that resolves to the RID. Typically the generated `$ontologyRid` export from your generated SDK is passed here.
 * @param tokenProvider - A function returning a `Promise` that resolves to a bearer token used to authenticate
 *   requests. Typically the OAuth client returned by `createPublicOauthClient` or `createConfidentialOauthClient`
 *   from `@osdk/oauth`, which handles caching and refresh; you can also provide a custom function if you
 *   manage tokens yourself.
 * @param options - Optional client configuration: a custom `logger`, an experimental `UNSTABLE_DO_NOT_USE_BRANCH`
 *   for branch-aware requests, and additional `headers` to include on every request.
 *
 *   The client is branch-aware without configuration. If `UNSTABLE_DO_NOT_USE_BRANCH` is not supplied, the
 *   branch is read from the `foundryBranchRid` query parameter in `window.location`, then from the meta tag
 *   injected by build tooling. Objects, actions, and queries then read and write on that branch. An explicitly
 *   supplied branch always takes precedence, and `null` pins the client to the default branch.
 * @param fetchFn - An optional `fetch` implementation to use for all requests. Defaults to the global `fetch`.
 * @example
 * ```ts
 * import { createClient, type Client } from "@osdk/client";
 * import { createPublicOauthClient } from "@osdk/oauth";
 * import { $ontologyRid } from "./generatedNoCheck/index.js";
 *
 * const auth = createPublicOauthClient(
 *   "<your-client-id>",
 *   "https://example.palantirfoundry.com",
 *   `${window.location.origin}/auth/callback`,
 * );
 *
 * export const client: Client = createClient(
 *   "https://example.palantirfoundry.com",
 *   $ontologyRid,
 *   auth,
 * );
 * ```
 * @returns a {@link Client} configured to talk to the given Foundry stack and ontology
 */
export const createClient: (
  baseUrl: string,
  ontologyRid: string | Promise<string>,
  tokenProvider: () => Promise<string>,
  options?:
    | {
        logger?: Logger;
        /**
         * The Foundry branch to scope every request to.
         *
         * When omitted (or `undefined`), the branch is read from the
         * `foundryBranchRid` query parameter in the current window's URL,
         * falling back to the meta tag injected by OSDK build tooling when
         * the parameter is missing or blank. The branch is resolved when the
         * client is created. Pass `null` to ignore both sources and use the
         * default branch. Non-browser environments only use the explicit branch.
         *
         * @beta This is an experimental feature subject to change
         */
        UNSTABLE_DO_NOT_USE_BRANCH?: string | null;
        headers?: Record<string, string>;
      }
    | undefined,
  fetchFn?: typeof fetch | undefined,
) => Client = createClientInternal.bind(
  undefined,
  createObjectSet,
  undefined,
  undefined,
  undefined,
  undefined,
);

export const createClientWithTransaction: (
  transactionId: string,
  flushEdits: () => Promise<void>,
  ...args: Parameters<typeof createClient>
) => Client = (transactionRid, flushEdits, ...args) =>
  createClientInternal(
    createObjectSet,
    transactionRid,
    flushEdits,
    undefined,
    undefined,
    ...args,
  ) as Client;

/**
 * Creates a {@link Client} whose `objectSet.subscribe()` calls are routed through a caller-supplied
 * connection factory instead of the default `WebSocket`. This lets an embedder (e.g. an embedded
 * backend) supply an alternate transport that speaks the same `StreamMessage` wire protocol — the
 * OSDK subscription machinery (wire→OSDK conversion, multiplexing, reconnection, heartbeats) is
 * unchanged; only the underlying connection is swapped.
 *
 * @param createSubscriptionConnection - A zero-arg factory returning a {@link SubscriptionConnection}
 *   (or a promise of one), used for every subscription connection.
 * @param args - The remaining {@link createClient} arguments (`baseUrl`, `ontologyRid`,
 *   `tokenProvider`, `options`, `fetchFn`).
 */
export const createClientWithSubscriptionConnection: (
  createSubscriptionConnection: CreateSubscriptionConnectionFn,
  ...args: Parameters<typeof createClient>
) => Client = (createSubscriptionConnection, ...args) =>
  createClientInternal(
    createObjectSet,
    undefined,
    undefined,
    undefined,
    createSubscriptionConnection,
    ...args,
  ) as Client;

function createWithRid(rids: string[]) {
  const withRid: WireObjectSet = {
    type: "static",
    objects: rids,
  };

  return withRid;
}
