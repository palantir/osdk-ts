# @osdk/generator-converters

## 2.108.0

### Patch Changes

- @osdk/api@2.108.0

## 2.107.0

### Minor Changes

- 2f7a717: Support `isOptional` on agent struct and discriminated union fields and `requirement` on agent session arguments.
- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- Updated dependencies [2f7a717]
  - @osdk/api@2.107.0

## 2.106.0

### Patch Changes

- @osdk/api@2.106.0

## 2.105.0

### Patch Changes

- @osdk/api@2.105.0

## 2.104.0

### Patch Changes

- @osdk/api@2.104.0

## 2.103.0

### Patch Changes

- @osdk/api@2.103.0

## 2.102.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0

## 2.101.0

### Patch Changes

- @osdk/api@2.101.0

## 2.100.0

### Minor Changes

- 4ef3d69: Add agent schema metadata.

### Patch Changes

- Updated dependencies [4ef3d69]
  - @osdk/api@2.100.0

## 2.99.0

### Patch Changes

- @osdk/api@2.99.0

## 2.98.0

### Minor Changes

- 8e86eae: Add types for function-backed action return values: `ActionMetadata.returnType` (an `ActionDataTypeDefinition`), the `ActionResult` namespace, `ActionReturnValue`, and a `ReturnValue` type parameter on `ActionEditResponse` and `ActionReturnTypeForOptions` (defaults keep existing types unchanged). The action metadata converter now fills in `returnType` and throws a `GeneratorError` for return types the OSDK cannot represent; the SDK generator's metadata resolver reports them as errors. Generated actions with a return type now export a `ReturnType` and type `applyAction` as `ActionReturnTypeForOptions<OP, ReturnType>`, and `@osdk/client` re-exports `ActionResult` and `ActionReturnValue` for the generated code.
- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

### Patch Changes

- Updated dependencies [8e86eae]
  - @osdk/api@2.98.0

## 2.97.0

### Patch Changes

- @osdk/api@2.97.0

## 2.96.0

### Patch Changes

- @osdk/api@2.96.0

## 2.95.0

### Patch Changes

- Updated dependencies [a5bdff2]
  - @osdk/api@2.95.0

## 2.94.0

### Patch Changes

- @osdk/api@2.94.0

## 2.93.0

### Patch Changes

- @osdk/api@2.93.0

## 2.92.0

### Patch Changes

- Updated dependencies [749af7f]
  - @osdk/api@2.92.0

## 2.91.0

### Patch Changes

- @osdk/api@2.91.0

## 2.90.0

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0

## 2.89.0

### Patch Changes

- @osdk/api@2.89.0

## 2.88.0

### Patch Changes

- Updated dependencies [eb1fc8f]
  - @osdk/api@2.88.0

## 2.87.0

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [8300415]
  - @osdk/api@2.87.0

## 2.86.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [f7333d4]
  - @osdk/api@2.86.0

## 2.85.0

### Minor Changes

- a0c6e14: New TimeSeriesReference action parameter

### Patch Changes

- Updated dependencies [a0c6e14]
  - @osdk/api@2.85.0

## 2.84.0

### Patch Changes

- @osdk/api@2.84.0

## 2.83.0

### Patch Changes

- @osdk/api@2.83.0

## 2.82.0

### Minor Changes

- 9f97981: Support decimal and decimal list action parameters in generated SDKs and serialize numeric decimal action arguments as strings.

### Patch Changes

- Updated dependencies [9f97981]
  - @osdk/api@2.82.0

## 2.81.0

### Patch Changes

- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
  - @osdk/api@2.81.0

## 2.80.0

### Patch Changes

- @osdk/api@2.80.0

## 2.79.0

### Patch Changes

- Updated dependencies [86c708b]
  - @osdk/api@2.79.0

## 2.78.0

### Patch Changes

- @osdk/api@2.78.0

## 2.77.0

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
  - @osdk/api@2.77.0

## 2.76.0

### Patch Changes

- @osdk/api@2.76.0

## 2.75.0

### Patch Changes

- @osdk/api@2.75.0

## 2.74.0

### Patch Changes

- @osdk/api@2.74.0

## 2.73.0

### Patch Changes

- @osdk/api@2.73.0

## 2.72.0

### Patch Changes

- @osdk/api@2.72.0

## 2.71.0

### Minor Changes

- ae55749: Preserve struct main-value metadata for array properties

### Patch Changes

- @osdk/api@2.71.0

## 2.70.0

### Patch Changes

- @osdk/api@2.70.0

## 2.69.0

### Patch Changes

- @osdk/api@2.69.0

## 2.68.0

### Patch Changes

- @osdk/api@2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [488376f]
  - @osdk/api@2.67.0

## 2.66.0

### Patch Changes

- @osdk/api@2.66.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [e3a381d]
  - @osdk/api@2.65.0

## 2.64.0

### Patch Changes

- @osdk/api@2.64.0

## 2.63.0

### Patch Changes

- Updated dependencies [08ba782]
  - @osdk/api@2.63.0

## 2.62.0

### Patch Changes

- @osdk/api@2.62.0

## 2.61.0

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
  - @osdk/api@2.61.0

## 2.60.0

### Minor Changes

- e879ad7: Bump platform SDKs and add loadOntologyDefinedDerivedProperties flag, which defaults to true
- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
  - @osdk/api@2.60.0

## 2.59.0

### Patch Changes

- Updated dependencies [4ae6d8b]
- Updated dependencies [1aff7f4]
  - @osdk/api@2.59.0

## 2.58.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

### Patch Changes

- @osdk/api@2.58.0

## 2.57.0

### Patch Changes

- @osdk/api@2.57.0

## 2.56.0

### Patch Changes

- Updated dependencies [342c492]
  - @osdk/api@2.56.0

## 2.55.0

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0

## 2.54.0

### Patch Changes

- @osdk/api@2.54.0

## 2.53.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- @osdk/api@2.53.0

## 2.52.0

### Minor Changes

- 9d0b21e: Surface action parameter displayName in metadata and use it for ActionForm field labels

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0

## 2.51.0

### Patch Changes

- Updated dependencies [b99b0bb]
  - @osdk/api@2.51.0

## 2.50.0

### Patch Changes

- @osdk/api@2.50.0

## 2.49.0

### Patch Changes

- @osdk/api@2.49.0

## 2.48.0

### Patch Changes

- @osdk/api@2.48.0

## 2.47.0

### Patch Changes

- @osdk/api@2.47.0

## 2.46.0

### Patch Changes

- @osdk/api@2.46.0

## 2.45.0

### Patch Changes

- Updated dependencies [db2bfa2]
  - @osdk/api@2.45.0

## 2.44.0

### Patch Changes

- Updated dependencies [1b33456]
  - @osdk/api@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [566ecd3]
  - @osdk/api@2.43.0

## 2.42.0

### Patch Changes

- Updated dependencies [830d791]
  - @osdk/api@2.42.0

## 2.41.0

### Minor Changes

- 15a35f2: Add CipherText support for codegen and implement decryption interface

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0

## 2.40.0

### Minor Changes

- 3e915ee: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [3e915ee]
  - @osdk/api@2.40.0

## 2.39.0

### Patch Changes

- @osdk/api@2.39.0

## 2.38.0

### Patch Changes

- @osdk/api@2.38.0

## 2.37.0

### Patch Changes

- @osdk/api@2.37.0

## 2.36.0

### Patch Changes

- @osdk/api@2.36.0

## 2.35.0

### Patch Changes

- @osdk/api@2.35.0

## 2.34.0

### Minor Changes

- db028a0: Add optional struct param support for actions.

### Patch Changes

- Updated dependencies [db028a0]
- Updated dependencies [ab19740]
  - @osdk/api@2.34.0

## 2.33.0

### Patch Changes

- @osdk/api@2.33.0

## 2.32.0

### Patch Changes

- Updated dependencies [06adca1]
  - @osdk/api@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0

## 2.30.0

### Patch Changes

- @osdk/api@2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0

## 2.28.0

### Patch Changes

- @osdk/api@2.28.0

## 2.27.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

### Patch Changes

- @osdk/api@2.27.0

## 2.26.0

### Patch Changes

- @osdk/api@2.26.0

## 2.25.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.
- bd90dba: Add end-to-end support for `scenarioReference` action parameters:
  - `@osdk/api` adds `"scenarioReference"` to `ActionMetadata.DataType.BaseActionParameterTypes` and a matching `scenarioReference: ScenarioClient` entry in `DataValueClientToWire` (structurally typed as `{ getScenarioReference(): { scenarioRid } }` to avoid a circular dep on `@osdk/client`).
  - `@osdk/generator-converters` maps the wire `scenarioReference` variant into the primitive type.
  - Generated SDKs now emit `ActionParam.PrimitiveType<"scenarioReference">` (resolves to `ScenarioClient`) for scenarioReference parameters, instead of throwing at SDK build time.
  - `@osdk/client`'s `toDataValue` accepts a `ScenarioClient` and serializes it to the rid string the platform expects.
  - `@osdk/react-components`'s ActionForm renders scenarioReference parameters as `UNSUPPORTED` for now.

  Enables `client(ScenarioMerge).applyAction({ scenario })` end-to-end in generated SDKs.

### Patch Changes

- Updated dependencies [bd90dba]
  - @osdk/api@2.25.0

## 2.24.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [a492285]
  - @osdk/api@2.24.0

## 2.23.0

### Minor Changes

- 9fb5afb: Emit structured `service.1` JSON logs to stdout for log forwarders, with timing for ontology metadata loading and OSDK package generation phases. Reads `JOB_ID` and `TRACE_ID` from env and threads them into every record's params for cross-process correlation. The previous human-readable console output (via consola) has been removed; the CLI now exits with a non-zero status code on failure.

### Patch Changes

- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/api@2.23.0

## 2.22.0

### Patch Changes

- @osdk/api@2.22.0

## 2.21.0

### Minor Changes

- 1a07c91: Clean up unstable interface code: remove the `$__UNSTABLE_useOldInterfaceApis` fetch option and its old `OntologyInterfaces.search`-based code path, consolidate `convertWireToOsdkObjects` / `convertWireToOsdkObjects2` into a single factory backed by `loadMultipleObjectTypes`, and rename `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectDefinition` / `__UNSTABLE_wireInterfaceTypeV2ToSdkObjectConst` (the latter is generator-internal). The unused `v2` parameter on `wireInterfaceTypeV2ToSdkObjectDefinition` is also removed.

### Patch Changes

- Updated dependencies [1a07c91]
  - @osdk/api@2.21.0

## 2.20.0

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0

## 2.19.0

### Minor Changes

- 02c796c: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [d962309]
  - @osdk/api@2.19.0

## 2.18.0

### Patch Changes

- @osdk/api@2.18.0

## 2.17.0

### Patch Changes

- Updated dependencies [147166c]
  - @osdk/api@2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0

## 2.15.0

### Patch Changes

- @osdk/api@2.15.0

## 2.14.0

### Patch Changes

- Updated dependencies [20e9678]
  - @osdk/api@2.14.0

## 2.13.0

### Patch Changes

- @osdk/api@2.13.0

## 2.12.0

### Patch Changes

- Updated dependencies [91f34a9]
  - @osdk/api@2.12.0

## 2.11.0

### Patch Changes

- @osdk/api@2.11.0

## 2.10.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/api@2.10.0

## 2.9.0

### Minor Changes

- cbc8e9c: Add recursive query support
- 9171453: Alphabetize code generation for sdk.

### Patch Changes

- Updated dependencies [cbc8e9c]
- Updated dependencies [e8d14a0]
- Updated dependencies [2394ca7]
  - @osdk/api@2.9.0

## 2.8.0

### Minor Changes

- 322c5bc: Simulated release
- abb0e0f: Bump Platform SDK dependencies
- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform
- 35f2f1a: Add Media inputs/outputs for Queries
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type
- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [4bb9769]
- Updated dependencies [f294f5a]
- Updated dependencies [0df859a]
- Updated dependencies [d284bf2]
- Updated dependencies [4ef6adc]
- Updated dependencies [60b5ffb]
- Updated dependencies [8c30908]
- Updated dependencies [4a856cb]
- Updated dependencies [b68cebd]
- Updated dependencies [35f2f1a]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0

## 2.8.0-beta.32

### Minor Changes

- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- @osdk/api@2.8.0-beta.32

## 2.8.0-beta.31

### Patch Changes

- @osdk/api@2.8.0-beta.31

## 2.8.0-beta.30

### Patch Changes

- Updated dependencies [4ef6adc]
  - @osdk/api@2.8.0-beta.30

## 2.8.0-beta.29

### Patch Changes

- Updated dependencies [4a856cb]
  - @osdk/api@2.8.0-beta.29

## 2.8.0-beta.28

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
  - @osdk/api@2.8.0-beta.28

## 2.8.0-beta.27

### Patch Changes

- @osdk/api@2.8.0-beta.27

## 2.8.0-beta.26

### Minor Changes

- 60b5ffb: Add `platformApiName` field to actions to preserve the original API name used by the Foundry platform

### Patch Changes

- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0-beta.26

## 2.8.0-beta.25

### Patch Changes

- Updated dependencies [0df859a]
  - @osdk/api@2.8.0-beta.25

## 2.8.0-beta.24

### Patch Changes

- @osdk/api@2.8.0-beta.24

## 2.8.0-beta.23

### Patch Changes

- Updated dependencies [4bb9769]
  - @osdk/api@2.8.0-beta.23

## 2.8.0-beta.22

### Patch Changes

- @osdk/api@2.8.0-beta.22

## 2.8.0-beta.21

### Patch Changes

- @osdk/api@2.8.0-beta.21

## 2.8.0-beta.20

### Patch Changes

- @osdk/api@2.8.0-beta.20

## 2.8.0-beta.19

### Patch Changes

- @osdk/api@2.8.0-beta.19

## 2.8.0-beta.18

### Patch Changes

- @osdk/api@2.8.0-beta.18

## 2.8.0-beta.17

### Patch Changes

- Updated dependencies [8c30908]
  - @osdk/api@2.8.0-beta.17

## 2.8.0-beta.16

### Patch Changes

- @osdk/api@2.8.0-beta.16

## 2.8.0-beta.15

### Patch Changes

- @osdk/api@2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/api@2.8.0-beta.14

## 2.8.0-beta.13

### Minor Changes

- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- @osdk/api@2.8.0-beta.13

## 2.8.0-beta.12

### Patch Changes

- @osdk/api@2.8.0-beta.12

## 2.8.0-beta.11

### Patch Changes

- @osdk/api@2.8.0-beta.11

## 2.8.0-beta.10

### Patch Changes

- @osdk/api@2.8.0-beta.10

## 2.8.0-beta.9

### Minor Changes

- abb0e0f: Bump Platform SDK dependencies

### Patch Changes

- @osdk/api@2.8.0-beta.9

## 2.8.0-beta.8

### Patch Changes

- @osdk/api@2.8.0-beta.8

## 2.8.0-beta.7

### Patch Changes

- @osdk/api@2.8.0-beta.7

## 2.8.0-beta.6

### Patch Changes

- @osdk/api@2.8.0-beta.6

## 2.8.0-beta.5

### Patch Changes

- @osdk/api@2.8.0-beta.5

## 2.8.0-beta.4

### Patch Changes

- @osdk/api@2.8.0-beta.4

## 2.8.0-beta.3

### Patch Changes

- @osdk/api@2.8.0-beta.3

## 2.8.0-beta.2

### Patch Changes

- @osdk/api@2.8.0-beta.2

## 2.7.0-beta.14

### Patch Changes

- @osdk/api@2.7.0-beta.14

## 2.7.0-beta.13

### Patch Changes

- Updated dependencies [fb83808]
  - @osdk/api@2.7.0-beta.13

## 2.7.0-beta.12

### Patch Changes

- Updated dependencies [bb9d25c]
  - @osdk/api@2.7.0-beta.12

## 2.7.0-beta.11

### Patch Changes

- Updated dependencies [d5cfc38]
  - @osdk/api@2.7.0-beta.11

## 2.7.0-beta.10

### Patch Changes

- Updated dependencies [db44f6b]
- Updated dependencies [24a1e29]
  - @osdk/api@2.7.0-beta.10

## 2.7.0-beta.9

### Patch Changes

- @osdk/api@2.7.0-beta.9

## 2.7.0-beta.8

### Patch Changes

- @osdk/api@2.7.0-beta.8

## 2.7.0-beta.7

### Patch Changes

- @osdk/api@2.7.0-beta.7

## 2.7.0-beta.6

### Patch Changes

- Updated dependencies [c9ca08d]
  - @osdk/api@2.7.0-beta.6

## 2.7.0-beta.5

### Minor Changes

- dc33f68: Add Transaction ID to Queries

### Patch Changes

- @osdk/api@2.7.0-beta.5

## 2.7.0-beta.4

### Patch Changes

- Updated dependencies [1e3c147]
  - @osdk/api@2.7.0-beta.4

## 2.7.0-beta.3

### Minor Changes

- f0a57a5: Use new interface property fields to include interface property types in codegen

### Patch Changes

- Updated dependencies [448763f]
  - @osdk/api@2.7.0-beta.3

## 2.7.0-beta.2

### Patch Changes

- @osdk/api@2.7.0-beta.2

## 2.6.0-beta.13

### Minor Changes

- 84f0eef: Bumping OSDK apis
- 486ef7e: Deprecate multiplicity in query params/outputs

### Patch Changes

- Updated dependencies [486ef7e]
- Updated dependencies [ea077c6]
  - @osdk/api@2.6.0-beta.13

## 2.6.0-beta.12

### Patch Changes

- @osdk/api@2.6.0-beta.12

## 2.6.0-beta.11

### Patch Changes

- @osdk/api@2.6.0-beta.11

## 2.6.0-beta.10

### Minor Changes

- 3fbb596: Pipe through transactionId to endpoints that load data via object sets

### Patch Changes

- @osdk/api@2.6.0-beta.10

## 2.6.0-beta.9

### Patch Changes

- Updated dependencies [b307201]
  - @osdk/api@2.6.0-beta.9

## 2.6.0-beta.8

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.

### Patch Changes

- Updated dependencies [a1ffb20]
- Updated dependencies [e62c692]
  - @osdk/api@2.6.0-beta.8

## 2.6.0-beta.7

### Patch Changes

- @osdk/api@2.6.0-beta.7

## 2.6.0-beta.6

### Minor Changes

- b959085: Fix nested array query param type handling

### Patch Changes

- Updated dependencies [b959085]
  - @osdk/api@2.6.0-beta.6

## 2.6.0-beta.5

### Patch Changes

- Updated dependencies [2556c64]
  - @osdk/api@2.6.0-beta.5

## 2.6.0-beta.4

### Patch Changes

- Updated dependencies [e7bf02a]
  - @osdk/api@2.6.0-beta.4

## 2.6.0-beta.3

### Patch Changes

- @osdk/api@2.6.0-beta.3

## 2.6.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata

### Patch Changes

- Updated dependencies [84e61fc]
- Updated dependencies [c4f8529]
- Updated dependencies [f7ae38a]
  - @osdk/api@2.6.0-beta.2

## 2.5.0-beta.15

### Patch Changes

- @osdk/api@2.5.0-beta.15

## 2.5.2

### Patch Changes

- @osdk/api@2.5.2

## 2.5.1

### Patch Changes

- 099b4d8: Fix nested array query param type handling
- Updated dependencies [099b4d8]
  - @osdk/api@2.5.1

## 2.5.0

### Patch Changes

- 322c5bc: Simulated release
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- 7bdac45: Update Platform SDK dependency
- a96d89e: Update Platform SDK dependencies
- 7bdac45: Support value type enum generation for strings and booleans
- cbcf2ad: Add branching support
- Updated dependencies [322c5bc]
- Updated dependencies [7160276]
- Updated dependencies [7bdac45]
- Updated dependencies [37eb75b]
- Updated dependencies [7b97128]
- Updated dependencies [76905f5]
- Updated dependencies [20962bc]
- Updated dependencies [052a96b]
- Updated dependencies [ca1fabe]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0

## 2.5.0-rc.15

### Patch Changes

- Updated dependencies [37eb75b]
  - @osdk/api@2.5.0-rc.15

## 2.5.0-beta.14

### Patch Changes

- Updated dependencies [b7edfb5]
  - @osdk/api@2.5.0-beta.14

## 2.5.0-beta.13

### Patch Changes

- @osdk/api@2.5.0-beta.13

## 2.5.0-beta.12

### Patch Changes

- @osdk/api@2.5.0-beta.12

## 2.5.0-beta.11

### Patch Changes

- Updated dependencies [7b97128]
  - @osdk/api@2.5.0-beta.11

## 2.5.0-beta.10

### Patch Changes

- @osdk/api@2.5.0-beta.10

## 2.5.0-beta.9

### Patch Changes

- @osdk/api@2.5.0-beta.9

## 2.5.0-beta.8

### Patch Changes

- Updated dependencies [ca1fabe]
  - @osdk/api@2.5.0-beta.8

## 2.5.0-beta.7

### Patch Changes

- @osdk/api@2.5.0-beta.7

## 2.5.0-beta.6

### Minor Changes

- cbcf2ad: Add branching support

### Patch Changes

- @osdk/api@2.5.0-beta.6

## 2.5.0-beta.5

### Patch Changes

- Updated dependencies [052a96b]
  - @osdk/api@2.5.0-beta.5

## 2.5.0-beta.4

### Minor Changes

- a00d2ed: Update Platform SDK dependencies
- a96d89e: Update Platform SDK dependencies

### Patch Changes

- @osdk/api@2.5.0-beta.4

## 2.5.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency
- 7bdac45: Support value type enum generation for strings and booleans

### Patch Changes

- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0-beta.3

## 2.5.0-beta.2

### Minor Changes

- 7cdab1d: Update platform sdk dependencies

### Patch Changes

- Updated dependencies [7160276]
- Updated dependencies [76905f5]
  - @osdk/api@2.5.0-beta.2

## 2.4.0-beta.17

### Patch Changes

- @osdk/api@2.4.0-beta.17

## 2.4.0-beta.16

### Patch Changes

- @osdk/api@2.4.0-beta.16

## 2.4.0-beta.15

### Patch Changes

- @osdk/api@2.4.0-beta.15

## 2.4.0-beta.14

### Patch Changes

- @osdk/api@2.4.0-beta.14

## 2.4.0-beta.13

### Minor Changes

- 4bc848b: Add interface link support.

### Patch Changes

- Updated dependencies [4bc848b]
  - @osdk/api@2.4.0-beta.13

## 2.4.0-beta.12

### Patch Changes

- @osdk/api@2.4.0-beta.12

## 2.4.0-beta.11

### Minor Changes

- f277b30: Ensure stable ordering of arrays in code generation for object types and interface types. Sort `implements`, `implementedBy` and `linkTypes` arrays alphabetically for consistent output.

### Patch Changes

- @osdk/api@2.4.0-beta.11

## 2.4.0-beta.10

### Patch Changes

- @osdk/api@2.4.0-beta.10

## 2.4.0-beta.9

### Patch Changes

- Updated dependencies [9101bad]
  - @osdk/api@2.4.0-beta.9

## 2.4.0-beta.8

### Patch Changes

- Updated dependencies [9f4fe9e]
  - @osdk/api@2.4.0-beta.8

## 2.4.0-beta.7

### Patch Changes

- @osdk/api@2.4.0-beta.7

## 2.4.0-beta.6

### Patch Changes

- @osdk/api@2.4.0-beta.6

## 2.4.0-beta.5

### Patch Changes

- @osdk/api@2.4.0-beta.5

## 2.4.0-beta.4

### Patch Changes

- @osdk/api@2.4.0-beta.4

## 2.4.0-beta.3

### Patch Changes

- @osdk/api@2.4.0-beta.3

## 2.4.0-beta.2

### Minor Changes

- 8c95154: Add nearestNeighbor support

### Patch Changes

- Updated dependencies [29d2ada]
- Updated dependencies [8c95154]
- Updated dependencies [c32dcf2]
  - @osdk/api@2.4.0-beta.2

## 2.3.0-beta.10

### Patch Changes

- @osdk/api@2.3.0-beta.10

## 2.3.0-beta.9

### Patch Changes

- @osdk/api@2.3.0-beta.9

## 2.3.0-beta.8

### Patch Changes

- Updated dependencies [12d599f]
  - @osdk/api@2.3.0-beta.8

## 2.3.0-beta.7

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [f8db93d]
  - @osdk/api@2.3.0-beta.7

## 2.3.0-beta.6

### Patch Changes

- @osdk/api@2.3.0-beta.6

## 2.3.0-beta.5

### Patch Changes

- Updated dependencies [e8c4aed]
  - @osdk/api@2.3.0-beta.5

## 2.3.0-beta.4

### Minor Changes

- ef46ed6: Add protection for dropping unsupported enums instead of throwing"

### Patch Changes

- Updated dependencies [43c5547]
- Updated dependencies [ef46ed6]
- Updated dependencies [3b5ccaa]
  - @osdk/api@2.3.0-beta.4

## 2.3.0-beta.3

### Patch Changes

- @osdk/api@2.3.0-beta.3

## 2.3.0-beta.2

### Patch Changes

- @osdk/api@2.3.0-beta.2

## 2.2.0

### Patch Changes

- 322c5bc: Simulated release
- b68adea: Add support for inherited interfaces.
- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- abe4897: Removes support for boolean primary keys
- 63b2e63: Update Platform SDK Dependencies
- 7416ce4: Update Platform SDK Dependencies
- 889e84b: Release
- 791e655: Add support for geoshape and geohash action parameters.
- 317b555: Release
- 63b2e63: Supports generating queries for entrySet function types
- 3d0ab11: Add protection for dropping unsupported enums instead of throwing"
- Updated dependencies [322c5bc]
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

## 2.2.0-beta.23

### Patch Changes

- Updated dependencies [4183a55]
  - @osdk/api@2.2.0-beta.23

## 2.2.0-beta.22

### Minor Changes

- 18ba34f: Adds the ability to generate and execute functions at pinned versions

### Patch Changes

- Updated dependencies [18ba34f]
  - @osdk/api@2.2.0-beta.22

## 2.2.0-beta.21

### Minor Changes

- 317b555: Release

### Patch Changes

- Updated dependencies [317b555]
  - @osdk/api@2.2.0-beta.21

## 2.2.0-beta.20

### Minor Changes

- 889e84b: Release

### Patch Changes

- Updated dependencies [889e84b]
  - @osdk/api@2.2.0-beta.20

## 2.2.0-beta.19

### Patch Changes

- @osdk/api@2.2.0-beta.19

## 2.2.0-beta.18

### Patch Changes

- Updated dependencies [56aa502]
  - @osdk/api@2.2.0-beta.18

## 2.2.0-beta.17

### Minor Changes

- abe4897: Removes support for boolean primary keys
- 791e655: Add support for geoshape and geohash action parameters.

### Patch Changes

- Updated dependencies [c6bee50]
- Updated dependencies [abe4897]
- Updated dependencies [70b4464]
- Updated dependencies [791e655]
  - @osdk/api@2.2.0-beta.17

## 2.2.0-beta.16

### Patch Changes

- @osdk/api@2.2.0-beta.16

## 2.2.0-beta.15

### Patch Changes

- Updated dependencies [ed69666]
  - @osdk/api@2.2.0-beta.15

## 2.2.0-beta.14

### Patch Changes

- Updated dependencies [6abf078]
  - @osdk/api@2.2.0-beta.14

## 2.2.0-beta.13

### Patch Changes

- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
  - @osdk/api@2.2.0-beta.13

## 2.2.0-beta.12

### Patch Changes

- @osdk/api@2.2.0-beta.12

## 2.2.0-beta.11

### Patch Changes

- Updated dependencies [7170fd1]
  - @osdk/api@2.2.0-beta.11

## 2.2.0-beta.10

### Patch Changes

- Updated dependencies [23ea0e4]
- Updated dependencies [46cede4]
  - @osdk/api@2.2.0-beta.10

## 2.2.0-beta.9

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
  - @osdk/api@2.2.0-beta.9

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

## 2.2.0-beta.7

### Minor Changes

- 7416ce4: Update Platform SDK Dependencies

### Patch Changes

- Updated dependencies [7416ce4]
- Updated dependencies [7416ce4]
- Updated dependencies [805df40]
  - @osdk/api@2.2.0-beta.7

## 2.2.0-beta.6

### Minor Changes

- b68adea: Add support for inherited interfaces.

### Patch Changes

- Updated dependencies [cddfbf9]
- Updated dependencies [a6e5f89]
  - @osdk/api@2.2.0-beta.6

## 2.2.0-beta.5

### Patch Changes

- @osdk/api@2.2.0-beta.5

## 2.2.0-beta.4

### Patch Changes

- @osdk/api@2.2.0-beta.4

## 2.2.0-beta.3

### Patch Changes

- Updated dependencies [761e69d]
  - @osdk/api@2.2.0-beta.3

## 2.2.0-beta.2

### Patch Changes

- Updated dependencies [fccd9ac]
  - @osdk/api@2.2.0-beta.2

## 2.1.0

### Minor Changes

- 966d408: Rename type for base action parameter types.
- d794c19: Adding support for struct action params.
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 9c4efe6: Support uploading media parameters through actions
- 0a7c747: Add support for timeseries sensors.
- f0b519d: Upgrade to vitest 3 and vite 6
- 1812118: Add geotime support for OSDK.
- bc1761c: Update platform API dependencies.
- c80ca45: Add ability to create interfaces through actions now.
- bb8b219: Use new external packages instead of the internal ones.
- 44e62f6: Updating fetch for auth and other packages.
- 03f95eb: Add support for interface params in actions.
- 91cfa3a: Fixing url parsing for client.
- 9d35a1f: Remove unused imports
- c691c8b: Package now has experimental support for commonjs
- c9da74c: Improves code quality by fixing linting errors
- 62c1d63: Add support for reading media reference property in OSDK.
- 1591f04: Rename base property types.
- abfe4b3: Add support for reading struct properties.
- 81b2fb2: Remove duplicate types in case statement.
- ecd4aee: Fixing use of logging from client for unknown property types.
- ee6224b: Explicitly type aggregation types in queries.
- 7d777eb: Improves error message for unsupported query types
- c682504: Locks dependency version of 3 internal libraries
- 9018dc2: Updating platform api dependencies.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
- bf0e3b4: Ignore unknown property types.
- 09eaf24: Update to latest platform sdks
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
- Updated dependencies [3ea2e79]
- Updated dependencies [1812118]
- Updated dependencies [bc1761c]
- Updated dependencies [656f975]
- Updated dependencies [f1145ff]
- Updated dependencies [f446d0c]
- Updated dependencies [c80ca45]
- Updated dependencies [bb8b219]
- Updated dependencies [03f95eb]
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
- Updated dependencies [62c1d63]
- Updated dependencies [3c9ac22]
- Updated dependencies [1591f04]
- Updated dependencies [03e1941]
- Updated dependencies [abfe4b3]
- Updated dependencies [b79becf]
- Updated dependencies [27866a8]
- Updated dependencies [e5fe7c0]
- Updated dependencies [1b2e8c9]
- Updated dependencies [9f3807c]
- Updated dependencies [0c56d21]
- Updated dependencies [e548b9b]
- Updated dependencies [ee6224b]
- Updated dependencies [1dc0228]
- Updated dependencies [6c60414]
- Updated dependencies [5fe2c8d]
- Updated dependencies [d3b3f35]
- Updated dependencies [785f663]
- Updated dependencies [6b6c8a1]
- Updated dependencies [c537e2d]
- Updated dependencies [73fa373]
- Updated dependencies [8e6a5f4]
- Updated dependencies [2d5e648]
- Updated dependencies [31e7d70]
- Updated dependencies [f19da8e]
  - @osdk/api@2.1.0

## 2.1.0-beta.31

### Minor Changes

- bb8b219: Use new external packages instead of the internal ones.
- 81b2fb2: Remove duplicate types in case statement.
- ecd4aee: Fixing use of logging from client for unknown property types.
- ee6224b: Explicitly type aggregation types in queries.

### Patch Changes

- Updated dependencies [bb8b219]
- Updated dependencies [ee6224b]
- Updated dependencies [5fe2c8d]
  - @osdk/api@2.1.0-beta.31

## 2.1.0-beta.30

### Minor Changes

- 966d408: Rename type for base action parameter types.
- 1591f04: Rename base property types.

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [f03e39f]
- Updated dependencies [1591f04]
- Updated dependencies [785f663]
- Updated dependencies [2d5e648]
  - @osdk/api@2.1.0-beta.30

## 2.1.0-beta.29

### Patch Changes

- Updated dependencies [f1145ff]
  - @osdk/api@2.1.0-beta.29

## 2.1.0-beta.28

### Patch Changes

- Updated dependencies [f446d0c]
  - @osdk/api@2.1.0-beta.28

## 2.1.0-beta.27

### Patch Changes

- @osdk/api@2.1.0-beta.27

## 2.1.0-beta.26

### Minor Changes

- 9c4efe6: Support uploading media parameters through actions
- 44e62f6: Updating fetch for auth and other packages.

### Patch Changes

- Updated dependencies [7865cb6]
- Updated dependencies [9c4efe6]
- Updated dependencies [f19da8e]
  - @osdk/api@2.1.0-beta.26

## 2.1.0-beta.25

### Minor Changes

- c80ca45: Add ability to create interfaces through actions now.

### Patch Changes

- Updated dependencies [c80ca45]
  - @osdk/api@2.1.0-beta.25

## 2.1.0-beta.24

### Minor Changes

- 03f95eb: Add support for interface params in actions.
- c691c8b: Package now has experimental support for commonjs

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/api@2.1.0-beta.24

## 2.1.0-beta.23

### Minor Changes

- d794c19: Adding support for struct action params.
- f0b519d: Upgrade to vitest 3 and vite 6
- 62c1d63: Add support for reading media reference property in OSDK.
- d665147: Update platform sdk deps

### Patch Changes

- Updated dependencies [d794c19]
- Updated dependencies [62c1d63]
  - @osdk/api@2.1.0-beta.23

## 2.1.0-beta.22

### Minor Changes

- c9da74c: Improves code quality by fixing linting errors

### Patch Changes

- Updated dependencies [73fa373]
  - @osdk/api@2.1.0-beta.22

## 2.1.0-beta.21

### Patch Changes

- Updated dependencies [3ea2e79]
- Updated dependencies [656f975]
- Updated dependencies [f34b3d4]
  - @osdk/api@2.1.0-beta.21

## 2.1.0-beta.20

### Minor Changes

- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.
- bf0e3b4: Ignore unknown property types.

### Patch Changes

- Updated dependencies [9d35a1f]
- Updated dependencies [abfe4b3]
- Updated dependencies [c537e2d]
  - @osdk/api@2.1.0-beta.20

## 2.1.0-beta.19

### Patch Changes

- Updated dependencies [cddc196]
  - @osdk/api@2.1.0-beta.19

## 2.1.0-beta.18

### Patch Changes

- @osdk/api@2.1.0-beta.18

## 2.1.0-beta.17

### Patch Changes

- @osdk/api@2.1.0-beta.17

## 2.1.0-beta.16

### Patch Changes

- Updated dependencies [e5fe7c0]
  - @osdk/api@2.1.0-beta.16

## 2.1.0-beta.15

### Patch Changes

- @osdk/api@2.1.0-beta.15

## 2.1.0-beta.14

### Minor Changes

- 0a7c747: Add support for timeseries sensors.
- 91cfa3a: Fixing url parsing for client.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response

### Patch Changes

- Updated dependencies [0c56d21]
- Updated dependencies [6b6c8a1]
  - @osdk/api@2.1.0-beta.14

## 2.1.0-beta.13

### Patch Changes

- @osdk/api@2.1.0-beta.13

## 2.1.0-beta.12

### Patch Changes

- @osdk/api@2.1.0-beta.12

## 2.1.0-beta.11

### Minor Changes

- bc1761c: Update platform API dependencies.

### Patch Changes

- Updated dependencies [bc1761c]
- Updated dependencies [9298f75]
  - @osdk/api@2.1.0-beta.11

## 2.1.0-beta.10

### Patch Changes

- Updated dependencies [11a05cc]
- Updated dependencies [11088aa]
  - @osdk/api@2.1.0-beta.10

## 2.1.0-beta.9

### Patch Changes

- Updated dependencies [acbfab9]
  - @osdk/api@2.1.0-beta.9

## 2.1.0-beta.8

### Patch Changes

- Updated dependencies [9f3807c]
  - @osdk/api@2.1.0-beta.8

## 2.1.0-beta.7

### Minor Changes

- 9018dc2: Updating platform api dependencies.

### Patch Changes

- Updated dependencies [27866a8]
- Updated dependencies [31e7d70]
  - @osdk/api@2.1.0-beta.7

## 2.1.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.

### Patch Changes

- Updated dependencies [25fd9f0]
- Updated dependencies [1a89f23]
- Updated dependencies [1b2e8c9]
  - @osdk/api@2.1.0-beta.6

## 2.1.0-beta.5

### Patch Changes

- @osdk/api@2.1.0-beta.5

## 2.1.0-beta.4

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [1dc0228]
- Updated dependencies [d3b3f35]
  - @osdk/api@2.1.0-beta.4

## 2.1.0-beta.3

### Minor Changes

- 09eaf24: Update to latest platform sdks

### Patch Changes

- Updated dependencies [05febf4]
- Updated dependencies [b79becf]
  - @osdk/api@2.1.0-beta.3

## 2.1.0-beta.2

### Minor Changes

- 7d777eb: Improves error message for unsupported query types

### Patch Changes

- @osdk/api@2.1.0-beta.2

## 2.1.0-beta.1

### Minor Changes

- 1812118: Add geotime support for OSDK.

### Patch Changes

- Updated dependencies [1812118]
- Updated dependencies [72c1905]
- Updated dependencies [6c60414]
- Updated dependencies [8e6a5f4]
  - @osdk/api@2.1.0-beta.1

## 2.1.0-beta.0

### Minor Changes

- c682504: Locks dependency version of 3 internal libraries

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [03e1941]
- Updated dependencies [e548b9b]
  - @osdk/api@2.1.0-beta.0

## 2.0.0

### Major Changes

- 1252d94: ESM Only
- 56df85a: We now generate minimal object and interface types

### Minor Changes

- dc25fb4: Code generation now uses MinQueryDef
- dc25fb4: Improve query generics
- dc25fb4: Further simplify types
- dc25fb4: Renamed definition types to metadata
- dc25fb4: Modified return type of fetchMetadata to return Object/Interface Definitions
- dc25fb4: Expose parameters on action metadata
- dc25fb4: Simplified types
- dc25fb4: Updates return types of fetchMetadata to be Action and Query Definitions
- d4d6605: Audited and cleaned up deps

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
  - @osdk/api@2.0.0

## 2.0.0-beta.16

### Minor Changes

- dc25fb4: Improve query generics
- dc25fb4: Further simplify types

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
  - @osdk/api@2.0.0-beta.16
  - @osdk/internal.foundry.core@0.2.0-beta.10

## 2.0.0-beta.15

### Minor Changes

- dc25fb4: Simplified types

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@2.0.0-beta.15

## 2.0.0-beta.14

### Minor Changes

- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [5d6d5ab]
- Updated dependencies [a2c7b37]
- Updated dependencies [fe9547e]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
  - @osdk/internal.foundry.core@0.2.0-beta.9
  - @osdk/api@2.0.0-beta.14

## 2.0.0-beta.13

### Minor Changes

- 1488144: Renamed definition types to metadata
- c28792e: Modified return type of fetchMetadata to return Object/Interface Definitions
- 26ee3bd: Updates return types of fetchMetadata to be Action and Query Definitions

### Patch Changes

- Updated dependencies [1488144]
- Updated dependencies [c28792e]
- Updated dependencies [26ee3bd]
- Updated dependencies [6ab5d2e]
  - @osdk/api@2.0.0-beta.13

## 2.0.0-beta.12

### Minor Changes

- dc25fb4: Expose parameters on action metadata

### Patch Changes

- @osdk/api@2.0.0-beta.12

## 2.0.0-beta.11

### Patch Changes

- @osdk/api@2.0.0-beta.11

## 2.0.0-beta.10

### Major Changes

- 1252d94: ESM Only
- 56df85a: We now generate minimal object and interface types

### Minor Changes

- dc25fb4: Code generation now uses MinQueryDef

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [56df85a]
  - @osdk/api@2.0.0-beta.10

## 2.0.0-beta.9

### Patch Changes

- Updated dependencies [b946e00]
  - @osdk/api@2.0.0-beta.9

## 2.0.0-beta.8

### Patch Changes

- @osdk/api@2.0.0-beta.8

## 2.0.0-beta.7

### Patch Changes

- Updated dependencies [9b0617d]
  - @osdk/api@2.0.0-beta.7

## 2.0.0-beta.6

### Patch Changes

- Updated dependencies [3affe49]
- Updated dependencies [5d6d5ab]
  - @osdk/api@2.0.0-beta.6
  - @osdk/gateway@2.5.0-beta.0

## 0.8.0-beta.1

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@1.10.0-beta.1

## 0.8.0-beta.0

### Patch Changes

- Updated dependencies [7c2db00]
  - @osdk/api@1.10.0-beta.0

## 0.7.0

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret
- d8edf10: Fix primary key types
- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [388dba9]
- Updated dependencies [d8edf10]
- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0
  - @osdk/gateway@2.4.0

## 0.7.0-beta.1

### Minor Changes

- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0-beta.1
  - @osdk/gateway@2.4.0-beta.0

## 0.7.0-beta.0

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret

### Patch Changes

- Updated dependencies [388dba9]
  - @osdk/api@1.9.0-beta.0

## 0.6.0

### Patch Changes

- Updated dependencies [c9f3214]
- Updated dependencies [c9f3214]
  - @osdk/gateway@2.3.0
  - @osdk/api@1.8.0

## 0.5.0

### Patch Changes

- @osdk/api@1.7.0
