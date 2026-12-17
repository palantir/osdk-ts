# @osdk/api

## 2.108.0

## 2.107.0

### Minor Changes

- 2f7a717: Support `isOptional` on agent struct and discriminated union fields and `requirement` on agent session arguments.

## 2.106.0

## 2.105.0

## 2.104.0

## 2.103.0

## 2.102.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.
- 714a219: Add experimental `EXPERIMENTAL__websocketLifecycleCbs` (`onOpen`, `onClose`, `onError`) to object set subscription listeners to observe the shared WebSocket opening, closing, and errors

## 2.101.0

## 2.100.0

### Minor Changes

- 4ef3d69: Add agent schema metadata.

## 2.99.0

## 2.98.0

### Minor Changes

- 8e86eae: Add types for function-backed action return values: `ActionMetadata.returnType` (an `ActionDataTypeDefinition`), the `ActionResult` namespace, `ActionReturnValue`, and a `ReturnValue` type parameter on `ActionEditResponse` and `ActionReturnTypeForOptions` (defaults keep existing types unchanged). The action metadata converter now fills in `returnType` and throws a `GeneratorError` for return types the OSDK cannot represent; the SDK generator's metadata resolver reports them as errors. Generated actions with a return type now export a `ReturnType` and type `applyAction` as `ActionReturnTypeForOptions<OP, ReturnType>`, and `@osdk/client` re-exports `ActionResult` and `ActionReturnValue` for the generated code.

## 2.97.0

## 2.96.0

## 2.95.0

### Minor Changes

- a5bdff2: Add primitive type helpers for agent parameters and results.

## 2.94.0

## 2.93.0

## 2.92.0

### Minor Changes

- 749af7f: Restore property name suggestions inside `$orderBy` objects while preserving relevance ordering.

## 2.91.0

## 2.90.0

### Minor Changes

- b8cfd7c: Add static typing for agent session state returned by `experimental_getState`.

## 2.89.0

## 2.88.0

### Minor Changes

- eb1fc8f: Add experimental support for reading agent session state.

## 2.87.0

### Minor Changes

- 093d27c: Add experimental support for sending events to agent sessions.
- ff00439: Adding support for phonetic search
- 8300415: Add generated argument types for agent session creation.

## 2.86.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

## 2.85.0

### Minor Changes

- a0c6e14: New TimeSeriesReference action parameter

## 2.84.0

## 2.83.0

## 2.82.0

### Minor Changes

- 9f97981: Support decimal and decimal list action parameters in generated SDKs and serialize numeric decimal action arguments as strings.

## 2.81.0

### Minor Changes

- 24630ae: Document `$applyModifiers` on `FetchPageArgs` and `AsyncIterArgs`.
- 23701c5: Compile time checks for invalid batch.create operations missing a required field

## 2.80.0

## 2.79.0

### Minor Changes

- 86c708b: Recommend $select in object loading snippets and JSDoc, stop collecting asyncIter() into arrays in "load all objects" snippets, and document snapshot behavior of fetchPage vs asyncIter

## 2.78.0

## 2.77.0

### Minor Changes

- 2ab4d7c: Clarify that ontology-defined derived properties require explicit selection, distinguish runtime-defined derived properties, and add object-loading examples.
- 75a8f07: Add experimental agent clients with support for creating sessions.

## 2.76.0

## 2.75.0

## 2.74.0

## 2.73.0

## 2.72.0

## 2.71.0

## 2.70.0

## 2.69.0

## 2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

## 2.66.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

## 2.64.0

## 2.63.0

### Minor Changes

- 08ba782: cipherText object edits now accept distinct, ergonomic create and update inputs — `{ plaintext }` for create, `{ plaintext, strategy? }` for update, or an existing `CipherText` to reuse — and `getEdits()` emits the backend wire shape (`{ plaintext }` or `{ ciphertext }`, the reused ciphertext's encrypted envelope).

## 2.62.0

## 2.61.0

### Minor Changes

- bdf45fa: Add experimental subscriptions for directed link changes between selected objects.
- 34cb7e0: Type the OCR and transcription language parameters on the experimental media transformation surface as the closed enums the platform actually declares, and export the encoding types that were previously unreachable.

  These four parameters were previously `string`, so this narrows a shipped public type on the `@osdk/api/unstable` entrypoint. Existing call sites holding a `string` in those positions no longer compile, and a language the pinned platform SDK does not list must be cast until the pin moves.

## 2.60.0

### Minor Changes

- e879ad7: Bump platform SDKs and add loadOntologyDefinedDerivedProperties flag, which defaults to true
- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

## 2.59.0

### Minor Changes

- 4ae6d8b: Add experimental `$EXPERIMENTAL_defaultLoadLevel` fetch arg that applies reducers and struct main values to every property without listing property IDs. Wired through the object and static-rid load paths.
- 1aff7f4: Allow interfaces w/ no properties to filter on pk+title

## 2.58.0

## 2.57.0

## 2.56.0

### Minor Changes

- 342c492: Graduate `Media.fetchFullMetadata` out of beta. It stays optional so existing external implementations of `Media` keep compiling.

## 2.55.0

### Minor Changes

- c40b6e5: Remove the experimental `__EXPERIMENTAL__NOT_SUPPORTED_YET__createMediaReference` export. To upload media, pass `{ data, fileName }` directly to an Action's media parameter; the client uploads it via `uploadMedia` and links the resulting media item.
- f27a119: Rename the experimental `__EXPERIMENTAL__NOT_SUPPORTED_YET__transformAndWait` export to `transformAndWait`, and change its argument from `mediaReference: MediaReference` to `media: Media`. It is still only exported from `@osdk/api/unstable`. Callers holding a media property can now pass it straight through instead of unwrapping it with `getMediaReference()` first.

## 2.54.0

## 2.53.0

## 2.52.0

### Minor Changes

- 5d92381: Reject unknown top-level keys in `aggregate()` options (e.g. a misspelled group-by key or a non-existent `$orderBy`). These were previously accepted by the type checker and silently ignored at runtime.
- bf4580a: Add annotate, contrast, encrypt, and decrypt image operations to the experimental media transformation surface, closing parity with the platform image-operation set.
- 9d0b21e: Surface action parameter displayName in metadata and use it for ActionForm field labels

## 2.51.0

### Minor Changes

- b99b0bb: Fix type for casting interfaces to objects using generic types.

## 2.50.0

## 2.49.0

## 2.48.0

## 2.47.0

## 2.46.0

## 2.45.0

### Minor Changes

- db2bfa2: Add ability to pass null for struct action parameters.

## 2.44.0

### Minor Changes

- 1b33456: Enable the require-await lint rule: drop the redundant `async` keyword from test callbacks that never await, and keep intentionally-async (Promise-returning) functions as-is

## 2.43.0

### Minor Changes

- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

## 2.42.0

### Minor Changes

- 830d791: Migrate @osdk/api, @osdk/functions, and @osdk/unit-testing to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (eleventh increment of the repo-wide oxc migration; the check-api core libraries). Each package is reformatted with oxfmt, with its newly-surfaced error-level lint rules turned off in a nested oxlint config to keep the change behavior-preserving; the public API surface is unchanged.

## 2.41.0

### Minor Changes

- 9b150d7: Add nullity check for decrypt
- 15a35f2: Add CipherText support for codegen and implement decryption interface

## 2.40.0

### Minor Changes

- 3e915ee: Array Reducers and Struct Main Value support

## 2.39.0

## 2.38.0

## 2.37.0

## 2.36.0

## 2.35.0

## 2.34.0

### Minor Changes

- db028a0: Add optional struct param support for actions.
- ab19740: Add `Media.fetchFullMetadata()` returning a `MediaFullMetadata` wrapper around the type-specific `MediaItemMetadata` discriminated union (parity with python-osdk's `get_media_full_metadata`).

## 2.33.0

## 2.32.0

### Minor Changes

- 06adca1: add $snapshot option to fetchPage

## 2.31.0

### Minor Changes

- 57cbc6d: Stop shipping Node-only test infrastructure in the browser builds of `@osdk/api` and `@osdk/client`.
  - `@osdk/api`: the `__quickinfo_snapshot__/` test harness (formerly `probeUtils.ts` + `probes/*.ts`) is renamed under the existing `testUtils.` prefix convention so the transpile tool drops it from every build target. Pure test infrastructure; no runtime surface change.
  - `@osdk/client`: the `./internal-node` subpath export is removed. The TypeScript-language-server harness it pointed at (`tsserver.ts`) has moved to a new private workspace package, `@osdk/shared.test.intellisense`, which both `@osdk/client` and `@osdk/react` consume as a dev dependency. This eliminates the `node:events` / `node:fs/promises` / `node:path` imports from the browser build and removes the project-internal subpath from the published client API.

## 2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.

## 2.28.0

## 2.27.0

## 2.26.0

## 2.25.0

### Minor Changes

- bd90dba: Add end-to-end support for `scenarioReference` action parameters:
  - `@osdk/api` adds `"scenarioReference"` to `ActionMetadata.DataType.BaseActionParameterTypes` and a matching `scenarioReference: ScenarioClient` entry in `DataValueClientToWire` (structurally typed as `{ getScenarioReference(): { scenarioRid } }` to avoid a circular dep on `@osdk/client`).
  - `@osdk/generator-converters` maps the wire `scenarioReference` variant into the primitive type.
  - Generated SDKs now emit `ActionParam.PrimitiveType<"scenarioReference">` (resolves to `ScenarioClient`) for scenarioReference parameters, instead of throwing at SDK build time.
  - `@osdk/client`'s `toDataValue` accepts a `ScenarioClient` and serializes it to the rid string the platform expects.
  - `@osdk/react-components`'s ActionForm renders scenarioReference parameters as `UNSUPPORTED` for now.

  Enables `client(ScenarioMerge).applyAction({ scenario })` end-to-end in generated SDKs.

## 2.24.0

### Minor Changes

- a492285: Add $title and $primaryKey special property filters to where clauses

## 2.23.0

### Minor Changes

- 198f219: add quickinfo snapshot tests for high-traffic SDK surfaces (`ObjectSet`, `Osdk.Instance`, `AggregationsResults`, `Actions`, `Queries`, `DerivedProperty` builder, per-property `WhereClause` filter unions, subscribe message variants). internal-only — exercises `checker.typeToString` against curated probes and snapshots the formatted output, so future type-graph changes surface as snapshot diffs in code review. no published surface affected.
- ef156b6: Short-circuit `MergeObjectSet<Q, D>` to `Q` when `D` has no keys. Removes `WithDerivedProperties<Q, {}>` from hover output for `where`, `subscribe`, and other ObjectSet method signatures on the common no-derived-properties path. No runtime change; structurally equivalent type.
- 8290dd7: Unwrap `$primaryKey` and `$title` when they are returned as secured property values, and include them as keys in `$propertySecurities` (both at the type level and at runtime, including interface views).

## 2.22.0

## 2.21.0

### Minor Changes

- 1a07c91: Clean up unstable interface code: remove the `$__UNSTABLE_useOldInterfaceApis` fetch option and its old `OntologyInterfaces.search`-based code path, consolidate `convertWireToOsdkObjects` / `convertWireToOsdkObjects2` into a single factory backed by `loadMultipleObjectTypes`, and rename `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectDefinition` / `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectConst` (the latter is generator-internal). The unused `v2` parameter on `wireInterfaceTypeV2ToSdkObjectDefinition` is also removed.

## 2.20.0

### Minor Changes

- 9eb67e4: Add experimental support for streaming queries via the `__EXPERIMENTAL__NOT_SUPPORTED_YET__executeStreamingFunction` marker.

## 2.19.0

### Minor Changes

- 02c796c: Array Reducers and Struct Main Value support
- d962309: Add ability to subscribe to an object set RID without a type, experimentally.

## 2.18.0

## 2.17.0

### Minor Changes

- 147166c: fix typing so `$loadPropertySecurityMetadata: true` is accepted on the experimental `fetchPageByRid` client method, and `$propertySecurities` is properly typed on returned objects.

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).
- 17d7ba2: Fill in missing `@param`, `@example`, and `@returns` tags on JSDoc across the public surface of `@osdk/api` and `@osdk/client`: `ObjectSet` methods, the derived-property `Builder` chain and `NumericExpressions` / `DatetimeExpressions` chains, the `Logger` interface, `Attachment` and `Media` accessors, `TimeSeriesProperty` / `GeotimeSeriesProperty` single-point methods, the top-level `Client` callable and `fetchMetadata`, and the `createClient` factory.

## 2.15.0

## 2.14.0

### Minor Changes

- 20e9678: Wrap `@example` JSDoc blocks in fenced ts/tsx code blocks so VS Code's Markdown renderer preserves whitespace and applies syntax highlighting.

## 2.13.0

## 2.12.0

### Minor Changes

- 91f34a9: expose .subscribe() on interface-typed object sets returned by client()

## 2.11.0

## 2.10.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

## 2.9.0

### Minor Changes

- cbc8e9c: Add recursive query support
- e8d14a0: Expose an experimental helper to add media transformation capabilities via transformAndWait
- 2394ca7: Adding regex matching for string filters.

## 2.8.0

### Minor Changes

- 322c5bc: Simulated release
- 4bb9769: Add primaryKeyApiName and primaryKeyType to object type const for runtime access
- f294f5a: Remove literal support before GA.
- 0df859a: Read primaryKeyApiName from object type const instead of options, move links into options, and add createMockAttachment helper
- d284bf2: add media types, caching, and metadata query
- 4ef6adc: Fix interface links off of objects
- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform
- 8c30908: Add support for lt and gt strings.
- 4a856cb: add shape builder and inline config converter
- b68cebd: add shape type definitions with opaque internal fields and shapes-internal export path
- 35f2f1a: Add Media inputs/outputs for Queries
- 61e33ab: Add support for interval queries

## 2.8.0-beta.32

## 2.8.0-beta.31

## 2.8.0-beta.30

### Minor Changes

- 4ef6adc: Fix interface links off of objects

## 2.8.0-beta.29

### Minor Changes

- 4a856cb: add shape builder and inline config converter

## 2.8.0-beta.28

### Minor Changes

- f294f5a: Remove literal support before GA.
- d284bf2: add media types, caching, and metadata query
- b68cebd: add shape type definitions with opaque internal fields and shapes-internal export path

## 2.8.0-beta.27

## 2.8.0-beta.26

### Minor Changes

- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform
- 61e33ab: Add support for interval queries

## 2.8.0-beta.25

### Minor Changes

- 0df859a: Read primaryKeyApiName from object type const instead of options, move links into options, and add createMockAttachment helper

## 2.8.0-beta.24

## 2.8.0-beta.23

### Minor Changes

- 4bb9769: Add primaryKeyApiName and primaryKeyType to object type const for runtime access

## 2.8.0-beta.22

## 2.8.0-beta.21

## 2.8.0-beta.20

## 2.8.0-beta.19

## 2.8.0-beta.18

## 2.8.0-beta.17

### Minor Changes

- 8c30908: Add support for lt and gt strings.

## 2.8.0-beta.16

## 2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

## 2.8.0-beta.13

## 2.8.0-beta.12

## 2.8.0-beta.11

## 2.8.0-beta.10

## 2.8.0-beta.9

## 2.8.0-beta.8

## 2.8.0-beta.7

## 2.8.0-beta.6

## 2.8.0-beta.5

## 2.8.0-beta.4

## 2.8.0-beta.3

## 2.8.0-beta.2

## 2.7.0-beta.14

## 2.7.0-beta.13

### Minor Changes

- fb83808: Allow arrays to use all subtype filters

## 2.7.0-beta.12

### Minor Changes

- bb9d25c: Allow requesting rids for OSW updates

## 2.7.0-beta.11

### Minor Changes

- d5cfc38: Add null option to actions to allow clearing data

## 2.7.0-beta.10

### Minor Changes

- db44f6b: Add property security metadata to objects when requested
- 24a1e29: Remove multiplicity tag from query param types

## 2.7.0-beta.9

## 2.7.0-beta.8

## 2.7.0-beta.7

## 2.7.0-beta.6

### Minor Changes

- c9ca08d: Add TS docs for in filter

## 2.7.0-beta.5

## 2.7.0-beta.4

### Minor Changes

- 1e3c147: Add experimental_asyncIterLinks method on object sets

## 2.7.0-beta.3

### Minor Changes

- 448763f: introduce new token field, note readToken as deprecated

## 2.7.0-beta.2

## 2.6.0-beta.13

### Minor Changes

- 486ef7e: Deprecate multiplicity in query params/outputs
- ea077c6: Change asType to narrowToType

## 2.6.0-beta.12

## 2.6.0-beta.11

## 2.6.0-beta.10

## 2.6.0-beta.9

### Minor Changes

- b307201: Add edits support for media reference.

## 2.6.0-beta.8

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.
- e62c692: Allow all applicable filters for struct sub properties to be applied on struct arrays

## 2.6.0-beta.7

## 2.6.0-beta.6

### Minor Changes

- b959085: Fix nested array query param type handling

## 2.6.0-beta.5

### Minor Changes

- 2556c64: Fix asType types to accept any interface when casting from an interface with no implementing object types

## 2.6.0-beta.4

### Minor Changes

- e7bf02a: Add RDP support to React toolkit

## 2.6.0-beta.3

## 2.6.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata
- c4f8529: Add stub for getFormattedValue in experimental mode
- f7ae38a: Allow exact matching for arrays of structs

## 2.5.0-beta.15

## 2.5.2

## 2.5.1

### Patch Changes

- 099b4d8: Fix nested array query param type handling

## 2.5.0

### Patch Changes

- 322c5bc: Simulated release
- 7160276: Add order by relevance support to nearest neighbors
- 7bdac45: Update Platform SDK dependency
- 37eb75b: remove features not supported for RC
- 7b97128: add useObjectSet hook
- 76905f5: Remove undefined type from aggregation $group value
- 20962bc: Add a new experimental fetchPageByRidNoType method
- 052a96b: Add $link support.
- ca1fabe: Fix experimental metadata types for objects
- e48be06: Fix casting types with fully qualified property names.

## 2.5.0-rc.15

### Patch Changes

- 37eb75b: remove features not supported for RC

## 2.5.0-beta.14

### Minor Changes

- b7edfb5: Add support for object type casts

## 2.5.0-beta.13

## 2.5.0-beta.12

## 2.5.0-beta.11

### Minor Changes

- 7b97128: add useObjectSet hook

## 2.5.0-beta.10

## 2.5.0-beta.9

## 2.5.0-beta.8

### Minor Changes

- ca1fabe: Fix experimental metadata types for objects

## 2.5.0-beta.7

## 2.5.0-beta.6

## 2.5.0-beta.5

### Minor Changes

- 052a96b: Add $link support.

## 2.5.0-beta.4

## 2.5.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency
- 20962bc: Add a new experimental fetchPageByRidNoType method
- e48be06: Fix casting types with fully qualified property names.

## 2.5.0-beta.2

### Minor Changes

- 7160276: Add order by relevance support to nearest neighbors
- 76905f5: Remove undefined type from aggregation $group value

## 2.4.0-beta.17

## 2.4.0-beta.16

## 2.4.0-beta.15

## 2.4.0-beta.14

## 2.4.0-beta.13

### Minor Changes

- 4bc848b: Add interface link support.

## 2.4.0-beta.12

## 2.4.0-beta.11

## 2.4.0-beta.10

## 2.4.0-beta.9

### Minor Changes

- 9101bad: Adds "includeNullValues" option for exact match filters

## 2.4.0-beta.8

### Minor Changes

- 9f4fe9e: Add new types mapping for internal creation workflow.

## 2.4.0-beta.7

## 2.4.0-beta.6

## 2.4.0-beta.5

## 2.4.0-beta.4

## 2.4.0-beta.3

## 2.4.0-beta.2

### Minor Changes

- 29d2ada: Fix type in docs and tests
- 8c95154: Add nearestNeighbor support
- c32dcf2: Add a metadata field to all loaded objects

## 2.3.0-beta.10

## 2.3.0-beta.9

## 2.3.0-beta.8

### Minor Changes

- 12d599f: Export ObjectIdentifiers to ensure Osdk.Instance can be used with typeof

## 2.3.0-beta.7

### Minor Changes

- f8db93d: improve media upload (beta)

## 2.3.0-beta.6

## 2.3.0-beta.5

### Minor Changes

- e8c4aed: Fixes breaks introduced between 2.1 and 2.2

## 2.3.0-beta.4

### Minor Changes

- 43c5547: Add 'getMediaReference' method to Media
- ef46ed6: Add protection for dropping unsupported enums instead of throwing"
- 3b5ccaa: Fix orderBy argument on object load methods

## 2.3.0-beta.3

## 2.3.0-beta.2

## 2.2.0

### Patch Changes

- 322c5bc: Simulated release
- c6bee50: Removes ObjectSpecifier from OsdkBase
- 7416ce4: Adds deleted objects and links returned from applyAction
- 7170fd1: Fix generics for fetchPageByRid
- 12843cb: Add ability to load all underlying properties of an interface.
- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- 6abf078: Fixes aggregation types for datetime to include collectList and collectSet
- f82767c: Allow using aggregation operations for boolean property types
- 56aa502: Improves exposed APIs
- 0e874b1: Exporting more entities from functions package.
- abe4897: Removes support for boolean primary keys
- 63b2e63: Update Platform SDK Dependencies
- cddfbf9: Adds default value option to group by
- 7416ce4: Update Platform SDK Dependencies
- 23ea0e4: Fix type break.
- 26c2d95: Add experimental function to load page of objects by rid.
- 488b51c: Add support for using aggregations and GeoJSON types from runtime derived properties
- 71462e9: Updates aggregation types to support operations on additional property types
- fccd9ac: "Allow selecting derived properties"
- 5665b18: Remove selection RDPs from the API
- 46cede4: Fix include all properties flag.
- 761e69d: Added type safety to createMediaReference
- 889e84b: Release
- a6e5f89: Changes count, exactDistinct, and approximateDistinct to be non-nullable
- ed69666: Update conjure-lite to 0.7.1
- 4183a55: Refactor OsdkBase to avoid breaks with type not being discoverable
- 70b4464: Fix types for RDPs
- 791e655: Add support for geoshape and geohash action parameters.
- 317b555: Release
- 63b2e63: Supports generating queries for entrySet function types
- a146ce4: Cleanup RDP API
- 3d0ab11: Add protection for dropping unsupported enums instead of throwing"
- 805df40: Fix interface action types.
- 5467a0f: Fix orderBy argument on object load methods
- 63b2e63: Adds ObjectSpecifiers to generated OSDK objects

## 2.2.0-beta.23

### Minor Changes

- 4183a55: Refactor OsdkBase to avoid breaks with type not being discoverable

## 2.2.0-beta.22

### Minor Changes

- 18ba34f: Adds the ability to generate and execute functions at pinned versions

## 2.2.0-beta.21

### Minor Changes

- 317b555: Release

## 2.2.0-beta.20

### Minor Changes

- 889e84b: Release

## 2.2.0-beta.19

## 2.2.0-beta.18

### Minor Changes

- 56aa502: Improves exposed APIs

## 2.2.0-beta.17

### Minor Changes

- c6bee50: Removes ObjectSpecifier from OsdkBase
- abe4897: Removes support for boolean primary keys
- 70b4464: Fix types for RDPs
- 791e655: Add support for geoshape and geohash action parameters.

## 2.2.0-beta.16

## 2.2.0-beta.15

### Minor Changes

- ed69666: Update conjure-lite to 0.7.1

## 2.2.0-beta.14

### Minor Changes

- 6abf078: Fixes aggregation types for datetime to include collectList and collectSet

## 2.2.0-beta.13

### Minor Changes

- 488b51c: Add support for using aggregations and GeoJSON types from runtime derived properties
- 71462e9: Updates aggregation types to support operations on additional property types

## 2.2.0-beta.12

## 2.2.0-beta.11

### Minor Changes

- 7170fd1: Fix generics for fetchPageByRid

## 2.2.0-beta.10

### Minor Changes

- 23ea0e4: Fix type break.
- 46cede4: Fix include all properties flag.

## 2.2.0-beta.9

### Minor Changes

- 12843cb: Add ability to load all underlying properties of an interface.
- f82767c: Allow using aggregation operations for boolean property types

## 2.2.0-beta.8

### Minor Changes

- 0e874b1: Exporting more entities from functions package.
- 63b2e63: Update Platform SDK Dependencies
- 26c2d95: Add experimental function to load page of objects by rid.
- 63b2e63: Supports generating queries for entrySet function types
- 63b2e63: Adds ObjectSpecifiers to generated OSDK objects

## 2.2.0-beta.7

### Minor Changes

- 7416ce4: Adds deleted objects and links returned from applyAction
- 7416ce4: Update Platform SDK Dependencies
- 805df40: Fix interface action types.

## 2.2.0-beta.6

### Minor Changes

- cddfbf9: Adds default value option to group by
- a6e5f89: Changes count, exactDistinct, and approximateDistinct to be non-nullable

## 2.2.0-beta.5

## 2.2.0-beta.4

## 2.2.0-beta.3

### Minor Changes

- 761e69d: Added type safety to createMediaReference

## 2.2.0-beta.2

### Minor Changes

- fccd9ac: "Allow selecting derived properties"

## 2.1.0

### Minor Changes

- 966d408: Rename type for base action parameter types.
- cddc196: Try-catches handlers called during subscription
- d794c19: Adding support for struct action params.
- 05febf4: Adds Reference Update support in subscribe
- 55c05f2: Remove runtime derived properties from external types.
- 0dc40b0: Switch to OSDK.Instance
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 11a05cc: Updated subscribe api to make requesting properties optional
- 7865cb6: Add support for search on struct properties.
- 9c4efe6: Support uploading media parameters through actions
- 3ea2e79: Creates new export for internal helper functions
- 1812118: Add geotime support for OSDK.
- bc1761c: Update platform API dependencies.
- 656f975: Fixes attachment upload inputs sending incorrect in browser contexts
- f1145ff: Adds support for runtime derived properties
- f446d0c: Exposes $clone from OSDK Object instances
- c80ca45: Add ability to create interfaces through actions now.
- bb8b219: Use new external packages instead of the internal ones.
- 03f95eb: Add support for interface params in actions.
- 1a89f23: Removing support for augmenting interfaces when fetching them.
- 9d35a1f: Remove unused imports
- c691c8b: Package now has experimental support for commonjs
- 749cf69: Remove experimental non null for now.
- f03e39f: Add a namespace type for listeners.
- 11088aa: Fix where clause types so we don't accept more than one key in the clauses.
- 72c1905: Fixes a bug where any/never could be interpreted wrong when used in types for determining fetch results
- 9298f75: Using new interface APIs for backend.
- f34b3d4: Add ability to fetch by rid, experimentally.
- acbfab9: Fixes where clauses for interfaces with no properties.
- 62c1d63: Add support for reading media reference property in OSDK.
- 3c9ac22: Cleaning up where clause types.
- 1591f04: Rename base property types.
- 03e1941: Add support for null filter on geo properties.
- abfe4b3: Add support for reading struct properties.
- b79becf: Modify return type for fetch single on links.
- 27866a8: Removing interface argument for selecting object types. This is not supported in the new apis, and is not being used internally anywhere with the old apis.
- e5fe7c0: Adds experimental method to convert an object set into RID
- 1b2e8c9: Adds subscribe feature directly to client
- 9f3807c: Allows $in to take a readonly array
- 0c56d21: Exposing fuzzy searching.
- e548b9b: Updates subscribe to return object updates
- ee6224b: Explicitly type aggregation types in queries.
- 1dc0228: Change experimental code style to prevent future breaks
- 6c60414: Ensure that inferred return type of ObjectSet.fetchPage where only the ObjectTypeDefinition is inferred, does not default to $notStrict
- 5fe2c8d: Remove ability to filter on entire struct.
- d3b3f35: Add's onSuccessfulSubscribe handler to subscribe functionality
- 785f663: Rename namespace so not exported from api package.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
- c537e2d: Remove unused imports.
- 73fa373: Exports helper method to construct object sets from RIDs from internal utils
- 8e6a5f4: Avoid type-fest's IsAny as it doesn't always work
- 2d5e648: Remove subscribe from experimental gate.
- 31e7d70: Fixes extra generic
- f19da8e: Remove where clause from aggregate options. This option was never actually doing anything before as it was not passed to the backend for processing, so we are removing it to prevent future confusion.

## 2.1.0-beta.31

### Minor Changes

- bb8b219: Use new external packages instead of the internal ones.
- ee6224b: Explicitly type aggregation types in queries.
- 5fe2c8d: Remove ability to filter on entire struct.

## 2.1.0-beta.30

### Minor Changes

- 966d408: Rename type for base action parameter types.
- f03e39f: Add a namespace type for listeners.
- 1591f04: Rename base property types.
- 785f663: Rename namespace so not exported from api package.
- 2d5e648: Remove subscribe from experimental gate.

## 2.1.0-beta.29

### Minor Changes

- f1145ff: Adds support for runtime derived properties

## 2.1.0-beta.28

### Minor Changes

- f446d0c: Exposes $clone from OSDK Object instances

## 2.1.0-beta.27

## 2.1.0-beta.26

### Minor Changes

- 7865cb6: Add support for search on struct properties.
- 9c4efe6: Support uploading media parameters through actions
- f19da8e: Remove where clause from aggregate options. This option was never actually doing anything before as it was not passed to the backend for processing, so we are removing it to prevent future confusion.

## 2.1.0-beta.25

### Minor Changes

- c80ca45: Add ability to create interfaces through actions now.

## 2.1.0-beta.24

### Minor Changes

- 03f95eb: Add support for interface params in actions.
- c691c8b: Package now has experimental support for commonjs
- 3c9ac22: Cleaning up where clause types.

## 2.1.0-beta.23

### Minor Changes

- d794c19: Adding support for struct action params.
- 62c1d63: Add support for reading media reference property in OSDK.

## 2.1.0-beta.22

### Minor Changes

- 73fa373: Exports helper method to construct object sets from RIDs from internal utils

## 2.1.0-beta.21

### Minor Changes

- 3ea2e79: Creates new export for internal helper functions
- 656f975: Fixes attachment upload inputs sending incorrect in browser contexts
- f34b3d4: Add ability to fetch by rid, experimentally.

## 2.1.0-beta.20

### Minor Changes

- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.
- c537e2d: Remove unused imports.

## 2.1.0-beta.19

### Minor Changes

- cddc196: Try-catches handlers called during subscription

## 2.1.0-beta.18

## 2.1.0-beta.17

## 2.1.0-beta.16

### Minor Changes

- e5fe7c0: Adds experimental method to convert an object set into RID

## 2.1.0-beta.15

## 2.1.0-beta.14

### Minor Changes

- 0c56d21: Exposing fuzzy searching.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response

## 2.1.0-beta.13

## 2.1.0-beta.12

## 2.1.0-beta.11

### Minor Changes

- bc1761c: Update platform API dependencies.
- 9298f75: Using new interface APIs for backend.

## 2.1.0-beta.10

### Minor Changes

- 11a05cc: Updated subscribe api to make requesting properties optional
- 11088aa: Fix where clause types so we don't accept more than one key in the clauses.

## 2.1.0-beta.9

### Minor Changes

- acbfab9: Fixes where clauses for interfaces with no properties.

## 2.1.0-beta.8

### Minor Changes

- 9f3807c: Allows $in to take a readonly array

## 2.1.0-beta.7

### Minor Changes

- 27866a8: Removing interface argument for selecting object types. This is not supported in the new apis, and is not being used internally anywhere with the old apis.
- 31e7d70: Fixes extra generic

## 2.1.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 1a89f23: Removing support for augmenting interfaces when fetching them.
- 1b2e8c9: Adds subscribe feature directly to client

## 2.1.0-beta.5

## 2.1.0-beta.4

### Minor Changes

- 0dc40b0: Remove experimental non null for now.
- 1dc0228: Change experimental code style to prevent future breaks
- d3b3f35: Add's onSuccessfulSubscribe handler to subscribe functionality

## 2.1.0-beta.3

### Minor Changes

- 05febf4: Adds Reference Update support in subscribe
- b79becf: Modify return type for fetch single on links.

## 2.1.0-beta.2

## 2.1.0-beta.1

### Minor Changes

- 1812118: Add geotime support for OSDK.
- 72c1905: Fixes a bug where any/never could be interpreted wrong when used in types for determining fetch results
- 6c60414: Ensure that inferred return type of ObjectSet.fetchPage where only the ObjectTypeDefinition is inferred, does not default to $notStrict
- 8e6a5f4: Avoid type-fest's IsAny as it doesn't always work

## 2.1.0-beta.0

### Minor Changes

- 0dc40b0: Switch to OSDK.Instance
- 03e1941: Add support for null filter on geo properties.
- e548b9b: Updates subscribe to return object updates

## 2.0.0

### Major Changes

- 3affe49: Placeholder for breaking changes
- 9b0617d: Legacy types were removed
- 1252d94: ESM Only
- fe9547e: All types from @osdk/client.api merged into @osdk/api
- 56df85a: We now generate minimal object and interface types

### Minor Changes

- dc25fb4: Code generation now uses MinQueryDef
- b946e00: Emitted action definition is minimal size now
- a2c7b37: Add docs for object sets and attachments.
- 0ea1a17: Fixes an issue where properties may not be inferred correctly when directly used in a return statement
- dc25fb4: Improve query generics
- 94105a5: Updates return type of actions to improve ease of use
- dc25fb4: Rename MinimumActionDefinition to MinActionDef
- a2c7b37: Enables better tree shaking
- dc25fb4: Further simplify types
- e6ade8b: Adds fetchMetadata method to client
- dc25fb4: Renamed definition types to metadata
- dc25fb4: Fixes edge cases in inferred return types especially when changing object types
- a2c7b37: Internal refactor for TimeSeriesProperty
- 795777a: Change how queries are executed, now use executeFunction call instead
- 95f9247: Adds In filter to Where clauses
- d2f75f9: Adding support for arguments in asyncIter similar to fetchPage. Arguments that are not permitted in asyncIter are nextPageToken and pageSize.
- b7cd0a1: Exposes unstable experimental features directly on client
- 512ee35: Exposed editedObjectTypes for all action results and split edits based on edit type.
- e86c505: Removed unused test file
- dc25fb4: Modified return type of fetchMetadata to return Object/Interface Definitions
- 0ce2858: Improves casting between Foo.ObjectSet and ObjectSet<Foo>
- dc25fb4: Expose parameters on action metadata
- 7c2db00: Updates QueryDefinition to include an optional generic argument
- dc25fb4: Simplified types
- dc25fb4: Updates return types of fetchMetadata to be Action and Query Definitions
- fc28eae: Fetching interfaces learns $\_\_EXPERIMENTAL_selectedObjectTypes
- dc25fb4: Renamed Min_Definition to \_Definition
- a9923f3: Adds exactDistinct to aggregations
- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps
- 64818dc: Drop support for internal gateway package

### Patch Changes

- Updated dependencies [1252d94]
- Updated dependencies [01724ae]
- Updated dependencies [d4d6605]
- Updated dependencies [64818dc]
  - @osdk/shared.net@2.0.0

## 2.0.0-beta.16

### Minor Changes

- dc25fb4: Improve query generics
- dc25fb4: Further simplify types

### Patch Changes

- @osdk/shared.net@2.0.0-beta.6

## 2.0.0-beta.15

### Minor Changes

- dc25fb4: Simplified types

## 2.0.0-beta.14

### Major Changes

- fe9547e: All types from @osdk/client.api merged into @osdk/api

### Minor Changes

- a2c7b37: Enables better tree shaking
- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [d4d6605]
  - @osdk/shared.net@2.0.0-beta.5

## 2.0.0-beta.13

### Minor Changes

- 1488144: Renamed definition types to metadata
- c28792e: Modified return type of fetchMetadata to return Object/Interface Definitions
- 26ee3bd: Updates return types of fetchMetadata to be Action and Query Definitions
- 6ab5d2e: Renamed Min_Definition to \_Definition

### Patch Changes

- @osdk/shared.net@2.0.0-beta.4

## 2.0.0-beta.12

## 2.0.0-beta.11

## 2.0.0-beta.10

### Major Changes

- 1252d94: ESM Only
- 56df85a: We now generate minimal object and interface types

### Minor Changes

- dc25fb4: Code generation now uses MinQueryDef
- dc25fb4: Rename MinimumActionDefinition to MinActionDef

### Patch Changes

- Updated dependencies [1252d94]
  - @osdk/shared.net@2.0.0-beta.3

## 2.0.0-beta.9

### Minor Changes

- b946e00: Emitted action definition is minimal size now

### Patch Changes

- Updated dependencies [01724ae]
  - @osdk/shared.net@2.0.0-beta.2

## 2.0.0-beta.8

### Patch Changes

- Updated dependencies [64818dc]
  - @osdk/shared.net@2.0.0-beta.1

## 2.0.0-beta.7

### Major Changes

- 9b0617d: Legacy types were removed

## 2.0.0-beta.6

### Major Changes

- 3affe49: Placeholder for breaking changes

### Patch Changes

- Updated dependencies [5d6d5ab]
  - @osdk/gateway@2.5.0-beta.0
  - @osdk/shared.net@1.13.0-beta.0

## 1.10.0-beta.1

### Minor Changes

- dc25fb4: Fixes edge cases in inferred return types especially when changing object types

## 1.10.0-beta.0

### Minor Changes

- 7c2db00: Updates QueryDefinition to include an optional generic argument

## 1.9.0

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret
- d8edf10: Fix primary key types
- 3ec7c38: Add support for queries in 2.0
- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [388dba9]
- Updated dependencies [bc89b62]
  - @osdk/shared.net@1.12.0
  - @osdk/gateway@2.4.0

## 1.9.0-beta.1

### Minor Changes

- 3ec7c38: Add support for queries in 2.0
- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [bc89b62]
  - @osdk/shared.net@1.12.0-beta.1
  - @osdk/gateway@2.4.0-beta.0

## 1.9.0-beta.0

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret

### Patch Changes

- Updated dependencies [388dba9]
  - @osdk/shared.net@1.12.0-beta.0

## 1.8.0

### Minor Changes

- c9f3214: Interfaces are now mapped as views

### Patch Changes

- Updated dependencies [c9f3214]
  - @osdk/gateway@2.3.0
  - @osdk/shared.net@1.11.0

## 1.7.0

### Patch Changes

- Updated dependencies [9906a41]
  - @osdk/shared.net@1.10.0

## 1.1.1

### Patch Changes

- e1a94f22: Revert change to how we generate the built package types
- Updated dependencies [e1a94f22]
  - @osdk/shared.net@1.1.1
  - @osdk/gateway@1.1.1

## 1.1.0

### Minor Changes

- a0d5e431: Update build to ship packages compliant with @arethetypeswrong/cli

### Patch Changes

- Updated dependencies [a0d5e431]
  - @osdk/shared.net@1.1.0
  - @osdk/gateway@1.1.0

## 1.0.2

### Patch Changes

- 25dd12ae: Restore files for legacy to .js instead of .cjs
- Updated dependencies [25dd12ae]
  - @osdk/shared.net@1.0.2
  - @osdk/gateway@1.0.2

## 1.0.1

### Patch Changes

- b07ff14: CLI can now request ontology data directly from the backend
- Updated dependencies [b07ff14]
  - @osdk/shared.net@1.0.1
  - @osdk/gateway@1.0.1

## 1.0.0

### Major Changes

- bfd4d9a: Stable 1.0 version

### Patch Changes

- Updated dependencies [bfd4d9a]
  - @osdk/gateway@1.0.0
  - @osdk/shared.net@1.0.0

## 0.0.17

### Patch Changes

- ed78694: Fixes imports from older module resolution
- Updated dependencies [ed78694]
  - @osdk/gateway@0.0.10

## 0.0.16

### Patch Changes

- 23a3515: Add deprecation notice to objects-api types
- Updated dependencies [23a3515]
  - @osdk/gateway@0.0.9

## 0.0.15

### Patch Changes

- 4f73749: Re-add the types to support the ObjectSet APIs
- Updated dependencies [4f73749]
  - @osdk/gateway@0.0.8

## 0.0.14

### Patch Changes

- ad425f9: Fix query return type for objects
- Updated dependencies [ad425f9]
  - @osdk/gateway@0.0.7

## 0.0.13

### Patch Changes

- 11ac931: Adding groupBy for Array types, using primary keys for actions and queries, and re-exporting more types
- 25de57b: Small fixes
- Updated dependencies [25de57b]
  - @osdk/gateway@0.0.6

## 0.0.12

### Patch Changes

- dfc2b94: Fix OAuth login process
- Updated dependencies [dfc2b94]
  - @osdk/gateway@0.0.5

## 0.0.11

### Patch Changes

- f3120fb: Move 2.0 client into @osdk/client to fix typescript 4.9 compatibility in @osdk/api"
- 848404c: Handle conflicts between object, action, and query names
- Updated dependencies [f3120fb]
- Updated dependencies [848404c]
  - @osdk/gateway@0.0.4

## 0.0.10

### Patch Changes

- 9167059: Fixing GeoJson import from namespace

## 0.0.9

### Patch Changes

- 0860ae9: Adds type information for geopoint and geoshape

## 0.0.8

### Patch Changes

- 1674b35: Releasing clients for integration
- Updated dependencies [1674b35]
  - @osdk/gateway@0.0.3

## 0.0.7

### Patch Changes

- a2b7874: Add in TimeSeries support and fixing issues during code-gen time with Queries

## 0.0.6

### Patch Changes

- 90cc3ae: Adding Object, Object Set, Attachments, and Actions implementations for OSDK V1.1
- Updated dependencies [90cc3ae]
  - @osdk/gateway@0.0.2

## 0.0.5

### Patch Changes

- d2e9964: Removing subpath imports since TS does not resolve them when creating `.d.ts` files
- Updated dependencies [d2e9964]
  - @osdk/gateway@0.0.1

## 0.0.4

### Patch Changes

- 8790640: Adds generated types, errors, and requests for public api endpoints

## 0.0.3

### Patch Changes

- 45fa1aa: Test changeset

## 0.0.2

### Patch Changes

- 9e3b32b: Initial implementation of api
