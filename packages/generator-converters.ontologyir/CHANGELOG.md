# @osdk/generator-converters.ontologyir

## 2.108.0

### Patch Changes

- @osdk/client.unstable@2.108.0

## 2.107.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- @osdk/client.unstable@2.107.0

## 2.106.0

### Minor Changes

- 8611f87: Fix ontology preview failing to load when an imported object type includes a link also defined locally.
- 9f712db: allow multiple import jsons in generate-sdk

### Patch Changes

- @osdk/client.unstable@2.106.0

## 2.105.0

### Patch Changes

- @osdk/client.unstable@2.105.0

## 2.104.0

### Patch Changes

- @osdk/client.unstable@2.104.0

## 2.103.0

### Patch Changes

- @osdk/client.unstable@2.103.0

## 2.102.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.
- 667e686: Drop imported interface links to types that are neither imported nor defined locally

### Patch Changes

- @osdk/client.unstable@2.102.0

## 2.101.0

### Patch Changes

- Updated dependencies [2f42b53]
  - @osdk/client.unstable@2.101.0

## 2.100.0

### Patch Changes

- @osdk/client.unstable@2.100.0

## 2.99.0

### Minor Changes

- 602f966: Filter out links with missing sides in new ImportsFile format

### Patch Changes

- @osdk/client.unstable@2.99.0

## 2.98.0

### Minor Changes

- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.
- 0bea75d: Support new SuperRepo imports file format

### Patch Changes

- @osdk/client.unstable@2.98.0

## 2.97.0

### Patch Changes

- @osdk/client.unstable@2.97.0

## 2.96.0

### Minor Changes

- fe6f8e1: Convert `decimal`, `decimalList` and `timeSeriesReference` action parameters instead of throwing, and omit geotime series action parameters like the Ontology API does

### Patch Changes

- Updated dependencies [097e7d5]
  - @osdk/client.unstable@2.96.0

## 2.95.0

### Patch Changes

- Updated dependencies [0f1892a]
- Updated dependencies [5c5709f]
  - @osdk/client.unstable@2.95.0

## 2.94.0

### Patch Changes

- @osdk/client.unstable@2.94.0

## 2.93.0

### Minor Changes

- f1d12b0: Add spt mappings for non-interface object props

### Patch Changes

- @osdk/client.unstable@2.93.0

## 2.92.0

### Minor Changes

- 3282ead: Support TSv2 query/FBA source importing for Preview

### Patch Changes

- @osdk/client.unstable@2.92.0

## 2.91.0

### Minor Changes

- 1fd4023: Resolve interface API names for interface fields inside function struct types.
- 406d3b6: Preserve markingType on marking properties when converting to full metadata.
- d13bd9f: Support geo point and geo shape function inputs and outputs during local SDK generation, and use exhaustive discovery type conversion.

### Patch Changes

- @osdk/client.unstable@2.91.0

## 2.90.0

### Patch Changes

- @osdk/client.unstable@2.90.0

## 2.89.0

### Patch Changes

- @osdk/client.unstable@2.89.0

## 2.88.0

### Patch Changes

- @osdk/client.unstable@2.88.0

## 2.87.0

### Patch Changes

- @osdk/client.unstable@2.87.0

## 2.86.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [6b9b2c0]
  - @osdk/client.unstable@2.86.0

## 2.85.0

### Minor Changes

- 8f34b57: Extract action parameter validation logic and ensure it matches Foundry backend logic

### Patch Changes

- Updated dependencies [646d01d]
  - @osdk/client.unstable@2.85.0

## 2.84.0

### Patch Changes

- @osdk/client.unstable@2.84.0

## 2.83.0

### Patch Changes

- Updated dependencies [4c59807]
  - @osdk/client.unstable@2.83.0

## 2.82.0

### Patch Changes

- @osdk/client.unstable@2.82.0

## 2.81.0

### Minor Changes

- f28586c: Remove getOsdkPropertyType duplication
- 8bc6e4a: Preserve vector properties, their dimensions and supported similarity functions when converting ontology metadata for SDK generation.

### Patch Changes

- @osdk/client.unstable@2.81.0

## 2.80.0

### Patch Changes

- Updated dependencies [e9bf2de]
  - @osdk/client.unstable@2.80.0

## 2.79.0

### Patch Changes

- @osdk/client.unstable@2.79.0

## 2.78.0

### Patch Changes

- Updated dependencies [533f264]
  - @osdk/client.unstable@2.78.0

## 2.77.0

### Patch Changes

- @osdk/client.unstable@2.77.0

## 2.76.0

### Minor Changes

- 43dd010: Skip and warn functions are not osdk compatible
- a9fafd0: Fix link attachment for imported objects

### Patch Changes

- Updated dependencies [21a0d8c]
- Updated dependencies [a38af5a]
  - @osdk/client.unstable@2.76.0

## 2.75.0

### Patch Changes

- @osdk/client.unstable@2.75.0

## 2.74.0

### Minor Changes

- aa9fe40: Support intermediary link types

### Patch Changes

- @osdk/client.unstable@2.74.0

## 2.73.0

### Patch Changes

- @osdk/client.unstable@2.73.0

## 2.72.0

### Minor Changes

- 10e859d: Preserve direct interface property implementations and implementing object types when converting ontology block data to full metadata.
- 7cfd651: Preserve value type associations on object, shared, and interface properties in generated SDK metadata.
- 3ebe3d0: Preserve inherited interface implementations when converting ontology block data to full metadata.

### Patch Changes

- @osdk/client.unstable@2.72.0

## 2.71.0

### Patch Changes

- @osdk/client.unstable@2.71.0

## 2.70.0

### Minor Changes

- 9589f03: Read connected value type blocks during SDK generation and preserve their definitions in ontology metadata.
- 27e9994: Preserve ontology block data RIDs when converting it to full metadata

### Patch Changes

- Updated dependencies [e13da8f]
  - @osdk/client.unstable@2.70.0

## 2.69.0

### Patch Changes

- @osdk/client.unstable@2.69.0

## 2.68.0

### Minor Changes

- 8c2c988: Fix TypeScript function discovery for functions that edit imported ontology types.

### Patch Changes

- Updated dependencies [8f47483]
  - @osdk/client.unstable@2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.
- 192d1cb: Add support for more types to function backed actions

### Patch Changes

- Updated dependencies [43bfe44]
- Updated dependencies [488376f]
  - @osdk/client.unstable@2.67.0

## 2.66.0

### Patch Changes

- @osdk/client.unstable@2.66.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- @osdk/client.unstable@2.65.0

## 2.64.0

### Patch Changes

- @osdk/client.unstable@2.64.0

## 2.63.0

### Patch Changes

- @osdk/client.unstable@2.63.0

## 2.62.0

### Patch Changes

- @osdk/client.unstable@2.62.0

## 2.61.0

### Patch Changes

- @osdk/client.unstable@2.61.0

## 2.60.0

### Minor Changes

- e879ad7: Bump platform SDKs and add loadOntologyDefinedDerivedProperties flag, which defaults to true
- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- @osdk/client.unstable@2.60.0

## 2.59.0

### Patch Changes

- @osdk/client.unstable@2.59.0

## 2.58.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

### Patch Changes

- @osdk/client.unstable@2.58.0

## 2.57.0

### Minor Changes

- 8ce066f: Support map, media reference and inline object literal types on TypeScript function signatures
- 3bfccdb: Emit struct field rids as valid five-component resource identifiers with a UUID locator

### Patch Changes

- Updated dependencies [e9d7ffa]
  - @osdk/client.unstable@2.57.0

## 2.56.0

### Patch Changes

- @osdk/client.unstable@2.56.0

## 2.55.0

### Patch Changes

- @osdk/client.unstable@2.55.0

## 2.54.0

### Patch Changes

- @osdk/client.unstable@2.54.0

## 2.53.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- @osdk/client.unstable@2.53.0

## 2.52.0

### Minor Changes

- eab0750: Write extended props to interface full metadata

### Patch Changes

- @osdk/client.unstable@2.52.0

## 2.51.0

### Patch Changes

- @osdk/client.unstable@2.51.0

## 2.50.0

### Minor Changes

- 9d75f4e: Make full metadata rids parsable

### Patch Changes

- @osdk/client.unstable@2.50.0

## 2.49.0

### Patch Changes

- @osdk/client.unstable@2.49.0

## 2.48.0

### Patch Changes

- @osdk/client.unstable@2.48.0

## 2.47.0

### Patch Changes

- @osdk/client.unstable@2.47.0

## 2.46.0

### Patch Changes

- @osdk/client.unstable@2.46.0

## 2.45.0

### Minor Changes

- 93958d7: Support interface link actions in maker-experimental

### Patch Changes

- @osdk/client.unstable@2.45.0

## 2.44.0

### Patch Changes

- Updated dependencies [1b33456]
  - @osdk/client.unstable@2.44.0

## 2.43.0

### Minor Changes

- da96711: Make client and durableContext types run-time injected types

### Patch Changes

- @osdk/client.unstable@2.43.0

## 2.42.0

### Patch Changes

- Updated dependencies [0021ee4]
  - @osdk/client.unstable@2.42.0

## 2.41.0

### Patch Changes

- @osdk/client.unstable@2.41.0

## 2.40.0

### Patch Changes

- @osdk/client.unstable@2.40.0

## 2.39.0

### Patch Changes

- Updated dependencies [397ce96]
  - @osdk/client.unstable@2.39.0

## 2.38.0

### Patch Changes

- @osdk/client.unstable@2.38.0

## 2.37.0

### Patch Changes

- @osdk/client.unstable@2.37.0

## 2.36.0

### Patch Changes

- @osdk/client.unstable@2.36.0

## 2.35.0

### Patch Changes

- @osdk/client.unstable@2.35.0

## 2.34.0

### Minor Changes

- 07eaaff: Fix function backed actions with interfaces
- 4a25731: fix interface osdk and function gen for superrepo
- 48eb46e: Fix full metadata link gen

### Patch Changes

- @osdk/client.unstable@2.34.0

## 2.33.0

### Minor Changes

- a9de941: Fix interfaces in function discovery

### Patch Changes

- @osdk/client.unstable@2.33.0

## 2.32.0

### Minor Changes

- b5d0a61: transitive OAC imports
- 833f47a: add support for interface action type constraint in ontology as code

### Patch Changes

- Updated dependencies [b5d0a61]
- Updated dependencies [833f47a]
  - @osdk/client.unstable@2.32.0

## 2.31.0

### Patch Changes

- @osdk/client.unstable@2.31.0

## 2.30.0

### Patch Changes

- @osdk/client.unstable@2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.

### Patch Changes

- @osdk/client.unstable@2.29.0

## 2.28.0

### Patch Changes

- @osdk/client.unstable@2.28.0

## 2.27.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

### Patch Changes

- @osdk/client.unstable@2.27.0

## 2.26.0

### Patch Changes

- @osdk/client.unstable@2.26.0

## 2.25.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- @osdk/client.unstable@2.25.0

## 2.24.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.
- d087189: Handle delete interface rules

### Patch Changes

- @osdk/client.unstable@2.24.0

## 2.23.0

### Patch Changes

- @osdk/client.unstable@2.23.0

## 2.22.0

### Minor Changes

- dea392c: Fix maker experimental imports
- d8f3dfd: fix imported interface shapes

### Patch Changes

- @osdk/client.unstable@2.22.0

## 2.21.0

### Minor Changes

- 5b89f25: Fix IDP packaging
- b98e084: fix interface resolution for action logic rules

### Patch Changes

- @osdk/client.unstable@2.21.0

## 2.20.0

### Patch Changes

- @osdk/client.unstable@2.20.0

## 2.19.0

### Minor Changes

- 46c553f: fix interface bugs

### Patch Changes

- @osdk/client.unstable@2.19.0

## 2.18.0

### Patch Changes

- @osdk/client.unstable@2.18.0

## 2.17.0

### Patch Changes

- @osdk/client.unstable@2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).
- ebc5f0c: Experimental function backed actions in OAC

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [ebc5f0c]
  - @osdk/client.unstable@2.16.0

## 2.15.0

### Patch Changes

- @osdk/client.unstable@2.15.0

## 2.14.0

### Minor Changes

- 02a5765: fix ts discovery api break

### Patch Changes

- Updated dependencies [bab1421]
- Updated dependencies [2f40eee]
  - @osdk/client.unstable@2.14.0

## 2.13.0

### Patch Changes

- @osdk/client.unstable@2.13.0

## 2.12.0

### Patch Changes

- @osdk/client.unstable@2.12.0

## 2.11.0

### Minor Changes

- a6f4208: configure entity perms in OAC

### Patch Changes

- Updated dependencies [a6f4208]
  - @osdk/client.unstable@2.11.0

## 2.10.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/client.unstable@2.10.0

## 2.9.0

### Minor Changes

- 3390ea2: Resolve Python objectSet/object UUID references recursively and detect edit functions via output dataType when ontologyProvenance is absent

### Patch Changes

- @osdk/client.unstable@2.9.0

## 2.8.0

### Minor Changes

- 150da1a: Simulated release
- abb0e0f: Bump Platform SDK dependencies
- 4762f4b: Rewrite link rids for preview compatibility
- 908b519: Create folder for functions ir output
- 35f2f1a: Add Media inputs/outputs for Queries
- cde6b85: Write functions ir optionally
- 32c6a0c: Fix functions discovery on Windows
- 12fe33f: use block data instead of IR for preview generator
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [f487a6a]
- Updated dependencies [e462938]
- Updated dependencies [6499ff9]
- Updated dependencies [034081a]
- Updated dependencies [35f2f1a]
- Updated dependencies [972bda6]
- Updated dependencies [6941b4f]
  - @osdk/client.unstable@2.8.0

## 2.8.0-beta.32

### Minor Changes

- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.32

## 2.8.0-beta.31

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.31

## 2.8.0-beta.30

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.30

## 2.8.0-beta.29

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.29

## 2.8.0-beta.28

### Minor Changes

- 12fe33f: use block data instead of IR for preview generator

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.28

## 2.8.0-beta.27

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.27

## 2.8.0-beta.26

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.26

## 2.8.0-beta.25

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.25

## 2.8.0-beta.24

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.24

## 2.8.0-beta.23

### Minor Changes

- 32c6a0c: Fix functions discovery on Windows

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.23

## 2.8.0-beta.22

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.22

## 2.8.0-beta.21

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.21

## 2.8.0-beta.20

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.20

## 2.8.0-beta.19

### Minor Changes

- cde6b85: Write functions ir optionally

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.19

## 2.8.0-beta.18

### Minor Changes

- 4762f4b: Rewrite link rids for preview compatibility

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.18

## 2.8.0-beta.17

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.17

## 2.8.0-beta.16

### Patch Changes

- Updated dependencies [6941b4f]
  - @osdk/client.unstable@2.8.0-beta.16

## 2.8.0-beta.15

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/client.unstable@2.8.0-beta.14

## 2.8.0-beta.13

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.13

## 2.8.0-beta.12

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.12

## 2.8.0-beta.11

### Patch Changes

- Updated dependencies [f487a6a]
  - @osdk/client.unstable@2.8.0-beta.11

## 2.8.0-beta.10

### Patch Changes

- Updated dependencies [972bda6]
  - @osdk/client.unstable@2.8.0-beta.10

## 2.8.0-beta.9

### Minor Changes

- abb0e0f: Bump Platform SDK dependencies

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.9

## 2.8.0-beta.8

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.8

## 2.8.0-beta.7

### Patch Changes

- Updated dependencies [034081a]
  - @osdk/client.unstable@2.8.0-beta.7

## 2.8.0-beta.6

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.6

## 2.8.0-beta.5

### Patch Changes

- Updated dependencies [6499ff9]
  - @osdk/client.unstable@2.8.0-beta.5

## 2.8.0-beta.4

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.4

## 2.8.0-beta.3

### Patch Changes

- @osdk/client.unstable@2.8.0-beta.3

## 2.8.0-beta.2

### Patch Changes

- Updated dependencies [e462938]
  - @osdk/client.unstable@2.8.0-beta.2

## 2.7.0-beta.14

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.14

## 2.7.0-beta.13

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.13

## 2.7.0-beta.12

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.12

## 2.7.0-beta.11

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.11

## 2.7.0-beta.10

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.10

## 2.7.0-beta.9

### Minor Changes

- 8381ac2: Alias and render hint overrides for oac

### Patch Changes

- Updated dependencies [8381ac2]
- Updated dependencies [c95f3bc]
  - @osdk/client.unstable@2.7.0-beta.9

## 2.7.0-beta.8

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.8

## 2.7.0-beta.7

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.7

## 2.7.0-beta.6

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.6

## 2.7.0-beta.5

### Minor Changes

- dc33f68: Add Transaction ID to Queries

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.5

## 2.7.0-beta.4

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.4

## 2.7.0-beta.3

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.3

## 2.7.0-beta.2

### Minor Changes

- 03db734: Move platform SDK deps to pnpm catalog

### Patch Changes

- @osdk/client.unstable@2.7.0-beta.2

## 2.6.0-beta.13

### Minor Changes

- 84f0eef: Bumping OSDK apis

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.13

## 2.6.0-beta.12

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.12

## 2.6.0-beta.11

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.11

## 2.6.0-beta.10

### Minor Changes

- 3fbb596: Pipe through transactionId to endpoints that load data via object sets

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.10

## 2.6.0-beta.9

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.9

## 2.6.0-beta.8

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.8

## 2.6.0-beta.7

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.7

## 2.6.0-beta.6

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.6

## 2.6.0-beta.5

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.5

## 2.6.0-beta.4

### Patch Changes

- Updated dependencies [7fd788b]
  - @osdk/client.unstable@2.6.0-beta.4

## 2.6.0-beta.3

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.3

## 2.6.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata

### Patch Changes

- @osdk/client.unstable@2.6.0-beta.2

## 2.5.0-beta.15

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.15

## 2.5.2

### Patch Changes

- @osdk/client.unstable@2.5.2

## 2.5.1

### Patch Changes

- @osdk/client.unstable@2.5.1

## 2.5.0

### Patch Changes

- 150da1a: Simulated release
- a6f49e9: Fix Maker Rid Generation
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- 7bdac45: Update Platform SDK dependency
- a96d89e: Update Platform SDK dependencies
- 7bdac45: Support value type enum generation for strings and booleans
- cbcf2ad: Add branching support
- Updated dependencies [322c5bc]
- Updated dependencies [a6f49e9]
- Updated dependencies [a6f49e9]
- Updated dependencies [04fe946]
  - @osdk/client.unstable@2.5.0

## 2.5.0-rc.15

### Patch Changes

- @osdk/client.unstable@2.5.0-rc.15

## 2.5.0-beta.14

### Minor Changes

- e62408b: Fix Maker Rid Generation

### Patch Changes

- Updated dependencies [9dd5a63]
- Updated dependencies [e62408b]
  - @osdk/client.unstable@2.5.0-beta.14

## 2.5.0-beta.13

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.13

## 2.5.0-beta.12

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.12

## 2.5.0-beta.11

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.11

## 2.5.0-beta.10

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.10

## 2.5.0-beta.9

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.9

## 2.5.0-beta.8

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.8

## 2.5.0-beta.7

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.7

## 2.5.0-beta.6

### Minor Changes

- cbcf2ad: Add branching support

### Patch Changes

- Updated dependencies [04fe946]
  - @osdk/client.unstable@2.5.0-beta.6

## 2.5.0-beta.5

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.5

## 2.5.0-beta.4

### Minor Changes

- a00d2ed: Update Platform SDK dependencies
- a96d89e: Update Platform SDK dependencies

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.4

## 2.5.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency
- 7bdac45: Support value type enum generation for strings and booleans

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.3

## 2.5.0-beta.2

### Minor Changes

- 7cdab1d: Update platform sdk dependencies

### Patch Changes

- @osdk/client.unstable@2.5.0-beta.2

## 2.4.0-beta.17

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.17

## 2.4.0-beta.16

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.16

## 2.4.0-beta.15

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.15

## 2.4.0-beta.14

### Patch Changes

- Updated dependencies [5c76e33]
  - @osdk/client.unstable@2.4.0-beta.14

## 2.4.0-beta.13

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.13

## 2.4.0-beta.12

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.12

## 2.4.0-beta.11

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.11

## 2.4.0-beta.10

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.10

## 2.4.0-beta.9

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.9

## 2.4.0-beta.8

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.8

## 2.4.0-beta.7

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.7

## 2.4.0-beta.6

### Patch Changes

- Updated dependencies [764e5f1]
  - @osdk/client.unstable@2.4.0-beta.6

## 2.4.0-beta.5

### Minor Changes

- 1c1c2c4: Properly handles one to many links

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.5

## 2.4.0-beta.4

### Patch Changes

- Updated dependencies [a01b8d4]
  - @osdk/client.unstable@2.4.0-beta.4

## 2.4.0-beta.3

### Patch Changes

- Updated dependencies [988bf66]
  - @osdk/client.unstable@2.4.0-beta.3

## 2.4.0-beta.2

### Patch Changes

- @osdk/client.unstable@2.4.0-beta.2

## 2.3.0-beta.10

### Patch Changes

- Updated dependencies [0cc9cad]
  - @osdk/client.unstable@2.3.0-beta.10

## 2.3.0-beta.9

### Patch Changes

- Updated dependencies [7d232fb]
  - @osdk/client.unstable@2.3.0-beta.9

## 2.3.0-beta.8

### Patch Changes

- @osdk/client.unstable@2.3.0-beta.8

## 2.3.0-beta.7

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [f8db93d]
  - @osdk/client.unstable@2.3.0-beta.7

## 2.3.0-beta.6

### Minor Changes

- 9839eab: Introduces code to convert from ontology ir to ontology.json
- ad18c80: Fixes link directions for oneToMany links

### Patch Changes

- Updated dependencies [9839eab]
  - @osdk/client.unstable@2.3.0-beta.6
