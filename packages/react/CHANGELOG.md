# @osdkkit/react

## 2.108.0

### Patch Changes

- @osdk/api@2.108.0
- @osdk/client@2.108.0
- @osdk/aip-core@0.13.0

## 2.107.0

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/client@2.107.0
  - @osdk/aip-core@0.13.0

## 2.106.0

### Patch Changes

- @osdk/api@2.106.0
- @osdk/client@2.106.0
- @osdk/aip-core@0.13.0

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

### Patch Changes

- Updated dependencies [9ba9a8a]
- Updated dependencies [b19c572]
- Updated dependencies [d0cfd63]
  - @osdk/client@2.105.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.105.0

## 2.104.0

### Patch Changes

- Updated dependencies [31ec1e1]
  - @osdk/client@2.104.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.104.0

## 2.103.0

### Patch Changes

- Updated dependencies [3beea92]
  - @osdk/client@2.103.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.103.0

## 2.102.0

### Minor Changes

- a462957: Add `invalidateObjectOrInterfaceType`, which takes an object or interface definition, and deprecate `invalidateObjectType`. React refetch callbacks use the new API, and aggregations now refresh for interface dependencies, including when a fetch is already running.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [a462957]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/client@2.102.0
  - @osdk/aip-core@0.13.0

## 2.101.0

### Minor Changes

- a9dc340: Support observable aggregations on interfaces, including supplied interface object sets in `useOsdkAggregation`. Refresh interface aggregations when an implementing object type is invalidated. Observed aggregations now report the underlying request error, and a distinct error when their invalidation dependencies cannot be resolved.

### Patch Changes

- Updated dependencies [16bc4e9]
- Updated dependencies [a9dc340]
  - @osdk/client@2.101.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.101.0

## 2.100.0

### Minor Changes

- 7c1b423: Add experimental `experimental_observeAgentSessionState` and `useExperimentalAgentSessionState` APIs to subscribe to changes in agent sessions.

### Patch Changes

- Updated dependencies [6cdc4aa]
- Updated dependencies [7c1b423]
- Updated dependencies [4ef3d69]
  - @osdk/client@2.100.0
  - @osdk/api@2.100.0
  - @osdk/aip-core@0.13.0

## 2.99.0

### Patch Changes

- @osdk/api@2.99.0
- @osdk/client@2.99.0
- @osdk/aip-core@0.13.0

## 2.98.0

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [7123173]
- Updated dependencies [e11de05]
  - @osdk/api@2.98.0
  - @osdk/client@2.98.0
  - @osdk/aip-core@0.13.0

## 2.97.0

### Patch Changes

- Updated dependencies [07d9262]
- Updated dependencies [dbdad58]
  - @osdk/client@2.97.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.97.0

## 2.96.0

### Patch Changes

- Updated dependencies [696bac6]
- Updated dependencies [730df0d]
- Updated dependencies [0bfdfd7]
- Updated dependencies [8ae7abf]
  - @osdk/client@2.96.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.96.0

## 2.95.0

### Minor Changes

- 718be7c: Rebuild the docs site with Markdown versions of every page for AI tools, correct hook and OAuth doc comments, and ship the rewritten React guides in the @osdk/react package
- 7a3917d: Allow OsdkProvider's client prop to accept an existing ObservableClient so React and non-React consumers can share a cache. Allow creation options only with a plain client. Add ObservableClient.getClient() to access the store's underlying client and registerUserAgent() to preserve request attribution.

### Patch Changes

- Updated dependencies [a5bdff2]
- Updated dependencies [9a1c66b]
- Updated dependencies [7a3917d]
  - @osdk/api@2.95.0
  - @osdk/client@2.95.0
  - @osdk/aip-core@0.13.0

## 2.94.0

### Patch Changes

- Updated dependencies [4ebde4f]
  - @osdk/client@2.94.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.94.0

## 2.93.0

### Patch Changes

- Updated dependencies [4ca8bbe]
- Updated dependencies [f5e52d1]
  - @osdk/client@2.93.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.93.0

## 2.92.0

### Patch Changes

- Updated dependencies [749af7f]
  - @osdk/api@2.92.0
  - @osdk/client@2.92.0
  - @osdk/aip-core@0.13.0

## 2.91.0

### Minor Changes

- f1a74a8: Apply linked-object filters and expose automatic pagination through useLinks.

  Preserve filters on nested operands in shape link set operations.

### Patch Changes

- Updated dependencies [5fade0a]
- Updated dependencies [a37fdfc]
- Updated dependencies [5d80e0f]
- Updated dependencies [0bcfdc9]
- Updated dependencies [f1a74a8]
- Updated dependencies [2e21fee]
- Updated dependencies [a37fdfc]
  - @osdk/client@2.91.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.91.0

## 2.90.0

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0
  - @osdk/client@2.90.0
  - @osdk/aip-core@0.13.0

## 2.89.0

### Patch Changes

- Updated dependencies [62ebddd]
  - @osdk/client@2.89.0
  - @osdk/aip-core@0.13.0
  - @osdk/api@2.89.0

## 2.88.0

### Patch Changes

- Updated dependencies [358fbfa]
- Updated dependencies [1d0b110]
- Updated dependencies [eb1fc8f]
- Updated dependencies [e1ca298]
  - @osdk/client@2.88.0
  - @osdk/api@2.88.0
  - @osdk/aip-core@0.13.0

## 2.87.0

### Minor Changes

- a0703ee: Add markingType filtering to marking hooks and request only CBAC markings and categories in CbacPicker and CbacPickerDialog, ordering categories by descending priority and markings by common, uncommon, then unspecified prominence with descending priority within each group. Apply the same ordering to CbacBannerPopover. Honor markingType filters in FauxFoundry's marking and category handlers.
- 960ecf0: Restore workspace-derived OSDK peer requirements and stop release tooling from replacing them with older versions inferred from changelog history. Published peer ranges now require at least the workspace versions used to build these packages.

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [3c3014d]
- Updated dependencies [e674a83]
- Updated dependencies [8300415]
- Updated dependencies [9c93e57]
  - @osdk/api@2.87.0
  - @osdk/client@2.87.0
  - @osdk/aip-core@0.13.0

## 2.86.0

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.85.0

### Minor Changes

- d0f3019: Upgrade the admin Platform SDK to 2.86.0 and remove the obsolete CBAC banner preview parameter.

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.84.0

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.83.0

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.82.0

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.81.0

### Minor Changes

- 9755094: add `includeDeleted` option to `useMarkings`/`useMarkingCategories` and an `includeDeleted` prop to `CbacPicker`, `CbacPickerDialog`, and `CbacBannerPopover` (default `true`, matching the platform API)

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.80.0

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.79.0

### Patch Changes

- @osdk/aip-core@0.13.0

## 2.78.0

### Minor Changes

- a2730af: Require workspace-derived OSDK peer versions in @osdk/react-components, @osdk/react, @osdk/aip-core, and @osdk/language-models, preventing installs with older peers than the versions used to build and validate these packages.

### Patch Changes

- Updated dependencies [a2730af]
  - @osdk/aip-core@0.13.0
  - @osdk/client@2.78.0
  - @osdk/api@2.78.0

## 2.77.0

## 2.76.0

## 2.75.0

## 2.74.0

## 2.73.0

### Patch Changes

- Updated dependencies [458ea60]
  - @osdk/aip-core@0.12.0

## 2.72.0

## 2.71.0

## 2.70.0

## 2.69.0

## 2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [488376f]
  - @osdk/aip-core@0.11.0

## 2.66.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

## 2.64.0

## 2.63.0

## 2.62.0

## 2.61.0

## 2.60.0

### Minor Changes

- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

## 2.59.0

### Minor Changes

- 8c18f55: `@osdk/aip-core` is now a direct dependency of `@osdk/react` and `@osdk/react-components` instead of an optional peer dependency, so consumers of `AipAgentChat` and `useChat` no longer have to install it themselves. For the same reason, `@osdk/aip-core` now depends on `@osdk/language-models` directly rather than declaring it as a peer.

### Patch Changes

- Updated dependencies [8c18f55]
  - @osdk/aip-core@0.10.0

## 2.58.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

## 2.57.0

## 2.56.0

## 2.55.0

## 2.54.0

## 2.53.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

## 2.52.0

## 2.51.0

## 2.50.0

## 2.49.0

## 2.48.0

## 2.47.0

## 2.46.0

## 2.45.0

## 2.44.0

### Minor Changes

- 1b33456: Enable the require-await lint rule: drop the redundant `async` keyword from test callbacks that never await, and keep intentionally-async (Promise-returning) functions as-is

## 2.43.0

### Minor Changes

- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

## 2.42.0

### Minor Changes

- 6600566: Migrate @osdk/react, @osdk/react-devtools, and @osdk/react-components-storybook to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (sixth increment of the repo-wide oxc migration; the React family ahead of @osdk/react-components)

## 2.41.0

### Minor Changes

- d24cc61: Pin the `@osdk/aip-core` peerDependency range to `>=0.5.0 <1.0.0` instead of `workspace:^` so a minor bump of `@osdk/aip-core` (e.g. 0.5.0 -> 0.6.0) no longer falls out of the caret range and triggers a major-bump cascade across the release plan.
- afc63a7: Restore the AIP chat entry points (`@osdk/react/experimental/aip` and `@osdk/react-components/experimental/aip-agent-chat`) and publish `@osdk/aip-core` so the optional peer dependency resolves from the registry.

## 2.40.0

### Minor Changes

- 70839ec: add an `enabled` option to `useOsdkAggregation` to conditionally defer the aggregation
- 742fe69: Add dev-mode observable client debugging knobs. `devMode.logLevel` raises the client's log level so its `debug` tracing is visible, and `devMode.debug.refCounts` / `devMode.debug.cacheKeys` turn on cache-internals logging. They are exposed through `createObservableClient`'s `devMode` option and the `OsdkProvider` `devMode` prop, and are stripped from production builds.

## 2.39.0

## 2.38.0

## 2.37.0

### Minor Changes

- b174a28: Make the dev-mode action delay smart, configurable, and discoverable. The delay now only applies to actions with an optimistic update (function-backed actions stay fast), is tunable via `OsdkProvider`'s `devMode={{ actionDelayMs }}` prop and the `createObservableClient` `devMode.actionDelayMs` option (0 disables), and logs a one-time message explaining it.

## 2.36.0

## 2.35.0

## 2.34.0

## 2.33.0

## 2.32.0

## 2.31.0

### Minor Changes

- 57cbc6d: Stop shipping Node-only test infrastructure in the browser builds of `@osdk/api` and `@osdk/client`.
  - `@osdk/api`: the `__quickinfo_snapshot__/` test harness (formerly `probeUtils.ts` + `probes/*.ts`) is renamed under the existing `testUtils.` prefix convention so the transpile tool drops it from every build target. Pure test infrastructure; no runtime surface change.
  - `@osdk/client`: the `./internal-node` subpath export is removed. The TypeScript-language-server harness it pointed at (`tsserver.ts`) has moved to a new private workspace package, `@osdk/shared.test.intellisense`, which both `@osdk/client` and `@osdk/react` consume as a dev dependency. This eliminates the `node:events` / `node:fs/promises` / `node:path` imports from the browser build and removes the project-internal subpath from the published client API.

## 2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.
- 4b38963: extend resolveToObjectType support to useLinks for interface link targets

## 2.28.0

### Minor Changes

- a5066b5: add resolveToObjectType option to useOsdkObjects so interface queries return full concrete object-type instances

## 2.27.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

## 2.26.0

### Minor Changes

- 90f7fb6: Fix useOsdkFunction objectSet param not serialized correctly. Updated useStableObjectSet and useOsdkFunctions to use the same stableSerialize function
- c3752ce: Temporarily remove the AIP chat entry points and AIP dependencies.

## 2.25.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

## 2.24.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

## 2.23.0

## 2.22.0

## 2.21.0

## 2.20.0

## 2.19.0

## 2.18.0

## 2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).
- 53d9368: Fixed function column not reloaded when where clause changes by updating the stable queries key to get wire object set.

### Patch Changes

- Updated dependencies [56c5630]
  - @osdk/aip-core@0.4.0

## 2.15.0

### Minor Changes

- 3889ff8: add `useObservableClient` hook so consumers can call cache invalidation methods (`invalidateObjects`, `invalidateObjectType`, `invalidateFunction`, …) from inside the React tree below `OsdkProvider`. Replaces the use case the removed `observableClient` prop served.
- 7a92156: pin @osdk/react into the @osdk/client fixed group so it releases in lockstep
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

- Updated dependencies [72fcb52]
- Updated dependencies [203331e]
  - @osdk/aip-core@0.3.0
  - @osdk/client@2.15.0
  - @osdk/api@2.15.0

## 0.17.0

### Minor Changes

- f747fa3: Add `@osdk/aip-core` — the AIP SDK's chat completion primitives, backed by the Foundry Language Model Service's OpenAI-compatible proxy. Construct a model via `foundryModel({ client, model })` and call `generateText` for non-streaming completions or `streamText` for streaming. `LmsChatTransport` plugs into UI hooks; `useChat` is exposed from `@osdk/react/experimental/aip` and returns `messages`, `status`, `sendMessage`, `regenerate`, `stop`, `clearError`, and accepts a `transport` override. v0 is text-only and single-step — tool round-trips, multi-step loops, image/file content, Zod tool schemas, and stream resume are deferred.
- d892397: expose `$includeAllBaseObjectProperties` on `useLinks` and on the underlying `ObservableClient.observeLinks`. When set against a link whose target is an interface, the server returns the underlying concrete object's full property set so `obj.$as(ConcreteType)` yields a fully-populated concrete object. The flag is dropped at fetch time when the link target is an object type and does not narrow the returned `Osdk.Instance` type.
- c5a6047: expose `$includeAllBaseObjectProperties` on `useOsdkObject` and on the underlying `ObservableClient.observeObject`. When set against an interface query, the server returns the underlying concrete object's full property set so `obj.$as(ConcreteType)` yields a fully-populated concrete object. The flag is dropped for non-interface queries and does not narrow the returned `Osdk.Instance` type.
- 45be476: expose `$includeAllBaseObjectProperties` on `useOsdkObjects` and on the underlying `ObservableClient.observeList`. When set against an interface query, the server returns the underlying concrete object's full property set so `obj.$as(ConcreteType)` yields a fully-populated concrete object. The flag is dropped for non-interface queries and does not narrow the returned `Osdk.Instance` type.
- b355bc3: Add CONTRIBUTING.md for @osdk/react and @osdk/react-components
- 20e9678: Wrap `@example` JSDoc blocks in fenced ts/tsx code blocks so VS Code's Markdown renderer preserves whitespace and applies syntax highlighting.

### Patch Changes

- Updated dependencies [86cc68c]
- Updated dependencies [f747fa3]
  - @osdk/aip-core@0.2.0

## 0.16.0

### Minor Changes

- aa78c78: surface fetch errors through useOsdkObject's `error` and clear `isLoading`

  When the underlying fetch fails (e.g. `PalantirApiError: Object not found`), `useOsdkObject` now returns the error through `error` and exits the loading state so consumers can render their error UI instead of waiting forever.

- 7b457a5: Fix function column with derived properties

## 0.15.0

### Minor Changes

- d9b03eb: document @osdk/client version compat and install-time error recovery in AGENTS.md
- d8842f4: add react shape stores, result types, and entry point boilerplate

## 0.14.0

### Minor Changes

- 5a45dc0: Fix stableObjectSet by using a useStableObjectSet hook

## 0.13.0

### Minor Changes

- 58248f8: Move @osdk/client.test.ontology from peerDependencies to devDependencies to fix npm resolution errors in consuming repos
- e456da5: Add Fetch-User-Agent tracing headers for React layer network calls

## 0.12.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs
- f34a1ce: prevent streamUpdates from being used with pivotTo since the server does not support websocket subscriptions for link-traversal queries

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/client.test.ontology@2.10.0

## 0.11.0

### Minor Changes

- f8b9f12: Cache results from useOsdkFunctions
- 12f9b36: add devtools interfaces and hook metadata for react-devtools integration
- 51ccca8: Refactor hooks to use canonicalizeOptions for stable memo keys, add objectSet/hasMore/refetch to useOsdkObjects return, support undefined objectSet in useObjectSet
- f871d5c: Paginate objects for function queries and configure max concurrent requests to handle large dataset
- ec06b26: revert build improvements from #2987

## 0.10.0

### Minor Changes

- 322c5bc: Simulated release
- 9720083: Add AGENTS.md files for AI IDE context
- c40444b: Add linkedObjectsBySourcePrimaryKey to link observation responses
- 09e5659: add $select support to observable client and react hooks
- 993c023: ObjectTable supports objectSet input
- 32c27d7: Added useOsdkFunctions to @osdk/react to execute multiple functions in parallel. This is used by ObjectTable to fetch function-backed columns
- dbbfb6f: Add experimental ActionForm component with field renderers, form state hook, and tests
- b1e8bba: add cbac admin hooks for markings, categories, and restrictions
- 73e617e: expose dedupeInterval on useLinks and fix forced revalidation bypassing dedupeInterval
- f294f5a: Remove literal support before GA.
- 9156827: Preserve object set data between loads
- 599426b: expose $loadPropertySecurityMetadata option in observable client and react hooks
- 46dfbec: fix useOsdkAction applyAction to re-throw errors instead of silently swallowing them
- a027f3c: stabilize subscription deps in useOsdkObjects and useOsdkAggregation
- 0d174a2: useOsdkFunction typing updates
- 727fd0e: fix dual @types/react version mismatch
- 8a82492: Move admin hooks to @osdk/react/experimental/admin subpath to avoid bundler crash when @osdk/foundry.admin is not installed
- 2ebe62c: package and bundle size optimizations
- 6019278: auto-compute peer dependency ranges from changelog history for react and react-components
- 35f2f1a: Add Media inputs/outputs for Queries
- b0930e4: Show helpful error message when hooks are used without OsdkProvider2
- d80c234: add interface support to useOsdkObject
- 996d8e4: memoize hook responses
- 71e28ef: Allow interface object sets in useObjectSet

## 0.10.0-beta.15

### Minor Changes

- 32c27d7: Added useOsdkFunctions to @osdk/react to execute multiple functions in parallel. This is used by ObjectTable to fetch function-backed columns
- 6019278: auto-compute peer dependency ranges from changelog history for react and react-components

## 0.10.0-beta.14

### Minor Changes

- b0930e4: Show helpful error message when hooks are used without OsdkProvider2

### Patch Changes

- Updated dependencies [520398c]
- Updated dependencies [ffc6efe]
- Updated dependencies [4a856cb]
  - @osdk/client@2.8.0-beta.29
  - @osdk/api@2.8.0-beta.29

## 0.10.0-beta.13

### Minor Changes

- f294f5a: Remove literal support before GA.

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [2855223]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
  - @osdk/client@2.8.0-beta.28
  - @osdk/api@2.8.0-beta.28

## 0.10.0-beta.12

### Minor Changes

- 46dfbec: fix useOsdkAction applyAction to re-throw errors instead of silently swallowing them

## 0.10.0-beta.11

### Minor Changes

- b1e8bba: add cbac admin hooks for markings, categories, and restrictions
- 599426b: expose $loadPropertySecurityMetadata option in observable client and react hooks

### Patch Changes

- Updated dependencies [599426b]
- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/client@2.8.0-beta.26
  - @osdk/api@2.8.0-beta.26

## 0.10.0-beta.10

### Minor Changes

- dbbfb6f: Add experimental ActionForm component with field renderers, form state hook, and tests

### Patch Changes

- Updated dependencies [cbfa135]
- Updated dependencies [f4604c2]
  - @osdk/client@2.8.0-beta.22
  - @osdk/api@2.8.0-beta.22

## 0.10.0-beta.9

### Minor Changes

- c40444b: Add linkedObjectsBySourcePrimaryKey to link observation responses

### Patch Changes

- Updated dependencies [c40444b]
- Updated dependencies [dda14be]
  - @osdk/client@2.8.0-beta.21
  - @osdk/api@2.8.0-beta.21

## 0.10.0-beta.8

### Minor Changes

- 9720083: Add AGENTS.md files for AI IDE context
- 09e5659: add $select support to observable client and react hooks
- 8a82492: Move admin hooks to @osdk/react/experimental/admin subpath to avoid bundler crash when @osdk/foundry.admin is not installed
- 2ebe62c: package and bundle size optimizations

### Patch Changes

- Updated dependencies [09e5659]
- Updated dependencies [2ebe62c]
  - @osdk/client@2.8.0-beta.16
  - @osdk/api@2.8.0-beta.16

## 0.10.0-beta.7

### Minor Changes

- 9156827: Preserve object set data between loads
- 35f2f1a: Add Media inputs/outputs for Queries
- 71e28ef: Allow interface object sets in useObjectSet

### Patch Changes

- Updated dependencies [e64bf0b]
- Updated dependencies [baba327]
- Updated dependencies [d1ad4d1]
- Updated dependencies [35f2f1a]
- Updated dependencies [71e28ef]
  - @osdk/client@2.8.0-beta.14
  - @osdk/api@2.8.0-beta.14

## 0.10.0-beta.6

### Minor Changes

- 993c023: ObjectTable supports objectSet input

### Patch Changes

- Updated dependencies [8825f8c]
  - @osdk/client@2.8.0-beta.12
  - @osdk/api@2.8.0-beta.12

## 0.10.0-beta.5

### Minor Changes

- 525f277: update useOsdkAggregation to support composed object sets, async
- d80c234: add interface support to useOsdkObject
- 996d8e4: memoize hook responses

### Patch Changes

- Updated dependencies [642be5f]
- Updated dependencies [525f277]
- Updated dependencies [f5f95e2]
- Updated dependencies [d80c234]
  - @osdk/client@2.8.0-beta.11
  - @osdk/api@2.8.0-beta.11

## 0.10.0-beta.4

### Minor Changes

- 727fd0e: fix dual @types/react version mismatch

### Patch Changes

- Updated dependencies [8c60682]
- Updated dependencies [15e1686]
- Updated dependencies [c9d954d]
- Updated dependencies [044eb80]
- Updated dependencies [9d234b9]
  - @osdk/client@2.8.0-beta.6
  - @osdk/api@2.8.0-beta.6

## 0.10.0-beta.3

### Minor Changes

- 73e617e: expose dedupeInterval on useLinks and fix forced revalidation bypassing dedupeInterval
- a027f3c: stabilize subscription deps in useOsdkObjects and useOsdkAggregation

### Patch Changes

- Updated dependencies [73e617e]
- Updated dependencies [5848e3c]
  - @osdk/client@2.8.0-beta.4
  - @osdk/api@2.8.0-beta.4

## 0.10.0-beta.2

### Minor Changes

- 0d174a2: useOsdkFunction typing updates

### Patch Changes

- Updated dependencies [26cec61]
- Updated dependencies [0d174a2]
  - @osdk/client@2.8.0-beta.3
  - @osdk/api@2.8.0-beta.3

## 0.9.0-beta.10

### Minor Changes

- db28747: rdp typing improvements

## 0.9.0-beta.9

### Minor Changes

- 43d342e: Fix fetchMore in useObjectSet and useLinks
- ecd18e2: fix pivotTo with where usage

### Patch Changes

- Updated dependencies [24730c7]
- Updated dependencies [ecd18e2]
  - @osdk/client@2.7.0-beta.14
  - @osdk/api@2.7.0-beta.14

## 0.9.0-beta.8

### Minor Changes

- 74e3ba7: Preserve aggregate option literal types in useOsdkAggregation using const type parameter

### Patch Changes

- Updated dependencies [3fc5fe6]
- Updated dependencies [bb9d25c]
  - @osdk/client@2.7.0-beta.12
  - @osdk/api@2.7.0-beta.12

## 0.9.0-beta.7

### Minor Changes

- acf6331: Include AGENTS.md and docs directory in published package for improved AI assistant support
- 6cfe14a: add new useOsdkFunction hook and supporting client infrastructure
- 38d5958: fix order by via key stabilization
- 56ba08f: support interfaces for osdk react hooks

### Patch Changes

- Updated dependencies [6cfe14a]
- Updated dependencies [ec6ad57]
- Updated dependencies [38d5958]
- Updated dependencies [d5cfc38]
  - @osdk/client@2.7.0-beta.11
  - @osdk/api@2.7.0-beta.11

## 0.9.0-beta.6

### Minor Changes

- ba3159c: improve loading logic to make loading state consistent / reduce flashing
- 0395d4b: Pins Foundry core and admin packages to monorepo version

### Patch Changes

- Updated dependencies [6b27d8a]
  - @osdk/client@2.7.0-beta.9
  - @osdk/api@2.7.0-beta.9

## 0.9.0-beta.5

### Minor Changes

- adca853: fix fetchMore behavior

### Patch Changes

- Updated dependencies [adca853]
- Updated dependencies [0b0be9f]
  - @osdk/client@2.7.0-beta.7
  - @osdk/api@2.7.0-beta.7

## 0.9.0-beta.4

### Minor Changes

- 0b2cd91: fix SimplePropertyDef issue, wire RDPs through, update names

### Patch Changes

- Updated dependencies [c9ca08d]
- Updated dependencies [c332598]
- Updated dependencies [0b2cd91]
  - @osdk/api@2.7.0-beta.6
  - @osdk/client@2.7.0-beta.6

## 0.9.0-beta.3

### Minor Changes

- a23784c: wire action edit response types through for useOsdkAction

### Patch Changes

- Updated dependencies [448763f]
- Updated dependencies [a23784c]
- Updated dependencies [f0a57a5]
  - @osdk/api@2.7.0-beta.3
  - @osdk/client@2.7.0-beta.3

## 0.9.0-beta.2

### Minor Changes

- ddef59f: update docs

### Patch Changes

- Updated dependencies [03db734]
- Updated dependencies [c8da6b7]
  - @osdk/client@2.7.0-beta.2
  - @osdk/api@2.7.0-beta.2

## 0.8.0-beta.5

### Minor Changes

- 4b13323: update OSDK toolkit docs

### Patch Changes

- Updated dependencies [84f0eef]
- Updated dependencies [486ef7e]
- Updated dependencies [ea077c6]
  - @osdk/client@2.6.0-beta.13
  - @osdk/api@2.6.0-beta.13

## 0.8.0-beta.4

### Minor Changes

- 9961f06: fix order by via key stabilization

### Patch Changes

- Updated dependencies [9961f06]
  - @osdk/client@2.6.0-beta.12
  - @osdk/api@2.6.0-beta.12

## 0.8.0-beta.3

### Minor Changes

- c5a3815: Add new auto fetch more behavior to useOsdkObjects

### Patch Changes

- Updated dependencies [c5a3815]
  - @osdk/client@2.6.0-beta.11
  - @osdk/api@2.6.0-beta.11

## 0.8.0-beta.2

### Minor Changes

- e7bf02a: Add RDP support to React toolkit

### Patch Changes

- Updated dependencies [61eb5b0]
- Updated dependencies [e7bf02a]
  - @osdk/client@2.6.0-beta.4
  - @osdk/api@2.6.0-beta.4

## 0.7.0

### Patch Changes

- 322c5bc: Simulated release
- 2348ddc: Make useOsdkAction validate less restrictive
- 46ae415: improve useOsdkObject, useOsdkObjects error handling
- 7b97128: add useObjectSet hook
- ccc85a3: Export useOsdkMetadata hook experimentally

## 0.7.0-beta.5

### Minor Changes

- 7b97128: add useObjectSet hook

### Patch Changes

- Updated dependencies [7b97128]
  - @osdk/client@2.5.0-beta.11
  - @osdk/api@2.5.0-beta.11

## 0.7.0-beta.4

### Minor Changes

- 46ae415: improve useOsdkObject, useOsdkObjects error handling

### Patch Changes

- Updated dependencies [ab29baa]
  - @osdk/client@2.5.0-beta.7
  - @osdk/api@2.5.0-beta.7

## 0.7.0-beta.3

### Minor Changes

- ccc85a3: Export useOsdkMetadata hook experimentally

### Patch Changes

- Updated dependencies [3d7461d]
- Updated dependencies [052a96b]
  - @osdk/client@2.5.0-beta.5
  - @osdk/api@2.5.0-beta.5

## 0.7.0-beta.2

### Minor Changes

- 2348ddc: Make useOsdkAction validate less restrictive

### Patch Changes

- Updated dependencies [b05075d]
- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [b9e9a88]
- Updated dependencies [76905f5]
- Updated dependencies [48d52b7]
  - @osdk/client@2.5.0-beta.2
  - @osdk/api@2.5.0-beta.2

## 0.6.0-beta.3

### Minor Changes

- 47f1bf1: Add backward compatibility to OsdkProvider2 by also providing OsdkContext

  OsdkProvider2 now provides both OsdkContext2 and the original OsdkContext, enabling existing hooks like useOsdkClient and useOsdkMetadata to work with OsdkProvider2. This allows OsdkProvider2 to serve as a complete replacement for OsdkProvider while maintaining backward compatibility.

### Patch Changes

- @osdk/client@2.4.0-beta.4
- @osdk/api@2.4.0-beta.4

## 0.6.0-beta.2

### Minor Changes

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
- Updated dependencies [37c7c0b]
  - @osdk/api@2.4.0-beta.2
  - @osdk/client@2.4.0-beta.2

## 0.5.0-beta.4

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [2a23cca]
- Updated dependencies [f8db93d]
  - @osdk/client@2.3.0-beta.7
  - @osdk/api@2.3.0-beta.7

## 0.5.0-beta.3

### Minor Changes

- cd911a6: applyAction can now take a batch

### Patch Changes

- Updated dependencies [9839eab]
- Updated dependencies [cd911a6]
- Updated dependencies [2c800e5]
- Updated dependencies [cd911a6]
  - @osdk/client@2.3.0-beta.6
  - @osdk/api@2.3.0-beta.6

## 0.5.0-beta.2

### Minor Changes

- 595a81c: Remove dangling comma in root render function

### Patch Changes

- @osdk/api@2.3.0-beta.2
- @osdk/client@2.3.0-beta.2

## 0.4.0

### Patch Changes

- 322c5bc: Simulated release
- a1f5bdc: Adds react 19 as valid peer deps
- 2f6206c: Improvements to @osdk/react
- 81c0d8c: ObservableClient now queues up object loads for bulk processing
- 2517750: Errors should now propagate via useOsdkObject and useOsdkObjects
- fe0cc43: Experimental react changes
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [b61e9f5]
- Updated dependencies [c6bee50]
- Updated dependencies [7416ce4]
- Updated dependencies [1ba3871]
- Updated dependencies [7170fd1]
- Updated dependencies [12843cb]
- Updated dependencies [18ba34f]
- Updated dependencies [6abf078]
- Updated dependencies [f82767c]
- Updated dependencies [cdd3154]
- Updated dependencies [56aa502]
- Updated dependencies [0e874b1]
- Updated dependencies [abe4897]
- Updated dependencies [63b2e63]
- Updated dependencies [cddfbf9]
- Updated dependencies [5a12181]
- Updated dependencies [2ce3659]
- Updated dependencies [7416ce4]
- Updated dependencies [23ea0e4]
- Updated dependencies [26c2d95]
- Updated dependencies [430dee3]
- Updated dependencies [397f906]
- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
- Updated dependencies [fccd9ac]
- Updated dependencies [5665b18]
- Updated dependencies [46cede4]
- Updated dependencies [761e69d]
- Updated dependencies [889e84b]
- Updated dependencies [a6e5f89]
- Updated dependencies [62e5965]
- Updated dependencies [ed69666]
- Updated dependencies [c92fe73]
- Updated dependencies [2517750]
- Updated dependencies [4183a55]
- Updated dependencies [1e16dcb]
- Updated dependencies [70b4464]
- Updated dependencies [2f6206c]
- Updated dependencies [81c0d8c]
- Updated dependencies [81c0d8c]
- Updated dependencies [791e655]
- Updated dependencies [317b555]
- Updated dependencies [879b6c3]
- Updated dependencies [63b2e63]
- Updated dependencies [2517750]
- Updated dependencies [1e16dcb]
- Updated dependencies [f4370e3]
- Updated dependencies [ea4e4b1]
- Updated dependencies [a146ce4]
- Updated dependencies [cc380b5]
- Updated dependencies [3d0ab11]
- Updated dependencies [e873024]
- Updated dependencies [88591f7]
- Updated dependencies [751e5b3]
- Updated dependencies [805df40]
- Updated dependencies [fe0cc43]
- Updated dependencies [2517750]
- Updated dependencies [5467a0f]
- Updated dependencies [2517750]
- Updated dependencies [63b2e63]
  - @osdk/api@2.2.0
  - @osdk/client@2.2.0

## 0.4.0-beta.6

### Minor Changes

- a1f5bdc: Adds react 19 as valid peer deps

### Patch Changes

- Updated dependencies [4183a55]
  - @osdk/client@2.2.0-beta.23
  - @osdk/api@2.2.0-beta.23

## 0.4.0-beta.5

### Minor Changes

- 81c0d8c: ObservableClient now queues up object loads for bulk processing

### Patch Changes

- Updated dependencies [23ea0e4]
- Updated dependencies [46cede4]
- Updated dependencies [81c0d8c]
- Updated dependencies [81c0d8c]
  - @osdk/api@2.2.0-beta.10
  - @osdk/client@2.2.0-beta.10

## 0.4.0-beta.4

### Minor Changes

- 2517750: Errors should now propagate via useOsdkObject and useOsdkObjects

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
- Updated dependencies [2517750]
- Updated dependencies [2517750]
- Updated dependencies [2517750]
- Updated dependencies [2517750]
  - @osdk/client@2.2.0-beta.9
  - @osdk/api@2.2.0-beta.9

## 0.4.0-beta.3

### Minor Changes

- 2f6206c: Improvements to @osdk/react

### Patch Changes

- Updated dependencies [62e5965]
- Updated dependencies [2f6206c]
  - @osdk/client@2.2.0-beta.5
  - @osdk/api@2.2.0-beta.5

## 0.4.0-beta.2

### Minor Changes

- fe0cc43: Experimental react changes

### Patch Changes

- Updated dependencies [fe0cc43]
  - @osdk/client@2.2.0-beta.4
  - @osdk/api@2.2.0-beta.4

## 0.3.0

### Minor Changes

- 9d35a1f: Remove unused imports
- c691c8b: Package now has experimental support for commonjs
- 287de1d: Adjusts dependencies on @osdk/client and @osdk/api to work with prerelease packages
- c9da74c: Improves code quality by fixing linting errors
- 66a8ee4: Adding support for react caching work.

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [b773513]
- Updated dependencies [cddc196]
- Updated dependencies [d794c19]
- Updated dependencies [05febf4]
- Updated dependencies [55c05f2]
- Updated dependencies [a06ec35]
- Updated dependencies [0dc40b0]
- Updated dependencies [3703d81]
- Updated dependencies [6f50516]
- Updated dependencies [25fd9f0]
- Updated dependencies [11a05cc]
- Updated dependencies [7865cb6]
- Updated dependencies [e6fbd94]
- Updated dependencies [9c4efe6]
- Updated dependencies [0a7c747]
- Updated dependencies [3ea2e79]
- Updated dependencies [1812118]
- Updated dependencies [d927a1d]
- Updated dependencies [bc1761c]
- Updated dependencies [656f975]
- Updated dependencies [f1145ff]
- Updated dependencies [1c59d93]
- Updated dependencies [f446d0c]
- Updated dependencies [c80ca45]
- Updated dependencies [bb8b219]
- Updated dependencies [44e62f6]
- Updated dependencies [03f95eb]
- Updated dependencies [91cfa3a]
- Updated dependencies [94463b6]
- Updated dependencies [14624f7]
- Updated dependencies [1a89f23]
- Updated dependencies [9d35a1f]
- Updated dependencies [c691c8b]
- Updated dependencies [749cf69]
- Updated dependencies [f03e39f]
- Updated dependencies [d464009]
- Updated dependencies [11088aa]
- Updated dependencies [72c1905]
- Updated dependencies [720218d]
- Updated dependencies [9298f75]
- Updated dependencies [eb27b54]
- Updated dependencies [7a95618]
- Updated dependencies [f34b3d4]
- Updated dependencies [d88fdb9]
- Updated dependencies [8eb2378]
- Updated dependencies [acbfab9]
- Updated dependencies [c9da74c]
- Updated dependencies [27f0f77]
- Updated dependencies [015279b]
- Updated dependencies [62c1d63]
- Updated dependencies [3c9ac22]
- Updated dependencies [1591f04]
- Updated dependencies [91cfa3a]
- Updated dependencies [03e1941]
- Updated dependencies [e86e91d]
- Updated dependencies [abfe4b3]
- Updated dependencies [b79becf]
- Updated dependencies [27866a8]
- Updated dependencies [0cd1603]
- Updated dependencies [a7a4aef]
- Updated dependencies [e5fe7c0]
- Updated dependencies [1b2e8c9]
- Updated dependencies [9f3807c]
- Updated dependencies [d12c92b]
- Updated dependencies [0c56d21]
- Updated dependencies [e548b9b]
- Updated dependencies [6671a39]
- Updated dependencies [5e78575]
- Updated dependencies [ee6224b]
- Updated dependencies [1dc0228]
- Updated dependencies [6c60414]
- Updated dependencies [5fe2c8d]
- Updated dependencies [fa02ebf]
- Updated dependencies [9af346e]
- Updated dependencies [d3b3f35]
- Updated dependencies [c682504]
- Updated dependencies [785f663]
- Updated dependencies [9018dc2]
- Updated dependencies [a6c320d]
- Updated dependencies [8026baf]
- Updated dependencies [6b6c8a1]
- Updated dependencies [c537e2d]
- Updated dependencies [3fc2ee6]
- Updated dependencies [0d8ac3b]
- Updated dependencies [73fa373]
- Updated dependencies [8e6a5f4]
- Updated dependencies [09eaf24]
- Updated dependencies [71dfb4c]
- Updated dependencies [2d5e648]
- Updated dependencies [31e7d70]
- Updated dependencies [c4f88a8]
- Updated dependencies [d665147]
- Updated dependencies [f19da8e]
  - @osdk/client@2.1.0
  - @osdk/api@2.1.0

## 0.3.0-beta.3

### Minor Changes

- c691c8b: Package now has experimental support for commonjs

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/client@2.1.0-beta.24
  - @osdk/api@2.1.0-beta.24

## 0.3.0-beta.2

### Minor Changes

- c9da74c: Improves code quality by fixing linting errors

### Patch Changes

- Updated dependencies [c9da74c]
- Updated dependencies [73fa373]
  - @osdk/client@2.1.0-beta.22
  - @osdk/api@2.1.0-beta.22

## 0.3.0-beta.1

### Minor Changes

- 9d35a1f: Remove unused imports

### Patch Changes

- Updated dependencies [b773513]
- Updated dependencies [9d35a1f]
- Updated dependencies [abfe4b3]
- Updated dependencies [c537e2d]
  - @osdk/client@2.1.0-beta.20
  - @osdk/api@2.1.0-beta.20

## 0.3.0-beta.0

### Minor Changes

- 287de1d: Adjusts dependencies on @osdk/client and @osdk/api to work with prerelease packages

### Patch Changes

- @osdk/client@2.1.0-beta.17
- @osdk/api@2.1.0-beta.17

## 0.2.1

### Patch Changes

- 0fec606: Code properly compiles under isolatedDeclarations

## 0.2.0

### Minor Changes

- 03be047: Introduce useOsdkMetadata()

## 0.1.0

### Minor Changes

- 6a6444f: Removes false browser entry from exports
