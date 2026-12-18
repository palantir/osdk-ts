# @osdk/client

## 2.108.0

### Patch Changes

- @osdk/api@2.108.0
- @osdk/client.unstable@2.108.0
- @osdk/generator-converters@2.108.0

## 2.107.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/generator-converters@2.107.0
  - @osdk/shared.test@2.72.0
  - @osdk/client.unstable@2.107.0

## 2.106.0

### Patch Changes

- @osdk/api@2.106.0
- @osdk/client.unstable@2.106.0
- @osdk/generator-converters@2.106.0

## 2.105.0

### Minor Changes

- 9ba9a8a: Expose original fetch errors in list, link, and object set payloads. A failed collection fetch emits `status: "error"` with `error?: Error` through the observer's `next` callback, keeps previously loaded rows visible, and leaves the subscription open. A retry retains the error while loading and clears it when a fetch succeeds. The `error` callback remains for terminal observation failures.

  ### Migration: handle fetch errors in collection payloads

  Code that relied on `Observer.error` for a failed `observeList`, `observeObjectSet`, or `observeLinks` fetch should inspect the payload in `next` instead. The subscription can then receive later loading and loaded payloads without being recreated.

  Before:

  ```ts
  observableClient.observeList(
    { type: Employee },
    {
      next: ({ resolvedList }) => render(resolvedList),
      error: (error) => console.error(error),
      complete: () => {},
    },
  );
  ```

  After:

  ```ts
  observableClient.observeList(
    { type: Employee },
    {
      next: ({ status, error, resolvedList }) => {
        if (status === "error") {
          console.error(error);
          return;
        }
        if (status === "loaded") {
          render(resolvedList);
        }
      },
      error: (error) => console.error(error),
      complete: () => {},
    },
  );
  ```

  The `error` field is optional. `useOsdkObjects`, `useObjectSet`, and `useLinks` now expose the fetch error through their `error` result instead of a generic fallback. During a retry, `error` and `isLoading` can both be set; the error clears after a successful fetch.

- b19c572: Restore the `createScenario` and `EXPERIMENTAL_ScenarioClient` exports from `@osdk/client/unstable-do-not-use`, with `EXPERIMENTAL_ScenarioClient` as an alias for `ScenarioClient`.
- d0cfd63: Restore the `withScenario` export from `@osdk/client/unstable-do-not-use` for existing consumers.

### Patch Changes

- @osdk/api@2.105.0
- @osdk/client.unstable@2.105.0
- @osdk/generator-converters@2.105.0

## 2.104.0

### Minor Changes

- 31ec1e1: Resolve object type definitions for all distinct object types in a page concurrently when converting wire objects, instead of one metadata round trip per object type in series.

### Patch Changes

- @osdk/api@2.104.0
- @osdk/client.unstable@2.104.0
- @osdk/generator-converters@2.104.0

## 2.103.0

### Minor Changes

- 3beea92: Preserve property security metadata for interface properties implemented by structs, struct fields, and reduced values.

### Patch Changes

- Updated dependencies [bc0d766]
  - @osdk/shared.test@2.71.0
  - @osdk/api@2.103.0
  - @osdk/client.unstable@2.103.0
  - @osdk/generator-converters@2.103.0

## 2.102.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.
- a462957: Add `invalidateObjectOrInterfaceType`, which takes an object or interface definition, and deprecate `invalidateObjectType`. React refetch callbacks use the new API, and aggregations now refresh for interface dependencies, including when a fetch is already running.
- 714a219: Add experimental `EXPERIMENTAL__websocketLifecycleCbs` (`onOpen`, `onClose`, `onError`) to object set subscription listeners to observe the shared WebSocket opening, closing, and errors

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/generator-converters@2.102.0
  - @osdk/shared.test@2.70.0
  - @osdk/client.unstable@2.102.0

## 2.101.0

### Minor Changes

- 16bc4e9: Fix duplicate initial requests when subscribers observe the same object set with identical options.
- a9dc340: Support observable aggregations on interfaces, including supplied interface object sets in `useOsdkAggregation`. Refresh interface aggregations when an implementing object type is invalidated. Observed aggregations now report the underlying request error, and a distinct error when their invalidation dependencies cannot be resolved.

### Patch Changes

- Updated dependencies [2f42b53]
  - @osdk/client.unstable@2.101.0
  - @osdk/api@2.101.0
  - @osdk/generator-converters@2.101.0
  - @osdk/shared.test@2.69.0

## 2.100.0

### Minor Changes

- 6cdc4aa: Add support for fetching agent metadata with client.fetchMetadata.
- 7c1b423: Add experimental `experimental_observeAgentSessionState` and `useExperimentalAgentSessionState` APIs to subscribe to changes in agent sessions.
- 4ef3d69: Add agent schema metadata.

### Patch Changes

- Updated dependencies [4ef3d69]
  - @osdk/api@2.100.0
  - @osdk/generator-converters@2.100.0
  - @osdk/shared.test@2.68.0
  - @osdk/client.unstable@2.100.0

## 2.99.0

### Patch Changes

- @osdk/api@2.99.0
- @osdk/client.unstable@2.99.0
- @osdk/generator-converters@2.99.0

## 2.98.0

### Minor Changes

- 8e86eae: Add types for function-backed action return values: `ActionMetadata.returnType` (an `ActionDataTypeDefinition`), the `ActionResult` namespace, `ActionReturnValue`, and a `ReturnValue` type parameter on `ActionEditResponse` and `ActionReturnTypeForOptions` (defaults keep existing types unchanged). The action metadata converter now fills in `returnType` and throws a `GeneratorError` for return types the OSDK cannot represent; the SDK generator's metadata resolver reports them as errors. Generated actions with a return type now export a `ReturnType` and type `applyAction` as `ActionReturnTypeForOptions<OP, ReturnType>`, and `@osdk/client` re-exports `ActionResult` and `ActionReturnValue` for the generated code.
- 7123173: `applyAction` returns the value produced by a function-backed action as `{ returnValue }` (merged with edits when `$returnEdits` is set), and `ObservableClient.applyAction` types the `returnValue` of a single action. Return values are converted the same way as query results.
- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [e11de05]
  - @osdk/api@2.98.0
  - @osdk/generator-converters@2.98.0
  - @osdk/shared.test@2.67.0
  - @osdk/client.unstable@2.98.0

## 2.97.0

### Minor Changes

- 07d9262: Require ws 8.23.0 or newer to fix CVE-2026-140009.
- dbdad58: Restore the `withScenario` export from `@osdk/client/experimental` for existing consumers.

### Patch Changes

- @osdk/api@2.97.0
- @osdk/client.unstable@2.97.0
- @osdk/generator-converters@2.97.0

## 2.96.0

### Minor Changes

- 696bac6: Reuse the in-flight request when an observable query is refreshed from its loading callback.
- 730df0d: Fire `onSuccessfulSubscription` only on the initial subscribe response, not on every heartbeat response, and ignore responses for subscriptions cancelled before the response arrived
- 0bfdfd7: Share consistency keys across handles for the same agent session within a client, so a state read through one handle uses the key returned by a read or event sent through another.
- 8ae7abf: Move scenario APIs to `@osdk/client`, rename `EXPERIMENTAL_ScenarioClient` to `ScenarioClient`, and rename `getEditedEntities`, `editedEntitiesAsyncIter`, and `EditedEntitiesPage` to `getEditedObjects`, `editedObjectsAsyncIter`, and `EditedObjectsPage`. Keep rebase, conflict methods, and the conflict page type in beta with an `EXPERIMENTAL_DO_NOT_USE_` prefix. Remove `getEditedLinkTypes`; use the `linkTypes` field from `getEditedEntityTypes()` instead.

### Patch Changes

- Updated dependencies [097e7d5]
  - @osdk/client.unstable@2.96.0
  - @osdk/api@2.96.0
  - @osdk/generator-converters@2.96.0
  - @osdk/shared.test@2.66.0

## 2.95.0

### Minor Changes

- 9a1c66b: Omit unresolved and deleted objects from observable lists before emitting them.
- 7a3917d: Allow OsdkProvider's client prop to accept an existing ObservableClient so React and non-React consumers can share a cache. Allow creation options only with a plain client. Add ObservableClient.getClient() to access the store's underlying client and registerUserAgent() to preserve request attribution.

### Patch Changes

- Updated dependencies [0f1892a]
- Updated dependencies [5c5709f]
- Updated dependencies [a5bdff2]
  - @osdk/client.unstable@2.95.0
  - @osdk/api@2.95.0
  - @osdk/generator-converters@2.95.0
  - @osdk/shared.test@2.65.0

## 2.94.0

### Minor Changes

- 4ebde4f: Hydrate interface object sets, interfaces, and arrays nested in query struct responses.

### Patch Changes

- @osdk/api@2.94.0
- @osdk/client.unstable@2.94.0
- @osdk/generator-converters@2.94.0

## 2.93.0

### Minor Changes

- 4ca8bbe: Allow casting interface instances with non-local property implementations back to their object type unless a selected property has a reduced implementation, or a struct implementation loaded without `$includeAllBaseObjectProperties: true`.
- f5e52d1: Reject interface to object type `$as` casts when struct-backed properties were loaded with `$select`, since the server ignores `$includeAllBaseObjectProperties` for selected loads and returns partial structs

### Patch Changes

- @osdk/api@2.93.0
- @osdk/client.unstable@2.93.0
- @osdk/generator-converters@2.93.0

## 2.92.0

### Patch Changes

- Updated dependencies [749af7f]
  - @osdk/api@2.92.0
  - @osdk/client.unstable@2.92.0
  - @osdk/generator-converters@2.92.0
  - @osdk/shared.test@2.64.0

## 2.91.0

### Minor Changes

- 5fade0a: Keep observable lists loading until their requested derived-property cache entries are available, so a plain query cannot cause useOsdkObjects to return undefined entries or finish loading before the RDP response arrives.
- a37fdfc: Batch cached object refreshes with the same runtime-derived properties when invalidating an object type, reducing per-object requests.
- 5d80e0f: Follow all pages and resolve batched objects as each page arrives, including RDP and interface object loads.
- 0bcfdc9: Fix observed object sets with intersect, subtract, or union options using only their where clause for cache updates. These sets now refresh from the server when related objects change in the cache, preserving the complete set operation.
- f1a74a8: Apply linked-object filters and expose automatic pagination through useLinks.

  Preserve filters on nested operands in shape link set operations.

- 2e21fee: Remove the unused collection update path and use the sorting strategy directly in list updates.
- a37fdfc: Reuse matching list refreshes during object type and full-cache invalidation. Wait briefly for list members, including pages being refilled, and batch remaining object loads when rows are absent or the list refresh fails or takes too long.

### Patch Changes

- @osdk/api@2.91.0
- @osdk/client.unstable@2.91.0
- @osdk/generator-converters@2.91.0
- @osdk/shared.test@2.63.0

## 2.90.0

### Minor Changes

- b8cfd7c: Add static typing for agent session state returned by `experimental_getState`.

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0
  - @osdk/generator-converters@2.90.0
  - @osdk/shared.test@2.62.0
  - @osdk/client.unstable@2.90.0

## 2.89.0

### Minor Changes

- 62ebddd: Add typed event names and payloads to agent sessions.

### Patch Changes

- @osdk/api@2.89.0
- @osdk/client.unstable@2.89.0
- @osdk/generator-converters@2.89.0
- @osdk/shared.test@2.61.0

## 2.88.0

### Minor Changes

- 358fbfa: Add experimental support for looking up agent sessions by ID.
- 1d0b110: Convert objects and object sets in agent session state to OSDK object identifiers and object sets.
- eb1fc8f: Add experimental support for reading agent session state.
- e1ca298: Preserve PalantirApiError type and metadata when re-throwing agent conversion errors.

### Patch Changes

- Updated dependencies [eb1fc8f]
  - @osdk/api@2.88.0
  - @osdk/generator-converters@2.88.0
  - @osdk/shared.test@2.60.0
  - @osdk/client.unstable@2.88.0

## 2.87.0

### Minor Changes

- 093d27c: Add experimental support for sending events to agent sessions.
- ff00439: Adding support for phonetic search
- 3c3014d: Read sizeBytes from sizeBytesLong so basic and full media metadata report sizes above 2 GiB.
- e674a83: Share local list membership and row updates between list and object-set queries. Revalidate uncertain additions so queries do not remain loading.
- 8300415: Add generated argument types for agent session creation.
- 9c93e57: Export getClientBranch from @osdk/client/internal. Inherit the OSDK client's global branch in WorkshopModule and support an explicit branchRid in BaseWorkshopModule, including navigation back to main.

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [8300415]
  - @osdk/api@2.87.0
  - @osdk/generator-converters@2.87.0
  - @osdk/shared.test@2.59.0
  - @osdk/client.unstable@2.87.0

## 2.86.0

### Minor Changes

- af66ef0: Load ontology-defined derived properties by default when fetching all base object properties from an interface, while preserving an explicit opt-out.
- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [6b9b2c0]
- Updated dependencies [f7333d4]
  - @osdk/client.unstable@2.86.0
  - @osdk/api@2.86.0
  - @osdk/generator-converters@2.86.0
  - @osdk/shared.test@2.58.0

## 2.85.0

### Minor Changes

- 396ffce: Refetch observable lists and object sets when their websocket subscription reports it is out of date
- a0c6e14: New TimeSeriesReference action parameter

### Patch Changes

- Updated dependencies [646d01d]
- Updated dependencies [a0c6e14]
  - @osdk/client.unstable@2.85.0
  - @osdk/generator-converters@2.85.0
  - @osdk/api@2.85.0
  - @osdk/shared.test@2.57.0

## 2.84.0

### Patch Changes

- @osdk/api@2.84.0
- @osdk/client.unstable@2.84.0
- @osdk/generator-converters@2.84.0

## 2.83.0

### Patch Changes

- Updated dependencies [4c59807]
  - @osdk/client.unstable@2.83.0
  - @osdk/api@2.83.0
  - @osdk/generator-converters@2.83.0
  - @osdk/shared.test@2.56.0

## 2.82.0

### Minor Changes

- 9f97981: Support decimal and decimal list action parameters in generated SDKs and serialize numeric decimal action arguments as strings.

### Patch Changes

- Updated dependencies [9f97981]
  - @osdk/api@2.82.0
  - @osdk/generator-converters@2.82.0
  - @osdk/shared.test@2.55.0
  - @osdk/client.unstable@2.82.0

## 2.81.0

### Minor Changes

- 3677309: Convert agent session arguments containing OSDK objects and object sets, including nested values.

### Patch Changes

- Updated dependencies [3677309]
- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
  - @osdk/shared.test@2.54.0
  - @osdk/api@2.81.0
  - @osdk/generator-converters@2.81.0
  - @osdk/client.unstable@2.81.0

## 2.80.0

### Patch Changes

- Updated dependencies [e9bf2de]
  - @osdk/client.unstable@2.80.0
  - @osdk/api@2.80.0
  - @osdk/generator-converters@2.80.0

## 2.79.0

### Patch Changes

- Updated dependencies [86c708b]
  - @osdk/api@2.79.0
  - @osdk/client.unstable@2.79.0
  - @osdk/generator-converters@2.79.0

## 2.78.0

### Patch Changes

- Updated dependencies [533f264]
  - @osdk/client.unstable@2.78.0
  - @osdk/api@2.78.0
  - @osdk/generator-converters@2.78.0
  - @osdk/shared.test@2.53.0

## 2.77.0

### Minor Changes

- 75a8f07: Add experimental agent clients with support for creating sessions.
- bd50cd9: Scenario clients now throw the same `PalantirApiError` (including `errorName` and `parameters`) as base clients instead of a generic `UnknownError`, by reusing the parent client's fetch stack rather than double-wrapping it

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
  - @osdk/api@2.77.0
  - @osdk/generator-converters@2.77.0
  - @osdk/shared.test@2.52.0
  - @osdk/client.unstable@2.77.0

## 2.76.0

### Minor Changes

- b1616e3: Remove legacy final method call request-context telemetry.
- b8f103c: Read the `foundryBranchRid` query parameter from `window.location` when creating a client, allowing iframe hosts to select a Foundry branch at runtime. Explicit client branch options take precedence over the URL, which takes precedence over the branch meta tag injected by build tooling. Missing or blank query values fall back to the meta tag; an explicit `null` continues to select the default branch.

### Patch Changes

- Updated dependencies [21a0d8c]
- Updated dependencies [0c09251]
- Updated dependencies [a38af5a]
  - @osdk/client.unstable@2.76.0
  - @osdk/shared.client.impl@1.15.0
  - @osdk/api@2.76.0
  - @osdk/generator-converters@2.76.0
  - @osdk/shared.test@2.51.0

## 2.75.0

### Minor Changes

- a3dd285: Keep observable object set queries loading until objects for their exact derived-property configuration are available.

### Patch Changes

- @osdk/api@2.75.0
- @osdk/client.unstable@2.75.0
- @osdk/generator-converters@2.75.0

## 2.74.0

### Minor Changes

- 6ca7442: Fix `pivotTo` emitting an object set the backend rejects with `Api:UnsupportedObjectSet`. On an object set rooted at an interface, every subsequent `pivotTo` emitted an `interfaceLinkSearchAround` node — even once the chain had already followed a link onto a concrete object type, at which point the traversal is an ordinary link and must be a `searchAround`. An interface link cannot be resolved against an object-typed object set, so the request failed.

  Whether a link's target is an object type or an interface type is only known from ontology metadata, which `pivotTo` cannot read synchronously. The wire object set is therefore normalized just before it is sent: any `interfaceLinkSearchAround` whose source resolves to an object type is rewritten to `searchAround`. Chains that stay on interface types the whole way are unaffected, and object sets containing no interface-link traversal are passed through untouched.

  This applies to every path that sends an object set: `fetchPage` (object and interface), `aggregate`, link loading, temporary object set creation, and object sets supplied as action or query parameters. The observable layer inherits the fix because it reads through `fetchPage`.

### Patch Changes

- @osdk/api@2.74.0
- @osdk/client.unstable@2.74.0
- @osdk/generator-converters@2.74.0
- @osdk/shared.test@2.50.0

## 2.73.0

### Patch Changes

- @osdk/api@2.73.0
- @osdk/client.unstable@2.73.0
- @osdk/generator-converters@2.73.0

## 2.72.0

### Minor Changes

- 1172332: Forward the configured branch in untyped RID fetches, temporary object set creation, media and geotime series reads, ciphertext decryption, and object-set subscriptions.

### Patch Changes

- @osdk/api@2.72.0
- @osdk/client.unstable@2.72.0
- @osdk/generator-converters@2.72.0

## 2.71.0

### Minor Changes

- 528d0ca: Add support for generating and executing query functions using semantic version ranges on ontology branches.

### Patch Changes

- Updated dependencies [ae55749]
  - @osdk/generator-converters@2.71.0
  - @osdk/api@2.71.0
  - @osdk/client.unstable@2.71.0
  - @osdk/shared.test@2.49.0

## 2.70.0

### Patch Changes

- Updated dependencies [e13da8f]
  - @osdk/client.unstable@2.70.0
  - @osdk/api@2.70.0
  - @osdk/generator-converters@2.70.0

## 2.69.0

### Minor Changes

- 688dd40: Prefetch interface metadata while loading object set pages
- e108284: Support batch action application on scenario clients

### Patch Changes

- @osdk/api@2.69.0
- @osdk/client.unstable@2.69.0
- @osdk/generator-converters@2.69.0
- @osdk/shared.test@2.48.0

## 2.68.0

### Minor Changes

- e37d2eb: invalidateAll() flips the order of objects because of a clientSort, this change removes that behavior

### Patch Changes

- Updated dependencies [8f47483]
  - @osdk/client.unstable@2.68.0
  - @osdk/api@2.68.0
  - @osdk/generator-converters@2.68.0
  - @osdk/shared.test@2.47.0

## 2.67.0

### Minor Changes

- aec9d54: Inject the current Foundry branch into a CSP-safe HTML meta tag so switching git branches cannot reuse a stale branch from Vite's optimized dependency cache. The client reads this runtime value from the document, while the Vite plugin accepts the server-only `FOUNDRY_BRANCH_RID` override during development and production builds. Replace any `VITE_FOUNDRY_BRANCH_RID` override with `FOUNDRY_BRANCH_RID`.
- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [43bfe44]
- Updated dependencies [488376f]
  - @osdk/client.unstable@2.67.0
  - @osdk/api@2.67.0
  - @osdk/generator-converters@2.67.0
  - @osdk/shared.client.impl@1.14.0
  - @osdk/shared.net.errors@2.13.0
  - @osdk/shared.net.fetch@1.13.0
  - @osdk/shared.test@2.46.0

## 2.66.0

### Minor Changes

- 3404eda: Allow `createScenario` to accept an optional `expireAfter` timestamp

### Patch Changes

- @osdk/api@2.66.0
- @osdk/client.unstable@2.66.0
- @osdk/generator-converters@2.66.0
- @osdk/shared.test@2.45.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.
- b1bb84a: Fix multiple useOsdkObjects hooks that share the same query incorrectly sharing a page size. Each hook now respects its configured pageSize, or the default of 100, regardless of subscription order.
- aacb86b: Honor expected value of $isNull in client-side where matching

### Patch Changes

- Updated dependencies [e3a381d]
  - @osdk/api@2.65.0
  - @osdk/generator-converters@2.65.0
  - @osdk/client.unstable@2.65.0

## 2.64.0

### Minor Changes

- 6adfde4: Support object set subscriptions through clients scoped to ontology scenarios.
- 06cd3ea: Materialize array-valued struct interface implementations as arrays

### Patch Changes

- @osdk/api@2.64.0
- @osdk/client.unstable@2.64.0
- @osdk/generator-converters@2.64.0
- @osdk/shared.test@2.44.0

## 2.63.0

### Minor Changes

- 08ba782: cipherText object edits now accept distinct, ergonomic create and update inputs — `{ plaintext }` for create, `{ plaintext, strategy? }` for update, or an existing `CipherText` to reuse — and `getEdits()` emits the backend wire shape (`{ plaintext }` or `{ ciphertext }`, the reused ciphertext's encrypted envelope).

### Patch Changes

- Updated dependencies [08ba782]
  - @osdk/api@2.63.0
  - @osdk/generator-converters@2.63.0
  - @osdk/shared.test@2.43.0
  - @osdk/client.unstable@2.63.0

## 2.62.0

### Minor Changes

- 691c32e: The client is now branch-aware without configuration. When `UNSTABLE_DO_NOT_USE_BRANCH` is omitted, the branch is read from the `VITE_FOUNDRY_BRANCH_RID` environment variable that Foundry runtimes set to the branch the application is checked out on, so objects, actions, and queries read and write on that branch.

  An explicitly supplied branch still wins, and `UNSTABLE_DO_NOT_USE_BRANCH` now accepts `null` to pin the client to the default branch while checked out on a branch.

- 13649db: Add `getConflictingObjects` (paginated) and `conflictingObjectsAsyncIter` (auto-paginating) methods to `ScenarioClient`. Lets consumers discover which objects have edits that conflict with changes on a scenario's base before merge. Beta — surface may change.

### Patch Changes

- @osdk/api@2.62.0
- @osdk/client.unstable@2.62.0
- @osdk/generator-converters@2.62.0
- @osdk/shared.test@2.42.0

## 2.61.0

### Minor Changes

- bdf45fa: Add experimental subscriptions for directed link changes between selected objects.
- 34cb7e0: Type the OCR and transcription language parameters on the experimental media transformation surface as the closed enums the platform actually declares, and export the encoding types that were previously unreachable.

  These four parameters were previously `string`, so this narrows a shipped public type on the `@osdk/api/unstable` entrypoint. Existing call sites holding a `string` in those positions no longer compile, and a language the pinned platform SDK does not list must be cast until the pin moves.

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
  - @osdk/api@2.61.0
  - @osdk/generator-converters@2.61.0
  - @osdk/shared.test@2.41.0
  - @osdk/client.unstable@2.61.0

## 2.60.0

### Minor Changes

- e879ad7: Bump platform SDKs and add loadOntologyDefinedDerivedProperties flag, which defaults to true
- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.
- 6cf2be9: Default the loadOntologyDefinedDerivedProperties flag to None

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
  - @osdk/generator-converters@2.60.0
  - @osdk/shared.test@2.40.0
  - @osdk/api@2.60.0
  - @osdk/client.unstable@2.60.0

## 2.59.0

### Minor Changes

- 4ae6d8b: Add experimental `$EXPERIMENTAL_defaultLoadLevel` fetch arg that applies reducers and struct main values to every property without listing property IDs. Wired through the object and static-rid load paths.
- 1aff7f4: Allow interfaces w/ no properties to filter on pk+title

### Patch Changes

- Updated dependencies [4ae6d8b]
- Updated dependencies [1aff7f4]
  - @osdk/api@2.59.0
  - @osdk/client.unstable@2.59.0
  - @osdk/generator-converters@2.59.0

## 2.58.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

### Patch Changes

- Updated dependencies [ab557b4]
  - @osdk/generator-converters@2.58.0
  - @osdk/api@2.58.0
  - @osdk/client.unstable@2.58.0
  - @osdk/shared.test@2.39.0

## 2.57.0

### Patch Changes

- Updated dependencies [e9d7ffa]
  - @osdk/client.unstable@2.57.0
  - @osdk/api@2.57.0
  - @osdk/generator-converters@2.57.0
  - @osdk/shared.test@2.38.0

## 2.56.0

### Patch Changes

- Updated dependencies [342c492]
  - @osdk/api@2.56.0
  - @osdk/client.unstable@2.56.0
  - @osdk/generator-converters@2.56.0

## 2.55.0

### Minor Changes

- c40b6e5: Remove the experimental `__EXPERIMENTAL__NOT_SUPPORTED_YET__createMediaReference` export. To upload media, pass `{ data, fileName }` directly to an Action's media parameter; the client uploads it via `uploadMedia` and links the resulting media item.
- f27a119: Rename the experimental `__EXPERIMENTAL__NOT_SUPPORTED_YET__transformAndWait` export to `transformAndWait`, and change its argument from `mediaReference: MediaReference` to `media: Media`. It is still only exported from `@osdk/api/unstable`. Callers holding a media property can now pass it straight through instead of unwrapping it with `getMediaReference()` first.

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/generator-converters@2.55.0
  - @osdk/shared.test@2.37.0
  - @osdk/client.unstable@2.55.0

## 2.54.0

### Patch Changes

- @osdk/api@2.54.0
- @osdk/client.unstable@2.54.0
- @osdk/generator-converters@2.54.0

## 2.53.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- Updated dependencies [c14abb8]
  - @osdk/generator-converters@2.53.0
  - @osdk/api@2.53.0
  - @osdk/client.unstable@2.53.0
  - @osdk/shared.test@2.36.0

## 2.52.0

### Minor Changes

- bf4580a: Add annotate, contrast, encrypt, and decrypt image operations to the experimental media transformation surface, closing parity with the platform image-operation set.

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/generator-converters@2.52.0
  - @osdk/shared.test@2.35.0
  - @osdk/client.unstable@2.52.0

## 2.51.0

### Minor Changes

- d96b5de: Export scenario helpers from experimental

### Patch Changes

- Updated dependencies [b99b0bb]
  - @osdk/api@2.51.0
  - @osdk/client.unstable@2.51.0
  - @osdk/generator-converters@2.51.0

## 2.50.0

### Patch Changes

- @osdk/api@2.50.0
- @osdk/client.unstable@2.50.0
- @osdk/generator-converters@2.50.0

## 2.49.0

### Patch Changes

- @osdk/api@2.49.0
- @osdk/client.unstable@2.49.0
- @osdk/generator-converters@2.49.0

## 2.48.0

### Minor Changes

- b46473d: Remove the unused `getMetaTagContent`, `getOsdkConfig`, and `OsdkConfig` exports from `@osdk/client/unstable-do-not-use`; they referenced browser/Vite-only globals (`document`, `import.meta.env`) that broke non-node environments and had no consumers.

### Patch Changes

- @osdk/api@2.48.0
- @osdk/client.unstable@2.48.0
- @osdk/generator-converters@2.48.0
- @osdk/shared.test@2.34.0

## 2.47.0

### Patch Changes

- @osdk/api@2.47.0
- @osdk/client.unstable@2.47.0
- @osdk/generator-converters@2.47.0
- @osdk/shared.test@2.33.0

## 2.46.0

### Minor Changes

- c26e051: Add unstable `hydrateOsdkObject` helper to hydrate raw wire objects into OSDK object instances using a caller-supplied map of object definitions.

### Patch Changes

- @osdk/api@2.46.0
- @osdk/client.unstable@2.46.0
- @osdk/generator-converters@2.46.0
- @osdk/shared.test@2.32.0

## 2.45.0

### Minor Changes

- db2bfa2: Add ability to pass null for struct action parameters.
- cbf692b: Pipe next page token through to PSDK loadLinks call in asyncIterLinks

### Patch Changes

- Updated dependencies [db2bfa2]
  - @osdk/shared.test@2.31.0
  - @osdk/api@2.45.0
  - @osdk/client.unstable@2.45.0
  - @osdk/generator-converters@2.45.0

## 2.44.0

### Minor Changes

- 1b33456: Enable the require-await lint rule: drop the redundant `async` keyword from test callbacks that never await, and keep intentionally-async (Promise-returning) functions as-is
- ffa3daa: Update unstable subscribe injection with unstable subscribe connection injection

### Patch Changes

- Updated dependencies [1b33456]
  - @osdk/client.unstable@2.44.0
  - @osdk/api@2.44.0
  - @osdk/generator-converters@2.44.0

## 2.43.0

### Minor Changes

- 3c48f5a: Set the `name` property on custom error classes so thrown errors report their own class name
- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

### Patch Changes

- Updated dependencies [3c48f5a]
- Updated dependencies [566ecd3]
  - @osdk/shared.net.errors@2.12.0
  - @osdk/shared.net.fetch@1.12.0
  - @osdk/api@2.43.0
  - @osdk/client.unstable@2.43.0
  - @osdk/generator-converters@2.43.0

## 2.42.0

### Minor Changes

- 0021ee4: Migrate @osdk/client, @osdk/client.unstable, and @osdk/client.unstable.tpsa to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (eighth and ninth increments of the repo-wide oxc migration). The conjure-generated src/generated trees in @osdk/client.unstable and @osdk/client.unstable.tpsa are re-included (linted and oxfmt-formatted, matching the prior ESLint + dprint coverage) via per-package nested oxlint configs; @osdk/client's newly-surfaced error-level lint rules are turned off in its nested config to keep the change behavior-preserving.

### Patch Changes

- Updated dependencies [830d791]
- Updated dependencies [0021ee4]
  - @osdk/api@2.42.0
  - @osdk/client.unstable@2.42.0
  - @osdk/generator-converters@2.42.0

## 2.41.0

### Minor Changes

- 9b150d7: Add nullity check for decrypt
- 15a35f2: Add CipherText support for codegen and implement decryption interface

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0
  - @osdk/generator-converters@2.41.0
  - @osdk/shared.test@2.30.0
  - @osdk/client.unstable@2.41.0

## 2.40.0

### Minor Changes

- 3e915ee: Array Reducers and Struct Main Value support
- 742fe69: Add dev-mode observable client debugging knobs. `devMode.logLevel` raises the client's log level so its `debug` tracing is visible, and `devMode.debug.refCounts` / `devMode.debug.cacheKeys` turn on cache-internals logging. They are exposed through `createObservableClient`'s `devMode` option and the `OsdkProvider` `devMode` prop, and are stripped from production builds.
- ac0303b: Add `createClientWithSubscribe` (unstable) to allow overriding `objectSet.subscribe` behavior with a custom `subscribeFn`.

### Patch Changes

- Updated dependencies [3e915ee]
  - @osdk/generator-converters@2.40.0
  - @osdk/shared.test@2.29.0
  - @osdk/api@2.40.0
  - @osdk/client.unstable@2.40.0

## 2.39.0

### Patch Changes

- Updated dependencies [397ce96]
  - @osdk/client.unstable@2.39.0
  - @osdk/api@2.39.0
  - @osdk/generator-converters@2.39.0

## 2.38.0

### Minor Changes

- 11c7eb8: Revert the empty-where-clause runtime checks added in #3348. `modernToLegacyWhereClause` no longer throws on an empty clause, and `.where({})` no longer short-circuits to a no-op, restoring the pre-#3348 behavior where an empty clause lowers to an empty AND. Note: this reintroduces the original behavior where a `.where({})` (including no-filter `useOsdkObjects`/`useOsdkAggregation` queries via the observable layer) emits an empty AND on the wire, which some object-storage backends reject on the aggregate path.
- bbb89ce: Fix `SyntaxError: The requested module 'big.js' does not provide an export named 'Big'`

### Patch Changes

- @osdk/api@2.38.0
- @osdk/client.unstable@2.38.0
- @osdk/generator-converters@2.38.0
- @osdk/shared.test@2.28.0

## 2.37.0

### Minor Changes

- b174a28: Make the dev-mode action delay smart, configurable, and discoverable. The delay now only applies to actions with an optimistic update (function-backed actions stay fast), is tunable via `OsdkProvider`'s `devMode={{ actionDelayMs }}` prop and the `createObservableClient` `devMode.actionDelayMs` option (0 disables), and logs a one-time message explaining it.
- 75a5c26: Add test for fetchOneWithErrors with cross-type pivot to validate correct primary key usage
- 915d245: Sort decimal and long properties numerically in observable client orderBy, including derived (RDP) get and min/max properties, instead of lexicographically
- 01bea93: Fix runtime-derived-property (RDP) cache merges dropping or stale-serving derived values. A write now declares the derived fields it actually computed, so: a derived value that becomes null clears instead of retaining the stale cached value; a derived field shared by two queries with overlapping rdp sets is no longer dropped when one propagates to the other; a query using both `$select` and a derived property keeps the derived field on a partial write; and a subscription update, which carries base props only, preserves the cached derived values instead of clearing them on every tick.

### Patch Changes

- Updated dependencies [ff11b06]
  - @osdk/shared.net.errors@2.11.0
  - @osdk/shared.client.impl@1.13.0
  - @osdk/shared.net.fetch@1.11.0
  - @osdk/api@2.37.0
  - @osdk/client.unstable@2.37.0
  - @osdk/generator-converters@2.37.0
  - @osdk/shared.test@2.27.0

## 2.36.0

### Minor Changes

- 83d2603: withScenario / createScenario now ignore an active transaction on the supplied client (logging a console.warn and scoping to the scenario) instead of throwing.

### Patch Changes

- @osdk/api@2.36.0
- @osdk/client.unstable@2.36.0
- @osdk/generator-converters@2.36.0

## 2.35.0

### Patch Changes

- @osdk/api@2.35.0
- @osdk/client.unstable@2.35.0
- @osdk/generator-converters@2.35.0
- @osdk/shared.test@2.26.0

## 2.34.0

### Minor Changes

- db028a0: Add optional struct param support for actions.
- ab19740: Add `Media.fetchFullMetadata()` returning a `MediaFullMetadata` wrapper around the type-specific `MediaItemMetadata` discriminated union (parity with python-osdk's `get_media_full_metadata`).

### Patch Changes

- Updated dependencies [db028a0]
- Updated dependencies [ab19740]
  - @osdk/generator-converters@2.34.0
  - @osdk/shared.test@2.25.0
  - @osdk/api@2.34.0
  - @osdk/client.unstable@2.34.0

## 2.33.0

### Patch Changes

- @osdk/api@2.33.0
- @osdk/client.unstable@2.33.0
- @osdk/generator-converters@2.33.0

## 2.32.0

### Minor Changes

- 06adca1: add $snapshot option to fetchPage
- 79f8a6e: Stop serializing GeoJSON `Point` geometries into a `"lat,lon"` string when sending object property/parameter values. This broke geoshape values that are Points (the transaction edits and action endpoints rejected `"lat,lon"` with `InvalidTransactionEditPropertyValue` / invalid parameter for `GeoShape`). GeoJSON values are now passed through as objects, which the server accepts for both geoshape and geopoint/geohash targets. The FauxFoundry geohash action-parameter validator now also accepts GeoJSON objects, matching the real server.

### Patch Changes

- Updated dependencies [b5d0a61]
- Updated dependencies [06adca1]
- Updated dependencies [833f47a]
  - @osdk/client.unstable@2.32.0
  - @osdk/api@2.32.0
  - @osdk/generator-converters@2.32.0
  - @osdk/shared.test@2.24.0

## 2.31.0

### Minor Changes

- 57cbc6d: Stop shipping Node-only test infrastructure in the browser builds of `@osdk/api` and `@osdk/client`.
  - `@osdk/api`: the `__quickinfo_snapshot__/` test harness (formerly `probeUtils.ts` + `probes/*.ts`) is renamed under the existing `testUtils.` prefix convention so the transpile tool drops it from every build target. Pure test infrastructure; no runtime surface change.
  - `@osdk/client`: the `./internal-node` subpath export is removed. The TypeScript-language-server harness it pointed at (`tsserver.ts`) has moved to a new private workspace package, `@osdk/shared.test.intellisense`, which both `@osdk/client` and `@osdk/react` consume as a dev dependency. This eliminates the `node:events` / `node:fs/promises` / `node:path` imports from the browser build and removes the project-internal subpath from the published client API.

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0
  - @osdk/client.unstable@2.31.0
  - @osdk/generator-converters@2.31.0
  - @osdk/shared.test@2.23.0

## 2.30.0

### Minor Changes

- db8df24: Allow `invalidateObjects` to accept interface instances (`Osdk.Instance<ObjectOrInterfaceDefinition>`).

### Patch Changes

- @osdk/api@2.30.0
- @osdk/client.unstable@2.30.0
- @osdk/generator-converters@2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.
- 4b38963: extend resolveToObjectType support to useLinks for interface link targets
- 9081e32: use $title/$primaryKey special filters in object components and harden the observable matcher

  ObjectSelectField now searches via the generic $title filter instead of resolving the title property from object metadata, and ObjectTable derives its row-selection object set via $primaryKey so interface-typed tables also produce a derived set on partial selection. The observable where-clause matcher no longer throws when $startsWith is evaluated against a null $title.

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0
  - @osdk/generator-converters@2.29.0
  - @osdk/shared.test@2.22.0
  - @osdk/client.unstable@2.29.0

## 2.28.0

### Minor Changes

- a5066b5: add resolveToObjectType option to useOsdkObjects so interface queries return full concrete object-type instances
- 3e03544: fix crash when useLinks is called with an interface-typed source object
- 13132b8: Fix writeable client reads not flushing staged edits: persist `flushEdits` onto the client context and wire it to the EditRequestManager so awaiting a read (fetchOne/fetchPage/aggregate/query) flushes pending creates/updates first.

### Patch Changes

- @osdk/shared.test@2.21.0
- @osdk/api@2.28.0
- @osdk/client.unstable@2.28.0
- @osdk/generator-converters@2.28.0

## 2.27.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

### Patch Changes

- Updated dependencies [5ff7aa5]
  - @osdk/generator-converters@2.27.0
  - @osdk/api@2.27.0
  - @osdk/client.unstable@2.27.0

## 2.26.0

### Patch Changes

- @osdk/api@2.26.0
- @osdk/client.unstable@2.26.0
- @osdk/generator-converters@2.26.0

## 2.25.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.
- 8965bdf: Add `withScenario(client, scenarioRid)` and `createScenario(client)` helpers in `@osdk/client/unstable-do-not-use` for attaching to or minting an ontology scenario, and plumb `scenarioRid` through the client to `applyAction`, `fetchPage`, `aggregate`, and `applyQuery`. Beta — surface may change.
- bd90dba: Add end-to-end support for `scenarioReference` action parameters:
  - `@osdk/api` adds `"scenarioReference"` to `ActionMetadata.DataType.BaseActionParameterTypes` and a matching `scenarioReference: ScenarioClient` entry in `DataValueClientToWire` (structurally typed as `{ getScenarioReference(): { scenarioRid } }` to avoid a circular dep on `@osdk/client`).
  - `@osdk/generator-converters` maps the wire `scenarioReference` variant into the primitive type.
  - Generated SDKs now emit `ActionParam.PrimitiveType<"scenarioReference">` (resolves to `ScenarioClient`) for scenarioReference parameters, instead of throwing at SDK build time.
  - `@osdk/client`'s `toDataValue` accepts a `ScenarioClient` and serializes it to the rid string the platform expects.
  - `@osdk/react-components`'s ActionForm renders scenarioReference parameters as `UNSUPPORTED` for now.

  Enables `client(ScenarioMerge).applyAction({ scenario })` end-to-end in generated SDKs.

- 643c450: Add `getEditedEntityTypes`, `getEditedEntities` (paginated), and `editedEntitiesAsyncIter` (auto-paginating, deduped) methods to `ScenarioClient`. Lets consumers discover which object types and primary keys have been edited within a scenario for diff and merge workflows. Beta — surface may change.
- d0845dd: Add `getEditedLinkTypes`, `getEditedLinks` (paginated, flattened to directed link triples), and `editedLinksAsyncIter` (auto-paginating, deduped by source/target pk) methods to `ScenarioClient`. Mirrors the existing `experimental_asyncIterLinks` shape on ObjectSet. Many-to-many only — one-to-many edits surface via `getEditedEntities` on the FK-owning object type. Beta — surface may change.

### Patch Changes

- Updated dependencies [8965bdf]
- Updated dependencies [bd90dba]
  - @osdk/generator-converters@2.25.0
  - @osdk/api@2.25.0
  - @osdk/shared.test@2.20.0
  - @osdk/client.unstable@2.25.0

## 2.24.0

### Minor Changes

- a492285: Add $title and $primaryKey special property filters to where clauses
- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.
- 35ad6d1: Resolve action applications before broad cache invalidation refreshes complete.
- 6923158: Fix empty filter case

### Patch Changes

- Updated dependencies [a492285]
- Updated dependencies [60aff19]
  - @osdk/api@2.24.0
  - @osdk/generator-converters@2.24.0
  - @osdk/shared.test@2.19.0
  - @osdk/client.unstable@2.24.0

## 2.23.0

### Minor Changes

- 8290dd7: Unwrap `$primaryKey` and `$title` when they are returned as secured property values, and include them as keys in `$propertySecurities` (both at the type level and at runtime, including interface views).

### Patch Changes

- Updated dependencies [9fb5afb]
- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/generator-converters@2.23.0
  - @osdk/api@2.23.0
  - @osdk/client.unstable@2.23.0
  - @osdk/shared.test@2.18.0

## 2.22.0

### Patch Changes

- @osdk/api@2.22.0
- @osdk/client.unstable@2.22.0
- @osdk/generator-converters@2.22.0

## 2.21.0

### Minor Changes

- 1a07c91: Clean up unstable interface code: remove the `$__UNSTABLE_useOldInterfaceApis` fetch option and its old `OntologyInterfaces.search`-based code path, consolidate `convertWireToOsdkObjects` / `convertWireToOsdkObjects2` into a single factory backed by `loadMultipleObjectTypes`, and rename `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectDefinition` / `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectConst` (the latter is generator-internal). The unused `v2` parameter on `wireInterfaceTypeV2ToSdkObjectDefinition` is also removed.
- 2db1450: Fix ObjectSetQuery not revalidating when an action edits a type that the query's RDP traverses. Previously only ListQuery (used by useOsdkObjects) checked the RDP invalidation set; ObjectSetQuery (used by useObjectSet) only matched the base object type, leaving RDP columns stale after actions edited a linked type such as Office.

### Patch Changes

- Updated dependencies [1a07c91]
  - @osdk/api@2.21.0
  - @osdk/generator-converters@2.21.0
  - @osdk/shared.test@2.17.0
  - @osdk/client.unstable@2.21.0

## 2.20.0

### Minor Changes

- f90a2da: fix $as on objects fetched with $loadPropertySecurityMetadata
- 9eb67e4: Add experimental support for streaming queries via the `__EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction` marker.
- 51b3bce: Modify uploadMedia to return a Media object
- 75f877f: `createClientFromWriteableClient` now accepts an optional `options` argument to override `transactionId`, `baseUrl`, `ontologyRid`, or `tokenProvider` from the source client. `applyAction` also now throws when batch actions are invoked on a client with an active transaction id, since batch actions are not supported for staged edit functions.

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0
  - @osdk/generator-converters@2.20.0
  - @osdk/shared.test@2.16.0
  - @osdk/client.unstable@2.20.0

## 2.19.0

### Minor Changes

- 02c796c: Array Reducers and Struct Main Value support
- 2a2b672: Add `@osdk/client/experimental` entry point exposing `createClientWithTransaction` and a new `createClientFromWriteableClient` that clones a writeable client's base URL, ontology, token provider, and transaction id while discarding its fetch implementation.
- d962309: Add ability to subscribe to an object set RID without a type, experimentally.

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [d962309]
  - @osdk/generator-converters@2.19.0
  - @osdk/shared.test@2.15.0
  - @osdk/api@2.19.0
  - @osdk/client.unstable@2.19.0

## 2.18.0

### Minor Changes

- 69ebc43: Fix function-backed columns and lists with derived properties rendering stale values after an action edits a related object. ObjectTable's `useFunctionColumnsData` now passes the page's row PKs as `dependsOnObjects` to the underlying `useOsdkFunctions`, and function `ColumnDefinition` locators now accept an optional `dependsOn: string[]` for declaring linked object types the function reads server-side. Lists whose `withProperties` traverse linked types now also revalidate when an action edits one of those linked types. The action invalidation path fans out per-type invalidation in a single walk while the optimistic layer is still on top, so fresh values land in truth before the optimistic layer drops.
- 85a248d: fix list hooks emitting undefined entries during deletes

  • register `changes.deleted` when `propagateWrite` writes a tombstone, so list/objectset queries drop the cache key in the same batch (fixes `useOsdkObjects` + `applyAction(delete)` and optimistic deletes)
  • same fix applied to streaming-driven removals in `BaseListQuery.onOswRemoved`

### Patch Changes

- @osdk/shared.test@2.14.0
- @osdk/api@2.18.0
- @osdk/client.unstable@2.18.0
- @osdk/generator-converters@2.18.0

## 2.17.0

### Minor Changes

- 147166c: fix typing so `$loadPropertySecurityMetadata: true` is accepted on the experimental `fetchPageByRid` client method, and `$propertySecurities` is properly typed on returned objects.

### Patch Changes

- Updated dependencies [147166c]
  - @osdk/api@2.17.0
  - @osdk/client.unstable@2.17.0
  - @osdk/generator-converters@2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).
- 17d7ba2: Fill in missing `@param`, `@example`, and `@returns` tags on JSDoc across the public surface of `@osdk/api` and `@osdk/client`: `ObjectSet` methods, the derived-property `Builder` chain and `NumericExpressions` / `DatetimeExpressions` chains, the `Logger` interface, `Attachment` and `Media` accessors, `TimeSeriesProperty` / `GeotimeSeriesProperty` single-point methods, the top-level `Client` callable and `fetchMetadata`, and the `createClient` factory.

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [ebc5f0c]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0
  - @osdk/client.unstable@2.16.0
  - @osdk/generator-converters@2.16.0
  - @osdk/shared.client.impl@1.12.0
  - @osdk/shared.net.errors@2.10.0
  - @osdk/shared.net.fetch@1.10.0
  - @osdk/shared.test@2.14.0

## 2.15.0

### Minor Changes

- 203331e: GA: promote modern hooks from `@osdk/react/experimental` to the main entry, rename `@osdk/react/experimental/admin` → `@osdk/react/platform-apis`, consolidate to a single `OsdkProvider`. Promote `ObservableClient` and supporting types out of `@osdk/client/unstable-do-not-use` to a new stable `@osdk/client/observable` entry so the GA hooks no longer depend on a "do not use" entry point. The previous import paths and symbol names are kept as `@deprecated` shims so 0.x consumers can upgrade without code changes.

  #### `@osdk/client` (minor)
  - new stable entry point `@osdk/client/observable` exposes `createObservableClient`, `ObservableClient` (and its `CacheEntry`, `CacheSnapshot`, `CanonicalizedOptions`, `CanonicalizeOptionsInput`, `Observer`, `ObserveLinks`, `ObserveAggregationArgs`, `ObserveFunctionCallbackArgs`, `ObserveFunctionOptions`, `ObserveObjectCallbackArgs`, `ObserveObjectsCallbackArgs`, `ObserveObjectSetArgs`, `Unsubscribable` types), and the supporting `ActionSignatureFromDef`, `QueryParameterType`, `QueryReturnType` types
  - these symbols are still re-exported from `@osdk/client/unstable-do-not-use` as `@deprecated` shims; new code should import from `@osdk/client/observable`

  #### `@osdk/react` (minor)
  - `OsdkProvider`, `useOsdkObjects`, `useOsdkObject`, `useOsdkAction`, `useLinks`, `useObjectSet`, `useOsdkAggregation`, `useOsdkFunction`, `useOsdkFunctions`, `useStableObjectSet`, `useRegisterUserAgent`, `useDebouncedCallback`, devtools registry re-exports are now exported directly from `@osdk/react`
  - admin / CBAC platform hooks (`useFoundryUser`, `useCurrentFoundryUser`, `useFoundryUsersList`, `useMarkings`, `useMarkingCategories`, `useUserViewMarkings`, `useCbacBanner`, `useCbacMarkingRestrictions`) now live at `@osdk/react/platform-apis` and still require the optional `@osdk/foundry.admin` + `@osdk/foundry.core` peers
  - the previous `OsdkProvider2` is now just `OsdkProvider`. The legacy `OsdkProvider` body is gone, but `useOsdkClient` and `useOsdkMetadata` keep working since the new provider supplies the same `client` shape
  - `<OsdkProvider>` no longer accepts an `observableClient` prop. The provider always derives its `ObservableClient` from `client` so the two cannot diverge. Tests that need to stub the observable layer should import `TestOsdkProvider` from `@osdk/react/testing`. `OsdkProvider2` (the deprecated alias) inherits this — it also no longer accepts `observableClient`
  - `useOsdkClient2` is unified into `useOsdkClient`; the unified hook now reads from the modern context (same `client` shape)
  - `peerDependencies` on `@osdk/api` and `@osdk/client` resolve to `^2.15.0` so `@osdk/react@2.15` cannot install against a `@osdk/client` that lacks the new `./observable` entry

  #### `@osdk/react-components` (patch)
  - update internal imports for `@osdk/react` GA — `@osdk/react/experimental` → `@osdk/react` and `@osdk/react/experimental/admin` → `@osdk/react/platform-apis`
  - update `QueryParameterType` import from `@osdk/client/unstable-do-not-use` → `@osdk/client/observable`
  - bump `@osdk/react` peer range to `^2.15.0`

  #### `@osdk/react-devtools` (patch)
  - update observable-related imports from `@osdk/client/unstable-do-not-use` → `@osdk/client/observable`

  #### `@osdk/cbac-components` (patch)
  - update internal imports for `@osdk/react` GA — `@osdk/react/experimental` → `@osdk/react` and `@osdk/react/experimental/admin` → `@osdk/react/platform-apis`

  #### Compatibility shims

  These keep working in `@osdk/react@2.15` and `@osdk/client@2.15`, marked `@deprecated` so editors surface a strikethrough:
  - `import { ... } from "@osdk/react/experimental"` re-exports everything now exported from `@osdk/react`, plus `OsdkProvider as OsdkProvider2` and `useOsdkClient as useOsdkClient2`
  - `import { ... } from "@osdk/react/experimental/admin"` re-exports everything now exported from `@osdk/react/platform-apis`
  - `import { createObservableClient, ObservableClient, ... } from "@osdk/client/unstable-do-not-use"` re-exports the symbols now in `@osdk/client/observable`
  - `import { ... } from "@osdk/react/experimental/aip"` is unchanged — AIP is still in beta

  These shims will be removed in a future major.

  #### Migration

  For consumers upgrading from `@osdk/react@0.x`:
  - `import { ... } from "@osdk/react/experimental"` → `import { ... } from "@osdk/react"`
  - `import { ... } from "@osdk/react/experimental/admin"` → `import { ... } from "@osdk/react/platform-apis"` (still requires the optional `@osdk/foundry.admin` + `@osdk/foundry.core` peers)
  - `<OsdkProvider2 ...>` → `<OsdkProvider ...>` (the modern provider takes the bare name)
  - if you were passing `observableClient={...}` to `<OsdkProvider>` or `<OsdkProvider2>` (in tests), import `TestOsdkProvider` from `@osdk/react/testing` and use that instead — production code does not need to change
  - `useOsdkClient2()` → `useOsdkClient()` (the unified hook reads from the modern context — same `client` shape, no API change at the call site)
  - bump `@osdk/client` and `@osdk/api` to `^2.15.0` to satisfy the new peer ranges

  For consumers reaching directly into `@osdk/client/unstable-do-not-use` for observable APIs:
  - `import { createObservableClient, ObservableClient, ... } from "@osdk/client/unstable-do-not-use"` → `import { ... } from "@osdk/client/observable"`
  - the symbols moved: `createObservableClient`, `ObservableClient`, `CacheEntry`, `CacheSnapshot`, `CanonicalizedOptions`, `CanonicalizeOptionsInput`, `Observer`, `ObserveLinks`, `ObserveAggregationArgs`, `ObserveFunctionCallbackArgs`, `ObserveFunctionOptions`, `ObserveObjectCallbackArgs`, `ObserveObjectsCallbackArgs`, `ObserveObjectSetArgs`, `Unsubscribable`, `ActionSignatureFromDef`, `QueryParameterType`, `QueryReturnType`

### Patch Changes

- @osdk/api@2.15.0
- @osdk/client.unstable@2.15.0
- @osdk/generator-converters@2.15.0
- @osdk/shared.test@2.13.0

## 2.14.0

### Minor Changes

- f12977d: fix useOsdkObject returning stale data when two hooks request the same object with different $select
- eb36e21: internal plumbing for upcoming `$includeAllBaseObjectProperties` option on observable hooks; no public behavior change. adds a no-op getter on `BaseListQuery` (subclasses opt in), threads the flag through `ObjectsHelper.storeOsdkInstances`, and exposes a `$includeAllBaseObjectProperties` field on `ObserveObjectOptions` that has no consumer yet.
- d892397: expose `$includeAllBaseObjectProperties` on `useLinks` and on the underlying `ObservableClient.observeLinks`. When set against a link whose target is an interface, the server returns the underlying concrete object's full property set so `obj.$as(ConcreteType)` yields a fully-populated concrete object. The flag is dropped at fetch time when the link target is an object type and does not narrow the returned `Osdk.Instance` type.
- c5a6047: expose `$includeAllBaseObjectProperties` on `useOsdkObject` and on the underlying `ObservableClient.observeObject`. When set against an interface query, the server returns the underlying concrete object's full property set so `obj.$as(ConcreteType)` yields a fully-populated concrete object. The flag is dropped for non-interface queries and does not narrow the returned `Osdk.Instance` type.
- 45be476: expose `$includeAllBaseObjectProperties` on `useOsdkObjects` and on the underlying `ObservableClient.observeList`. When set against an interface query, the server returns the underlying concrete object's full property set so `obj.$as(ConcreteType)` yields a fully-populated concrete object. The flag is dropped for non-interface queries and does not narrow the returned `Osdk.Instance` type.
- 20e9678: Wrap `@example` JSDoc blocks in fenced ts/tsx code blocks so VS Code's Markdown renderer preserves whitespace and applies syntax highlighting.

### Patch Changes

- Updated dependencies [bab1421]
- Updated dependencies [2f40eee]
- Updated dependencies [20e9678]
  - @osdk/client.unstable@2.14.0
  - @osdk/api@2.14.0
  - @osdk/generator-converters@2.14.0
  - @osdk/shared.test@2.12.0

## 2.13.0

### Minor Changes

- 7b457a5: Fix function column with derived properties

### Patch Changes

- @osdk/api@2.13.0
- @osdk/client.unstable@2.13.0
- @osdk/generator-converters@2.13.0
- @osdk/shared.test@2.11.0

## 2.12.0

### Minor Changes

- 19b7913: fix link query refresh for per-pk invalidation and interface-typed targets
  - kick `specificLink` queries from `Store.invalidateObject` so per-pk invalidation refreshes link queries (was only handled at type-level)
  - fix `SpecificLinkQuery.invalidateObjectType` so interface-implementation matching on object-type targets isn't silently skipped
  - fix `BaseListQuery.rdpConfig` index collision (`SpecificLinkCacheKey.otherKeys[4]` is the link name, not the rdp config); make `rdpConfig` abstract with concrete overrides per subclass

- 01fbb74: fix infinite re-render loop when passing inline withProperties RDPs to useOsdkObjects, useObjectSet, and useOsdkAggregation
- df1a4f8: Normalize `baseUrl` inside `createSharedClientContext` so it always ends with `/`, enabling RFC 3986-correct URL resolution at call sites. `createPlatformClient` and `createMinimalClient` rely on this normalization instead of duplicating it.
- 46a00bc: Export `createMediaFromReference` from `@osdk/client/internal` for hydrating a `Media` object from a `MediaReference` outside of an object property context.
- 267f324: warn and ignore streamUpdates when combined with withProperties

### Patch Changes

- Updated dependencies [91f34a9]
- Updated dependencies [df1a4f8]
  - @osdk/api@2.12.0
  - @osdk/shared.client.impl@1.11.0
  - @osdk/generator-converters@2.12.0
  - @osdk/shared.test@2.10.0
  - @osdk/client.unstable@2.12.0

## 2.11.0

### Minor Changes

- 58248f8: Move @osdk/client.test.ontology from peerDependencies to devDependencies to fix npm resolution errors in consuming repos
- e456da5: Add Fetch-User-Agent tracing headers for React layer network calls

### Patch Changes

- Updated dependencies [a6f4208]
  - @osdk/client.unstable@2.11.0
  - @osdk/api@2.11.0
  - @osdk/generator-converters@2.11.0

## 2.10.0

### Minor Changes

- 29ab35a: Use workspace:^ for peer dependencies to prevent changesets from propagating major bumps when a peer dep receives a minor version change. The internal codegen (`osdk-unstable-typescript generate --internal`) now emits `workspace:^` for peer deps while keeping `workspace:~` for regular/dev deps.
- 0fb9c8a: fix invalidateObjectType to match queries where the result type differs from apiName (e.g. link traversal queries)
- f01a8f4: improvements(build): significant reduction in build task graphs
- f34a1ce: prevent streamUpdates from being used with pivotTo since the server does not support websocket subscriptions for link-traversal queries
- 7e7f70b: Fix sorting on ObjectTable when the object set contains a reference type (e.g., intersect with a temporary object set)

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/client.test.ontology@2.10.0
  - @osdk/generator-converters@2.10.0
  - @osdk/shared.client.impl@1.10.0
  - @osdk/shared.net.errors@2.9.0
  - @osdk/shared.net.fetch@1.9.0
  - @osdk/client.unstable@2.10.0
  - @osdk/shared.test@2.9.0
  - @osdk/api@2.10.0

## 2.9.0

### Minor Changes

- f8b9f12: Cache results from useOsdkFunctions
- bcf359f: Add new headers options for OSDK clients
- 0b349bd: Fix returned objectSet in ObjectSetQuery
- 12f9b36: add devtools interfaces and hook metadata for react-devtools integration
- cbc8e9c: Add recursive query support
- 9171453: Alphabetize code generation for sdk.
- e8d14a0: Expose an experimental helper to add media transformation capabilities via transformAndWait
- 51ccca8: Refactor hooks to use canonicalizeOptions for stable memo keys, add objectSet/hasMore/refetch to useOsdkObjects return, support undefined objectSet in useObjectSet
- fb85818: add MediaHelper and client media wiring
- ec06b26: revert build improvements from #2987
- 2394ca7: Adding regex matching for string filters.

### Patch Changes

- Updated dependencies [bcf359f]
- Updated dependencies [cbc8e9c]
- Updated dependencies [9171453]
- Updated dependencies [e8d14a0]
- Updated dependencies [2394ca7]
  - @osdk/shared.client.impl@1.9.0
  - @osdk/generator-converters@2.9.0
  - @osdk/api@2.9.0
  - @osdk/client.unstable@2.9.0

## 2.8.0

### Minor Changes

- 322c5bc: Simulated release
- c40444b: Add linkedObjectsBySourcePrimaryKey to link observation responses
- 09e5659: add $select support to observable client and react hooks
- abb0e0f: Bump Platform SDK dependencies
- fceb4ce: Fix canonicalization for order-independent where clauses and orderBy keys, add ObjectSetArrayCanonicalizer for set operations, improve ObjectSetQuery with in-memory updates and deletion handling
- 520398c: Add canonicalizeOptions API to ObservableClient for stable memo keys in React hooks, add objectSet to list payload
- 73e617e: expose dedupeInterval on useLinks and fix forced revalidation bypassing dedupeInterval
- cbfa135: Fix aggregation return type for empty object sets
- c8384de: Add experimental branch param.
- f294f5a: Remove literal support before GA.
- dfc8019: Preserve derived property values when subscription updates write to RDP cache keys
- 599426b: expose $loadPropertySecurityMetadata option in observable client and react hooks
- e64bf0b: Expose getWireObjectSet, isObjectSet, and WireObjectSet type for reading wire object set definitions
- 27a5902: Filter derived property keys from websocket object set subscriptions
- f4604c2: fix aggregate endpoint errors crashing instead of surfacing server error
- 642be5f: fix divide() sending wrong wire type and clean up list query view
- baba327: return data=undefined during initial loading instead of data=[] to distinguish no data loaded yet from empty results
- 8825f8c: fix InterfaceListQuery ignoring rids option when creating object sets
- 2b01323: fix ObjectCacheKeyRegistry leak where unregister was never called during GC cleanup
- 8c60682: Fix shared ListQuery pageSize not respected for late-joining views
- dda14be: Fix pagination sort shuffling by using declarative update types
- ffc6efe: Fix query map parsing to allow nullable values in map entries
- 2855223: fix autoFetchMore not working when another subscriber creates the shared query first
- 15e1686: support rids with pivotTo in observable list queries
- 26cec61: Improves invalid where clause undefined key error message
- d1ad4d1: Fix remapping query responses with structs that have null fields.
- 0d174a2: useOsdkFunction typing updates
- d284bf2: add media types, caching, and metadata query
- 4ef6adc: Fix interface links off of objects
- 2ebe62c: package and bundle size optimizations
- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform
- abb0e0f: Add transactionId to Actions.apply call
- 8c30908: Add support for lt and gt strings.
- 4cd7389: Remove delay dependency
- 92e7297: add shape transformations, link resolution, and observable support
- 35f2f1a: Add Media inputs/outputs for Queries
- c9d954d: Add `tokenStorage` option to `createPublicOauthClient` to control refresh token storage. Supports `'localStorage'` (default), `'sessionStorage'` (recommended for shared devices), or `'none'` (most secure, re-authenticates on every page load).
- 044eb80: unify RDP canonicalization between useOsdkObjects and useObjectSet
- 9d234b9: support multi object usage in useLinks
- f5f95e2: support interface link constraints
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type
- 4470c0d: Add support to execute queries on branches.
- d80c234: add interface support to useOsdkObject
- 61e33ab: Add support for interval queries
- 71e28ef: Allow interface object sets in useObjectSet
- 5848e3c: add a new View abstraction layer to fix a pageSize caching bug where multiple subscribers with different pageSize values would share cached data incorrectly

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [4bb9769]
- Updated dependencies [abb0e0f]
- Updated dependencies [f294f5a]
- Updated dependencies [4a79eb1]
- Updated dependencies [f487a6a]
- Updated dependencies [e462938]
- Updated dependencies [6499ff9]
- Updated dependencies [034081a]
- Updated dependencies [0df859a]
- Updated dependencies [d284bf2]
- Updated dependencies [4ef6adc]
- Updated dependencies [60b5ffb]
- Updated dependencies [8c30908]
- Updated dependencies [4a856cb]
- Updated dependencies [b68cebd]
- Updated dependencies [35f2f1a]
- Updated dependencies [972bda6]
- Updated dependencies [6941b4f]
- Updated dependencies [46f0a47]
- Updated dependencies [4470c0d]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0
  - @osdk/client.unstable@2.8.0
  - @osdk/generator-converters@2.8.0
  - @osdk/shared.client.impl@1.8.0
  - @osdk/shared.net.errors@2.8.0
  - @osdk/shared.net.fetch@1.8.0

## 2.8.0-beta.32

### Minor Changes

- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- Updated dependencies [46f0a47]
  - @osdk/generator-converters@2.8.0-beta.32
  - @osdk/api@2.8.0-beta.32
  - @osdk/client.unstable@2.8.0-beta.32

## 2.8.0-beta.31

### Minor Changes

- 2b01323: fix ObjectCacheKeyRegistry leak where unregister was never called during GC cleanup

### Patch Changes

- @osdk/api@2.8.0-beta.31
- @osdk/client.unstable@2.8.0-beta.31
- @osdk/generator-converters@2.8.0-beta.31

## 2.8.0-beta.30

### Minor Changes

- 4ef6adc: Fix interface links off of objects

### Patch Changes

- Updated dependencies [4ef6adc]
  - @osdk/api@2.8.0-beta.30
  - @osdk/client.unstable@2.8.0-beta.30
  - @osdk/generator-converters@2.8.0-beta.30

## 2.8.0-beta.29

### Minor Changes

- 520398c: Add canonicalizeOptions API to ObservableClient for stable memo keys in React hooks, add objectSet to list payload
- ffc6efe: Fix query map parsing to allow nullable values in map entries

### Patch Changes

- Updated dependencies [4a856cb]
  - @osdk/api@2.8.0-beta.29
  - @osdk/client.unstable@2.8.0-beta.29
  - @osdk/generator-converters@2.8.0-beta.29

## 2.8.0-beta.28

### Minor Changes

- f294f5a: Remove literal support before GA.
- 2855223: fix autoFetchMore not working when another subscriber creates the shared query first
- d284bf2: add media types, caching, and metadata query

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
  - @osdk/api@2.8.0-beta.28
  - @osdk/client.unstable@2.8.0-beta.28
  - @osdk/generator-converters@2.8.0-beta.28

## 2.8.0-beta.27

### Minor Changes

- fceb4ce: Fix canonicalization for order-independent where clauses and orderBy keys, add ObjectSetArrayCanonicalizer for set operations, improve ObjectSetQuery with in-memory updates and deletion handling

### Patch Changes

- @osdk/api@2.8.0-beta.27
- @osdk/client.unstable@2.8.0-beta.27
- @osdk/generator-converters@2.8.0-beta.27

## 2.8.0-beta.26

### Minor Changes

- 599426b: expose $loadPropertySecurityMetadata option in observable client and react hooks
- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform
- 61e33ab: Add support for interval queries

### Patch Changes

- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0-beta.26
  - @osdk/generator-converters@2.8.0-beta.26
  - @osdk/client.unstable@2.8.0-beta.26

## 2.8.0-beta.25

### Patch Changes

- Updated dependencies [0df859a]
  - @osdk/api@2.8.0-beta.25
  - @osdk/client.unstable@2.8.0-beta.25
  - @osdk/generator-converters@2.8.0-beta.25

## 2.8.0-beta.24

### Patch Changes

- @osdk/api@2.8.0-beta.24
- @osdk/client.unstable@2.8.0-beta.24
- @osdk/generator-converters@2.8.0-beta.24

## 2.8.0-beta.23

### Patch Changes

- Updated dependencies [4bb9769]
  - @osdk/api@2.8.0-beta.23
  - @osdk/client.unstable@2.8.0-beta.23
  - @osdk/generator-converters@2.8.0-beta.23

## 2.8.0-beta.22

### Minor Changes

- cbfa135: Fix aggregation return type for empty object sets
- f4604c2: fix aggregate endpoint errors crashing instead of surfacing server error

### Patch Changes

- @osdk/api@2.8.0-beta.22
- @osdk/client.unstable@2.8.0-beta.22
- @osdk/generator-converters@2.8.0-beta.22

## 2.8.0-beta.21

### Minor Changes

- c40444b: Add linkedObjectsBySourcePrimaryKey to link observation responses
- dda14be: Fix pagination sort shuffling by using declarative update types

### Patch Changes

- @osdk/api@2.8.0-beta.21
- @osdk/client.unstable@2.8.0-beta.21
- @osdk/generator-converters@2.8.0-beta.21

## 2.8.0-beta.20

### Patch Changes

- @osdk/api@2.8.0-beta.20
- @osdk/client.unstable@2.8.0-beta.20
- @osdk/generator-converters@2.8.0-beta.20

## 2.8.0-beta.19

### Patch Changes

- @osdk/api@2.8.0-beta.19
- @osdk/client.unstable@2.8.0-beta.19
- @osdk/generator-converters@2.8.0-beta.19

## 2.8.0-beta.18

### Minor Changes

- c8384de: Add experimental branch param.

### Patch Changes

- @osdk/api@2.8.0-beta.18
- @osdk/client.unstable@2.8.0-beta.18
- @osdk/generator-converters@2.8.0-beta.18

## 2.8.0-beta.17

### Minor Changes

- 8c30908: Add support for lt and gt strings.

### Patch Changes

- Updated dependencies [8c30908]
  - @osdk/api@2.8.0-beta.17
  - @osdk/client.unstable@2.8.0-beta.17
  - @osdk/generator-converters@2.8.0-beta.17

## 2.8.0-beta.16

### Minor Changes

- 09e5659: add $select support to observable client and react hooks
- 2ebe62c: package and bundle size optimizations

### Patch Changes

- Updated dependencies [6941b4f]
  - @osdk/client.unstable@2.8.0-beta.16
  - @osdk/api@2.8.0-beta.16
  - @osdk/generator-converters@2.8.0-beta.16

## 2.8.0-beta.15

### Minor Changes

- dfc8019: Preserve derived property values when subscription updates write to RDP cache keys

### Patch Changes

- @osdk/api@2.8.0-beta.15
- @osdk/client.unstable@2.8.0-beta.15
- @osdk/generator-converters@2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- e64bf0b: Expose getWireObjectSet, isObjectSet, and WireObjectSet type for reading wire object set definitions
- baba327: return data=undefined during initial loading instead of data=[] to distinguish no data loaded yet from empty results
- d1ad4d1: Fix remapping query responses with structs that have null fields.
- 35f2f1a: Add Media inputs/outputs for Queries
- 71e28ef: Allow interface object sets in useObjectSet

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/api@2.8.0-beta.14
  - @osdk/client.unstable@2.8.0-beta.14
  - @osdk/generator-converters@2.8.0-beta.14
  - @osdk/shared.client.impl@1.8.0-beta.2
  - @osdk/shared.net.errors@2.8.0-beta.2
  - @osdk/shared.net.fetch@1.8.0-beta.2

## 2.8.0-beta.13

### Minor Changes

- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [4470c0d]
  - @osdk/generator-converters@2.8.0-beta.13
  - @osdk/api@2.8.0-beta.13
  - @osdk/client.unstable@2.8.0-beta.13

## 2.8.0-beta.12

### Minor Changes

- 8825f8c: fix InterfaceListQuery ignoring rids option when creating object sets

### Patch Changes

- @osdk/api@2.8.0-beta.12
- @osdk/client.unstable@2.8.0-beta.12
- @osdk/generator-converters@2.8.0-beta.12

## 2.8.0-beta.11

### Minor Changes

- 642be5f: fix divide() sending wrong wire type and clean up list query view
- 525f277: update useOsdkAggregation to support composed object sets, async
- f5f95e2: support interface link constraints
- d80c234: add interface support to useOsdkObject

### Patch Changes

- Updated dependencies [f487a6a]
  - @osdk/client.unstable@2.8.0-beta.11
  - @osdk/api@2.8.0-beta.11
  - @osdk/generator-converters@2.8.0-beta.11

## 2.8.0-beta.10

### Minor Changes

- 27a5902: Filter derived property keys from websocket object set subscriptions

### Patch Changes

- Updated dependencies [972bda6]
  - @osdk/client.unstable@2.8.0-beta.10
  - @osdk/api@2.8.0-beta.10
  - @osdk/generator-converters@2.8.0-beta.10

## 2.8.0-beta.9

### Minor Changes

- abb0e0f: Bump Platform SDK dependencies
- abb0e0f: Add transactionId to Actions.apply call

### Patch Changes

- Updated dependencies [abb0e0f]
  - @osdk/generator-converters@2.8.0-beta.9
  - @osdk/api@2.8.0-beta.9
  - @osdk/client.unstable@2.8.0-beta.9

## 2.8.0-beta.8

### Patch Changes

- @osdk/api@2.8.0-beta.8
- @osdk/client.unstable@2.8.0-beta.8
- @osdk/generator-converters@2.8.0-beta.8

## 2.8.0-beta.7

### Minor Changes

- 4cd7389: Remove delay dependency

### Patch Changes

- Updated dependencies [034081a]
  - @osdk/client.unstable@2.8.0-beta.7
  - @osdk/api@2.8.0-beta.7
  - @osdk/generator-converters@2.8.0-beta.7

## 2.8.0-beta.6

### Minor Changes

- 8c60682: Fix shared ListQuery pageSize not respected for late-joining views
- 15e1686: support rids with pivotTo in observable list queries
- c9d954d: Add `tokenStorage` option to `createPublicOauthClient` to control refresh token storage. Supports `'localStorage'` (default), `'sessionStorage'` (recommended for shared devices), or `'none'` (most secure, re-authenticates on every page load).
- 044eb80: unify RDP canonicalization between useOsdkObjects and useObjectSet
- 9d234b9: support multi object usage in useLinks

### Patch Changes

- @osdk/api@2.8.0-beta.6
- @osdk/client.unstable@2.8.0-beta.6
- @osdk/generator-converters@2.8.0-beta.6

## 2.8.0-beta.5

### Patch Changes

- Updated dependencies [6499ff9]
  - @osdk/client.unstable@2.8.0-beta.5
  - @osdk/api@2.8.0-beta.5
  - @osdk/generator-converters@2.8.0-beta.5

## 2.8.0-beta.4

### Minor Changes

- 73e617e: expose dedupeInterval on useLinks and fix forced revalidation bypassing dedupeInterval
- 5848e3c: add a new View abstraction layer to fix a pageSize caching bug where multiple subscribers with different pageSize values would share cached data incorrectly

### Patch Changes

- @osdk/api@2.8.0-beta.4
- @osdk/client.unstable@2.8.0-beta.4
- @osdk/generator-converters@2.8.0-beta.4

## 2.8.0-beta.3

### Minor Changes

- 26cec61: Improves invalid where clause undefined key error message
- 0d174a2: useOsdkFunction typing updates

### Patch Changes

- @osdk/api@2.8.0-beta.3
- @osdk/client.unstable@2.8.0-beta.3
- @osdk/generator-converters@2.8.0-beta.3

## 2.8.0-beta.2

### Patch Changes

- Updated dependencies [e462938]
  - @osdk/client.unstable@2.8.0-beta.2
  - @osdk/api@2.8.0-beta.2
  - @osdk/generator-converters@2.8.0-beta.2

## 2.7.0-beta.14

### Minor Changes

- 24730c7: fix rdp pivot behavior
- ecd18e2: fix pivotTo with where usage

### Patch Changes

- @osdk/api@2.7.0-beta.14
- @osdk/client.unstable@2.7.0-beta.14
- @osdk/generator-converters@2.7.0-beta.14

## 2.7.0-beta.13

### Minor Changes

- fb83808: Allow arrays to use all subtype filters

### Patch Changes

- Updated dependencies [fb83808]
  - @osdk/api@2.7.0-beta.13
  - @osdk/client.unstable@2.7.0-beta.13
  - @osdk/generator-converters@2.7.0-beta.13

## 2.7.0-beta.12

### Minor Changes

- 3fc5fe6: fix interface loading
- bb9d25c: Allow requesting rids for OSW updates

### Patch Changes

- Updated dependencies [bb9d25c]
  - @osdk/api@2.7.0-beta.12
  - @osdk/client.unstable@2.7.0-beta.12
  - @osdk/generator-converters@2.7.0-beta.12

## 2.7.0-beta.11

### Minor Changes

- 6cfe14a: add new useOsdkFunction hook and supporting client infrastructure
- ec6ad57: guard against empty ontology edits in actions
- 38d5958: fix order by via key stabilization
- d5cfc38: Add null option to actions to allow clearing data

### Patch Changes

- Updated dependencies [d5cfc38]
  - @osdk/api@2.7.0-beta.11
  - @osdk/client.unstable@2.7.0-beta.11
  - @osdk/generator-converters@2.7.0-beta.11

## 2.7.0-beta.10

### Minor Changes

- db44f6b: Add property security metadata to objects when requested
- 266b901: Fix queries that return arrays of objects.

### Patch Changes

- Updated dependencies [db44f6b]
- Updated dependencies [24a1e29]
  - @osdk/api@2.7.0-beta.10
  - @osdk/client.unstable@2.7.0-beta.10
  - @osdk/generator-converters@2.7.0-beta.10

## 2.7.0-beta.9

### Minor Changes

- 6b27d8a: fix sorting strategy initialization for ListQuery and ObjectSetQuery

### Patch Changes

- Updated dependencies [8381ac2]
- Updated dependencies [c95f3bc]
  - @osdk/client.unstable@2.7.0-beta.9
  - @osdk/api@2.7.0-beta.9
  - @osdk/generator-converters@2.7.0-beta.9

## 2.7.0-beta.8

### Minor Changes

- c6124eb: Add ability to flush edits to transactions

### Patch Changes

- @osdk/api@2.7.0-beta.8
- @osdk/client.unstable@2.7.0-beta.8
- @osdk/generator-converters@2.7.0-beta.8

## 2.7.0-beta.7

### Minor Changes

- adca853: fix fetchMore behavior
- 0b0be9f: fix object spread related bug by using createOsdkObject

### Patch Changes

- @osdk/api@2.7.0-beta.7
- @osdk/client.unstable@2.7.0-beta.7
- @osdk/generator-converters@2.7.0-beta.7

## 2.7.0-beta.6

### Minor Changes

- c332598: Adds experimental platform API hooks to fetch Foundry users
- 0b2cd91: fix SimplePropertyDef issue, wire RDPs through, update names

### Patch Changes

- Updated dependencies [c9ca08d]
  - @osdk/api@2.7.0-beta.6
  - @osdk/client.unstable@2.7.0-beta.6
  - @osdk/generator-converters@2.7.0-beta.6

## 2.7.0-beta.5

### Minor Changes

- dc33f68: Add Transaction ID to Queries

### Patch Changes

- Updated dependencies [dc33f68]
  - @osdk/generator-converters@2.7.0-beta.5
  - @osdk/api@2.7.0-beta.5
  - @osdk/client.unstable@2.7.0-beta.5

## 2.7.0-beta.4

### Minor Changes

- 1e3c147: Add experimental_asyncIterLinks method on object sets

### Patch Changes

- Updated dependencies [1e3c147]
  - @osdk/api@2.7.0-beta.4
  - @osdk/client.unstable@2.7.0-beta.4
  - @osdk/generator-converters@2.7.0-beta.4

## 2.7.0-beta.3

### Minor Changes

- a23784c: wire action edit response types through for useOsdkAction
- f0a57a5: Use new interface property fields to include interface property types in codegen

### Patch Changes

- Updated dependencies [448763f]
- Updated dependencies [f0a57a5]
  - @osdk/api@2.7.0-beta.3
  - @osdk/generator-converters@2.7.0-beta.3
  - @osdk/client.unstable@2.7.0-beta.3

## 2.7.0-beta.2

### Minor Changes

- 03db734: Move platform SDK deps to pnpm catalog
- c8da6b7: fix useLinks sorting strategy initialization

### Patch Changes

- @osdk/api@2.7.0-beta.2
- @osdk/client.unstable@2.7.0-beta.2
- @osdk/generator-converters@2.7.0-beta.2

## 2.6.0-beta.13

### Minor Changes

- 84f0eef: Bumping OSDK apis
- 486ef7e: Deprecate multiplicity in query params/outputs
- ea077c6: Change asType to narrowToType

### Patch Changes

- Updated dependencies [84f0eef]
- Updated dependencies [486ef7e]
- Updated dependencies [ea077c6]
  - @osdk/generator-converters@2.6.0-beta.13
  - @osdk/api@2.6.0-beta.13
  - @osdk/client.unstable@2.6.0-beta.13

## 2.6.0-beta.12

### Minor Changes

- 9961f06: fix order by via key stabilization

### Patch Changes

- @osdk/api@2.6.0-beta.12
- @osdk/client.unstable@2.6.0-beta.12
- @osdk/generator-converters@2.6.0-beta.12

## 2.6.0-beta.11

### Minor Changes

- c5a3815: Add new auto fetch more behavior to useOsdkObjects

### Patch Changes

- @osdk/api@2.6.0-beta.11
- @osdk/client.unstable@2.6.0-beta.11
- @osdk/generator-converters@2.6.0-beta.11

## 2.6.0-beta.10

### Minor Changes

- 3fbb596: Pipe through transactionId to endpoints that load data via object sets

### Patch Changes

- Updated dependencies [3fbb596]
  - @osdk/generator-converters@2.6.0-beta.10
  - @osdk/api@2.6.0-beta.10
  - @osdk/client.unstable@2.6.0-beta.10

## 2.6.0-beta.9

### Patch Changes

- Updated dependencies [b307201]
  - @osdk/api@2.6.0-beta.9
  - @osdk/client.unstable@2.6.0-beta.9
  - @osdk/generator-converters@2.6.0-beta.9

## 2.6.0-beta.8

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.
- e62c692: Allow all applicable filters for struct sub properties to be applied on struct arrays

### Patch Changes

- Updated dependencies [a1ffb20]
- Updated dependencies [e62c692]
  - @osdk/generator-converters@2.6.0-beta.8
  - @osdk/api@2.6.0-beta.8
  - @osdk/client.unstable@2.6.0-beta.8

## 2.6.0-beta.7

### Minor Changes

- 507ec7f: Allows top level filters with an implied and clause to support a combination of a not and and clause

### Patch Changes

- @osdk/api@2.6.0-beta.7
- @osdk/client.unstable@2.6.0-beta.7
- @osdk/generator-converters@2.6.0-beta.7

## 2.6.0-beta.6

### Minor Changes

- b959085: Fix nested array query param type handling

### Patch Changes

- Updated dependencies [b959085]
  - @osdk/generator-converters@2.6.0-beta.6
  - @osdk/api@2.6.0-beta.6
  - @osdk/client.unstable@2.6.0-beta.6

## 2.6.0-beta.5

### Minor Changes

- b48526f: fix ListQuery websocket subscription management

### Patch Changes

- Updated dependencies [2556c64]
  - @osdk/api@2.6.0-beta.5
  - @osdk/client.unstable@2.6.0-beta.5
  - @osdk/generator-converters@2.6.0-beta.5

## 2.6.0-beta.4

### Minor Changes

- 61eb5b0: Add heartbeat to object set subscriptions
- e7bf02a: Add RDP support to React toolkit

### Patch Changes

- Updated dependencies [7fd788b]
- Updated dependencies [e7bf02a]
  - @osdk/client.unstable@2.6.0-beta.4
  - @osdk/api@2.6.0-beta.4
  - @osdk/generator-converters@2.6.0-beta.4

## 2.6.0-beta.3

### Minor Changes

- 831a285: Added relative time formatting
- 3fa28d4: Add support for date and time formatting

### Patch Changes

- @osdk/api@2.6.0-beta.3
- @osdk/client.unstable@2.6.0-beta.3
- @osdk/generator-converters@2.6.0-beta.3

## 2.6.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata
- c4f8529: Add stub for getFormattedValue in experimental mode
- b762231: Add boolean formatting
- f7ae38a: Allow exact matching for arrays of structs
- f085283: Add support for numeric formatting

### Patch Changes

- Updated dependencies [84e61fc]
- Updated dependencies [c4f8529]
- Updated dependencies [f7ae38a]
  - @osdk/generator-converters@2.6.0-beta.2
  - @osdk/api@2.6.0-beta.2
  - @osdk/client.unstable@2.6.0-beta.2

## 2.5.0-beta.15

### Minor Changes

- b01375c: Fire and forget query metadata loads if no parameters
- 6e60727: Export extractPrimaryKetFromObjectSpecifier from client

### Patch Changes

- @osdk/api@2.5.0-beta.15
- @osdk/client.unstable@2.5.0-beta.15
- @osdk/generator-converters@2.5.0-beta.15

## 2.5.2

### Patch Changes

- @osdk/api@2.5.2
- @osdk/client.unstable@2.5.2
- @osdk/generator-converters@2.5.2

## 2.5.1

### Patch Changes

- 099b4d8: Fix nested array query param type handling
- Updated dependencies [099b4d8]
  - @osdk/generator-converters@2.5.1
  - @osdk/api@2.5.1
  - @osdk/client.unstable@2.5.1

## 2.5.0

### Patch Changes

- 322c5bc: Simulated release
- b05075d: Add fix for interface links.
- d797f0c: Falsy values other than undefined or null do not throw for query map responses
- 7160276: Add order by relevance support to nearest neighbors
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- ab29baa: make dedupeIntervals dynamic
- 85e8edb: Fix unhandled promise rejection error.
- eeaf8eb: refactor ListQuery into InterfaceListQuery and ObjectListQuery
- 3d7461d: Fix applyQuery for marketplace installations
- 7bdac45: Update Platform SDK dependency
- 37eb75b: remove features not supported for RC
- 7b97128: add useObjectSet hook
- b9e9a88: Refactor Observable Client with enhanced observer architecture
  - Restructure observable implementation with dedicated observer classes (LinkObservers, ListObservers, ObjectObservers)
  - Improve type safety for link observation operations with enhanced generic constraints
  - Add QuerySubscription and UnsubscribableWrapper for better encapsulation
  - Maintain API compatibility while improving internal architecture

- 76905f5: Remove undefined type from aggregation $group value
- 48d52b7: Parallelize network request for getting object metadata when doing simple object fetches.
- a96d89e: Update Platform SDK dependencies
- 48040a8: add exponential backoff behavior for ObjectSetListener websocket nextConnectTime
- 20962bc: Add a new experimental fetchPageByRidNoType method
- cbcf2ad: Add branching support
- 052a96b: Add $link support.
- f49171a: Remaps simple API names for orderby and select arguments to match expected fully qualified API names
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [badfbc4]
- Updated dependencies [a6f49e9]
- Updated dependencies [a6f49e9]
- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [a00d2ed]
- Updated dependencies [7bdac45]
- Updated dependencies [37eb75b]
- Updated dependencies [7b97128]
- Updated dependencies [76905f5]
- Updated dependencies [a96d89e]
- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [cbcf2ad]
- Updated dependencies [04fe946]
- Updated dependencies [052a96b]
- Updated dependencies [ca1fabe]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0
  - @osdk/client.unstable@2.5.0
  - @osdk/generator-converters@2.5.0
  - @osdk/shared.client.impl@1.5.0
  - @osdk/shared.net.errors@2.5.0
  - @osdk/shared.net.fetch@1.5.0

## 2.5.0-rc.15

### Patch Changes

- 37eb75b: remove features not supported for RC
- Updated dependencies [37eb75b]
  - @osdk/api@2.5.0-rc.15
  - @osdk/client.unstable@2.5.0-rc.15
  - @osdk/generator-converters@2.5.0-rc.15

## 2.5.0-beta.14

### Minor Changes

- b7edfb5: Add support for object type casts

### Patch Changes

- Updated dependencies [9dd5a63]
- Updated dependencies [e62408b]
- Updated dependencies [b7edfb5]
  - @osdk/client.unstable@2.5.0-beta.14
  - @osdk/api@2.5.0-beta.14
  - @osdk/generator-converters@2.5.0-beta.14

## 2.5.0-beta.13

### Patch Changes

- @osdk/api@2.5.0-beta.13
- @osdk/client.unstable@2.5.0-beta.13
- @osdk/generator-converters@2.5.0-beta.13

## 2.5.0-beta.12

### Minor Changes

- 85e8edb: Fix unhandled promise rejection error.

### Patch Changes

- @osdk/api@2.5.0-beta.12
- @osdk/client.unstable@2.5.0-beta.12
- @osdk/generator-converters@2.5.0-beta.12

## 2.5.0-beta.11

### Minor Changes

- 7b97128: add useObjectSet hook

### Patch Changes

- Updated dependencies [7b97128]
  - @osdk/api@2.5.0-beta.11
  - @osdk/client.unstable@2.5.0-beta.11
  - @osdk/generator-converters@2.5.0-beta.11

## 2.5.0-beta.10

### Minor Changes

- 48040a8: add exponential backoff behavior for ObjectSetListener websocket nextConnectTime

### Patch Changes

- @osdk/api@2.5.0-beta.10
- @osdk/client.unstable@2.5.0-beta.10
- @osdk/generator-converters@2.5.0-beta.10

## 2.5.0-beta.9

### Minor Changes

- eeaf8eb: refactor ListQuery into InterfaceListQuery and ObjectListQuery
- f49171a: Remaps simple API names for orderby and select arguments to match expected fully qualified API names

### Patch Changes

- @osdk/api@2.5.0-beta.9
- @osdk/client.unstable@2.5.0-beta.9
- @osdk/generator-converters@2.5.0-beta.9

## 2.5.0-beta.8

### Patch Changes

- Updated dependencies [ca1fabe]
  - @osdk/api@2.5.0-beta.8
  - @osdk/client.unstable@2.5.0-beta.8
  - @osdk/generator-converters@2.5.0-beta.8

## 2.5.0-beta.7

### Minor Changes

- ab29baa: make dedupeIntervals dynamic

### Patch Changes

- @osdk/api@2.5.0-beta.7
- @osdk/client.unstable@2.5.0-beta.7
- @osdk/generator-converters@2.5.0-beta.7

## 2.5.0-beta.6

### Minor Changes

- d797f0c: Falsy values other than undefined or null do not throw for query map responses
- cbcf2ad: Add branching support

### Patch Changes

- Updated dependencies [badfbc4]
- Updated dependencies [cbcf2ad]
- Updated dependencies [04fe946]
  - @osdk/shared.client.impl@1.5.0-beta.2
  - @osdk/shared.net.errors@2.5.0-beta.2
  - @osdk/shared.net.fetch@1.5.0-beta.2
  - @osdk/generator-converters@2.5.0-beta.6
  - @osdk/client.unstable@2.5.0-beta.6
  - @osdk/api@2.5.0-beta.6

## 2.5.0-beta.5

### Minor Changes

- 3d7461d: Fix applyQuery for marketplace installations
- 052a96b: Add $link support.

### Patch Changes

- Updated dependencies [052a96b]
  - @osdk/api@2.5.0-beta.5
  - @osdk/client.unstable@2.5.0-beta.5
  - @osdk/generator-converters@2.5.0-beta.5

## 2.5.0-beta.4

### Minor Changes

- a00d2ed: Update Platform SDK dependencies
- a96d89e: Update Platform SDK dependencies

### Patch Changes

- Updated dependencies [a00d2ed]
- Updated dependencies [a96d89e]
  - @osdk/generator-converters@2.5.0-beta.4
  - @osdk/api@2.5.0-beta.4
  - @osdk/client.unstable@2.5.0-beta.4

## 2.5.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency
- 20962bc: Add a new experimental fetchPageByRidNoType method

### Patch Changes

- Updated dependencies [7bdac45]
- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [e48be06]
  - @osdk/generator-converters@2.5.0-beta.3
  - @osdk/api@2.5.0-beta.3
  - @osdk/client.unstable@2.5.0-beta.3

## 2.5.0-beta.2

### Minor Changes

- b05075d: Add fix for interface links.
- 7160276: Add order by relevance support to nearest neighbors
- 7cdab1d: Update platform sdk dependencies
- b9e9a88: Refactor Observable Client with enhanced observer architecture
  - Restructure observable implementation with dedicated observer classes (LinkObservers, ListObservers, ObjectObservers)
  - Improve type safety for link observation operations with enhanced generic constraints
  - Add QuerySubscription and UnsubscribableWrapper for better encapsulation
  - Maintain API compatibility while improving internal architecture

- 76905f5: Remove undefined type from aggregation $group value
- 48d52b7: Parallelize network request for getting object metadata when doing simple object fetches.

### Patch Changes

- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [76905f5]
  - @osdk/api@2.5.0-beta.2
  - @osdk/generator-converters@2.5.0-beta.2
  - @osdk/client.unstable@2.5.0-beta.2

## 2.4.0-beta.17

### Minor Changes

- 06fd45a: Export createObjectSpecifierFromPrimaryKey

### Patch Changes

- @osdk/api@2.4.0-beta.17
- @osdk/client.unstable@2.4.0-beta.17
- @osdk/generator-converters@2.4.0-beta.17

## 2.4.0-beta.16

### Minor Changes

- c763807: Fix hydrate method for object rids to work with interfaces.

### Patch Changes

- @osdk/api@2.4.0-beta.16
- @osdk/client.unstable@2.4.0-beta.16
- @osdk/generator-converters@2.4.0-beta.16

## 2.4.0-beta.15

### Minor Changes

- d2d36e1: Fix module resolution for node when importing unstable code

### Patch Changes

- @osdk/api@2.4.0-beta.15
- @osdk/client.unstable@2.4.0-beta.15
- @osdk/generator-converters@2.4.0-beta.15

## 2.4.0-beta.14

### Patch Changes

- Updated dependencies [5c76e33]
  - @osdk/client.unstable@2.4.0-beta.14
  - @osdk/api@2.4.0-beta.14
  - @osdk/generator-converters@2.4.0-beta.14

## 2.4.0-beta.13

### Minor Changes

- 4bc848b: Add interface link support.

### Patch Changes

- Updated dependencies [4bc848b]
  - @osdk/generator-converters@2.4.0-beta.13
  - @osdk/api@2.4.0-beta.13
  - @osdk/client.unstable@2.4.0-beta.13

## 2.4.0-beta.12

### Minor Changes

- 402eb67: Fix hydrate to support interface object sets.

### Patch Changes

- @osdk/api@2.4.0-beta.12
- @osdk/client.unstable@2.4.0-beta.12
- @osdk/generator-converters@2.4.0-beta.12

## 2.4.0-beta.11

### Patch Changes

- Updated dependencies [f277b30]
  - @osdk/generator-converters@2.4.0-beta.11
  - @osdk/api@2.4.0-beta.11
  - @osdk/client.unstable@2.4.0-beta.11

## 2.4.0-beta.10

### Minor Changes

- f022ffe: Add experimental transactions shape

### Patch Changes

- @osdk/api@2.4.0-beta.10
- @osdk/client.unstable@2.4.0-beta.10
- @osdk/generator-converters@2.4.0-beta.10

## 2.4.0-beta.9

### Minor Changes

- 9101bad: Adds "includeNullValues" option for exact match filters

### Patch Changes

- Updated dependencies [9101bad]
  - @osdk/api@2.4.0-beta.9
  - @osdk/generator-converters@2.4.0-beta.9
  - @osdk/client.unstable@2.4.0-beta.9

## 2.4.0-beta.8

### Minor Changes

- 9f4fe9e: Add new types mapping for internal creation workflow.

### Patch Changes

- Updated dependencies [9f4fe9e]
  - @osdk/api@2.4.0-beta.8
  - @osdk/generator-converters@2.4.0-beta.8
  - @osdk/client.unstable@2.4.0-beta.8

## 2.4.0-beta.7

### Patch Changes

- @osdk/api@2.4.0-beta.7
- @osdk/client.unstable@2.4.0-beta.7
- @osdk/generator-converters@2.4.0-beta.7

## 2.4.0-beta.6

### Patch Changes

- Updated dependencies [764e5f1]
  - @osdk/client.unstable@2.4.0-beta.6
  - @osdk/api@2.4.0-beta.6
  - @osdk/generator-converters@2.4.0-beta.6

## 2.4.0-beta.5

### Patch Changes

- @osdk/api@2.4.0-beta.5
- @osdk/client.unstable@2.4.0-beta.5
- @osdk/generator-converters@2.4.0-beta.5

## 2.4.0-beta.4

### Patch Changes

- Updated dependencies [a01b8d4]
  - @osdk/client.unstable@2.4.0-beta.4
  - @osdk/api@2.4.0-beta.4
  - @osdk/generator-converters@2.4.0-beta.4

## 2.4.0-beta.3

### Patch Changes

- Updated dependencies [988bf66]
  - @osdk/client.unstable@2.4.0-beta.3
  - @osdk/api@2.4.0-beta.3
  - @osdk/generator-converters@2.4.0-beta.3

## 2.4.0-beta.2

### Minor Changes

- 8c95154: Add nearestNeighbor support
- c32dcf2: Add a metadata field to all loaded objects
- 37c7c0b: Add validateAction support to useOsdkAction hook

  The `useOsdkAction` hook in `@osdk/react` now provides a `validateAction` function that allows you to check if an action is valid without executing it. This is useful for providing real-time validation feedback to users before they commit to performing an action.

  ### New features:
  - **validateAction**: A new async function that validates action parameters without executing the action
  - **isValidating**: A boolean state that indicates when validation is in progress
  - **validationResult**: Contains the validation response from the server, including whether the action is valid and any validation errors

  ### Example usage:

  ```tsx
  const { applyAction, validateAction, isValidating, validationResult } =
    useOsdkAction(myAction);

  // Validate without executing
  await validateAction({ param1: "value" });

  // Check validation result
  if (validationResult?.result === "VALID") {
    console.log("Action is valid!");
  } else {
    console.log("Validation failed:", validationResult);
  }
  ```

  ### Implementation details:
  - Multiple validation calls can be made - new calls automatically cancel previous pending validations
  - Validation and action execution are mutually exclusive - you cannot validate while an action is being applied and vice versa
  - The underlying `ObservableClient` in `@osdk/client` has been extended with a `validateAction` method to support this functionality

### Patch Changes

- Updated dependencies [29d2ada]
- Updated dependencies [8c95154]
- Updated dependencies [c32dcf2]
  - @osdk/api@2.4.0-beta.2
  - @osdk/generator-converters@2.4.0-beta.2
  - @osdk/client.unstable@2.4.0-beta.2

## 2.3.0-beta.10

### Minor Changes

- 991dbd4: Async function metadata
- 266b756: Add consistency for async iter calls.
- 8d69555: Add hydrateObjectSetFromObjectRids util.

### Patch Changes

- Updated dependencies [0cc9cad]
  - @osdk/client.unstable@2.3.0-beta.10
  - @osdk/api@2.3.0-beta.10
  - @osdk/generator-converters@2.3.0-beta.10

## 2.3.0-beta.9

### Minor Changes

- 5a15cfd: Added fixed dependency to API for beta package.

### Patch Changes

- Updated dependencies [7d232fb]
  - @osdk/client.unstable@2.3.0-beta.9
  - @osdk/api@2.3.0-beta.9
  - @osdk/generator-converters@2.3.0-beta.9

## 2.3.0-beta.8

### Patch Changes

- Updated dependencies [12d599f]
  - @osdk/api@2.3.0-beta.8
  - @osdk/generator-converters@2.3.0-beta.8
  - @osdk/client.unstable@2.3.0-beta.8

## 2.3.0-beta.7

### Minor Changes

- 2a23cca: ObservableClient now adds to the fetch-user-agent
- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [f8db93d]
  - @osdk/generator-converters@2.3.0-beta.7
  - @osdk/client.unstable@2.3.0-beta.7
  - @osdk/api@2.3.0-beta.7

## 2.3.0-beta.6

### Minor Changes

- 9839eab: Bumps conjure-lite
- cd911a6: Properly handles lat,long strings in action arguments
- 2c800e5: Fix bug where we sent over longitude/latitude for geohash properties, when the backend actually expects latitude/longitude.
- cd911a6: ObservableClient can now do optimistic writes for deletes

### Patch Changes

- Updated dependencies [9839eab]
  - @osdk/client.unstable@2.3.0-beta.6
  - @osdk/api@2.3.0-beta.6
  - @osdk/generator-converters@2.3.0-beta.6

## 2.3.0-beta.5

### Patch Changes

- Updated dependencies [d6bccdf]
- Updated dependencies [e8c4aed]
  - @osdk/client.unstable@2.3.0-beta.5
  - @osdk/api@2.3.0-beta.5
  - @osdk/generator-converters@2.3.0-beta.5

## 2.3.0-beta.4

### Minor Changes

- 43c5547: Add 'getMediaReference' method to Media
- 3736624: Ensure count operations return numbers
- 3b5ccaa: Fix orderBy argument on object load methods

### Patch Changes

- Updated dependencies [43c5547]
- Updated dependencies [cc2ce5f]
- Updated dependencies [a6c01ff]
- Updated dependencies [ef46ed6]
- Updated dependencies [3408ea9]
- Updated dependencies [3b5ccaa]
  - @osdk/api@2.3.0-beta.4
  - @osdk/client.unstable@2.3.0-beta.4
  - @osdk/generator-converters@2.3.0-beta.4

## 2.3.0-beta.3

### Patch Changes

- Updated dependencies [474f4ca]
  - @osdk/client.unstable@2.3.0-beta.3
  - @osdk/api@2.3.0-beta.3
  - @osdk/generator-converters@2.3.0-beta.3

## 2.3.0-beta.2

### Patch Changes

- @osdk/api@2.3.0-beta.2
- @osdk/client.unstable@2.3.0-beta.2
- @osdk/generator-converters@2.3.0-beta.2

## 2.2.0

### Patch Changes

- 322c5bc: Simulated release
- b61e9f5: Make Query Map Types Optional
- 7416ce4: Adds deleted objects and links returned from applyAction
- 1ba3871: Support $clone for interface objects
- 12843cb: Add ability to load all underlying properties of an interface.
- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- cdd3154: Revert allowing explicitly passing undefined values to reset on actions
- 56aa502: Improves exposed APIs
- abe4897: Removes support for boolean primary keys
- 63b2e63: Update Platform SDK Dependencies
- cddfbf9: Adds default value option to group by
- 5a12181: Quick fix for geohash params.
- 2ce3659: Update underlying pagination size for async iter.
- 7416ce4: Update Platform SDK Dependencies
- 26c2d95: Add experimental function to load page of objects by rid.
- 430dee3: JSdoc for object properties are generated
- 397f906: Ensure count operations return numbers
- 488b51c: Add support for using aggregations and GeoJSON types from runtime derived properties
- fccd9ac: "Allow selecting derived properties"
- 5665b18: Remove selection RDPs from the API
- 761e69d: Added type safety to createMediaReference
- 889e84b: Release
- 62e5965: Removed unneeded lint statements.
- ed69666: Update conjure-lite to 0.7.1
- c92fe73: Add OsdkConfig utils to client/unstable
- 2517750: observeList should work for interfaces and have the fully loaded content
- 4183a55: Refactor OsdkBase to avoid breaks with type not being discoverable
- 1e16dcb: Exposes MinimalLogger and BrowserLogger via @osdk/client/internal
- 70b4464: Fix types for RDPs
- 2f6206c: Improvements to @osdk/react
- 81c0d8c: Client will now provide a default logger to console.error if none is provided
- 81c0d8c: ObservableClient now queues up object loads for bulk processing
- 791e655: Add support for geoshape and geohash action parameters.
- 317b555: Release
- 879b6c3: Include a more descriptive error message for multiple filters on a single property filter clause
- 63b2e63: Supports generating queries for entrySet function types
- 2517750: Provides efficient OrderByCanonicalizer
- 1e16dcb: Default logging is error level only
- f4370e3: Fixes error when using intersection, subtraction, or union object sets
- ea4e4b1: Fix attachments to be upload sequentially rather than in parallel.
- a146ce4: Cleanup RDP API
- cc380b5: Use the latest Platform APIs
- e873024: Fixes issues requiring msw and p-defer
- 88591f7: Small fixes for ObjectSpecifier
- 751e5b3: Use client as peer dep in functions package.
- 805df40: Fix interface action types.
- fe0cc43: Experimental react changes
- 2517750: Initial internal architecture document for ObservableClient
- 5467a0f: Fix orderBy argument on object load methods
- 2517750: subscribe in ObservableClient now uses Observer
- 63b2e63: Adds ObjectSpecifiers to generated OSDK objects
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [b68adea]
- Updated dependencies [c6bee50]
- Updated dependencies [7416ce4]
- Updated dependencies [6eeb423]
- Updated dependencies [7170fd1]
- Updated dependencies [12843cb]
- Updated dependencies [ad93d55]
- Updated dependencies [a08bdfb]
- Updated dependencies [18ba34f]
- Updated dependencies [6abf078]
- Updated dependencies [f82767c]
- Updated dependencies [56aa502]
- Updated dependencies [0e874b1]
- Updated dependencies [abe4897]
- Updated dependencies [63b2e63]
- Updated dependencies [cddfbf9]
- Updated dependencies [7416ce4]
- Updated dependencies [23ea0e4]
- Updated dependencies [26c2d95]
- Updated dependencies [10da391]
- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
- Updated dependencies [6ac8f0b]
- Updated dependencies [fccd9ac]
- Updated dependencies [5e8e839]
- Updated dependencies [5665b18]
- Updated dependencies [46cede4]
- Updated dependencies [761e69d]
- Updated dependencies [889e84b]
- Updated dependencies [a6e5f89]
- Updated dependencies [ed69666]
- Updated dependencies [4183a55]
- Updated dependencies [70b4464]
- Updated dependencies [395ae07]
- Updated dependencies [37f8e60]
- Updated dependencies [791e655]
- Updated dependencies [317b555]
- Updated dependencies [63b2e63]
- Updated dependencies [a146ce4]
- Updated dependencies [3d0ab11]
- Updated dependencies [805df40]
- Updated dependencies [5467a0f]
- Updated dependencies [63b2e63]
  - @osdk/api@2.2.0
  - @osdk/client.unstable@2.2.0
  - @osdk/generator-converters@2.2.0
  - @osdk/shared.client.impl@1.2.0
  - @osdk/shared.net.errors@2.2.0
  - @osdk/shared.net.fetch@1.2.0

## 2.2.0-beta.23

### Minor Changes

- 4183a55: Refactor OsdkBase to avoid breaks with type not being discoverable

### Patch Changes

- Updated dependencies [4183a55]
  - @osdk/api@2.2.0-beta.23
  - @osdk/generator-converters@2.2.0-beta.23
  - @osdk/client.unstable@2.2.0-beta.23

## 2.2.0-beta.22

### Minor Changes

- 18ba34f: Adds the ability to generate and execute functions at pinned versions

### Patch Changes

- Updated dependencies [18ba34f]
  - @osdk/generator-converters@2.2.0-beta.22
  - @osdk/api@2.2.0-beta.22
  - @osdk/client.unstable@2.2.0-beta.22

## 2.2.0-beta.21

### Minor Changes

- 317b555: Release

### Patch Changes

- Updated dependencies [317b555]
  - @osdk/generator-converters@2.2.0-beta.21
  - @osdk/client.unstable@2.2.0-beta.21
  - @osdk/api@2.2.0-beta.21

## 2.2.0-beta.20

### Minor Changes

- 889e84b: Release

### Patch Changes

- Updated dependencies [889e84b]
  - @osdk/generator-converters@2.2.0-beta.20
  - @osdk/client.unstable@2.2.0-beta.20
  - @osdk/api@2.2.0-beta.20

## 2.2.0-beta.19

### Minor Changes

- 1f6842f: Send a null value for parameters explicitly set to undefined rather than dropping the field

### Patch Changes

- @osdk/api@2.2.0-beta.19
- @osdk/client.unstable@2.2.0-beta.19
- @osdk/generator-converters@2.2.0-beta.19

## 2.2.0-beta.18

### Minor Changes

- 56aa502: Improves exposed APIs

### Patch Changes

- Updated dependencies [56aa502]
- Updated dependencies [6ac8f0b]
  - @osdk/api@2.2.0-beta.18
  - @osdk/client.unstable@2.2.0-beta.18
  - @osdk/generator-converters@2.2.0-beta.18

## 2.2.0-beta.17

### Minor Changes

- b61e9f5: Make Query Map Types Optional
- abe4897: Removes support for boolean primary keys
- 5a12181: Quick fix for geohash params.
- 430dee3: JSdoc for object properties are generated
- 70b4464: Fix types for RDPs
- 791e655: Add support for geoshape and geohash action parameters.
- 751e5b3: Use client as peer dep in functions package.

### Patch Changes

- Updated dependencies [c6bee50]
- Updated dependencies [6eeb423]
- Updated dependencies [abe4897]
- Updated dependencies [70b4464]
- Updated dependencies [37f8e60]
- Updated dependencies [791e655]
  - @osdk/api@2.2.0-beta.17
  - @osdk/client.unstable@2.2.0-beta.17
  - @osdk/generator-converters@2.2.0-beta.17

## 2.2.0-beta.16

### Patch Changes

- Updated dependencies [395ae07]
  - @osdk/client.unstable@2.2.0-beta.16
  - @osdk/api@2.2.0-beta.16
  - @osdk/generator-converters@2.2.0-beta.16

## 2.2.0-beta.15

### Minor Changes

- ed69666: Update conjure-lite to 0.7.1
- 1e16dcb: Exposes MinimalLogger and BrowserLogger via @osdk/client/internal
- 1e16dcb: Default logging is error level only
- f4370e3: Fixes error when using intersection, subtraction, or union object sets
- cc380b5: Use the latest Platform APIs

### Patch Changes

- Updated dependencies [ed69666]
  - @osdk/client.unstable@2.2.0-beta.15
  - @osdk/api@2.2.0-beta.15
  - @osdk/generator-converters@2.2.0-beta.15

## 2.2.0-beta.14

### Patch Changes

- Updated dependencies [a08bdfb]
- Updated dependencies [6abf078]
  - @osdk/client.unstable@2.2.0-beta.14
  - @osdk/api@2.2.0-beta.14
  - @osdk/generator-converters@2.2.0-beta.14

## 2.2.0-beta.13

### Minor Changes

- 2ce3659: Update underlying pagination size for async iter.
- 488b51c: Add support for using aggregations and GeoJSON types from runtime derived properties
- e873024: Fixes issues requiring msw and p-defer
- 88591f7: Small fixes for ObjectSpecifier

### Patch Changes

- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
  - @osdk/api@2.2.0-beta.13
  - @osdk/generator-converters@2.2.0-beta.13
  - @osdk/client.unstable@2.2.0-beta.13

## 2.2.0-beta.12

### Minor Changes

- c92fe73: Add OsdkConfig utils to client/unstable

### Patch Changes

- @osdk/api@2.2.0-beta.12
- @osdk/client.unstable@2.2.0-beta.12
- @osdk/generator-converters@2.2.0-beta.12

## 2.2.0-beta.11

### Patch Changes

- Updated dependencies [7170fd1]
- Updated dependencies [10da391]
  - @osdk/api@2.2.0-beta.11
  - @osdk/client.unstable@2.2.0-beta.11
  - @osdk/generator-converters@2.2.0-beta.11

## 2.2.0-beta.10

### Minor Changes

- 81c0d8c: Client will now provide a default logger to console.error if none is provided
- 81c0d8c: ObservableClient now queues up object loads for bulk processing

### Patch Changes

- Updated dependencies [23ea0e4]
- Updated dependencies [5e8e839]
- Updated dependencies [46cede4]
  - @osdk/api@2.2.0-beta.10
  - @osdk/client.unstable@2.2.0-beta.10
  - @osdk/generator-converters@2.2.0-beta.10

## 2.2.0-beta.9

### Minor Changes

- 12843cb: Add ability to load all underlying properties of an interface.
- 2517750: observeList should work for interfaces and have the fully loaded content
- 2517750: Provides efficient OrderByCanonicalizer
- 2517750: Initial internal architecture document for ObservableClient
- 2517750: subscribe in ObservableClient now uses Observer

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
  - @osdk/api@2.2.0-beta.9
  - @osdk/generator-converters@2.2.0-beta.9
  - @osdk/client.unstable@2.2.0-beta.9

## 2.2.0-beta.8

### Minor Changes

- 1ba3871: Support $clone for interface objects
- 63b2e63: Update Platform SDK Dependencies
- 26c2d95: Add experimental function to load page of objects by rid.
- 63b2e63: Supports generating queries for entrySet function types
- 63b2e63: Adds ObjectSpecifiers to generated OSDK objects

### Patch Changes

- Updated dependencies [ad93d55]
- Updated dependencies [0e874b1]
- Updated dependencies [63b2e63]
- Updated dependencies [26c2d95]
- Updated dependencies [63b2e63]
- Updated dependencies [63b2e63]
  - @osdk/shared.net.errors@2.2.0-beta.2
  - @osdk/shared.net.fetch@1.2.0-beta.2
  - @osdk/api@2.2.0-beta.8
  - @osdk/generator-converters@2.2.0-beta.8
  - @osdk/shared.client.impl@1.2.0-beta.2
  - @osdk/client.unstable@2.2.0-beta.8

## 2.2.0-beta.7

### Minor Changes

- 7416ce4: Adds deleted objects and links returned from applyAction
- 7416ce4: Update Platform SDK Dependencies
- 879b6c3: Include a more descriptive error message for multiple filters on a single property filter clause
- 805df40: Fix interface action types.

### Patch Changes

- Updated dependencies [7416ce4]
- Updated dependencies [7416ce4]
- Updated dependencies [805df40]
  - @osdk/api@2.2.0-beta.7
  - @osdk/generator-converters@2.2.0-beta.7
  - @osdk/client.unstable@2.2.0-beta.7

## 2.2.0-beta.6

### Minor Changes

- cddfbf9: Adds default value option to group by
- ea4e4b1: Fix attachments to be upload sequentially rather than in parallel.

### Patch Changes

- Updated dependencies [b68adea]
- Updated dependencies [cddfbf9]
- Updated dependencies [a6e5f89]
  - @osdk/generator-converters@2.2.0-beta.6
  - @osdk/api@2.2.0-beta.6
  - @osdk/client.unstable@2.2.0-beta.6

## 2.2.0-beta.5

### Minor Changes

- 62e5965: Removed unneeded lint statements.
- 2f6206c: Improvements to @osdk/react

### Patch Changes

- @osdk/api@2.2.0-beta.5
- @osdk/client.unstable@2.2.0-beta.5
- @osdk/generator-converters@2.2.0-beta.5

## 2.2.0-beta.4

### Minor Changes

- fe0cc43: Experimental react changes

### Patch Changes

- @osdk/api@2.2.0-beta.4
- @osdk/client.unstable@2.2.0-beta.4
- @osdk/generator-converters@2.2.0-beta.4

## 2.2.0-beta.3

### Minor Changes

- 761e69d: Added type safety to createMediaReference

### Patch Changes

- Updated dependencies [761e69d]
  - @osdk/api@2.2.0-beta.3
  - @osdk/generator-converters@2.2.0-beta.3
  - @osdk/client.unstable@2.2.0-beta.3

## 2.2.0-beta.2

### Minor Changes

- fccd9ac: "Allow selecting derived properties"

### Patch Changes

- Updated dependencies [fccd9ac]
  - @osdk/api@2.2.0-beta.2
  - @osdk/generator-converters@2.2.0-beta.2
  - @osdk/client.unstable@2.2.0-beta.2

## 2.1.0

### Minor Changes

- 966d408: Rename type for base action parameter types.
- b773513: Fix onOutOfDate handler from being fired twice
- cddc196: Try-catches handlers called during subscription
- d794c19: Adding support for struct action params.
- 05febf4: Adds Reference Update support in subscribe
- 55c05f2: Remove runtime derived properties from external types.
- a06ec35: Fixes the lastFetchedValue on a Geotime Series property from reference updates
- 0dc40b0: Switch to OSDK.Instance
- 3703d81: Changed shared context to a version less error prone
- 6f50516: Fix bug where object return types in a query were not properly mapped when wrapped in a struct.
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 11a05cc: Updated subscribe api to make requesting properties optional
- 7865cb6: Add support for search on struct properties.
- e6fbd94: Export Attachment from client
- 9c4efe6: Support uploading media parameters through actions
- 0a7c747: Add support for timeseries sensors.
- 3ea2e79: Creates new export for internal helper functions
- 1812118: Add geotime support for OSDK.
- d927a1d: Throws error in createClient when passed an invalid ontology RID
- bc1761c: Update platform API dependencies.
- 656f975: Fixes attachment upload inputs sending incorrect in browser contexts
- f1145ff: Adds support for runtime derived properties
- 1c59d93: Allows interfaces to be used with subscribe
- f446d0c: Exposes $clone from OSDK Object instances
- c80ca45: Add ability to create interfaces through actions now.
- bb8b219: Use new external packages instead of the internal ones.
- 44e62f6: Updating fetch for auth and other packages.
- 03f95eb: Add support for interface params in actions.
- 91cfa3a: Fixing url parsing for client.
- 94463b6: Support objects as code
- 14624f7: Supports custom formatters in browser
- 1a89f23: Removing support for augmenting interfaces when fetching them.
- 9d35a1f: Remove unused imports
- c691c8b: Package now has experimental support for commonjs
- 749cf69: Remove experimental non null for now.
- f03e39f: Add a namespace type for listeners.
- d464009: improves interface api name mapping with api namespaces
- 11088aa: Fix where clause types so we don't accept more than one key in the clauses.
- 720218d: OSDK Client no longer uses javascript proxies for its objects. This results in a 13% increase in construction time but at 1kb per object reduction in memory
- 9298f75: Using new interface APIs for backend.
- eb27b54: Fix URL for experimental method
- 7a95618: Generate new OMS APIs
- f34b3d4: Add ability to fetch by rid, experimentally.
- d88fdb9: Adds methods to extract date strings from Dates and ISO-8601 strings
- 8eb2378: Fixes where clauses when objects have an api namespace
- acbfab9: Fixes where clauses for interfaces with no properties.
- c9da74c: Improves code quality by fixing linting errors
- 27f0f77: Interface instances are immutable just like object instances
- 015279b: Fix use of new interfaces api with preview flag.
- 62c1d63: Add support for reading media reference property in OSDK.
- 3c9ac22: Cleaning up where clause types.
- 91cfa3a: Fixing URL parsing for custom entry points.
- e86e91d: Internal property of Client is removed from output
- abfe4b3: Add support for reading struct properties.
- 27866a8: Removing interface argument for selecting object types. This is not supported in the new apis, and is not being used internally anywhere with the old apis.
- 0cd1603: Fixes AttachmentUpload for browser contexts
- a7a4aef: Removes dependency on crypto
- e5fe7c0: Adds experimental method to convert an object set into RID
- 1b2e8c9: Adds subscribe feature directly to client
- 9f3807c: Allows $in to take a readonly array
- d12c92b: Fixes process.env.NODE_ENV handling
- 0c56d21: Exposing fuzzy searching.
- e548b9b: Updates subscribe to return object updates
- 6671a39: Upgrade execa where used
- 5e78575: Fix queries that have response types with nested values, like arrays.
- ee6224b: Explicitly type aggregation types in queries.
- 1dc0228: Change experimental code style to prevent future breaks
- fa02ebf: Adds SLS dependency for object-set-watcher API
- 9af346e: Fixing proxy handlers.
- d3b3f35: Add's onSuccessfulSubscribe handler to subscribe functionality
- c682504: Locks dependency version of 3 internal libraries
- 9018dc2: Updating platform api dependencies.
- a6c320d: Internal optimization to reduce memory usage for unused interface objects
- 8026baf: Update interface support for .subscribe
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
- c537e2d: Remove unused imports.
- 3fc2ee6: Include more descriptive JS docs for public utils
- 0d8ac3b: Remove attachment from exports.
- 73fa373: Exports helper method to construct object sets from RIDs from internal utils
- 8e6a5f4: Avoid type-fest's IsAny as it doesn't always work
- 09eaf24: Update to latest platform sdks
- 71dfb4c: Now export all api shapes from client, so use that dependency instead.
- 2d5e648: Remove subscribe from experimental gate.
- c4f88a8: Removes circular dependency that may upset legacy tools like react-native
- d665147: Update platform sdk deps
- f19da8e: Remove where clause from aggregate options. This option was never actually doing anything before as it was not passed to the backend for processing, so we are removing it to prevent future confusion.

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [cddc196]
- Updated dependencies [d794c19]
- Updated dependencies [05febf4]
- Updated dependencies [55c05f2]
- Updated dependencies [0dc40b0]
- Updated dependencies [3703d81]
- Updated dependencies [25fd9f0]
- Updated dependencies [1b60b3d]
- Updated dependencies [11a05cc]
- Updated dependencies [7865cb6]
- Updated dependencies [9c4efe6]
- Updated dependencies [0a7c747]
- Updated dependencies [f0b519d]
- Updated dependencies [3ea2e79]
- Updated dependencies [1812118]
- Updated dependencies [bc1761c]
- Updated dependencies [656f975]
- Updated dependencies [f1145ff]
- Updated dependencies [f446d0c]
- Updated dependencies [c80ca45]
- Updated dependencies [bb8b219]
- Updated dependencies [44e62f6]
- Updated dependencies [03f95eb]
- Updated dependencies [91cfa3a]
- Updated dependencies [94463b6]
- Updated dependencies [1a89f23]
- Updated dependencies [9d35a1f]
- Updated dependencies [c691c8b]
- Updated dependencies [749cf69]
- Updated dependencies [f03e39f]
- Updated dependencies [11088aa]
- Updated dependencies [72c1905]
- Updated dependencies [9298f75]
- Updated dependencies [7a95618]
- Updated dependencies [f34b3d4]
- Updated dependencies [acbfab9]
- Updated dependencies [c9da74c]
- Updated dependencies [62c1d63]
- Updated dependencies [3c9ac22]
- Updated dependencies [1591f04]
- Updated dependencies [03e1941]
- Updated dependencies [963addb]
- Updated dependencies [abfe4b3]
- Updated dependencies [b79becf]
- Updated dependencies [27866a8]
- Updated dependencies [caf1abc]
- Updated dependencies [e5fe7c0]
- Updated dependencies [1b2e8c9]
- Updated dependencies [81b2fb2]
- Updated dependencies [9f3807c]
- Updated dependencies [ecd4aee]
- Updated dependencies [0c56d21]
- Updated dependencies [e548b9b]
- Updated dependencies [83e7ea3]
- Updated dependencies [ee6224b]
- Updated dependencies [1dc0228]
- Updated dependencies [6c60414]
- Updated dependencies [5fe2c8d]
- Updated dependencies [7d777eb]
- Updated dependencies [1132993]
- Updated dependencies [d3b3f35]
- Updated dependencies [c682504]
- Updated dependencies [785f663]
- Updated dependencies [9018dc2]
- Updated dependencies [6b6c8a1]
- Updated dependencies [c537e2d]
- Updated dependencies [73fa373]
- Updated dependencies [bf0e3b4]
- Updated dependencies [8e6a5f4]
- Updated dependencies [2b35ed4]
- Updated dependencies [09eaf24]
- Updated dependencies [2d5e648]
- Updated dependencies [06e66dc]
- Updated dependencies [31e7d70]
- Updated dependencies [d665147]
- Updated dependencies [f19da8e]
  - @osdk/generator-converters@2.1.0
  - @osdk/api@2.1.0
  - @osdk/shared.client.impl@1.1.0
  - @osdk/client.unstable@2.1.0
  - @osdk/shared.net.errors@2.1.0
  - @osdk/shared.net.fetch@1.1.0

## 2.1.0-beta.31

### Minor Changes

- bb8b219: Use new external packages instead of the internal ones.
- ee6224b: Explicitly type aggregation types in queries.

### Patch Changes

- Updated dependencies [bb8b219]
- Updated dependencies [81b2fb2]
- Updated dependencies [ecd4aee]
- Updated dependencies [ee6224b]
- Updated dependencies [5fe2c8d]
  - @osdk/generator-converters@2.1.0-beta.31
  - @osdk/api@2.1.0-beta.31
  - @osdk/client.unstable@2.1.0-beta.31

## 2.1.0-beta.30

### Minor Changes

- 966d408: Rename type for base action parameter types.
- f03e39f: Add a namespace type for listeners.
- 0d8ac3b: Remove attachment from exports.
- 2d5e648: Remove subscribe from experimental gate.

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [f03e39f]
- Updated dependencies [1591f04]
- Updated dependencies [785f663]
- Updated dependencies [2d5e648]
  - @osdk/generator-converters@2.1.0-beta.30
  - @osdk/api@2.1.0-beta.30
  - @osdk/client.unstable@2.1.0-beta.30

## 2.1.0-beta.29

### Minor Changes

- f1145ff: Adds support for runtime derived properties
- 8026baf: Update interface support for .subscribe

### Patch Changes

- Updated dependencies [f1145ff]
  - @osdk/api@2.1.0-beta.29
  - @osdk/generator-converters@2.1.0-beta.29
  - @osdk/client.unstable@2.1.0-beta.29

## 2.1.0-beta.28

### Minor Changes

- f446d0c: Exposes $clone from OSDK Object instances

### Patch Changes

- Updated dependencies [f446d0c]
  - @osdk/api@2.1.0-beta.28
  - @osdk/generator-converters@2.1.0-beta.28
  - @osdk/client.unstable@2.1.0-beta.28

## 2.1.0-beta.27

### Patch Changes

- @osdk/api@2.1.0-beta.27
- @osdk/client.unstable@2.1.0-beta.27
- @osdk/generator-converters@2.1.0-beta.27

## 2.1.0-beta.26

### Minor Changes

- 7865cb6: Add support for search on struct properties.
- e6fbd94: Export Attachment from client
- 9c4efe6: Support uploading media parameters through actions
- 44e62f6: Updating fetch for auth and other packages.
- 94463b6: Support objects as code
- f19da8e: Remove where clause from aggregate options. This option was never actually doing anything before as it was not passed to the backend for processing, so we are removing it to prevent future confusion.

### Patch Changes

- Updated dependencies [7865cb6]
- Updated dependencies [9c4efe6]
- Updated dependencies [44e62f6]
- Updated dependencies [94463b6]
- Updated dependencies [f19da8e]
  - @osdk/api@2.1.0-beta.26
  - @osdk/generator-converters@2.1.0-beta.26
  - @osdk/client.unstable@2.1.0-beta.26

## 2.1.0-beta.25

### Minor Changes

- c80ca45: Add ability to create interfaces through actions now.

### Patch Changes

- Updated dependencies [c80ca45]
  - @osdk/generator-converters@2.1.0-beta.25
  - @osdk/api@2.1.0-beta.25
  - @osdk/client.unstable@2.1.0-beta.25

## 2.1.0-beta.24

### Minor Changes

- 03f95eb: Add support for interface params in actions.
- c691c8b: Package now has experimental support for commonjs
- 3c9ac22: Cleaning up where clause types.

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/generator-converters@2.1.0-beta.24
  - @osdk/api@2.1.0-beta.24
  - @osdk/shared.client.impl@1.1.0-beta.5
  - @osdk/shared.net.errors@2.1.0-beta.2
  - @osdk/shared.net.fetch@1.1.0-beta.3
  - @osdk/client.unstable@2.1.0-beta.24

## 2.1.0-beta.23

### Minor Changes

- d794c19: Adding support for struct action params.
- 7a95618: Generate new OMS APIs
- 62c1d63: Add support for reading media reference property in OSDK.
- 3fc2ee6: Include more descriptive JS docs for public utils
- d665147: Update platform sdk deps

### Patch Changes

- Updated dependencies [d794c19]
- Updated dependencies [f0b519d]
- Updated dependencies [7a95618]
- Updated dependencies [62c1d63]
- Updated dependencies [83e7ea3]
- Updated dependencies [d665147]
  - @osdk/generator-converters@2.1.0-beta.23
  - @osdk/api@2.1.0-beta.23
  - @osdk/client.unstable@2.1.0-beta.23

## 2.1.0-beta.22

### Minor Changes

- c9da74c: Improves code quality by fixing linting errors
- 73fa373: Exports helper method to construct object sets from RIDs from internal utils

### Patch Changes

- Updated dependencies [c9da74c]
- Updated dependencies [73fa373]
  - @osdk/generator-converters@2.1.0-beta.22
  - @osdk/api@2.1.0-beta.22
  - @osdk/client.unstable@2.1.0-beta.22

## 2.1.0-beta.21

### Minor Changes

- 3ea2e79: Creates new export for internal helper functions
- 656f975: Fixes attachment upload inputs sending incorrect in browser contexts
- f34b3d4: Add ability to fetch by rid, experimentally.
- e86e91d: Internal property of Client is removed from output

### Patch Changes

- Updated dependencies [3ea2e79]
- Updated dependencies [656f975]
- Updated dependencies [f34b3d4]
- Updated dependencies [1132993]
  - @osdk/api@2.1.0-beta.21
  - @osdk/shared.net.fetch@1.1.0-beta.2
  - @osdk/generator-converters@2.1.0-beta.21
  - @osdk/shared.client.impl@1.1.0-beta.4
  - @osdk/client.unstable@2.1.0-beta.21

## 2.1.0-beta.20

### Minor Changes

- b773513: Fix onOutOfDate handler from being fired twice
- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.
- c537e2d: Remove unused imports.

### Patch Changes

- Updated dependencies [9d35a1f]
- Updated dependencies [abfe4b3]
- Updated dependencies [c537e2d]
- Updated dependencies [bf0e3b4]
- Updated dependencies [06e66dc]
  - @osdk/generator-converters@2.1.0-beta.20
  - @osdk/client.unstable@2.1.0-beta.20
  - @osdk/api@2.1.0-beta.20

## 2.1.0-beta.19

### Minor Changes

- cddc196: Try-catches handlers called during subscription
- 720218d: OSDK Client no longer uses javascript proxies for its objects. This results in a 13% increase in construction time but at 1kb per object reduction in memory
- eb27b54: Fix URL for experimental method
- 27f0f77: Interface instances are immutable just like object instances
- a7a4aef: Removes dependency on crypto
- 6671a39: Upgrade execa where used
- a6c320d: Internal optimization to reduce memory usage for unused interface objects

### Patch Changes

- Updated dependencies [cddc196]
  - @osdk/api@2.1.0-beta.19
  - @osdk/generator-converters@2.1.0-beta.19
  - @osdk/client.unstable@2.1.0-beta.19

## 2.1.0-beta.18

### Patch Changes

- @osdk/api@2.1.0-beta.18
- @osdk/client.unstable@2.1.0-beta.18
- @osdk/generator-converters@2.1.0-beta.18

## 2.1.0-beta.17

### Patch Changes

- Updated dependencies [1b60b3d]
  - @osdk/shared.client.impl@1.1.0-beta.3
  - @osdk/api@2.1.0-beta.17
  - @osdk/client.unstable@2.1.0-beta.17
  - @osdk/generator-converters@2.1.0-beta.17

## 2.1.0-beta.16

### Minor Changes

- e5fe7c0: Adds experimental method to convert an object set into RID

### Patch Changes

- Updated dependencies [e5fe7c0]
  - @osdk/api@2.1.0-beta.16
  - @osdk/generator-converters@2.1.0-beta.16
  - @osdk/client.unstable@2.1.0-beta.16

## 2.1.0-beta.15

### Minor Changes

- 1c59d93: Allows interfaces to be used with subscribe

### Patch Changes

- @osdk/api@2.1.0-beta.15
- @osdk/client.unstable@2.1.0-beta.15
- @osdk/generator-converters@2.1.0-beta.15

## 2.1.0-beta.14

### Minor Changes

- 0a7c747: Add support for timeseries sensors.
- 91cfa3a: Fixing url parsing for client.
- 015279b: Fix use of new interfaces api with preview flag.
- 91cfa3a: Fixing URL parsing for custom entry points.
- 0c56d21: Exposing fuzzy searching.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response

### Patch Changes

- Updated dependencies [0a7c747]
- Updated dependencies [91cfa3a]
- Updated dependencies [0c56d21]
- Updated dependencies [6b6c8a1]
  - @osdk/generator-converters@2.1.0-beta.14
  - @osdk/api@2.1.0-beta.14
  - @osdk/client.unstable@2.1.0-beta.14

## 2.1.0-beta.13

### Minor Changes

- c4f88a8: Removes circular dependency that may upset legacy tools like react-native

### Patch Changes

- @osdk/api@2.1.0-beta.13
- @osdk/client.unstable@2.1.0-beta.13
- @osdk/generator-converters@2.1.0-beta.13

## 2.1.0-beta.12

### Patch Changes

- @osdk/api@2.1.0-beta.12
- @osdk/client.unstable@2.1.0-beta.12
- @osdk/generator-converters@2.1.0-beta.12

## 2.1.0-beta.11

### Minor Changes

- bc1761c: Update platform API dependencies.
- 9298f75: Using new interface APIs for backend.

### Patch Changes

- Updated dependencies [bc1761c]
- Updated dependencies [9298f75]
- Updated dependencies [caf1abc]
  - @osdk/generator-converters@2.1.0-beta.11
  - @osdk/api@2.1.0-beta.11
  - @osdk/client.unstable@2.1.0-beta.11

## 2.1.0-beta.10

### Minor Changes

- 11a05cc: Updated subscribe api to make requesting properties optional
- 14624f7: Supports custom formatters in browser
- 11088aa: Fix where clause types so we don't accept more than one key in the clauses.
- d88fdb9: Adds methods to extract date strings from Dates and ISO-8601 strings

### Patch Changes

- Updated dependencies [11a05cc]
- Updated dependencies [11088aa]
  - @osdk/api@2.1.0-beta.10
  - @osdk/generator-converters@2.1.0-beta.10
  - @osdk/client.unstable@2.1.0-beta.10

## 2.1.0-beta.9

### Minor Changes

- acbfab9: Fixes where clauses for interfaces with no properties.

### Patch Changes

- Updated dependencies [acbfab9]
  - @osdk/api@2.1.0-beta.9
  - @osdk/generator-converters@2.1.0-beta.9
  - @osdk/client.unstable@2.1.0-beta.9

## 2.1.0-beta.8

### Minor Changes

- 9f3807c: Allows $in to take a readonly array
- 71dfb4c: Now export all api shapes from client, so use that dependency instead.

### Patch Changes

- Updated dependencies [9f3807c]
  - @osdk/api@2.1.0-beta.8
  - @osdk/generator-converters@2.1.0-beta.8
  - @osdk/client.unstable@2.1.0-beta.8

## 2.1.0-beta.7

### Minor Changes

- 27866a8: Removing interface argument for selecting object types. This is not supported in the new apis, and is not being used internally anywhere with the old apis.
- 0cd1603: Fixes AttachmentUpload for browser contexts
- 9018dc2: Updating platform api dependencies.

### Patch Changes

- Updated dependencies [27866a8]
- Updated dependencies [9018dc2]
- Updated dependencies [31e7d70]
  - @osdk/api@2.1.0-beta.7
  - @osdk/generator-converters@2.1.0-beta.7
  - @osdk/client.unstable@2.1.0-beta.7

## 2.1.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 1a89f23: Removing support for augmenting interfaces when fetching them.
- 1b2e8c9: Adds subscribe feature directly to client

### Patch Changes

- Updated dependencies [25fd9f0]
- Updated dependencies [1a89f23]
- Updated dependencies [1b2e8c9]
  - @osdk/api@2.1.0-beta.6
  - @osdk/client.unstable@2.1.0-beta.6
  - @osdk/generator-converters@2.1.0-beta.6
  - @osdk/shared.client.impl@1.1.0-beta.2
  - @osdk/shared.net.errors@2.1.0-beta.1
  - @osdk/shared.net.fetch@1.1.0-beta.1

## 2.1.0-beta.5

### Minor Changes

- fa02ebf: Adds SLS dependency for object-set-watcher API

### Patch Changes

- Updated dependencies [963addb]
- Updated dependencies [2b35ed4]
  - @osdk/shared.client.impl@1.1.0-beta.1
  - @osdk/shared.net.errors@2.1.0-beta.0
  - @osdk/client.unstable@2.1.0-beta.5
  - @osdk/shared.net.fetch@1.1.0-beta.0
  - @osdk/api@2.1.0-beta.5
  - @osdk/generator-converters@2.1.0-beta.5

## 2.1.0-beta.4

### Minor Changes

- 0dc40b0: Remove experimental non null for now.
- d12c92b: Fixes process.env.NODE_ENV handling
- 1dc0228: Change experimental code style to prevent future breaks
- d3b3f35: Add's onSuccessfulSubscribe handler to subscribe functionality

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [1dc0228]
- Updated dependencies [d3b3f35]
  - @osdk/api@2.1.0-beta.4
  - @osdk/generator-converters@2.1.0-beta.4
  - @osdk/client.unstable@2.1.0-beta.4

## 2.1.0-beta.3

### Minor Changes

- 05febf4: Adds Reference Update support in subscribe
- a06ec35: Fixes the lastFetchedValue on a Geotime Series property from reference updates
- 3703d81: Changed shared context to a version less error prone
- 6f50516: Fix bug where object return types in a query were not properly mapped when wrapped in a struct.
- 09eaf24: Update to latest platform sdks

### Patch Changes

- Updated dependencies [05febf4]
- Updated dependencies [3703d81]
- Updated dependencies [b79becf]
- Updated dependencies [09eaf24]
  - @osdk/api@2.1.0-beta.3
  - @osdk/shared.client.impl@1.1.0-beta.0
  - @osdk/generator-converters@2.1.0-beta.3
  - @osdk/client.unstable@2.1.0-beta.3

## 2.1.0-beta.2

### Patch Changes

- Updated dependencies [7d777eb]
  - @osdk/generator-converters@2.1.0-beta.2
  - @osdk/client.unstable@2.1.0-beta.2
  - @osdk/api@2.1.0-beta.2

## 2.1.0-beta.1

### Minor Changes

- 1812118: Add geotime support for OSDK.
- 8e6a5f4: Avoid type-fest's IsAny as it doesn't always work

### Patch Changes

- Updated dependencies [1812118]
- Updated dependencies [72c1905]
- Updated dependencies [6c60414]
- Updated dependencies [8e6a5f4]
  - @osdk/generator-converters@2.1.0-beta.1
  - @osdk/api@2.1.0-beta.1
  - @osdk/client.unstable@2.1.0-beta.1

## 2.1.0-beta.0

### Minor Changes

- 0dc40b0: Switch to OSDK.Instance
- d927a1d: Throws error in createClient when passed an invalid ontology RID
- d464009: improves interface api name mapping with api namespaces
- 8eb2378: Fixes where clauses when objects have an api namespace
- e548b9b: Updates subscribe to return object updates
- 5e78575: Fix queries that have response types with nested values, like arrays.
- 9af346e: Fixing proxy handlers.
- c682504: Locks dependency version of 3 internal libraries

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [03e1941]
- Updated dependencies [e548b9b]
- Updated dependencies [c682504]
  - @osdk/api@2.1.0-beta.0
  - @osdk/generator-converters@2.1.0-beta.0
  - @osdk/client.unstable@2.1.0-beta.0

## 2.0.0

### Major Changes

- 56df85a: We now generate minimal object and interface types

### Minor Changes

- 39525b8: We now have a hard dependency on pino for type resolution. This has no effect on a project if it doesn't provide a logger to the client.
- ac4f4fd: Notable changes:
  - `{{actionApiName}}$Params` is deprecated in favor of `ActionParams${{actionApiName}}`.
  - All generated `{{actionApiName}}$Params` objects are now exported from generated code.
  - All `{{actionApiName}}$Params` are marked as `readonly`.
  - Some types that are now only needed in `@osdk/client` have been moved back out of `@osdk/client.api`.
  - Generated `ActionParams${{actionApiName}}` are simpler and do not rely on type mapping for the keys, the array'ness, nor multiplicity.
  - `AttachmentUpload.name` is now `readonly`.
- f86f8d0: Re-enable X-OSDK-Request-Context header
- dc25fb4: Code generation now uses MinQueryDef
- b946e00: Emitted action definition is minimal size now
- a2c7b37: Add docs for object sets and attachments.
- dc25fb4: Improve query generics
- 0b20066: Fixes an import
- 76a7adb: Use OntologyMetadataService.bulkLoadOntologyEntities in place of deprecated loadOntologyEntities
- dc25fb4: Rename MinimumActionDefinition to MinActionDef
- 51fe88c: Fix edge case with never in newly generated types
- 68a8dc7: Fixes an issue that could cause an object with sub-selection to be assigned as a full object
- a2c7b37: Enables better tree shaking
- dc25fb4: Further simplify types
- e6ade8b: Adds fetchMetadata method to client
- f009bb2: Remove the direct dependency on pino in favor of a similar shape
- dc25fb4: Renamed definition types to metadata
- dc25fb4: Fixes edge cases in inferred return types especially when changing object types
- 5a41e5e: Adds version compatibility checks to Queries
- a2c7b37: Internal refactor for TimeSeriesProperty
- 795777a: Change how queries are executed, now use executeFunction call instead
- d2f75f9: Adding support for arguments in asyncIter similar to fetchPage. Arguments that are not permitted in asyncIter are nextPageToken and pageSize.
- b7cd0a1: Exposes unstable experimental features directly on client
- 512ee35: Exposed editedObjectTypes for all action results and split edits based on edit type.
- 0ae2b07: Pino is no longer listed as a peer dep due to an issue with some versions of pnpm
- 6eeca39: Internally refactored Action Edits types
- dc25fb4: Modified return type of fetchMetadata to return Object/Interface Definitions
- 0ce2858: Improves casting between Foo.ObjectSet and ObjectSet<Foo>
- dc25fb4: Expose parameters on action metadata
- 5d6d5ab: Internally refactored to support new API versions
- dc25fb4: Simplified types
- dc25fb4: Updates return types of fetchMetadata to be Action and Query Definitions
- fc28eae: Fetching interfaces learns $\_\_EXPERIMENTAL_selectedObjectTypes
- 5d6d5ab: Autofill Content-Length and Content-Type headers in API's that accept Blobs
- dc25fb4: Renamed Min_Definition to \_Definition
- 96ea876: Add namespaces for objects,actions,queries so that you can enumerate them.
- 5d6d5ab: SLS dependencies are optional
- a9923f3: Adds exactDistinct to aggregations
- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps
- 64818dc: Drop support for internal gateway package
- 081114f: Splits batchApplyAction out of applyAction

### Patch Changes

- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [3affe49]
- Updated dependencies [b946e00]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ea1a17]
- Updated dependencies [dc25fb4]
- Updated dependencies [b60e107]
- Updated dependencies [9b0617d]
- Updated dependencies [76a7adb]
- Updated dependencies [1770490]
- Updated dependencies [94105a5]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [5dc1241]
- Updated dependencies [a2c7b37]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [ee39a61]
- Updated dependencies [e6ade8b]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [a2c7b37]
- Updated dependencies [795777a]
- Updated dependencies [fe9547e]
- Updated dependencies [95f9247]
- Updated dependencies [5d6d5ab]
- Updated dependencies [d2f75f9]
- Updated dependencies [b7cd0a1]
- Updated dependencies [512ee35]
- Updated dependencies [e86c505]
- Updated dependencies [dc25fb4]
- Updated dependencies [0ce2858]
- Updated dependencies [dc25fb4]
- Updated dependencies [5d6d5ab]
- Updated dependencies [7c2db00]
- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [fc28eae]
- Updated dependencies [ee39a61]
- Updated dependencies [56df85a]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [5d6d5ab]
- Updated dependencies [a9923f3]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
- Updated dependencies [5dc1241]
- Updated dependencies [64818dc]
  - @osdk/internal.foundry.ontologiesv2@0.2.0
  - @osdk/internal.foundry.core@0.2.0
  - @osdk/generator-converters@2.0.0
  - @osdk/api@2.0.0
  - @osdk/shared.client@1.0.0
  - @osdk/client.unstable@2.0.0
  - @osdk/client.unstable.osw@0.2.0
  - @osdk/shared.client.impl@1.0.0
  - @osdk/shared.net.errors@2.0.0
  - @osdk/shared.net.fetch@1.0.0

## 2.0.0-beta.16

### Minor Changes

- dc25fb4: Improve query generics
- dc25fb4: Further simplify types

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [5dc1241]
  - @osdk/generator-converters@2.0.0-beta.16
  - @osdk/api@2.0.0-beta.16
  - @osdk/shared.client@1.0.0-beta.3
  - @osdk/internal.foundry.core@0.2.0-beta.10
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.10
  - @osdk/shared.client.impl@1.0.0-beta.3
  - @osdk/client.unstable@2.0.0-beta.16

## 2.0.0-beta.15

### Minor Changes

- dc25fb4: Simplified types

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/generator-converters@2.0.0-beta.15
  - @osdk/api@2.0.0-beta.15
  - @osdk/client.unstable@2.0.0-beta.15

## 2.0.0-beta.14

### Minor Changes

- a2c7b37: Enables better tree shaking
- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [b60e107]
- Updated dependencies [5d6d5ab]
- Updated dependencies [a2c7b37]
- Updated dependencies [fe9547e]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
  - @osdk/shared.client@1.0.0-beta.2
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.9
  - @osdk/internal.foundry.core@0.2.0-beta.9
  - @osdk/api@2.0.0-beta.14
  - @osdk/generator-converters@2.0.0-beta.14
  - @osdk/client.unstable.osw@0.2.0-beta.1
  - @osdk/shared.client.impl@1.0.0-beta.2
  - @osdk/shared.net.errors@2.0.0-beta.1
  - @osdk/shared.net.fetch@1.0.0-beta.1
  - @osdk/client.unstable@2.0.0-beta.14

## 2.0.0-beta.13

### Minor Changes

- 1488144: Renamed definition types to metadata
- d2f75f9: Adding support for arguments in asyncIter similar to fetchPage. Arguments that are not permitted in asyncIter are nextPageToken and pageSize.
- b7cd0a1: Exposes unstable experimental features directly on client
- c28792e: Modified return type of fetchMetadata to return Object/Interface Definitions
- 26ee3bd: Updates return types of fetchMetadata to be Action and Query Definitions
- 6ab5d2e: Renamed Min_Definition to \_Definition

### Patch Changes

- Updated dependencies [5dc1241]
- Updated dependencies [1488144]
- Updated dependencies [d2f75f9]
- Updated dependencies [b7cd0a1]
- Updated dependencies [c28792e]
- Updated dependencies [26ee3bd]
- Updated dependencies [6ab5d2e]
  - @osdk/shared.client@1.0.0-beta.1
  - @osdk/generator-converters@2.0.0-beta.13
  - @osdk/api@2.0.0-beta.13
  - @osdk/client.api@2.0.0-beta.13
  - @osdk/shared.client.impl@1.0.0-beta.1
  - @osdk/client.unstable@2.0.0-beta.13

## 2.0.0-beta.12

### Minor Changes

- dc25fb4: Expose parameters on action metadata

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/generator-converters@2.0.0-beta.12
  - @osdk/client.api@2.0.0-beta.12
  - @osdk/client.unstable@2.0.0-beta.12
  - @osdk/api@2.0.0-beta.12

## 2.0.0-beta.11

### Minor Changes

- f009bb2: Remove the direct dependency on pino in favor of a similar shape
- 6eeca39: Internally refactored Action Edits types

### Patch Changes

- @osdk/client.api@2.0.0-beta.11
- @osdk/generator-converters@2.0.0-beta.11
- @osdk/client.unstable@2.0.0-beta.11
- @osdk/api@2.0.0-beta.11

## 2.0.0-beta.10

### Major Changes

- 56df85a: We now generate minimal object and interface types

### Minor Changes

- dc25fb4: Code generation now uses MinQueryDef
- 0b20066: Fixes an import
- dc25fb4: Rename MinimumActionDefinition to MinActionDef
- e6ade8b: Adds fetchMetadata method to client
- 0ae2b07: Pino is no longer listed as a peer dep due to an issue with some versions of pnpm
- 5d6d5ab: Internally refactored to support new API versions

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [94105a5]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [e6ade8b]
- Updated dependencies [95f9247]
- Updated dependencies [56df85a]
  - @osdk/generator-converters@2.0.0-beta.10
  - @osdk/client.api@2.0.0-beta.10
  - @osdk/api@2.0.0-beta.10
  - @osdk/client.unstable.osw@0.2.0-beta.0
  - @osdk/client.unstable@2.0.0-beta.10
  - @osdk/shared.client.impl@1.0.0-beta.0
  - @osdk/shared.client@1.0.0-beta.0
  - @osdk/shared.net.errors@2.0.0-beta.0
  - @osdk/shared.net.fetch@1.0.0-beta.0

## 2.0.0-beta.9

### Minor Changes

- b946e00: Emitted action definition is minimal size now

### Patch Changes

- Updated dependencies [b946e00]
  - @osdk/api@2.0.0-beta.9
  - @osdk/client.api@2.0.0-beta.9
  - @osdk/generator-converters@2.0.0-beta.9
  - @osdk/client.unstable@2.0.0-beta.9

## 2.0.0-beta.8

### Minor Changes

- 64818dc: Drop support for internal gateway package

### Patch Changes

- Updated dependencies [64818dc]
  - @osdk/client.api@2.0.0-beta.8
  - @osdk/api@2.0.0-beta.8
  - @osdk/generator-converters@2.0.0-beta.8
  - @osdk/client.unstable@2.0.0-beta.8

## 2.0.0-beta.7

### Minor Changes

- 39525b8: We now have a hard dependency on pino for type resolution. This has no effect on a project if it doesn't provide a logger to the client.
- 512ee35: Exposed editedObjectTypes for all action results and split edits based on edit type.
- fc28eae: Fetching interfaces learns $\_\_EXPERIMENTAL_selectedObjectTypes

### Patch Changes

- Updated dependencies [9b0617d]
- Updated dependencies [512ee35]
- Updated dependencies [e86c505]
- Updated dependencies [fc28eae]
- Updated dependencies [ee39a61]
  - @osdk/api@2.0.0-beta.7
  - @osdk/client.api@2.0.0-beta.7
  - @osdk/client.unstable@2.0.0-beta.7
  - @osdk/generator-converters@2.0.0-beta.7

## 2.0.0-beta.6

### Minor Changes

- 76a7adb: Use OntologyMetadataService.bulkLoadOntologyEntities in place of deprecated loadOntologyEntities
- a2c7b37: Internal refactor for TimeSeriesProperty
- 0ce2858: Improves casting between Foo.ObjectSet and ObjectSet<Foo>
- 5d6d5ab: Autofill Content-Length and Content-Type headers in API's that accept Blobs
- 96ea876: Add namespaces for objects,actions,queries so that you can enumerate them.
- 5d6d5ab: SLS dependencies are optional
- a9923f3: Adds exactDistinct to aggregations

### Patch Changes

- Updated dependencies [3affe49]
- Updated dependencies [76a7adb]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ce2858]
- Updated dependencies [a9923f3]
  - @osdk/api@2.0.0-beta.6
  - @osdk/client.unstable@2.0.0-beta.6
  - @osdk/client.api@2.0.0-beta.6
  - @osdk/generator-converters@2.0.0-beta.6

## 0.22.0-beta.5

### Minor Changes

- dc25fb4: Fixes edge cases in inferred return types especially when changing object types

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/client.api@0.22.0-beta.5
  - @osdk/api@1.10.0-beta.1
  - @osdk/generator-converters@0.8.0-beta.1

## 0.22.0-beta.4

### Patch Changes

- Updated dependencies [0ea1a17]
  - @osdk/client.api@0.22.0-beta.4

## 0.22.0-beta.3

### Patch Changes

- Updated dependencies [7c2db00]
  - @osdk/api@1.10.0-beta.0
  - @osdk/client.api@0.22.0-beta.3
  - @osdk/generator-converters@0.8.0-beta.0

## 0.22.0-beta.2

### Minor Changes

- 68a8dc7: Fixes an issue that could cause an object with sub-selection to be assigned as a full object
- 081114f: Splits batchApplyAction out of applyAction

### Patch Changes

- Updated dependencies [68a8dc7]
  - @osdk/client.api@0.22.0-beta.2

## 0.22.0-beta.1

### Minor Changes

- 51fe88c: Fix edge case with never in newly generated types

### Patch Changes

- Updated dependencies [51fe88c]
  - @osdk/client.api@0.22.0-beta.1

## 0.22.0-beta.0

### Minor Changes

- ac4f4fd: Notable changes:
  - `{{actionApiName}}$Params` is deprecated in favor of `ActionParams${{actionApiName}}`.
  - All generated `{{actionApiName}}$Params` objects are now exported from generated code.
  - All `{{actionApiName}}$Params` are marked as `readonly`.
  - Some types that are now only needed in `@osdk/client` have been moved back out of `@osdk/client.api`.
  - Generated `ActionParams${{actionApiName}}` are simpler and do not rely on type mapping for the keys, the array'ness, nor multiplicity.
  - `AttachmentUpload.name` is now `readonly`.
- f86f8d0: Re-enable X-OSDK-Request-Context header
- a2c7b37: Add docs for object sets and attachments.
- 5a41e5e: Adds version compatibility checks to Queries
- 795777a: Change how queries are executed, now use executeFunction call instead

### Patch Changes

- Updated dependencies [a2c7b37]
- Updated dependencies [795777a]
  - @osdk/client.api@0.22.0-beta.0

## 0.21.0

### Minor Changes

- 2deb4d9: Fixing types for within and intersects so they don't take more than the permitted keys
- e54f413: Marks things as @internal to clean up API requirements
- 6387a92: Makes defining process.env.NODE_ENV optional
- f91cd58: Temporarily disable X-OSDK-Request-Context header
- 651c1b8: Fixes rids in interfaces

### Patch Changes

- Updated dependencies [2deb4d9]
- Updated dependencies [e54f413]
  - @osdk/client.api@0.21.0

## 0.21.0-beta.1

### Minor Changes

- f91cd58: Temporarily disable X-OSDK-Request-Context header

### Patch Changes

- @osdk/client.api@0.21.0-beta.1

## 0.21.0-beta.0

### Minor Changes

- 2deb4d9: Fixing types for within and intersects so they don't take more than the permitted keys
- e54f413: Marks things as @internal to clean up API requirements
- 6387a92: Makes defining process.env.NODE_ENV optional
- 651c1b8: Fixes rids in interfaces

### Patch Changes

- Updated dependencies [2deb4d9]
- Updated dependencies [e54f413]
  - @osdk/client.api@0.21.0-beta.0

## 0.20.0

### Minor Changes

- 7505880: Fix exports from client
- 02c65c5: Rework $select syntax in aggregations to add support for ordering by metrics
- 564adbf: Fixing attachment creation when converting objects from the wire
- 141953f: Expose $title property in OsdkBase
- 505b993: Experimental subscription no longer fires outOfDate when first subscribing
- a6119bd: Attachments reworked so that you can now fetch directly from object properties. Also added a helper to create an attachment object directly from a rid.
- bfdb123: WARNING: Breaking: change action invocation to require `.applyAction`
- 62bae76: Upgrades 'ws' to avoid false flag CVE
- 034f7ea: Add support for no query time series pulls.
- f6d8850: Removed get, which is now replaced by fetchOne(). This has the exact same functionality and is essentially just a rename.
- 388dba9: Change all internal dependencies to be tilde not caret
- 527e8ab: Objects that are $as are now linked directly to changes from source object
- a519655: Fixed issue accessing $rid when requested on an object.
- 7afa226: Fix action params that take objects to correctly parse out primary key.
- 57b68db: It is possible to pass a Promise<string> for ontologyRid on client creation
- 5378312: Added batch action support for 2.0 client
- 3ec7c38: Add support for queries in 2.0
- b3563e0: OSDK learns \_\_EXPERIMENTAL_strictNonNull to throw, drop objects, or return `| undefined` for properties, allowing for correct typesafety.
- 7adf5c7: Refactoring packages
- 4824449: Fix asyncIter to fetch subsequent pages
- dd6033a: Adds a createPlatformClient if you only need platform apis
- bc89b62: Spelling fixes and spell check in CI
- 4dbac7e: Fixes link direction for experimental bulk loads
- 489d13f: Add support for timeseries in 2.0 syntax.
- 8cff4f0: Adding more package exports
- dec005b: Add final method call to request context header
- 5e9d7d2: Refactored packages to move types over to client.api
- 413e511: Added attachment uploading, reading, and metadata fetching support to 2.0.
- 44add10: Standardize the use of dollar signs as prefixes for object properties that are specific to the OSDK.
- a92e032: ClientCache now uses a key field as the cache key instead of the entire client

### Patch Changes

- Updated dependencies [b5ac8a8]
- Updated dependencies [141953f]
- Updated dependencies [a6119bd]
- Updated dependencies [034f7ea]
- Updated dependencies [388dba9]
- Updated dependencies [d8edf10]
- Updated dependencies [3ec7c38]
- Updated dependencies [7adf5c7]
- Updated dependencies [700c894]
- Updated dependencies [bc89b62]
- Updated dependencies [3615522]
- Updated dependencies [489d13f]
- Updated dependencies [dec005b]
- Updated dependencies [5e9d7d2]
- Updated dependencies [413e511]
- Updated dependencies [67c1fd6]
  - @osdk/client.api@0.20.0
  - @osdk/generator-converters@0.7.0
  - @osdk/shared.client.impl@0.1.0
  - @osdk/shared.net.fetch@0.1.0
  - @osdk/api@1.9.0
  - @osdk/client.unstable.osw@0.1.0
  - @osdk/shared.net.errors@1.1.0
  - @osdk/client.unstable@0.1.0

## 0.20.0-beta.4

### Minor Changes

- 7afa226: Fix action params that take objects to correctly parse out primary key.
- 3ec7c38: Add support for queries in 2.0
- 4824449: Fix asyncIter to fetch subsequent pages
- bc89b62: Spelling fixes and spell check in CI
- a92e032: ClientCache now uses a key field as the cache key instead of the entire client

### Patch Changes

- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/client.api@0.20.0-beta.4
  - @osdk/api@1.9.0-beta.1
  - @osdk/generator-converters@0.7.0-beta.1
  - @osdk/client.unstable.osw@0.1.0-beta.0
  - @osdk/shared.client.impl@0.1.0-beta.1
  - @osdk/shared.net.errors@1.1.0-beta.0
  - @osdk/shared.net.fetch@0.1.0-beta.1
  - @osdk/client.unstable@0.1.0-beta.0

## 0.20.0-beta.3

### Minor Changes

- 62bae76: Upgrades 'ws' to avoid false flag CVE
- 388dba9: Change all internal dependencies to be tilde not caret
- 57b68db: It is possible to pass a Promise<string> for ontologyRid on client creation

### Patch Changes

- Updated dependencies [b5ac8a8]
- Updated dependencies [388dba9]
- Updated dependencies [700c894]
  - @osdk/client.api@0.20.0-beta.3
  - @osdk/generator-converters@0.7.0-beta.0
  - @osdk/shared.client.impl@0.1.0-beta.0
  - @osdk/shared.net.fetch@0.1.0-beta.0
  - @osdk/api@1.9.0-beta.0

## 0.20.0-beta.2

### Minor Changes

- 7505880: Fix exports from client
- 141953f: Expose $title property in OsdkBase

### Patch Changes

- Updated dependencies [141953f]
  - @osdk/client.api@0.20.0-beta.2

## 0.20.0-beta.1

### Minor Changes

- 02c65c5: Rework $select syntax in aggregations to add support for ordering by metrics
- bfdb123: WARNING: Breaking: change action invocation to require `.applyAction`
- 7adf5c7: Refactoring packages
- 5e9d7d2: Refactored packages to move types over to client.api

### Patch Changes

- Updated dependencies [7adf5c7]
- Updated dependencies [5e9d7d2]
- Updated dependencies [67c1fd6]
  - @osdk/client.api@0.20.0-beta.1

## 0.20.0-beta.0

### Minor Changes

- 564adbf: Fixing attachment creation when converting objects from the wire
- 505b993: Experimental subscription no longer fires outOfDate when first subscribing
- a6119bd: Attachments reworked so that you can now fetch directly from object properties. Also added a helper to create an attachment object directly from a rid.
- f6d8850: Removed get, which is now replaced by fetchOne(). This has the exact same functionality and is essentially just a rename.
- 527e8ab: Objects that are $as are now linked directly to changes from source object
- a519655: Fixed issue accessing $rid when requested on an object.
- 5378312: Added batch action support for 2.0 client
- b3563e0: OSDK learns \_\_EXPERIMENTAL_strictNonNull to throw, drop objects, or return `| undefined` for properties, allowing for correct typesafety.
- dd6033a: Adds a createPlatformClient if you only need platform apis
- 4dbac7e: Fixes link direction for experimental bulk loads
- 413e511: Added attachment uploading, reading, and metadata fetching support to 2.0.
- 44add10: Standardize the use of dollar signs as prefixes for object properties that are specific to the OSDK.

### Patch Changes

- Updated dependencies [a6119bd]
- Updated dependencies [413e511]
  - @osdk/client.api@0.20.0-beta.0

## 0.19.0

### Minor Changes

- 0a64def: Adds experimental batch link support
- f9b3c72: Support importing the unstable-do-not-use from moduleResolution: node
- 978ecd5: Reexport PalantirApiError
- 978ecd5: Client is now usable for calling Platform SDK
- c9f3214: Interfaces are now mapped as views

### Patch Changes

- Updated dependencies [c9f3214]
  - @osdk/api@1.8.0
  - @osdk/generator-converters@0.6.0
  - @osdk/shared.net@1.11.0

## 0.18.0

### Minor Changes

- d183d92: Deprecated get and added fetchOne as a replacement. They function exactly the same.
- c68983b: Add fetchOneWithErrors that will add a result wrapper when fetching one object. This wrapper will either contain the data value, or an error if an error was thrown.
- f810576: Separate unstable client features from regular import

## 0.17.0

### Minor Changes

- 63ff4b2: Only producing ESM now

## 0.16.0

### Minor Changes

- 97f627e: Supports more than one concurrent subscription

  Also:
  - Introduced an optional pino logger to the client
  - Fixes issues with where clauses for equality in subscriptions
  - Fixes issues with inconsistent id name and apiName's in the mapping data

- 9906a41: Foundry Platform API support
- 9906a41: Compatible version checks now use versions that are both embedded in the code and updated automatically as part of the release process.

### Patch Changes

- Updated dependencies [9906a41]
  - @osdk/shared.net@1.10.0
  - @osdk/api@1.7.0
  - @osdk/generator-converters@0.5.0

## 0.5.0

### Minor Changes

- 05a1d36b: Making list of objects enumerable in 2.0 syntax

## 0.4.1

### Patch Changes

- e1a94f22: Revert change to how we generate the built package types
- Updated dependencies [e1a94f22]
  - @osdk/shared.net@1.1.1
  - @osdk/gateway@1.1.1
  - @osdk/api@1.1.1

## 0.4.0

### Minor Changes

- a0d5e431: Update build to ship packages compliant with @arethetypeswrong/cli

### Patch Changes

- Updated dependencies [a0d5e431]
  - @osdk/shared.net@1.1.0
  - @osdk/gateway@1.1.0
  - @osdk/api@1.1.0

## 0.3.1

### Patch Changes

- 206c2275: Bump conjure-lite dependency to pick up an explicit license

## 0.3.0

### Minor Changes

- af6a26c0: Add support for object->object links through the object.$link namespace

### Patch Changes

- 07107577: Add where clause support for contains filter

## 0.2.1

### Patch Changes

- Updated dependencies [25dd12ae]
  - @osdk/shared.net@1.0.2
  - @osdk/gateway@1.0.2
  - @osdk/api@1.0.2

## 0.2.0

### Minor Changes

- 14067ad: Fix subscriptions in v2

## 0.1.1

### Patch Changes

- b07ff14: CLI can now request ontology data directly from the backend
- Updated dependencies [b07ff14]
  - @osdk/shared.net@1.0.1
  - @osdk/gateway@1.0.1
  - @osdk/api@1.0.1

## 0.1.0

### Minor Changes

- 6d81f7f: Add preliminary action support to v2

## 0.0.11

### Patch Changes

- Updated dependencies [bfd4d9a]
  - @osdk/api@1.0.0
  - @osdk/gateway@1.0.0
  - @osdk/shared.net@1.0.0

## 0.0.10

### Patch Changes

- ed78694: Fixes imports from older module resolution
- Updated dependencies [ed78694]
  - @osdk/gateway@0.0.10
  - @osdk/api@0.0.17

## 0.0.9

### Patch Changes

- 23a3515: Add deprecation notice to objects-api types
- Updated dependencies [23a3515]
  - @osdk/gateway@0.0.9
  - @osdk/api@0.0.16

## 0.0.8

### Patch Changes

- 4f73749: Re-add the types to support the ObjectSet APIs
- Updated dependencies [4f73749]
  - @osdk/gateway@0.0.8
  - @osdk/api@0.0.15

## 0.0.7

### Patch Changes

- ad425f9: Fix query return type for objects
- Updated dependencies [ad425f9]
  - @osdk/gateway@0.0.7
  - @osdk/api@0.0.14

## 0.0.6

### Patch Changes

- 25de57b: Small fixes
- Updated dependencies [11ac931]
- Updated dependencies [25de57b]
  - @osdk/api@0.0.13
  - @osdk/gateway@0.0.6

## 0.0.5

### Patch Changes

- dfc2b94: Fix OAuth login process
- Updated dependencies [dfc2b94]
  - @osdk/gateway@0.0.5
  - @osdk/api@0.0.12

## 0.0.4

### Patch Changes

- f3120fb: Move 2.0 client into @osdk/client to fix typescript 4.9 compatibility in @osdk/api"
- 848404c: Handle conflicts between object, action, and query names
- Updated dependencies [f3120fb]
- Updated dependencies [848404c]
  - @osdk/gateway@0.0.4
  - @osdk/api@0.0.11

## 0.0.3

### Patch Changes

- 1674b35: Releasing clients for integration
- Updated dependencies [1674b35]
  - @osdk/gateway@0.0.3

## 0.0.2

### Patch Changes

- Updated dependencies [90cc3ae]
  - @osdk/gateway@0.0.2

## 0.0.1

### Patch Changes

- d2e9964: Removing subpath imports since TS does not resolve them when creating `.d.ts` files
- Updated dependencies [d2e9964]
  - @osdk/gateway@0.0.1
