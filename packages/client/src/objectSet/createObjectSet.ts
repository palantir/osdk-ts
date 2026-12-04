/*
 * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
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
  AsyncIterArgs,
  Augments,
  FetchPageResult,
  InterfaceDefinition,
  LinkedType,
  LinkNames,
  LinkTypeApiNamesFor,
  MinimalDirectedObjectLinkInstance,
  NullabilityAdherence,
  ObjectOrInterfaceDefinition,
  ObjectSet,
  ObjectSetArgs,
  ObjectSetSubscription,
  ObjectTypeDefinition,
  Osdk,
  PrimaryKeyType,
  PropertyKeys,
  Result,
  SelectArg,
  SingleOsdkResult,
} from "@osdk/api";
import type { MinimalObjectSet } from "@osdk/api/unstable";
import type {
  DerivedPropertyDefinition,
  ObjectSet as WireObjectSet,
  PropertyApiName,
} from "@osdk/foundry.ontologies";
import invariant from "tiny-invariant";

import { createWithPropertiesObjectSet } from "../derivedProperties/createWithPropertiesObjectSet.js";
import { modernToLegacyWhereClause } from "../internal/conversions/modernToLegacyWhereClause.js";
import type { MinimalClient } from "../MinimalClientContext.js";
import { aggregate } from "../object/aggregate.js";
import { createClientCache } from "../object/Cache.js";
import {
  fetchPageInternal,
  fetchPageWithErrorsInternal,
} from "../object/fetchPage.js";
import { fetchSingle, fetchSingleWithErrors } from "../object/fetchSingle.js";
import { extractObjectOrInterfaceType } from "../util/extractObjectOrInterfaceType.js";
import { resolveBaseObjectSetType } from "../util/objectSetUtils.js";
import { isWireObjectSet } from "../util/WireObjectSet.js";
import { fetchLinksPage } from "./fetchLinksPage.js";

const a: WireObjectSet = {
  type: "interfaceLinkSearchAround",
  interfaceLink: "lead",
  objectSet: {
    type: "asType",
    entityType: "Person",
    objectSet: {
      type: "filter",
      objectSet: { type: "base", objectType: "Employee" },
      where: {
        type: "eq",
        field: "employeeNumber",
        value: "657495107",
      },
    },
  },
};
function isObjectTypeDefinition(
  def: ObjectOrInterfaceDefinition,
): def is ObjectTypeDefinition {
  return def.type === "object";
}

export function isObjectSet(
  o: unknown,
): o is ObjectSet<ObjectOrInterfaceDefinition> {
  return (
    o != null &&
    typeof o === "object" &&
    isWireObjectSet(objectSetDefinitions.get(o))
  );
}

export function getWireObjectSet(
  objectSet: ObjectSet<any> | MinimalObjectSet<any>,
): WireObjectSet {
  return objectSetDefinitions.get(objectSet)!;
}

/** @internal exported for internal use only */
export const objectSetDefinitions = new WeakMap<any, WireObjectSet>();

/** @internal */
export function createObjectSet<Q extends ObjectOrInterfaceDefinition>(
  objectType: Q,
  clientCtx: MinimalClient,
  objectSet: WireObjectSet = resolveBaseObjectSetType(objectType),
): ObjectSet<Q> {
  // `aggregate<Q, any>` is an instantiation expression; binding it inline as
  // `(aggregate<Q, any>).bind(...)` is valid TS but trips oxfmt's parser, so the
  // instantiation is hoisted to a local (behavior-identical).
  const aggregateForObjectSet = aggregate<Q, any>;
  const base: ObjectSet<Q> = {
    aggregate: aggregateForObjectSet.bind(
      globalThis,
      clientCtx,
      objectType,
      objectSet,
    ) as ObjectSet<Q>["aggregate"],

    fetchPage: fetchPageInternal.bind(
      globalThis,
      clientCtx,
      objectType,
      objectSet,
    ) as ObjectSet<Q>["fetchPage"],

    fetchPageWithErrors: fetchPageWithErrorsInternal.bind(
      globalThis,
      clientCtx,
      objectType,
      objectSet,
    ) as ObjectSet<Q>["fetchPageWithErrors"],

    where: (clause) => {
      return clientCtx.objectSetFactory(objectType, clientCtx, {
        type: "filter",
        objectSet,
        where: modernToLegacyWhereClause(clause, objectType),
      });
    },

    pivotTo<L extends LinkNames<Q>>(type: L): ObjectSet<LinkedType<Q, L>> {
      return createSearchAround(type)();
    },

    union: (...objectSets) => {
      return clientCtx.objectSetFactory(objectType, clientCtx, {
        type: "union",
        objectSets: [
          objectSet,
          ...objectSets.map((os) => objectSetDefinitions.get(os)!),
        ],
      });
    },

    intersect: (...objectSets) => {
      return clientCtx.objectSetFactory(objectType, clientCtx, {
        type: "intersect",
        objectSets: [
          objectSet,
          ...objectSets.map((os) => objectSetDefinitions.get(os)!),
        ],
      });
    },

    subtract: (...objectSets) => {
      return clientCtx.objectSetFactory(objectType, clientCtx, {
        type: "subtract",
        objectSets: [
          objectSet,
          ...objectSets.map((os) => objectSetDefinitions.get(os)!),
        ],
      });
    },

    nearestNeighbors: (query, numNeighbors, property) => {
      const nearestNeighborsQuery = isTextQuery(query)
        ? { type: "text" as const, value: query }
        : { type: "vector" as const, value: query };
      return clientCtx.objectSetFactory(objectType, clientCtx, {
        type: "nearestNeighbors",
        objectSet,
        propertyIdentifier: {
          type: "property",
          apiName: property as PropertyApiName,
        },
        numNeighbors,
        query: nearestNeighborsQuery,
      }) as ObjectSet<Q>;
    },

    async *asyncIter<
      L extends PropertyKeys<Q>,
      R extends boolean,
      const A extends Augments,
      S extends NullabilityAdherence = NullabilityAdherence.Default,
      T extends boolean = false,
      ORDER_BY_OPTIONS extends ObjectSetArgs.OrderByOptions<L> = never,
    >(
      args?: AsyncIterArgs<Q, L, R, A, S, T, never, ORDER_BY_OPTIONS>,
    ): AsyncIterableIterator<
      SingleOsdkResult<Q, L, R, S, {}, T, ORDER_BY_OPTIONS>
    > {
      let $nextPageToken: string | undefined;
      do {
        const result: FetchPageResult<Q, L, R, S, T, ORDER_BY_OPTIONS> =
          await fetchPageInternal(clientCtx, objectType, objectSet, {
            ...args,
            $pageSize: 10000,
            $nextPageToken,
            $snapshot: true,
          });
        $nextPageToken = result.nextPageToken;

        for (const obj of result.data) {
          yield obj as SingleOsdkResult<Q, L, R, S, {}, T, ORDER_BY_OPTIONS>;
        }
      } while ($nextPageToken != null);
    },

    fetchOne: (isObjectTypeDefinition(objectType)
      ? async <A extends SelectArg<Q>>(
          primaryKey: PrimaryKeyType<Q>,
          options: A,
        ) => {
          return (await fetchByPk(
            clientCtx,
            objectType,
            objectSet,
            primaryKey,
            (withPk) => fetchSingle(clientCtx, objectType, options, withPk),
          )) as Osdk<Q>;
        }
      : undefined) as ObjectSet<Q>["fetchOne"],

    fetchOneWithErrors: (isObjectTypeDefinition(objectType)
      ? async <A extends SelectArg<Q>>(
          primaryKey: Q extends ObjectTypeDefinition
            ? PrimaryKeyType<Q>
            : never,
          options: A,
        ) => {
          return (await fetchByPk(
            clientCtx,
            objectType,
            objectSet,
            primaryKey,
            (withPk) =>
              fetchSingleWithErrors(clientCtx, objectType, options, withPk),
          )) as Result<Osdk<Q>>;
        }
      : undefined) as ObjectSet<Q>["fetchOneWithErrors"],

    subscribe: (listener, opts) => {
      const pendingSubscribe = import("./ObjectSetListenerWebsocket.js").then(
        ({ ObjectSetListenerWebsocket }) =>
          ObjectSetListenerWebsocket.getInstance(clientCtx).subscribe(
            objectType,
            objectSet,
            listener as ObjectSetSubscription.Listener<Q, any>,
            opts?.properties,
            opts?.includeRid,
          ),
      );

      return { unsubscribe: async () => (await pendingSubscribe)() };
    },

    withProperties: (clause) => {
      const definitionMap = new Map<any, DerivedPropertyDefinition>();

      const derivedProperties: Record<string, DerivedPropertyDefinition> = {};
      for (const key of Object.keys(clause)) {
        const derivedPropertyDefinition = clause[key](
          createWithPropertiesObjectSet(
            objectType,
            { type: "methodInput" },
            definitionMap,
            true,
          ),
        );
        derivedProperties[key] = definitionMap.get(derivedPropertyDefinition)!;
      }

      return clientCtx.objectSetFactory(objectType, clientCtx, {
        type: "withProperties",
        derivedProperties,
        objectSet,
      });
    },

    narrowToType: (
      objectTypeDef: ObjectTypeDefinition | InterfaceDefinition,
    ) => {
      const existingMapping =
        clientCtx.narrowTypeInterfaceOrObjectMapping[objectTypeDef.apiName];
      invariant(
        !existingMapping || existingMapping === objectTypeDef.type,
        `${objectTypeDef.apiName} was previously used as an ${existingMapping}, but now used as a ${objectTypeDef.type}.`,
      );
      clientCtx.narrowTypeInterfaceOrObjectMapping[objectTypeDef.apiName] =
        objectTypeDef.type;

      return clientCtx.objectSetFactory(objectTypeDef, clientCtx, {
        type: "asType",
        objectSet,
        entityType: objectTypeDef.apiName,
      });
    },

    async *experimental_asyncIterLinks<
      LINK_TYPE_API_NAME extends LinkTypeApiNamesFor<Q>,
    >(
      links: LINK_TYPE_API_NAME[],
    ): AsyncIterableIterator<
      MinimalDirectedObjectLinkInstance<Q, LINK_TYPE_API_NAME>
    > {
      let $nextPageToken: string | undefined;
      do {
        const result = await fetchLinksPage(
          clientCtx,
          objectType,
          objectSet,
          links,
          $nextPageToken,
        );
        $nextPageToken = result.nextPageToken;

        for (const obj of result.data) {
          yield obj;
        }
      } while ($nextPageToken != null);
    },

    $objectSetInternals: {
      def: objectType,
    },
  };

  function createSearchAround<L extends LinkNames<Q>>(link: L) {
    return () => {
      return clientCtx.objectSetFactory(
        objectType,
        clientCtx,
        objectType.type === "object"
          ? {
              type: "searchAround",
              objectSet,
              link,
            }
          : {
              type: "interfaceLinkSearchAround",
              objectSet,
              interfaceLink: link,
            },
      );
    };
  }

  objectSetDefinitions.set(base, objectSet);

  // we are using a type assertion because the marker symbol defined in BaseObjectSet isn't actually used
  // at runtime.
  return base as ObjectSet<Q>;
}

/** Live primary key api names seen by `fetchByPk`, per client and object type. */
const livePrimaryKeyApiNames = createClientCache<string, string>();

/**
 * Loads the object with the given primary key through `fetchWithPk`.
 *
 * Generated object type definitions carry the primary key's api name, so the load can start without waiting for the
 * object metadata. The metadata then loads in parallel, and the result is used only if the live primary key api name
 * matches; otherwise the load is repeated with the live one, which later calls on the client then use. Without that
 * api name on the definition, when the object set resolves to another object type, or on a client that flushes edits,
 * the load waits for the metadata as before.
 */
async function fetchByPk<R>(
  clientCtx: MinimalClient,
  objectType: ObjectTypeDefinition,
  objectSet: WireObjectSet,
  primaryKey: PrimaryKeyType<ObjectTypeDefinition>,
  fetchWithPk: (withPk: WireObjectSet) => Promise<R>,
): Promise<R> {
  const resolved = await extractObjectOrInterfaceType(clientCtx, objectSet);
  const targetApiName =
    resolved?.type === "object" ? resolved.apiName : objectType.apiName;
  const objDefPromise =
    clientCtx.ontologyProvider.getObjectDefinition(targetApiName);
  const definedPkApiName =
    targetApiName === objectType.apiName
      ? objectType.primaryKeyApiName
      : undefined;

  // A client that flushes edits before each load waits for the metadata, so that a discarded load can't flush them.
  if (!definedPkApiName || clientCtx.flushEdits != null) {
    const { primaryKeyApiName } = await objDefPromise;
    return fetchWithPk(filterByPk(objectSet, primaryKeyApiName, primaryKey));
  }

  const expectedPkApiName =
    livePrimaryKeyApiNames.get(clientCtx, targetApiName) ?? definedPkApiName;
  const result = fetchWithPk(
    filterByPk(objectSet, expectedPkApiName, primaryKey),
  );
  // The result is awaited only after the metadata, and may be discarded; don't let its rejection go unhandled.
  result.catch(() => {});
  const { primaryKeyApiName } = await objDefPromise;
  livePrimaryKeyApiNames.set(clientCtx, targetApiName, primaryKeyApiName);
  if (primaryKeyApiName === expectedPkApiName) {
    return result;
  }
  return fetchWithPk(filterByPk(objectSet, primaryKeyApiName, primaryKey));
}

function filterByPk(
  objectSet: WireObjectSet,
  primaryKeyApiName: string,
  primaryKey: PrimaryKeyType<ObjectTypeDefinition>,
): WireObjectSet {
  return {
    type: "filter",
    objectSet,
    where: {
      type: "eq",
      field: primaryKeyApiName,
      value: primaryKey,
    },
  };
}

function isTextQuery(query: string | number[]): query is string {
  return typeof query === "string";
}
