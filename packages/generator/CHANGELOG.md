# @osdk/generator

## 2.108.0

### Patch Changes

- @osdk/api@2.108.0
- @osdk/generator-converters@2.108.0

## 2.107.0

### Minor Changes

- 2f7a717: Support `isOptional` on agent struct and discriminated union fields and `requirement` on agent session arguments.
- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/generator-converters@2.107.0

## 2.106.0

### Patch Changes

- @osdk/api@2.106.0
- @osdk/generator-converters@2.106.0

## 2.105.0

### Patch Changes

- @osdk/api@2.105.0
- @osdk/generator-converters@2.105.0

## 2.104.0

### Patch Changes

- @osdk/api@2.104.0
- @osdk/generator-converters@2.104.0

## 2.103.0

### Patch Changes

- @osdk/api@2.103.0
- @osdk/generator-converters@2.103.0

## 2.102.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/generator-converters@2.102.0

## 2.101.0

### Patch Changes

- @osdk/api@2.101.0
- @osdk/generator-converters@2.101.0

## 2.100.0

### Minor Changes

- 4ef3d69: Add agent schema metadata.

### Patch Changes

- Updated dependencies [4ef3d69]
  - @osdk/api@2.100.0
  - @osdk/generator-converters@2.100.0

## 2.99.0

### Patch Changes

- @osdk/api@2.99.0
- @osdk/generator-converters@2.99.0

## 2.98.0

### Minor Changes

- 8e86eae: Add types for function-backed action return values: `ActionMetadata.returnType` (an `ActionDataTypeDefinition`), the `ActionResult` namespace, `ActionReturnValue`, and a `ReturnValue` type parameter on `ActionEditResponse` and `ActionReturnTypeForOptions` (defaults keep existing types unchanged). The action metadata converter now fills in `returnType` and throws a `GeneratorError` for return types the OSDK cannot represent; the SDK generator's metadata resolver reports them as errors. Generated actions with a return type now export a `ReturnType` and type `applyAction` as `ActionReturnTypeForOptions<OP, ReturnType>`, and `@osdk/client` re-exports `ActionResult` and `ActionReturnValue` for the generated code.
- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [e11de05]
  - @osdk/api@2.98.0
  - @osdk/generator-converters@2.98.0

## 2.97.0

### Patch Changes

- @osdk/api@2.97.0
- @osdk/generator-converters@2.97.0

## 2.96.0

### Patch Changes

- @osdk/api@2.96.0
- @osdk/generator-converters@2.96.0

## 2.95.0

### Minor Changes

- a5bdff2: Add primitive type helpers for agent parameters and results.

### Patch Changes

- Updated dependencies [a5bdff2]
  - @osdk/api@2.95.0
  - @osdk/generator-converters@2.95.0

## 2.94.0

### Patch Changes

- @osdk/api@2.94.0
- @osdk/generator-converters@2.94.0

## 2.93.0

### Patch Changes

- @osdk/api@2.93.0
- @osdk/generator-converters@2.93.0

## 2.92.0

### Minor Changes

- 4d5f672: Fix code generation for property names that collide with Object.prototype, such as toString and constructor.

### Patch Changes

- Updated dependencies [749af7f]
  - @osdk/api@2.92.0
  - @osdk/generator-converters@2.92.0

## 2.91.0

### Minor Changes

- 7fd2775: Declare generated experimental ontology metadata as `unknown` without importing `@osdk/foundry.ontologies` or adding a generated dependency. Integration-testing also accepts metadata as `unknown`, avoiding type mismatches between platform SDK versions.

### Patch Changes

- @osdk/api@2.91.0
- @osdk/generator-converters@2.91.0

## 2.90.0

### Minor Changes

- b8cfd7c: Add static typing for agent session state returned by `experimental_getState`.

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0
  - @osdk/generator-converters@2.90.0

## 2.89.0

### Minor Changes

- 62ebddd: Add typed event names and payloads to agent sessions.

### Patch Changes

- @osdk/api@2.89.0
- @osdk/generator-converters@2.89.0

## 2.88.0

### Patch Changes

- Updated dependencies [eb1fc8f]
  - @osdk/api@2.88.0
  - @osdk/generator-converters@2.88.0

## 2.87.0

### Minor Changes

- 8300415: Add generated argument types for agent session creation.

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [8300415]
  - @osdk/api@2.87.0
  - @osdk/generator-converters@2.87.0

## 2.86.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [f7333d4]
  - @osdk/api@2.86.0
  - @osdk/generator-converters@2.86.0

## 2.85.0

### Patch Changes

- Updated dependencies [a0c6e14]
  - @osdk/generator-converters@2.85.0
  - @osdk/api@2.85.0

## 2.84.0

### Patch Changes

- @osdk/api@2.84.0
- @osdk/generator-converters@2.84.0

## 2.83.0

### Patch Changes

- @osdk/api@2.83.0
- @osdk/generator-converters@2.83.0

## 2.82.0

### Minor Changes

- 553461f: Add client generation for agents.

### Patch Changes

- Updated dependencies [9f97981]
  - @osdk/api@2.82.0
  - @osdk/generator-converters@2.82.0

## 2.81.0

### Minor Changes

- 23701c5: Compile time checks for invalid batch.create operations missing a required field

### Patch Changes

- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
  - @osdk/api@2.81.0
  - @osdk/generator-converters@2.81.0

## 2.80.0

### Patch Changes

- @osdk/api@2.80.0
- @osdk/generator-converters@2.80.0

## 2.79.0

### Patch Changes

- Updated dependencies [86c708b]
  - @osdk/api@2.79.0
  - @osdk/generator-converters@2.79.0

## 2.78.0

### Patch Changes

- @osdk/api@2.78.0
- @osdk/generator-converters@2.78.0

## 2.77.0

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
  - @osdk/api@2.77.0
  - @osdk/generator-converters@2.77.0

## 2.76.0

### Patch Changes

- @osdk/api@2.76.0
- @osdk/generator-converters@2.76.0

## 2.75.0

### Patch Changes

- @osdk/api@2.75.0
- @osdk/generator-converters@2.75.0

## 2.74.0

### Minor Changes

- f2e0591: Intersect string and boolean enum constraints when narrowing value-type properties, using never for empty intersections.

### Patch Changes

- @osdk/api@2.74.0
- @osdk/generator-converters@2.74.0

## 2.73.0

### Patch Changes

- @osdk/api@2.73.0
- @osdk/generator-converters@2.73.0

## 2.72.0

### Patch Changes

- @osdk/api@2.72.0
- @osdk/generator-converters@2.72.0

## 2.71.0

### Minor Changes

- 528d0ca: Add support for generating and executing query functions using semantic version ranges on ontology branches.

### Patch Changes

- Updated dependencies [ae55749]
  - @osdk/generator-converters@2.71.0
  - @osdk/api@2.71.0

## 2.70.0

### Patch Changes

- @osdk/api@2.70.0
- @osdk/generator-converters@2.70.0

## 2.69.0

### Patch Changes

- @osdk/api@2.69.0
- @osdk/generator-converters@2.69.0

## 2.68.0

### Patch Changes

- @osdk/api@2.68.0
- @osdk/generator-converters@2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [488376f]
  - @osdk/api@2.67.0
  - @osdk/generator-converters@2.67.0

## 2.66.0

### Patch Changes

- @osdk/api@2.66.0
- @osdk/generator-converters@2.66.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [e3a381d]
  - @osdk/api@2.65.0
  - @osdk/generator-converters@2.65.0

## 2.64.0

### Patch Changes

- @osdk/api@2.64.0
- @osdk/generator-converters@2.64.0

## 2.63.0

### Patch Changes

- Updated dependencies [08ba782]
  - @osdk/api@2.63.0
  - @osdk/generator-converters@2.63.0

## 2.62.0

### Patch Changes

- @osdk/api@2.62.0
- @osdk/generator-converters@2.62.0

## 2.61.0

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
  - @osdk/api@2.61.0
  - @osdk/generator-converters@2.61.0

## 2.60.0

### Minor Changes

- e879ad7: Bump platform SDKs and add loadOntologyDefinedDerivedProperties flag, which defaults to true
- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
  - @osdk/generator-converters@2.60.0
  - @osdk/api@2.60.0

## 2.59.0

### Patch Changes

- Updated dependencies [4ae6d8b]
- Updated dependencies [1aff7f4]
  - @osdk/api@2.59.0
  - @osdk/generator-converters@2.59.0

## 2.58.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.
- 90cce42: Generate ontology metadata under experimental path

### Patch Changes

- Updated dependencies [ab557b4]
  - @osdk/generator-converters@2.58.0
  - @osdk/api@2.58.0

## 2.57.0

### Patch Changes

- @osdk/api@2.57.0
- @osdk/generator-converters@2.57.0

## 2.56.0

### Patch Changes

- Updated dependencies [342c492]
  - @osdk/api@2.56.0
  - @osdk/generator-converters@2.56.0

## 2.55.0

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/generator-converters@2.55.0

## 2.54.0

### Patch Changes

- @osdk/api@2.54.0
- @osdk/generator-converters@2.54.0

## 2.53.0

### Minor Changes

- 5bd3024: Type the ontology metadata json subpath per resolution mode instead of per generated package type, and honor --generateOntologyMetadata when generating sources in place (without --asPackage)
- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- Updated dependencies [c14abb8]
  - @osdk/generator-converters@2.53.0
  - @osdk/api@2.53.0

## 2.52.0

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/generator-converters@2.52.0

## 2.51.0

### Patch Changes

- Updated dependencies [b99b0bb]
  - @osdk/api@2.51.0
  - @osdk/generator-converters@2.51.0

## 2.50.0

### Patch Changes

- @osdk/api@2.50.0
- @osdk/generator-converters@2.50.0

## 2.49.0

### Patch Changes

- @osdk/api@2.49.0
- @osdk/generator-converters@2.49.0

## 2.48.0

### Patch Changes

- @osdk/api@2.48.0
- @osdk/generator-converters@2.48.0

## 2.47.0

### Patch Changes

- @osdk/api@2.47.0
- @osdk/generator-converters@2.47.0

## 2.46.0

### Patch Changes

- @osdk/api@2.46.0
- @osdk/generator-converters@2.46.0

## 2.45.0

### Patch Changes

- Updated dependencies [db2bfa2]
  - @osdk/api@2.45.0
  - @osdk/generator-converters@2.45.0

## 2.44.0

### Minor Changes

- f29a4df: Escape `*/` in ontology descriptions and display names so they cannot prematurely close generated JSDoc comments and break SDK generation.

### Patch Changes

- Updated dependencies [1b33456]
  - @osdk/api@2.44.0
  - @osdk/generator-converters@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [566ecd3]
  - @osdk/api@2.43.0
  - @osdk/generator-converters@2.43.0

## 2.42.0

### Patch Changes

- Updated dependencies [830d791]
  - @osdk/api@2.42.0
  - @osdk/generator-converters@2.42.0

## 2.41.0

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0
  - @osdk/generator-converters@2.41.0

## 2.40.0

### Minor Changes

- 3e915ee: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [3e915ee]
  - @osdk/generator-converters@2.40.0
  - @osdk/api@2.40.0

## 2.39.0

### Patch Changes

- @osdk/api@2.39.0
- @osdk/generator-converters@2.39.0

## 2.38.0

### Patch Changes

- @osdk/api@2.38.0
- @osdk/generator-converters@2.38.0

## 2.37.0

### Patch Changes

- @osdk/api@2.37.0
- @osdk/generator-converters@2.37.0

## 2.36.0

### Patch Changes

- @osdk/api@2.36.0
- @osdk/generator-converters@2.36.0

## 2.35.0

### Minor Changes

- 54dc175: Always export `$branch` from the generated SDK root.

### Patch Changes

- @osdk/api@2.35.0
- @osdk/generator-converters@2.35.0

## 2.34.0

### Patch Changes

- Updated dependencies [db028a0]
- Updated dependencies [ab19740]
  - @osdk/generator-converters@2.34.0
  - @osdk/api@2.34.0

## 2.33.0

### Patch Changes

- @osdk/api@2.33.0
- @osdk/generator-converters@2.33.0

## 2.32.0

### Patch Changes

- Updated dependencies [06adca1]
  - @osdk/api@2.32.0
  - @osdk/generator-converters@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0
  - @osdk/generator-converters@2.31.0

## 2.30.0

### Patch Changes

- @osdk/api@2.30.0
- @osdk/generator-converters@2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0
  - @osdk/generator-converters@2.29.0

## 2.28.0

### Patch Changes

- @osdk/api@2.28.0
- @osdk/generator-converters@2.28.0

## 2.27.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

### Patch Changes

- Updated dependencies [5ff7aa5]
  - @osdk/generator-converters@2.27.0
  - @osdk/api@2.27.0

## 2.26.0

### Patch Changes

- @osdk/api@2.26.0
- @osdk/generator-converters@2.26.0

## 2.25.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [8965bdf]
- Updated dependencies [bd90dba]
  - @osdk/generator-converters@2.25.0
  - @osdk/api@2.25.0

## 2.24.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [a492285]
- Updated dependencies [60aff19]
  - @osdk/api@2.24.0
  - @osdk/generator-converters@2.24.0

## 2.23.0

### Minor Changes

- 9fb5afb: Emit structured `service.1` JSON logs to stdout for log forwarders, with timing for ontology metadata loading and OSDK package generation phases. Reads `JOB_ID` and `TRACE_ID` from env and threads them into every record's params for cross-process correlation. The previous human-readable console output (via consola) has been removed; the CLI now exits with a non-zero status code on failure.

### Patch Changes

- Updated dependencies [9fb5afb]
- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/generator-converters@2.23.0
  - @osdk/api@2.23.0

## 2.22.0

### Patch Changes

- @osdk/api@2.22.0
- @osdk/generator-converters@2.22.0

## 2.21.0

### Minor Changes

- 1a07c91: Clean up unstable interface code: remove the `$__UNSTABLE_useOldInterfaceApis` fetch option and its old `OntologyInterfaces.search`-based code path, consolidate `convertWireToOsdkObjects` / `convertWireToOsdkObjects2` into a single factory backed by `loadMultipleObjectTypes`, and rename `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectDefinition` / `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectConst` (the latter is generator-internal). The unused `v2` parameter on `wireInterfaceTypeV2ToSdkObjectDefinition` is also removed.

### Patch Changes

- Updated dependencies [1a07c91]
  - @osdk/api@2.21.0
  - @osdk/generator-converters@2.21.0

## 2.20.0

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0
  - @osdk/generator-converters@2.20.0

## 2.19.0

### Minor Changes

- 02c796c: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [d962309]
  - @osdk/generator-converters@2.19.0
  - @osdk/api@2.19.0

## 2.18.0

### Patch Changes

- @osdk/api@2.18.0
- @osdk/generator-converters@2.18.0

## 2.17.0

### Patch Changes

- Updated dependencies [147166c]
  - @osdk/api@2.17.0
  - @osdk/generator-converters@2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0
  - @osdk/generator-converters@2.16.0

## 2.15.0

### Patch Changes

- @osdk/api@2.15.0
- @osdk/generator-converters@2.15.0

## 2.14.0

### Patch Changes

- Updated dependencies [20e9678]
  - @osdk/api@2.14.0
  - @osdk/generator-converters@2.14.0

## 2.13.0

### Patch Changes

- @osdk/api@2.13.0
- @osdk/generator-converters@2.13.0

## 2.12.0

### Patch Changes

- Updated dependencies [91f34a9]
  - @osdk/api@2.12.0
  - @osdk/generator-converters@2.12.0

## 2.11.0

### Patch Changes

- @osdk/api@2.11.0
- @osdk/generator-converters@2.11.0

## 2.10.0

### Minor Changes

- 29ab35a: Use workspace:^ for peer dependencies to prevent changesets from propagating major bumps when a peer dep receives a minor version change. The internal codegen (`osdk-unstable-typescript generate --internal`) now emits `workspace:^` for peer deps while keeping `workspace:~` for regular/dev deps.
- f01a8f4: improvements(build): significant reduction in build task graphs

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/generator-converters@2.10.0
  - @osdk/api@2.10.0

## 2.9.0

### Minor Changes

- cbc8e9c: Add recursive query support
- 9171453: Alphabetize code generation for sdk.
- 3390ea2: Resolve Python objectSet/object UUID references recursively and detect edit functions via output dataType when ontologyProvenance is absent
- 48e0cab: Escape double quotes and backlashes in value type enums

### Patch Changes

- Updated dependencies [cbc8e9c]
- Updated dependencies [9171453]
- Updated dependencies [e8d14a0]
- Updated dependencies [2394ca7]
  - @osdk/generator-converters@2.9.0
  - @osdk/api@2.9.0

## 2.8.0

### Minor Changes

- 322c5bc: Simulated release
- 4bb9769: Add primaryKeyApiName and primaryKeyType to object type const for runtime access
- abb0e0f: Bump Platform SDK dependencies
- 1706c79: Relax interface creation validation.
- 4ef6adc: Fix interface links off of objects
- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform
- 35f2f1a: Add Media inputs/outputs for Queries
- d607557: Allow generating when value type has 0 constraints
- 60531c9: Add JS Docs to query const
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type
- 7775359: Generate a valid OSDK package for TS
- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [4bb9769]
- Updated dependencies [abb0e0f]
- Updated dependencies [f294f5a]
- Updated dependencies [0df859a]
- Updated dependencies [d284bf2]
- Updated dependencies [4ef6adc]
- Updated dependencies [60b5ffb]
- Updated dependencies [8c30908]
- Updated dependencies [4a856cb]
- Updated dependencies [b68cebd]
- Updated dependencies [35f2f1a]
- Updated dependencies [46f0a47]
- Updated dependencies [4470c0d]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0
  - @osdk/generator-converters@2.8.0

## 2.8.0-beta.32

### Minor Changes

- d607557: Allow generating when value type has 0 constraints
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- Updated dependencies [46f0a47]
  - @osdk/generator-converters@2.8.0-beta.32
  - @osdk/api@2.8.0-beta.32

## 2.8.0-beta.31

### Patch Changes

- @osdk/api@2.8.0-beta.31
- @osdk/generator-converters@2.8.0-beta.31

## 2.8.0-beta.30

### Minor Changes

- 4ef6adc: Fix interface links off of objects

### Patch Changes

- Updated dependencies [4ef6adc]
  - @osdk/api@2.8.0-beta.30
  - @osdk/generator-converters@2.8.0-beta.30

## 2.8.0-beta.29

### Patch Changes

- Updated dependencies [4a856cb]
  - @osdk/api@2.8.0-beta.29
  - @osdk/generator-converters@2.8.0-beta.29

## 2.8.0-beta.28

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
  - @osdk/api@2.8.0-beta.28
  - @osdk/generator-converters@2.8.0-beta.28

## 2.8.0-beta.27

### Minor Changes

- 7775359: Generate a valid OSDK package for TS

### Patch Changes

- @osdk/api@2.8.0-beta.27
- @osdk/generator-converters@2.8.0-beta.27

## 2.8.0-beta.26

### Minor Changes

- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform

### Patch Changes

- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0-beta.26
  - @osdk/generator-converters@2.8.0-beta.26

## 2.8.0-beta.25

### Patch Changes

- Updated dependencies [0df859a]
  - @osdk/api@2.8.0-beta.25
  - @osdk/generator-converters@2.8.0-beta.25

## 2.8.0-beta.24

### Patch Changes

- @osdk/api@2.8.0-beta.24
- @osdk/generator-converters@2.8.0-beta.24

## 2.8.0-beta.23

### Minor Changes

- 4bb9769: Add primaryKeyApiName and primaryKeyType to object type const for runtime access

### Patch Changes

- Updated dependencies [4bb9769]
  - @osdk/api@2.8.0-beta.23
  - @osdk/generator-converters@2.8.0-beta.23

## 2.8.0-beta.22

### Patch Changes

- @osdk/api@2.8.0-beta.22
- @osdk/generator-converters@2.8.0-beta.22

## 2.8.0-beta.21

### Patch Changes

- @osdk/api@2.8.0-beta.21
- @osdk/generator-converters@2.8.0-beta.21

## 2.8.0-beta.20

### Patch Changes

- @osdk/api@2.8.0-beta.20
- @osdk/generator-converters@2.8.0-beta.20

## 2.8.0-beta.19

### Patch Changes

- @osdk/api@2.8.0-beta.19
- @osdk/generator-converters@2.8.0-beta.19

## 2.8.0-beta.18

### Patch Changes

- @osdk/api@2.8.0-beta.18
- @osdk/generator-converters@2.8.0-beta.18

## 2.8.0-beta.17

### Patch Changes

- Updated dependencies [8c30908]
  - @osdk/api@2.8.0-beta.17
  - @osdk/generator-converters@2.8.0-beta.17

## 2.8.0-beta.16

### Patch Changes

- @osdk/api@2.8.0-beta.16
- @osdk/generator-converters@2.8.0-beta.16

## 2.8.0-beta.15

### Patch Changes

- @osdk/api@2.8.0-beta.15
- @osdk/generator-converters@2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/api@2.8.0-beta.14
  - @osdk/generator-converters@2.8.0-beta.14

## 2.8.0-beta.13

### Minor Changes

- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [4470c0d]
  - @osdk/generator-converters@2.8.0-beta.13
  - @osdk/api@2.8.0-beta.13

## 2.8.0-beta.12

### Patch Changes

- @osdk/api@2.8.0-beta.12
- @osdk/generator-converters@2.8.0-beta.12

## 2.8.0-beta.11

### Patch Changes

- @osdk/api@2.8.0-beta.11
- @osdk/generator-converters@2.8.0-beta.11

## 2.8.0-beta.10

### Minor Changes

- 60531c9: Add JS Docs to query const

### Patch Changes

- @osdk/api@2.8.0-beta.10
- @osdk/generator-converters@2.8.0-beta.10

## 2.8.0-beta.9

### Minor Changes

- abb0e0f: Bump Platform SDK dependencies

### Patch Changes

- Updated dependencies [abb0e0f]
  - @osdk/generator-converters@2.8.0-beta.9
  - @osdk/api@2.8.0-beta.9

## 2.8.0-beta.8

### Patch Changes

- @osdk/api@2.8.0-beta.8
- @osdk/generator-converters@2.8.0-beta.8

## 2.8.0-beta.7

### Patch Changes

- @osdk/api@2.8.0-beta.7
- @osdk/generator-converters@2.8.0-beta.7

## 2.8.0-beta.6

### Patch Changes

- @osdk/api@2.8.0-beta.6
- @osdk/generator-converters@2.8.0-beta.6

## 2.8.0-beta.5

### Patch Changes

- @osdk/api@2.8.0-beta.5
- @osdk/generator-converters@2.8.0-beta.5

## 2.8.0-beta.4

### Patch Changes

- @osdk/api@2.8.0-beta.4
- @osdk/generator-converters@2.8.0-beta.4

## 2.8.0-beta.3

### Patch Changes

- @osdk/api@2.8.0-beta.3
- @osdk/generator-converters@2.8.0-beta.3

## 2.8.0-beta.2

### Minor Changes

- 1706c79: Relax interface creation validation.

### Patch Changes

- @osdk/api@2.8.0-beta.2
- @osdk/generator-converters@2.8.0-beta.2

## 2.7.0-beta.14

### Patch Changes

- @osdk/api@2.7.0-beta.14
- @osdk/generator-converters@2.7.0-beta.14

## 2.7.0-beta.13

### Patch Changes

- Updated dependencies [fb83808]
  - @osdk/api@2.7.0-beta.13
  - @osdk/generator-converters@2.7.0-beta.13

## 2.7.0-beta.12

### Patch Changes

- Updated dependencies [bb9d25c]
  - @osdk/api@2.7.0-beta.12
  - @osdk/generator-converters@2.7.0-beta.12

## 2.7.0-beta.11

### Minor Changes

- 211cb0d: Add internalDoNotUseMetadata.rid to interfaces
- d5cfc38: Add null option to actions to allow clearing data

### Patch Changes

- Updated dependencies [d5cfc38]
  - @osdk/api@2.7.0-beta.11
  - @osdk/generator-converters@2.7.0-beta.11

## 2.7.0-beta.10

### Patch Changes

- Updated dependencies [db44f6b]
- Updated dependencies [24a1e29]
  - @osdk/api@2.7.0-beta.10
  - @osdk/generator-converters@2.7.0-beta.10

## 2.7.0-beta.9

### Patch Changes

- @osdk/api@2.7.0-beta.9
- @osdk/generator-converters@2.7.0-beta.9

## 2.7.0-beta.8

### Patch Changes

- @osdk/api@2.7.0-beta.8
- @osdk/generator-converters@2.7.0-beta.8

## 2.7.0-beta.7

### Patch Changes

- @osdk/api@2.7.0-beta.7
- @osdk/generator-converters@2.7.0-beta.7

## 2.7.0-beta.6

### Patch Changes

- Updated dependencies [c9ca08d]
  - @osdk/api@2.7.0-beta.6
  - @osdk/generator-converters@2.7.0-beta.6

## 2.7.0-beta.5

### Minor Changes

- dc33f68: Add Transaction ID to Queries

### Patch Changes

- Updated dependencies [dc33f68]
  - @osdk/generator-converters@2.7.0-beta.5
  - @osdk/api@2.7.0-beta.5

## 2.7.0-beta.4

### Patch Changes

- Updated dependencies [1e3c147]
  - @osdk/api@2.7.0-beta.4
  - @osdk/generator-converters@2.7.0-beta.4

## 2.7.0-beta.3

### Patch Changes

- Updated dependencies [448763f]
- Updated dependencies [f0a57a5]
  - @osdk/api@2.7.0-beta.3
  - @osdk/generator-converters@2.7.0-beta.3

## 2.7.0-beta.2

### Minor Changes

- 03db734: Move platform SDK deps to pnpm catalog

### Patch Changes

- @osdk/api@2.7.0-beta.2
- @osdk/generator-converters@2.7.0-beta.2

## 2.6.0-beta.13

### Minor Changes

- 84f0eef: Bumping OSDK apis
- 486ef7e: Deprecate multiplicity in query params/outputs

### Patch Changes

- Updated dependencies [84f0eef]
- Updated dependencies [486ef7e]
- Updated dependencies [ea077c6]
  - @osdk/generator-converters@2.6.0-beta.13
  - @osdk/api@2.6.0-beta.13

## 2.6.0-beta.12

### Patch Changes

- @osdk/api@2.6.0-beta.12
- @osdk/generator-converters@2.6.0-beta.12

## 2.6.0-beta.11

### Patch Changes

- @osdk/api@2.6.0-beta.11
- @osdk/generator-converters@2.6.0-beta.11

## 2.6.0-beta.10

### Minor Changes

- 3fbb596: Pipe through transactionId to endpoints that load data via object sets

### Patch Changes

- Updated dependencies [3fbb596]
  - @osdk/generator-converters@2.6.0-beta.10
  - @osdk/api@2.6.0-beta.10

## 2.6.0-beta.9

### Patch Changes

- Updated dependencies [b307201]
  - @osdk/api@2.6.0-beta.9
  - @osdk/generator-converters@2.6.0-beta.9

## 2.6.0-beta.8

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.

### Patch Changes

- Updated dependencies [a1ffb20]
- Updated dependencies [e62c692]
  - @osdk/generator-converters@2.6.0-beta.8
  - @osdk/api@2.6.0-beta.8

## 2.6.0-beta.7

### Patch Changes

- @osdk/api@2.6.0-beta.7
- @osdk/generator-converters@2.6.0-beta.7

## 2.6.0-beta.6

### Minor Changes

- b959085: Fix nested array query param type handling

### Patch Changes

- Updated dependencies [b959085]
  - @osdk/generator-converters@2.6.0-beta.6
  - @osdk/api@2.6.0-beta.6

## 2.6.0-beta.5

### Patch Changes

- Updated dependencies [2556c64]
  - @osdk/api@2.6.0-beta.5
  - @osdk/generator-converters@2.6.0-beta.5

## 2.6.0-beta.4

### Patch Changes

- Updated dependencies [e7bf02a]
  - @osdk/api@2.6.0-beta.4
  - @osdk/generator-converters@2.6.0-beta.4

## 2.6.0-beta.3

### Patch Changes

- @osdk/api@2.6.0-beta.3
- @osdk/generator-converters@2.6.0-beta.3

## 2.6.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata

### Patch Changes

- Updated dependencies [84e61fc]
- Updated dependencies [c4f8529]
- Updated dependencies [f7ae38a]
  - @osdk/generator-converters@2.6.0-beta.2
  - @osdk/api@2.6.0-beta.2

## 2.5.0-beta.15

### Patch Changes

- @osdk/api@2.5.0-beta.15
- @osdk/generator-converters@2.5.0-beta.15

## 2.5.2

### Patch Changes

- @osdk/api@2.5.2
- @osdk/generator-converters@2.5.2

## 2.5.1

### Patch Changes

- 099b4d8: Fix nested array query param type handling
- Updated dependencies [099b4d8]
  - @osdk/generator-converters@2.5.1
  - @osdk/api@2.5.1

## 2.5.0

### Patch Changes

- 322c5bc: Simulated release
- 4b4a458: Allow exporting rid for object types
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- d29cdfb: Fixes query generation with disallowed javascript identifiers.
- a6f49e9: experimentalDoNotUseMetadata -> internalDoNotUseMetadata
- 7bdac45: Update Platform SDK dependency
- a96d89e: Update Platform SDK dependencies
- 78be29f: mark deprecated properties with JSDoc for interface types
- 7bdac45: Support value type enum generation for strings and booleans
- cbcf2ad: Add branching support
- 4248b80: Temporarily remove NullValue type from codegen
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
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
- Updated dependencies [052a96b]
- Updated dependencies [ca1fabe]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0
  - @osdk/generator-converters@2.5.0

## 2.5.0-rc.15

### Patch Changes

- Updated dependencies [37eb75b]
  - @osdk/api@2.5.0-rc.15
  - @osdk/generator-converters@2.5.0-rc.15

## 2.5.0-beta.14

### Minor Changes

- 6ddb3ed: experimentalDoNotUseMetadata -> internalDoNotUseMetadata

### Patch Changes

- Updated dependencies [b7edfb5]
  - @osdk/api@2.5.0-beta.14
  - @osdk/generator-converters@2.5.0-beta.14

## 2.5.0-beta.13

### Patch Changes

- @osdk/api@2.5.0-beta.13
- @osdk/generator-converters@2.5.0-beta.13

## 2.5.0-beta.12

### Minor Changes

- 4b4a458: Allow exporting rid for object types

### Patch Changes

- @osdk/api@2.5.0-beta.12
- @osdk/generator-converters@2.5.0-beta.12

## 2.5.0-beta.11

### Patch Changes

- Updated dependencies [7b97128]
  - @osdk/api@2.5.0-beta.11
  - @osdk/generator-converters@2.5.0-beta.11

## 2.5.0-beta.10

### Patch Changes

- @osdk/api@2.5.0-beta.10
- @osdk/generator-converters@2.5.0-beta.10

## 2.5.0-beta.9

### Minor Changes

- d29cdfb: Fixes query generation with disallowed javascript identifiers.

### Patch Changes

- @osdk/api@2.5.0-beta.9
- @osdk/generator-converters@2.5.0-beta.9

## 2.5.0-beta.8

### Minor Changes

- 78be29f: mark deprecated properties with JSDoc for interface types

### Patch Changes

- Updated dependencies [ca1fabe]
  - @osdk/api@2.5.0-beta.8
  - @osdk/generator-converters@2.5.0-beta.8

## 2.5.0-beta.7

### Patch Changes

- @osdk/api@2.5.0-beta.7
- @osdk/generator-converters@2.5.0-beta.7

## 2.5.0-beta.6

### Minor Changes

- cbcf2ad: Add branching support

### Patch Changes

- Updated dependencies [cbcf2ad]
  - @osdk/generator-converters@2.5.0-beta.6
  - @osdk/api@2.5.0-beta.6

## 2.5.0-beta.5

### Minor Changes

- 4248b80: Temporarily remove NullValue type from codegen

### Patch Changes

- Updated dependencies [052a96b]
  - @osdk/api@2.5.0-beta.5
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

## 2.5.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency
- 7bdac45: Support value type enum generation for strings and booleans

### Patch Changes

- Updated dependencies [7bdac45]
- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [e48be06]
  - @osdk/generator-converters@2.5.0-beta.3
  - @osdk/api@2.5.0-beta.3

## 2.5.0-beta.2

### Minor Changes

- 7cdab1d: Update platform sdk dependencies

### Patch Changes

- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [76905f5]
  - @osdk/api@2.5.0-beta.2
  - @osdk/generator-converters@2.5.0-beta.2

## 2.4.0-beta.17

### Patch Changes

- @osdk/api@2.4.0-beta.17
- @osdk/generator-converters@2.4.0-beta.17

## 2.4.0-beta.16

### Patch Changes

- @osdk/api@2.4.0-beta.16
- @osdk/generator-converters@2.4.0-beta.16

## 2.4.0-beta.15

### Patch Changes

- @osdk/api@2.4.0-beta.15
- @osdk/generator-converters@2.4.0-beta.15

## 2.4.0-beta.14

### Patch Changes

- @osdk/api@2.4.0-beta.14
- @osdk/generator-converters@2.4.0-beta.14

## 2.4.0-beta.13

### Minor Changes

- 4bc848b: Add interface link support.

### Patch Changes

- Updated dependencies [4bc848b]
  - @osdk/generator-converters@2.4.0-beta.13
  - @osdk/api@2.4.0-beta.13

## 2.4.0-beta.12

### Patch Changes

- @osdk/api@2.4.0-beta.12
- @osdk/generator-converters@2.4.0-beta.12

## 2.4.0-beta.11

### Minor Changes

- f277b30: Ensure stable ordering of arrays in code generation for object types and interface types. Sort `implements`, `implementedBy` and `linkTypes` arrays alphabetically for consistent output.

### Patch Changes

- Updated dependencies [f277b30]
  - @osdk/generator-converters@2.4.0-beta.11
  - @osdk/api@2.4.0-beta.11

## 2.4.0-beta.10

### Patch Changes

- @osdk/api@2.4.0-beta.10
- @osdk/generator-converters@2.4.0-beta.10

## 2.4.0-beta.9

### Patch Changes

- Updated dependencies [9101bad]
  - @osdk/api@2.4.0-beta.9
  - @osdk/generator-converters@2.4.0-beta.9

## 2.4.0-beta.8

### Patch Changes

- Updated dependencies [9f4fe9e]
  - @osdk/api@2.4.0-beta.8
  - @osdk/generator-converters@2.4.0-beta.8

## 2.4.0-beta.7

### Patch Changes

- @osdk/api@2.4.0-beta.7
- @osdk/generator-converters@2.4.0-beta.7

## 2.4.0-beta.6

### Patch Changes

- @osdk/api@2.4.0-beta.6
- @osdk/generator-converters@2.4.0-beta.6

## 2.4.0-beta.5

### Patch Changes

- @osdk/api@2.4.0-beta.5
- @osdk/generator-converters@2.4.0-beta.5

## 2.4.0-beta.4

### Patch Changes

- @osdk/api@2.4.0-beta.4
- @osdk/generator-converters@2.4.0-beta.4

## 2.4.0-beta.3

### Patch Changes

- @osdk/api@2.4.0-beta.3
- @osdk/generator-converters@2.4.0-beta.3

## 2.4.0-beta.2

### Patch Changes

- Updated dependencies [29d2ada]
- Updated dependencies [8c95154]
- Updated dependencies [c32dcf2]
  - @osdk/api@2.4.0-beta.2
  - @osdk/generator-converters@2.4.0-beta.2

## 2.3.0-beta.10

### Patch Changes

- @osdk/api@2.3.0-beta.10
- @osdk/generator-converters@2.3.0-beta.10

## 2.3.0-beta.9

### Patch Changes

- @osdk/api@2.3.0-beta.9
- @osdk/generator-converters@2.3.0-beta.9

## 2.3.0-beta.8

### Patch Changes

- Updated dependencies [12d599f]
  - @osdk/api@2.3.0-beta.8
  - @osdk/generator-converters@2.3.0-beta.8

## 2.3.0-beta.7

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [f8db93d]
  - @osdk/generator-converters@2.3.0-beta.7
  - @osdk/api@2.3.0-beta.7

## 2.3.0-beta.6

### Patch Changes

- @osdk/api@2.3.0-beta.6
- @osdk/generator-converters@2.3.0-beta.6

## 2.3.0-beta.5

### Patch Changes

- Updated dependencies [e8c4aed]
  - @osdk/api@2.3.0-beta.5
  - @osdk/generator-converters@2.3.0-beta.5

## 2.3.0-beta.4

### Minor Changes

- fe00f84: Generate deprecation warnings for object properties
- ef46ed6: Add protection for dropping unsupported enums instead of throwing"

### Patch Changes

- Updated dependencies [43c5547]
- Updated dependencies [ef46ed6]
- Updated dependencies [3b5ccaa]
  - @osdk/api@2.3.0-beta.4
  - @osdk/generator-converters@2.3.0-beta.4

## 2.3.0-beta.3

### Patch Changes

- @osdk/api@2.3.0-beta.3
- @osdk/generator-converters@2.3.0-beta.3

## 2.3.0-beta.2

### Patch Changes

- @osdk/api@2.3.0-beta.2
- @osdk/generator-converters@2.3.0-beta.2

## 2.2.0

### Patch Changes

- 322c5bc: Simulated release
- b61e9f5: Make Query Map Types Optional
- b68adea: Add support for inherited interfaces.
- 12843cb: Add ability to load all underlying properties of an interface.
- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- 21e33a5: Upgrade consola to 3.4.0
- 63b2e63: Update Platform SDK Dependencies
- 7416ce4: Update Platform SDK Dependencies
- 430dee3: JSdoc for object properties are generated
- 49a91dc: Add consola as hard dep for generator.
- 889e84b: Release
- 67e772e: Fixes action parameter generation to enforce strict fields
- 791e655: Add support for geoshape and geohash action parameters.
- 317b555: Release
- 63b2e63: Supports generating queries for entrySet function types
- cc380b5: Use the latest Platform APIs
- 3d0ab11: Add protection for dropping unsupported enums instead of throwing"
- 805df40: Fix interface action types.
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [b68adea]
- Updated dependencies [c6bee50]
- Updated dependencies [7416ce4]
- Updated dependencies [7170fd1]
- Updated dependencies [12843cb]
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
- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
- Updated dependencies [fccd9ac]
- Updated dependencies [5665b18]
- Updated dependencies [46cede4]
- Updated dependencies [761e69d]
- Updated dependencies [889e84b]
- Updated dependencies [a6e5f89]
- Updated dependencies [ed69666]
- Updated dependencies [4183a55]
- Updated dependencies [70b4464]
- Updated dependencies [791e655]
- Updated dependencies [317b555]
- Updated dependencies [63b2e63]
- Updated dependencies [a146ce4]
- Updated dependencies [3d0ab11]
- Updated dependencies [805df40]
- Updated dependencies [5467a0f]
- Updated dependencies [63b2e63]
  - @osdk/api@2.2.0
  - @osdk/generator-converters@2.2.0

## 2.2.0-beta.23

### Patch Changes

- Updated dependencies [4183a55]
  - @osdk/api@2.2.0-beta.23
  - @osdk/generator-converters@2.2.0-beta.23

## 2.2.0-beta.22

### Minor Changes

- 18ba34f: Adds the ability to generate and execute functions at pinned versions

### Patch Changes

- Updated dependencies [18ba34f]
  - @osdk/generator-converters@2.2.0-beta.22
  - @osdk/api@2.2.0-beta.22

## 2.2.0-beta.21

### Minor Changes

- 317b555: Release

### Patch Changes

- Updated dependencies [317b555]
  - @osdk/generator-converters@2.2.0-beta.21
  - @osdk/api@2.2.0-beta.21

## 2.2.0-beta.20

### Minor Changes

- 889e84b: Release

### Patch Changes

- Updated dependencies [889e84b]
  - @osdk/generator-converters@2.2.0-beta.20
  - @osdk/api@2.2.0-beta.20

## 2.2.0-beta.19

### Patch Changes

- @osdk/api@2.2.0-beta.19
- @osdk/generator-converters@2.2.0-beta.19

## 2.2.0-beta.18

### Patch Changes

- Updated dependencies [56aa502]
  - @osdk/api@2.2.0-beta.18
  - @osdk/generator-converters@2.2.0-beta.18

## 2.2.0-beta.17

### Minor Changes

- b61e9f5: Make Query Map Types Optional
- 430dee3: JSdoc for object properties are generated
- 67e772e: Fixes action parameter generation to enforce strict fields
- 791e655: Add support for geoshape and geohash action parameters.

### Patch Changes

- Updated dependencies [c6bee50]
- Updated dependencies [abe4897]
- Updated dependencies [70b4464]
- Updated dependencies [791e655]
  - @osdk/api@2.2.0-beta.17
  - @osdk/generator-converters@2.2.0-beta.17

## 2.2.0-beta.16

### Patch Changes

- @osdk/api@2.2.0-beta.16
- @osdk/generator-converters@2.2.0-beta.16

## 2.2.0-beta.15

### Minor Changes

- cc380b5: Use the latest Platform APIs

### Patch Changes

- Updated dependencies [ed69666]
  - @osdk/api@2.2.0-beta.15
  - @osdk/generator-converters@2.2.0-beta.15

## 2.2.0-beta.14

### Minor Changes

- 49a91dc: Add consola as hard dep for generator.

### Patch Changes

- Updated dependencies [6abf078]
  - @osdk/api@2.2.0-beta.14
  - @osdk/generator-converters@2.2.0-beta.14

## 2.2.0-beta.13

### Patch Changes

- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
  - @osdk/api@2.2.0-beta.13
  - @osdk/generator-converters@2.2.0-beta.13

## 2.2.0-beta.12

### Patch Changes

- @osdk/api@2.2.0-beta.12
- @osdk/generator-converters@2.2.0-beta.12

## 2.2.0-beta.11

### Patch Changes

- Updated dependencies [7170fd1]
  - @osdk/api@2.2.0-beta.11
  - @osdk/generator-converters@2.2.0-beta.11

## 2.2.0-beta.10

### Patch Changes

- Updated dependencies [23ea0e4]
- Updated dependencies [46cede4]
  - @osdk/api@2.2.0-beta.10
  - @osdk/generator-converters@2.2.0-beta.10

## 2.2.0-beta.9

### Minor Changes

- 12843cb: Add ability to load all underlying properties of an interface.

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
  - @osdk/api@2.2.0-beta.9
  - @osdk/generator-converters@2.2.0-beta.9

## 2.2.0-beta.8

### Minor Changes

- 63b2e63: Update Platform SDK Dependencies
- 63b2e63: Supports generating queries for entrySet function types

### Patch Changes

- Updated dependencies [0e874b1]
- Updated dependencies [63b2e63]
- Updated dependencies [26c2d95]
- Updated dependencies [63b2e63]
- Updated dependencies [63b2e63]
  - @osdk/api@2.2.0-beta.8
  - @osdk/generator-converters@2.2.0-beta.8

## 2.2.0-beta.7

### Minor Changes

- 21e33a5: Upgrade consola to 3.4.0
- 7416ce4: Update Platform SDK Dependencies
- 805df40: Fix interface action types.

### Patch Changes

- Updated dependencies [7416ce4]
- Updated dependencies [7416ce4]
- Updated dependencies [805df40]
  - @osdk/api@2.2.0-beta.7
  - @osdk/generator-converters@2.2.0-beta.7

## 2.2.0-beta.6

### Minor Changes

- b68adea: Add support for inherited interfaces.

### Patch Changes

- Updated dependencies [b68adea]
- Updated dependencies [cddfbf9]
- Updated dependencies [a6e5f89]
  - @osdk/generator-converters@2.2.0-beta.6
  - @osdk/api@2.2.0-beta.6

## 2.2.0-beta.5

### Patch Changes

- @osdk/api@2.2.0-beta.5
- @osdk/generator-converters@2.2.0-beta.5

## 2.2.0-beta.4

### Patch Changes

- @osdk/api@2.2.0-beta.4
- @osdk/generator-converters@2.2.0-beta.4

## 2.2.0-beta.3

### Patch Changes

- Updated dependencies [761e69d]
  - @osdk/api@2.2.0-beta.3
  - @osdk/generator-converters@2.2.0-beta.3

## 2.2.0-beta.2

### Patch Changes

- Updated dependencies [fccd9ac]
  - @osdk/api@2.2.0-beta.2
  - @osdk/generator-converters@2.2.0-beta.2

## 2.1.0

### Minor Changes

- d794c19: Adding support for struct action params.
- 0dc40b0: Switch to OSDK.Instance
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- f0b519d: Upgrade to vitest 3 and vite 6
- 1812118: Add geotime support for OSDK.
- bc1761c: Update platform API dependencies.
- bb8b219: Use new external packages instead of the internal ones.
- 44e62f6: Updating fetch for auth and other packages.
- 03f95eb: Add support for interface params in actions.
- 91cfa3a: Fixing url parsing for client.
- 9d35a1f: Remove unused imports
- c691c8b: Package now has experimental support for commonjs
- 749cf69: Remove experimental non null for now.
- 027db73: Fixes generation for interfaces with no properties
- c9da74c: Improves code quality by fixing linting errors
- abfe4b3: Add support for reading struct properties.
- ecd4aee: Fixing use of logging from client for unknown property types.
- a5a0ea4: Namespaced object sets in actions no longer generate wrong
- ee6224b: Explicitly type aggregation types in queries.
- 696c59c: Exposes $osdkMetadata from the root of generated packages for clients that want access to $osdkMetadata.extraUserAgent
- 9018dc2: Updating platform api dependencies.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
- 518972b: Queries that have structs now represent the struct shape instead of Record&lt;string, any>
- bf0e3b4: Ignore unknown property types.
- 09eaf24: Update to latest platform sdks
- 71dfb4c: Now export all api shapes from client, so use that dependency instead.
- d665147: Update platform sdk deps

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [cddc196]
- Updated dependencies [d794c19]
- Updated dependencies [05febf4]
- Updated dependencies [55c05f2]
- Updated dependencies [0dc40b0]
- Updated dependencies [25fd9f0]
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
- Updated dependencies [1a89f23]
- Updated dependencies [9d35a1f]
- Updated dependencies [c691c8b]
- Updated dependencies [749cf69]
- Updated dependencies [f03e39f]
- Updated dependencies [11088aa]
- Updated dependencies [72c1905]
- Updated dependencies [9298f75]
- Updated dependencies [f34b3d4]
- Updated dependencies [acbfab9]
- Updated dependencies [c9da74c]
- Updated dependencies [62c1d63]
- Updated dependencies [3c9ac22]
- Updated dependencies [1591f04]
- Updated dependencies [03e1941]
- Updated dependencies [abfe4b3]
- Updated dependencies [b79becf]
- Updated dependencies [27866a8]
- Updated dependencies [e5fe7c0]
- Updated dependencies [1b2e8c9]
- Updated dependencies [81b2fb2]
- Updated dependencies [9f3807c]
- Updated dependencies [ecd4aee]
- Updated dependencies [0c56d21]
- Updated dependencies [e548b9b]
- Updated dependencies [ee6224b]
- Updated dependencies [1dc0228]
- Updated dependencies [6c60414]
- Updated dependencies [5fe2c8d]
- Updated dependencies [7d777eb]
- Updated dependencies [d3b3f35]
- Updated dependencies [c682504]
- Updated dependencies [785f663]
- Updated dependencies [9018dc2]
- Updated dependencies [6b6c8a1]
- Updated dependencies [c537e2d]
- Updated dependencies [73fa373]
- Updated dependencies [bf0e3b4]
- Updated dependencies [8e6a5f4]
- Updated dependencies [09eaf24]
- Updated dependencies [2d5e648]
- Updated dependencies [31e7d70]
- Updated dependencies [d665147]
- Updated dependencies [f19da8e]
  - @osdk/generator-converters@2.1.0
  - @osdk/api@2.1.0

## 2.1.0-beta.31

### Minor Changes

- bb8b219: Use new external packages instead of the internal ones.
- ecd4aee: Fixing use of logging from client for unknown property types.
- ee6224b: Explicitly type aggregation types in queries.

### Patch Changes

- Updated dependencies [bb8b219]
- Updated dependencies [81b2fb2]
- Updated dependencies [ecd4aee]
- Updated dependencies [ee6224b]
- Updated dependencies [5fe2c8d]
  - @osdk/generator-converters@2.1.0-beta.31
  - @osdk/api@2.1.0-beta.31

## 2.1.0-beta.30

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [f03e39f]
- Updated dependencies [1591f04]
- Updated dependencies [785f663]
- Updated dependencies [2d5e648]
  - @osdk/generator-converters@2.1.0-beta.30
  - @osdk/api@2.1.0-beta.30

## 2.1.0-beta.29

### Patch Changes

- Updated dependencies [f1145ff]
  - @osdk/api@2.1.0-beta.29
  - @osdk/generator-converters@2.1.0-beta.29

## 2.1.0-beta.28

### Patch Changes

- Updated dependencies [f446d0c]
  - @osdk/api@2.1.0-beta.28
  - @osdk/generator-converters@2.1.0-beta.28

## 2.1.0-beta.27

### Patch Changes

- @osdk/api@2.1.0-beta.27
- @osdk/generator-converters@2.1.0-beta.27

## 2.1.0-beta.26

### Minor Changes

- 44e62f6: Updating fetch for auth and other packages.

### Patch Changes

- Updated dependencies [7865cb6]
- Updated dependencies [9c4efe6]
- Updated dependencies [44e62f6]
- Updated dependencies [f19da8e]
  - @osdk/api@2.1.0-beta.26
  - @osdk/generator-converters@2.1.0-beta.26

## 2.1.0-beta.25

### Patch Changes

- Updated dependencies [c80ca45]
  - @osdk/generator-converters@2.1.0-beta.25
  - @osdk/api@2.1.0-beta.25

## 2.1.0-beta.24

### Minor Changes

- 03f95eb: Add support for interface params in actions.
- c691c8b: Package now has experimental support for commonjs

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/generator-converters@2.1.0-beta.24
  - @osdk/api@2.1.0-beta.24

## 2.1.0-beta.23

### Minor Changes

- d794c19: Adding support for struct action params.
- f0b519d: Upgrade to vitest 3 and vite 6
- 696c59c: Exposes $osdkMetadata from the root of generated packages for clients that want access to $osdkMetadata.extraUserAgent
- d665147: Update platform sdk deps

### Patch Changes

- Updated dependencies [d794c19]
- Updated dependencies [f0b519d]
- Updated dependencies [62c1d63]
- Updated dependencies [d665147]
  - @osdk/generator-converters@2.1.0-beta.23
  - @osdk/api@2.1.0-beta.23

## 2.1.0-beta.22

### Minor Changes

- c9da74c: Improves code quality by fixing linting errors

### Patch Changes

- Updated dependencies [c9da74c]
- Updated dependencies [73fa373]
  - @osdk/generator-converters@2.1.0-beta.22
  - @osdk/api@2.1.0-beta.22

## 2.1.0-beta.21

### Patch Changes

- Updated dependencies [3ea2e79]
- Updated dependencies [656f975]
- Updated dependencies [f34b3d4]
  - @osdk/api@2.1.0-beta.21
  - @osdk/generator-converters@2.1.0-beta.21

## 2.1.0-beta.20

### Minor Changes

- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.
- bf0e3b4: Ignore unknown property types.

### Patch Changes

- Updated dependencies [9d35a1f]
- Updated dependencies [abfe4b3]
- Updated dependencies [c537e2d]
- Updated dependencies [bf0e3b4]
  - @osdk/generator-converters@2.1.0-beta.20
  - @osdk/api@2.1.0-beta.20

## 2.1.0-beta.19

### Patch Changes

- Updated dependencies [cddc196]
  - @osdk/api@2.1.0-beta.19
  - @osdk/generator-converters@2.1.0-beta.19

## 2.1.0-beta.18

### Patch Changes

- @osdk/api@2.1.0-beta.18
- @osdk/generator-converters@2.1.0-beta.18

## 2.1.0-beta.17

### Patch Changes

- @osdk/api@2.1.0-beta.17
- @osdk/generator-converters@2.1.0-beta.17

## 2.1.0-beta.16

### Patch Changes

- Updated dependencies [e5fe7c0]
  - @osdk/api@2.1.0-beta.16
  - @osdk/generator-converters@2.1.0-beta.16

## 2.1.0-beta.15

### Patch Changes

- @osdk/api@2.1.0-beta.15
- @osdk/generator-converters@2.1.0-beta.15

## 2.1.0-beta.14

### Minor Changes

- 91cfa3a: Fixing url parsing for client.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response

### Patch Changes

- Updated dependencies [0a7c747]
- Updated dependencies [91cfa3a]
- Updated dependencies [0c56d21]
- Updated dependencies [6b6c8a1]
  - @osdk/generator-converters@2.1.0-beta.14
  - @osdk/api@2.1.0-beta.14

## 2.1.0-beta.13

### Patch Changes

- @osdk/api@2.1.0-beta.13
- @osdk/generator-converters@2.1.0-beta.13

## 2.1.0-beta.12

### Patch Changes

- @osdk/api@2.1.0-beta.12
- @osdk/generator-converters@2.1.0-beta.12

## 2.1.0-beta.11

### Minor Changes

- bc1761c: Update platform API dependencies.

### Patch Changes

- Updated dependencies [bc1761c]
- Updated dependencies [9298f75]
  - @osdk/generator-converters@2.1.0-beta.11
  - @osdk/api@2.1.0-beta.11

## 2.1.0-beta.10

### Patch Changes

- Updated dependencies [11a05cc]
- Updated dependencies [11088aa]
  - @osdk/api@2.1.0-beta.10
  - @osdk/generator-converters@2.1.0-beta.10

## 2.1.0-beta.9

### Patch Changes

- Updated dependencies [acbfab9]
  - @osdk/api@2.1.0-beta.9
  - @osdk/generator-converters@2.1.0-beta.9

## 2.1.0-beta.8

### Minor Changes

- 71dfb4c: Now export all api shapes from client, so use that dependency instead.

### Patch Changes

- Updated dependencies [9f3807c]
  - @osdk/api@2.1.0-beta.8
  - @osdk/generator-converters@2.1.0-beta.8

## 2.1.0-beta.7

### Minor Changes

- 9018dc2: Updating platform api dependencies.

### Patch Changes

- Updated dependencies [27866a8]
- Updated dependencies [9018dc2]
- Updated dependencies [31e7d70]
  - @osdk/api@2.1.0-beta.7
  - @osdk/generator-converters@2.1.0-beta.7

## 2.1.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.

### Patch Changes

- Updated dependencies [25fd9f0]
- Updated dependencies [1a89f23]
- Updated dependencies [1b2e8c9]
  - @osdk/api@2.1.0-beta.6
  - @osdk/generator-converters@2.1.0-beta.6

## 2.1.0-beta.5

### Minor Changes

- 027db73: Fixes generation for interfaces with no properties

### Patch Changes

- @osdk/api@2.1.0-beta.5
- @osdk/generator-converters@2.1.0-beta.5

## 2.1.0-beta.4

### Minor Changes

- 0dc40b0: Remove experimental non null for now.

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [1dc0228]
- Updated dependencies [d3b3f35]
  - @osdk/api@2.1.0-beta.4
  - @osdk/generator-converters@2.1.0-beta.4

## 2.1.0-beta.3

### Minor Changes

- 09eaf24: Update to latest platform sdks

### Patch Changes

- Updated dependencies [05febf4]
- Updated dependencies [b79becf]
- Updated dependencies [09eaf24]
  - @osdk/api@2.1.0-beta.3
  - @osdk/generator-converters@2.1.0-beta.3

## 2.1.0-beta.2

### Patch Changes

- Updated dependencies [7d777eb]
  - @osdk/generator-converters@2.1.0-beta.2
  - @osdk/api@2.1.0-beta.2

## 2.1.0-beta.1

### Minor Changes

- 1812118: Add geotime support for OSDK.
- a5a0ea4: Namespaced object sets in actions no longer generate wrong
- 518972b: Queries that have structs now represent the struct shape instead of Record<string, any>

### Patch Changes

- Updated dependencies [1812118]
- Updated dependencies [72c1905]
- Updated dependencies [6c60414]
- Updated dependencies [8e6a5f4]
  - @osdk/generator-converters@2.1.0-beta.1
  - @osdk/api@2.1.0-beta.1

## 2.1.0-beta.0

### Minor Changes

- 0dc40b0: Switch to OSDK.Instance

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [03e1941]
- Updated dependencies [e548b9b]
- Updated dependencies [c682504]
  - @osdk/api@2.1.0-beta.0
  - @osdk/generator-converters@2.1.0-beta.0

## 2.0.0

### Major Changes

- 1252d94: ESM Only
- 56df85a: We now generate minimal object and interface types

### Minor Changes

- ac4f4fd: Notable changes:
  - `{{actionApiName}}$Params` is deprecated in favor of `ActionParams${{actionApiName}}`.
  - All generated `{{actionApiName}}$Params` objects are now exported from generated code.
  - All `{{actionApiName}}$Params` are marked as `readonly`.
  - Some types that are now only needed in `@osdk/client` have been moved back out of `@osdk/client.api`.
  - Generated `ActionParams${{actionApiName}}` are simpler and do not rely on type mapping for the keys, the array'ness, nor multiplicity.
  - `AttachmentUpload.name` is now `readonly`.
- dc25fb4: Code generation now uses MinQueryDef
- b946e00: Emitted action definition is minimal size now
- 7494995: Internal changes to file paths
- dc25fb4: Improve query generics
- 33759fb: Removes deprecated types and renames Definition to improve intellisense
- 1770490: URLs in jsdoc now link to palantir.com
- dc25fb4: Rename MinimumActionDefinition to MinActionDef
- 51fe88c: Fix edge case with never in newly generated types
- 68a8dc7: Fixes an issue that could cause an object with sub-selection to be assigned as a full object
- dc25fb4: Further simplify types
- dc25fb4: Renamed definition types to metadata
- dc25fb4: Fixes edge cases in inferred return types especially when changing object types
- bbfebfd: Fix generation of actions with full api names
- 7494995: Fixes query type generation
- dc25fb4: Modified return type of fetchMetadata to return Object/Interface Definitions
- 5c89065: Generator no longer organizes imports
- dc25fb4: Simplified types
- dc25fb4: Updates return types of fetchMetadata to be Action and Query Definitions
- 0a374d6: Remove legacy client
- dc25fb4: Renamed Min_Definition to \_Definition
- 885c8e4: Fixing bug for codegen on windows machines, where we would use backslashes instead of forward slashes for import paths, which should be OS agnostic.
- 96ea876: Add namespaces for objects,actions,queries so that you can enumerate them.
- 6f93c8b: Generates fewer overrides to prevent potential failures
- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps
- 96ea876: Adding js docs for actions so you can hover and see params and description.
- 081114f: Splits batchApplyAction out of applyAction

### Patch Changes

- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [3affe49]
- Updated dependencies [b946e00]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ea1a17]
- Updated dependencies [dc25fb4]
- Updated dependencies [9b0617d]
- Updated dependencies [94105a5]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [a2c7b37]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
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
- Updated dependencies [56df85a]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [5d6d5ab]
- Updated dependencies [a9923f3]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
- Updated dependencies [64818dc]
  - @osdk/internal.foundry.core@0.2.0
  - @osdk/generator-converters@2.0.0
  - @osdk/api@2.0.0

## 2.0.0-beta.16

### Minor Changes

- dc25fb4: Improve query generics
- dc25fb4: Further simplify types

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
  - @osdk/generator-converters@2.0.0-beta.16
  - @osdk/api@2.0.0-beta.16
  - @osdk/internal.foundry.core@0.2.0-beta.10

## 2.0.0-beta.15

### Minor Changes

- dc25fb4: Simplified types

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/generator-converters@2.0.0-beta.15
  - @osdk/api@2.0.0-beta.15

## 2.0.0-beta.14

### Minor Changes

- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [5d6d5ab]
- Updated dependencies [a2c7b37]
- Updated dependencies [fe9547e]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
  - @osdk/internal.foundry.core@0.2.0-beta.9
  - @osdk/api@2.0.0-beta.14
  - @osdk/generator-converters@2.0.0-beta.14

## 2.0.0-beta.13

### Minor Changes

- 1488144: Renamed definition types to metadata
- bbfebfd: Fix generation of actions with full api names
- f6e2880: Fixes query type generation
- c28792e: Modified return type of fetchMetadata to return Object/Interface Definitions
- 26ee3bd: Updates return types of fetchMetadata to be Action and Query Definitions
- 6ab5d2e: Renamed Min_Definition to \_Definition
- 885c8e4: Fixing bug for codegen on windows machines, where we would use backslashes instead of forward slashes for import paths, which should be OS agnostic.

### Patch Changes

- Updated dependencies [1488144]
- Updated dependencies [c28792e]
- Updated dependencies [26ee3bd]
- Updated dependencies [6ab5d2e]
  - @osdk/generator-converters@2.0.0-beta.13
  - @osdk/api@2.0.0-beta.13
  - @osdk/internal.foundry.core@0.2.0-beta.8

## 2.0.0-beta.12

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/generator-converters@2.0.0-beta.12
  - @osdk/api@2.0.0-beta.12

## 2.0.0-beta.11

### Patch Changes

- @osdk/generator-converters@2.0.0-beta.11
- @osdk/api@2.0.0-beta.11

## 2.0.0-beta.10

### Major Changes

- 1252d94: ESM Only
- 56df85a: We now generate minimal object and interface types

### Minor Changes

- dc25fb4: Code generation now uses MinQueryDef
- dc25fb4: Rename MinimumActionDefinition to MinActionDef

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [5d6d5ab]
- Updated dependencies [56df85a]
  - @osdk/generator-converters@2.0.0-beta.10
  - @osdk/api@2.0.0-beta.10
  - @osdk/internal.foundry.core@0.2.0-beta.7

## 2.0.0-beta.9

### Minor Changes

- b946e00: Emitted action definition is minimal size now

### Patch Changes

- Updated dependencies [b946e00]
  - @osdk/api@2.0.0-beta.9
  - @osdk/generator-converters@2.0.0-beta.9
  - @osdk/internal.foundry.core@0.2.0-beta.6

## 2.0.0-beta.8

### Minor Changes

- 96ea876: Adding js docs for actions so you can hover and see params and description.

### Patch Changes

- @osdk/api@2.0.0-beta.8
- @osdk/internal.foundry.core@0.2.0-beta.5
- @osdk/generator-converters@2.0.0-beta.8

## 2.0.0-beta.7

### Minor Changes

- 33759fb: Removes deprecated types and renames Definition to improve intellisense
- 5c89065: Generator no longer organizes imports

### Patch Changes

- Updated dependencies [9b0617d]
- Updated dependencies [5d6d5ab]
  - @osdk/api@2.0.0-beta.7
  - @osdk/internal.foundry.core@0.2.0-beta.4
  - @osdk/generator-converters@2.0.0-beta.7

## 2.0.0-beta.6

### Minor Changes

- 0a374d6: Remove legacy client
- 96ea876: Add namespaces for objects,actions,queries so that you can enumerate them.
- 6f93c8b: Generates fewer overrides to prevent potential failures

### Patch Changes

- Updated dependencies [3affe49]
- Updated dependencies [5d6d5ab]
  - @osdk/api@2.0.0-beta.6
  - @osdk/gateway@2.5.0-beta.0
  - @osdk/generator-converters@2.0.0-beta.6

## 1.14.0-beta.4

### Minor Changes

- dc25fb4: Fixes edge cases in inferred return types especially when changing object types

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@1.10.0-beta.1
  - @osdk/generator-converters@0.8.0-beta.1

## 1.14.0-beta.3

### Patch Changes

- Updated dependencies [7c2db00]
  - @osdk/api@1.10.0-beta.0
  - @osdk/generator-converters@0.8.0-beta.0

## 1.14.0-beta.2

### Minor Changes

- 68a8dc7: Fixes an issue that could cause an object with sub-selection to be assigned as a full object
- 081114f: Splits batchApplyAction out of applyAction

## 1.14.0-beta.1

### Minor Changes

- 51fe88c: Fix edge case with never in newly generated types

## 1.14.0-beta.0

### Minor Changes

- ac4f4fd: Notable changes:
  - `{{actionApiName}}$Params` is deprecated in favor of `ActionParams${{actionApiName}}`.
  - All generated `{{actionApiName}}$Params` objects are now exported from generated code.
  - All `{{actionApiName}}$Params` are marked as `readonly`.
  - Some types that are now only needed in `@osdk/client` have been moved back out of `@osdk/client.api`.
  - Generated `ActionParams${{actionApiName}}` are simpler and do not rely on type mapping for the keys, the array'ness, nor multiplicity.
  - `AttachmentUpload.name` is now `readonly`.
- 7494995: Internal changes to file paths
- 1770490: URLs in jsdoc now link to palantir.com

## 1.13.0

### Minor Changes

- 8c76c1a: Adds VersionBound to actions
- e2ab8db: Fix long aggregations in legacy-client

## 1.13.0-beta.1

### Minor Changes

- e2ab8db: Fix long aggregations in legacy-client

## 1.13.0-beta.0

### Minor Changes

- 8c76c1a: Adds VersionBound to actions

## 1.12.0

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret
- 5378312: Added batch action support for 2.0 client
- 3ec7c38: Add support for queries in 2.0
- 0ecd42b: Generates 2.0's Ontology.ts in a typescript 5.5.0-beta safe way
- bc89b62: Spelling fixes and spell check in CI
- 116d848: Interface inherited properties are now generated

### Patch Changes

- Updated dependencies [388dba9]
- Updated dependencies [d8edf10]
- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/generator-converters@0.7.0
  - @osdk/api@1.9.0
  - @osdk/gateway@2.4.0

## 1.12.0-beta.2

### Minor Changes

- 3ec7c38: Add support for queries in 2.0
- bc89b62: Spelling fixes and spell check in CI
- 116d848: Interface inherited properties are now generated

### Patch Changes

- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0-beta.1
  - @osdk/generator-converters@0.7.0-beta.1
  - @osdk/gateway@2.4.0-beta.0

## 1.12.0-beta.1

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret

### Patch Changes

- Updated dependencies [388dba9]
  - @osdk/generator-converters@0.7.0-beta.0
  - @osdk/api@1.9.0-beta.0

## 1.12.0-beta.0

### Minor Changes

- 5378312: Added batch action support for 2.0 client
- 0ecd42b: Generates 2.0's Ontology.ts in a typescript 5.5.0-beta safe way

## 1.11.0

### Minor Changes

- c9f3214: Adds support for latest api definitions
- c9f3214: Interfaces are now mapped as views

### Patch Changes

- Updated dependencies [c9f3214]
- Updated dependencies [c9f3214]
  - @osdk/gateway@2.3.0
  - @osdk/api@1.8.0
  - @osdk/generator-converters@0.6.0

## 1.10.0

### Minor Changes

- 11434b9: Deprecated bulk actions with renamed batchActions functionality
- 948c634: Add pivot to functionality and deprecate searchAround calls
- 9906a41: Extract package generation
- 9906a41: Compatible version checks now use versions that are both embedded in the code and updated automatically as part of the release process.
- f7287ae: For 2.0, fixes codegen version matching in snapshot builds

### Patch Changes

- @osdk/api@1.7.0
- @osdk/generator-converters@0.5.0

## 1.1.1

### Patch Changes

- e1a94f22: Revert change to how we generate the built package types
- Updated dependencies [e1a94f22]
  - @osdk/gateway@1.1.1
  - @osdk/api@1.1.1

## 1.1.0

### Minor Changes

- a0d5e431: Update build to ship packages compliant with @arethetypeswrong/cli

### Patch Changes

- Updated dependencies [a0d5e431]
  - @osdk/gateway@1.1.0
  - @osdk/api@1.1.0

## 1.0.4

### Patch Changes

- Updated dependencies [25dd12ae]
  - @osdk/gateway@1.0.2
  - @osdk/api@1.0.2

## 1.0.3

### Patch Changes

- 52ff84a8: Fix 2.0 OSDK generation for ontologies with no objects in them"
- 693478bd: Alphabetize property names when generating object definitions

## 1.0.2

### Patch Changes

- c51fc4a9: Block OSDK generation into directories that don't exist or are empty
- 0b51485b: OSDK generation now works correctly on ontologies that have 0 objects/actions/queries

## 1.0.1

### Patch Changes

- b07ff14: CLI can now request ontology data directly from the backend
- Updated dependencies [b07ff14]
  - @osdk/gateway@1.0.1
  - @osdk/api@1.0.1

## 1.0.0

### Major Changes

- bfd4d9a: Stable 1.0 version

### Patch Changes

- Updated dependencies [bfd4d9a]
  - @osdk/api@1.0.0
  - @osdk/gateway@1.0.0

## 0.0.16

### Patch Changes

- ed78694: Fixes imports from older module resolution
- Updated dependencies [ed78694]
  - @osdk/gateway@0.0.10
  - @osdk/api@0.0.17

## 0.0.15

### Patch Changes

- b59cb10: Adding backward compatibility for internal types

## 0.0.14

### Patch Changes

- 23a3515: Add deprecation notice to objects-api types
- Updated dependencies [23a3515]
  - @osdk/gateway@0.0.9
  - @osdk/api@0.0.16

## 0.0.13

### Patch Changes

- 4f73749: Re-add the types to support the ObjectSet APIs
- Updated dependencies [4f73749]
  - @osdk/gateway@0.0.8
  - @osdk/api@0.0.15

## 0.0.12

### Patch Changes

- ad425f9: Fix query return type for objects
- Updated dependencies [ad425f9]
  - @osdk/gateway@0.0.7
  - @osdk/api@0.0.14

## 0.0.11

### Patch Changes

- 11ac931: Adding groupBy for Array types, using primary keys for actions and queries, and re-exporting more types
- 25de57b: Small fixes
- Updated dependencies [11ac931]
- Updated dependencies [25de57b]
  - @osdk/api@0.0.13
  - @osdk/gateway@0.0.6

## 0.0.10

### Patch Changes

- dfc2b94: Fix OAuth login process
- Updated dependencies [dfc2b94]
  - @osdk/gateway@0.0.5
  - @osdk/api@0.0.12

## 0.0.9

### Patch Changes

- f3120fb: Move 2.0 client into @osdk/client to fix typescript 4.9 compatibility in @osdk/api"
- 848404c: Handle conflicts between object, action, and query names
- Updated dependencies [f3120fb]
- Updated dependencies [848404c]
  - @osdk/gateway@0.0.4
  - @osdk/api@0.0.11

## 0.0.8

### Patch Changes

- Updated dependencies [9167059]
  - @osdk/api@0.0.10

## 0.0.7

### Patch Changes

- 7fc9fdc: Adjusting package structure to match existing
- Updated dependencies [0860ae9]
  - @osdk/api@0.0.9

## 0.0.6

### Patch Changes

- e22ce70: Adding proper support for reserved keywords in properties
- 66cb4ce: Fixing generator for integration

## 0.0.5

### Patch Changes

- 70719db: Fixing nits, and adding support for legacy reserved word back-compat

## 0.0.4

### Patch Changes

- 1674b35: Releasing clients for integration
- Updated dependencies [1674b35]
  - @osdk/api@0.0.8
  - @osdk/gateway@0.0.3

## 0.0.3

### Patch Changes

- a2b7874: Add in TimeSeries support and fixing issues during code-gen time with Queries
- Updated dependencies [a2b7874]
  - @osdk/api@0.0.7

## 0.0.2

### Patch Changes

- 90cc3ae: Adding Object, Object Set, Attachments, and Actions implementations for OSDK V1.1
- Updated dependencies [90cc3ae]
  - @osdk/api@0.0.6
  - @osdk/gateway@0.0.2

## 0.0.1

### Patch Changes

- d2e9964: Removing subpath imports since TS does not resolve them when creating `.d.ts` files
- Updated dependencies [d2e9964]
  - @osdk/gateway@0.0.1
