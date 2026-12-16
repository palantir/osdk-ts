# @osdk/shared.test

## 0.76.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/generator-converters@2.107.0

## 0.75.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/generator-converters@2.102.0

## 0.74.0

### Patch Changes

- @osdk/api@2.101.0
- @osdk/generator-converters@2.101.0

## 0.73.0

### Patch Changes

- Updated dependencies [4ef3d69]
  - @osdk/api@2.100.0
  - @osdk/generator-converters@2.100.0

## 0.72.0

### Minor Changes

- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [e11de05]
  - @osdk/api@2.98.0
  - @osdk/generator-converters@2.98.0

## 0.71.0

### Patch Changes

- @osdk/api@2.96.0
- @osdk/generator-converters@2.96.0

## 0.70.0

### Patch Changes

- Updated dependencies [a5bdff2]
  - @osdk/api@2.95.0
  - @osdk/generator-converters@2.95.0

## 0.69.0

### Patch Changes

- Updated dependencies [749af7f]
  - @osdk/api@2.92.0
  - @osdk/generator-converters@2.92.0

## 0.68.0

### Patch Changes

- @osdk/api@2.91.0
- @osdk/generator-converters@2.91.0

## 0.67.0

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0
  - @osdk/generator-converters@2.90.0

## 0.66.0

### Patch Changes

- @osdk/api@2.89.0
- @osdk/generator-converters@2.89.0

## 0.65.0

### Minor Changes

- 358fbfa: Add experimental support for looking up agent sessions by ID.
- eb1fc8f: Add experimental support for reading agent session state.

### Patch Changes

- Updated dependencies [eb1fc8f]
  - @osdk/api@2.88.0
  - @osdk/generator-converters@2.88.0

## 0.64.0

### Minor Changes

- 093d27c: Add experimental support for sending events to agent sessions.
- a0703ee: Add markingType filtering to marking hooks and request only CBAC markings and categories in CbacPicker and CbacPickerDialog, ordering categories by descending priority and markings by common, uncommon, then unspecified prominence with descending priority within each group. Apply the same ordering to CbacBannerPopover. Honor markingType filters in FauxFoundry's marking and category handlers.

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [8300415]
  - @osdk/api@2.87.0
  - @osdk/generator-converters@2.87.0

## 0.63.0

### Patch Changes

- Updated dependencies [f7333d4]
  - @osdk/api@2.86.0
  - @osdk/generator-converters@2.86.0

## 0.62.0

### Minor Changes

- a0c6e14: New TimeSeriesReference action parameter
- d0f3019: Upgrade the admin Platform SDK to 2.86.0 and remove the obsolete CBAC banner preview parameter.

### Patch Changes

- Updated dependencies [a0c6e14]
  - @osdk/generator-converters@2.85.0
  - @osdk/api@2.85.0

## 0.61.0

### Patch Changes

- @osdk/api@2.83.0
- @osdk/generator-converters@2.83.0

## 0.60.0

### Minor Changes

- 553461f: Add client generation for agents.

### Patch Changes

- Updated dependencies [9f97981]
  - @osdk/api@2.82.0
  - @osdk/generator-converters@2.82.0

## 0.59.0

### Minor Changes

- 3677309: Convert agent session arguments containing OSDK objects and object sets, including nested values.

### Patch Changes

- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
  - @osdk/api@2.81.0
  - @osdk/generator-converters@2.81.0

## 0.58.0

### Patch Changes

- @osdk/api@2.78.0
- @osdk/generator-converters@2.78.0

## 0.57.0

### Minor Changes

- 75a8f07: Add experimental agent clients with support for creating sessions.

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
  - @osdk/api@2.77.0
  - @osdk/generator-converters@2.77.0

## 0.56.0

### Patch Changes

- @osdk/api@2.76.0
- @osdk/generator-converters@2.76.0

## 0.55.0

### Patch Changes

- @osdk/api@2.74.0
- @osdk/generator-converters@2.74.0

## 0.54.0

### Patch Changes

- Updated dependencies [ae55749]
  - @osdk/generator-converters@2.71.0
  - @osdk/api@2.71.0

## 0.53.0

### Patch Changes

- @osdk/api@2.69.0
- @osdk/generator-converters@2.69.0

## 0.52.0

### Patch Changes

- @osdk/api@2.68.0
- @osdk/generator-converters@2.68.0

## 0.51.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [488376f]
  - @osdk/api@2.67.0
  - @osdk/generator-converters@2.67.0

## 0.50.0

### Patch Changes

- @osdk/api@2.66.0
- @osdk/generator-converters@2.66.0

## 0.49.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [e3a381d]
  - @osdk/api@2.65.0
  - @osdk/generator-converters@2.65.0

## 0.48.0

### Patch Changes

- @osdk/api@2.64.0
- @osdk/generator-converters@2.64.0

## 0.47.0

### Patch Changes

- Updated dependencies [08ba782]
  - @osdk/api@2.63.0
  - @osdk/generator-converters@2.63.0

## 0.46.0

### Patch Changes

- @osdk/api@2.62.0
- @osdk/generator-converters@2.62.0

## 0.45.0

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
  - @osdk/api@2.61.0
  - @osdk/generator-converters@2.61.0

## 0.44.0

### Minor Changes

- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
  - @osdk/generator-converters@2.60.0
  - @osdk/api@2.60.0

## 0.43.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

### Patch Changes

- Updated dependencies [ab557b4]
  - @osdk/generator-converters@2.58.0
  - @osdk/api@2.58.0

## 0.42.0

### Patch Changes

- @osdk/api@2.57.0
- @osdk/generator-converters@2.57.0

## 0.41.0

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/generator-converters@2.55.0

## 0.40.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- Updated dependencies [c14abb8]
  - @osdk/generator-converters@2.53.0
  - @osdk/api@2.53.0

## 0.39.0

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/generator-converters@2.52.0

## 0.38.0

### Patch Changes

- @osdk/api@2.48.0
- @osdk/generator-converters@2.48.0

## 0.37.0

### Patch Changes

- @osdk/api@2.47.0
- @osdk/generator-converters@2.47.0

## 0.36.0

### Patch Changes

- @osdk/api@2.46.0
- @osdk/generator-converters@2.46.0

## 0.35.0

### Minor Changes

- db2bfa2: Add ability to pass null for struct action parameters.

### Patch Changes

- Updated dependencies [db2bfa2]
  - @osdk/api@2.45.0
  - @osdk/generator-converters@2.45.0

## 0.34.0

### Minor Changes

- 3c48f5a: Set the `name` property on custom error classes so thrown errors report their own class name
- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

### Patch Changes

- Updated dependencies [566ecd3]
  - @osdk/api@2.43.0
  - @osdk/generator-converters@2.43.0

## 0.33.0

### Minor Changes

- 6010d45: Migrate @osdk/aip-core, @osdk/foundry-config-json, @osdk/seed-compiler, @osdk/seed-helpers, @osdk/oauth, @osdk/faux, and @osdk/osdk-docs-context to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (eleventh increment of the repo-wide oxc migration; the standard libraries). Each package is reformatted with oxfmt, with its newly-surfaced error-level lint rules turned off in a nested oxlint config to keep the change behavior-preserving.

### Patch Changes

- Updated dependencies [830d791]
  - @osdk/api@2.42.0
  - @osdk/generator-converters@2.42.0

## 0.32.0

### Minor Changes

- 15a35f2: Add CipherText support for codegen and implement decryption interface

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0
  - @osdk/generator-converters@2.41.0

## 0.31.0

### Minor Changes

- 3e915ee: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [3e915ee]
  - @osdk/generator-converters@2.40.0
  - @osdk/api@2.40.0

## 0.30.0

### Patch Changes

- @osdk/api@2.38.0
- @osdk/generator-converters@2.38.0

## 0.29.0

### Patch Changes

- @osdk/api@2.37.0
- @osdk/generator-converters@2.37.0

## 0.28.0

### Patch Changes

- @osdk/api@2.35.0
- @osdk/generator-converters@2.35.0

## 0.27.0

### Minor Changes

- ab19740: Add `Media.fetchFullMetadata()` returning a `MediaFullMetadata` wrapper around the type-specific `MediaItemMetadata` discriminated union (parity with python-osdk's `get_media_full_metadata`).

### Patch Changes

- Updated dependencies [db028a0]
- Updated dependencies [ab19740]
  - @osdk/generator-converters@2.34.0
  - @osdk/api@2.34.0

## 0.26.0

### Minor Changes

- 79f8a6e: Stop serializing GeoJSON `Point` geometries into a `"lat,lon"` string when sending object property/parameter values. This broke geoshape values that are Points (the transaction edits and action endpoints rejected `"lat,lon"` with `InvalidTransactionEditPropertyValue` / invalid parameter for `GeoShape`). GeoJSON values are now passed through as objects, which the server accepts for both geoshape and geopoint/geohash targets. The FauxFoundry geohash action-parameter validator now also accepts GeoJSON objects, matching the real server.

### Patch Changes

- Updated dependencies [06adca1]
  - @osdk/api@2.32.0
  - @osdk/generator-converters@2.32.0

## 0.25.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0
  - @osdk/generator-converters@2.31.0

## 0.24.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0
  - @osdk/generator-converters@2.29.0

## 0.23.0

### Minor Changes

- 58922c1: Adds support for object set references in faux

### Patch Changes

- @osdk/api@2.28.0
- @osdk/generator-converters@2.28.0

## 0.22.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

### Patch Changes

- Updated dependencies [5ff7aa5]
  - @osdk/generator-converters@2.27.0
  - @osdk/api@2.27.0

## 0.21.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [8965bdf]
- Updated dependencies [bd90dba]
  - @osdk/generator-converters@2.25.0
  - @osdk/api@2.25.0

## 0.20.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [a492285]
- Updated dependencies [60aff19]
  - @osdk/api@2.24.0
  - @osdk/generator-converters@2.24.0

## 0.19.0

### Patch Changes

- Updated dependencies [9fb5afb]
- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/generator-converters@2.23.0
  - @osdk/api@2.23.0

## 0.18.0

### Patch Changes

- Updated dependencies [1a07c91]
  - @osdk/api@2.21.0
  - @osdk/generator-converters@2.21.0

## 0.17.0

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0
  - @osdk/generator-converters@2.20.0

## 0.16.0

### Minor Changes

- 02c796c: Array Reducers and Struct Main Value support
- ecc5b36: Adds support for object aggregations in faux foundry

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [d962309]
  - @osdk/generator-converters@2.19.0
  - @osdk/api@2.19.0

## 0.15.0

### Minor Changes

- 2f3271b: Camelizes action type api names

### Patch Changes

- @osdk/api@2.18.0
- @osdk/generator-converters@2.18.0

## 0.14.0

### Minor Changes

- 9be8339: Polish ActionForm date/time controls, boolean switch fields, form submission, popup positioning, component tokens, and FauxFoundry action typings.

### Patch Changes

- Updated dependencies [147166c]
  - @osdk/api@2.17.0
  - @osdk/generator-converters@2.17.0

## 0.13.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0
  - @osdk/generator-converters@2.16.0

## 0.12.0

### Patch Changes

- @osdk/api@2.15.0
- @osdk/generator-converters@2.15.0

## 0.11.0

### Patch Changes

- Updated dependencies [20e9678]
  - @osdk/api@2.14.0
  - @osdk/generator-converters@2.14.0

## 0.10.0

### Patch Changes

- @osdk/api@2.13.0
- @osdk/generator-converters@2.13.0

## 0.9.0

### Minor Changes

- df1a4f8: Build the multipass mock URL via the URL constructor for consistency with the other handlers.

### Patch Changes

- Updated dependencies [91f34a9]
  - @osdk/api@2.12.0
  - @osdk/generator-converters@2.12.0

## 0.8.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs
- 1a0f772: Show "No value" for empty filter values in ListogramInput and generate $isNull instead of $eq: "" in where clauses

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/generator-converters@2.10.0
  - @osdk/api@2.10.0

## 0.7.0

### Minor Changes

- e8d14a0: Expose an experimental helper to add media transformation capabilities via transformAndWait
- 2394ca7: Adding regex matching for string filters.

### Patch Changes

- Updated dependencies [cbc8e9c]
- Updated dependencies [9171453]
- Updated dependencies [e8d14a0]
- Updated dependencies [2394ca7]
  - @osdk/generator-converters@2.9.0
  - @osdk/api@2.9.0

## 0.6.0

### Minor Changes

- 150da1a: Simulated release
- abb0e0f: Bump Platform SDK dependencies
- 4da867d: Add filter list storybook stories and fix histogram bar rendering
- b68cebd: add shape type definitions with opaque internal fields and shapes-internal export path
- 35f2f1a: Add Media inputs/outputs for Queries
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type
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

## 0.6.0-beta.7

### Minor Changes

- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- Updated dependencies [46f0a47]
  - @osdk/generator-converters@2.8.0-beta.32
  - @osdk/api@2.8.0-beta.32

## 0.6.0-beta.6

### Minor Changes

- b68cebd: add shape type definitions with opaque internal fields and shapes-internal export path

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
  - @osdk/api@2.8.0-beta.28
  - @osdk/generator-converters@2.8.0-beta.28

## 0.6.0-beta.5

### Minor Changes

- 4da867d: Add filter list storybook stories and fix histogram bar rendering

### Patch Changes

- @osdk/api@2.8.0-beta.19
- @osdk/generator-converters@2.8.0-beta.19

## 0.6.0-beta.4

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/api@2.8.0-beta.14
  - @osdk/generator-converters@2.8.0-beta.14

## 0.6.0-beta.3

### Minor Changes

- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [4470c0d]
  - @osdk/generator-converters@2.8.0-beta.13
  - @osdk/api@2.8.0-beta.13

## 0.6.0-beta.2

### Minor Changes

- abb0e0f: Bump Platform SDK dependencies

### Patch Changes

- Updated dependencies [abb0e0f]
  - @osdk/generator-converters@2.8.0-beta.9
  - @osdk/api@2.8.0-beta.9

## 0.5.0-beta.4

### Minor Changes

- ab1957f: Added FauxAdmin support
- 862910e: Adds support for wider variety of query filters

### Patch Changes

- Updated dependencies [fb83808]
  - @osdk/api@2.7.0-beta.13
  - @osdk/generator-converters@2.7.0-beta.13

## 0.5.0-beta.3

### Minor Changes

- db44f6b: Add property security metadata to objects when requested

### Patch Changes

- Updated dependencies [db44f6b]
- Updated dependencies [24a1e29]
  - @osdk/api@2.7.0-beta.10
  - @osdk/generator-converters@2.7.0-beta.10

## 0.5.0-beta.2

### Minor Changes

- 03db734: Move platform SDK deps to pnpm catalog

### Patch Changes

- @osdk/api@2.7.0-beta.2
- @osdk/generator-converters@2.7.0-beta.2

## 0.4.0-beta.6

### Minor Changes

- 84f0eef: Bumping OSDK apis

### Patch Changes

- Updated dependencies [84f0eef]
- Updated dependencies [486ef7e]
- Updated dependencies [ea077c6]
  - @osdk/generator-converters@2.6.0-beta.13
  - @osdk/api@2.6.0-beta.13

## 0.4.0-beta.5

### Minor Changes

- 3fbb596: Pipe through transactionId to endpoints that load data via object sets

### Patch Changes

- Updated dependencies [3fbb596]
  - @osdk/generator-converters@2.6.0-beta.10
  - @osdk/api@2.6.0-beta.10

## 0.4.0-beta.4

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.

### Patch Changes

- Updated dependencies [a1ffb20]
- Updated dependencies [e62c692]
  - @osdk/generator-converters@2.6.0-beta.8
  - @osdk/api@2.6.0-beta.8

## 0.4.0-beta.3

### Minor Changes

- 98cdfee: Added more object type validation

### Patch Changes

- Updated dependencies [e7bf02a]
  - @osdk/api@2.6.0-beta.4
  - @osdk/generator-converters@2.6.0-beta.4

## 0.4.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata

### Patch Changes

- Updated dependencies [84e61fc]
- Updated dependencies [c4f8529]
- Updated dependencies [f7ae38a]
  - @osdk/generator-converters@2.6.0-beta.2
  - @osdk/api@2.6.0-beta.2

## 0.3.0

### Patch Changes

- 150da1a: Simulated release
- 9c9110c: Fixes strict link association between different object types and improves error messages.
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- 3d7461d: Fix applyQuery for marketplace installations
- 7bdac45: Update Platform SDK dependency
- f194536: Fixes strict link association.
- a96d89e: Update Platform SDK dependencies
- cbcf2ad: Add branching support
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

## 0.3.0-beta.6

### Minor Changes

- cbcf2ad: Add branching support

### Patch Changes

- Updated dependencies [cbcf2ad]
  - @osdk/generator-converters@2.5.0-beta.6
  - @osdk/api@2.5.0-beta.6

## 0.3.0-beta.5

### Minor Changes

- 3d7461d: Fix applyQuery for marketplace installations

### Patch Changes

- Updated dependencies [052a96b]
  - @osdk/api@2.5.0-beta.5
  - @osdk/generator-converters@2.5.0-beta.5

## 0.3.0-beta.4

### Minor Changes

- a00d2ed: Update Platform SDK dependencies
- a96d89e: Update Platform SDK dependencies

### Patch Changes

- Updated dependencies [a00d2ed]
- Updated dependencies [a96d89e]
  - @osdk/generator-converters@2.5.0-beta.4
  - @osdk/api@2.5.0-beta.4

## 0.3.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency

### Patch Changes

- Updated dependencies [7bdac45]
- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [e48be06]
  - @osdk/generator-converters@2.5.0-beta.3
  - @osdk/api@2.5.0-beta.3

## 0.3.0-beta.2

### Minor Changes

- 9c9110c: Fixes strict link association between different object types and improves error messages.
- 7cdab1d: Update platform sdk dependencies
- f194536: Fixes strict link association.

### Patch Changes

- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [76905f5]
  - @osdk/api@2.5.0-beta.2
  - @osdk/generator-converters@2.5.0-beta.2

## 0.2.0-beta.17

### Patch Changes

- @osdk/api@2.4.0-beta.17
- @osdk/generator-converters@2.4.0-beta.17

## 0.2.0-beta.16

### Patch Changes

- @osdk/api@2.4.0-beta.16
- @osdk/generator-converters@2.4.0-beta.16

## 0.2.0-beta.15

### Patch Changes

- @osdk/api@2.4.0-beta.15
- @osdk/generator-converters@2.4.0-beta.15

## 0.2.0-beta.14

### Patch Changes

- @osdk/api@2.4.0-beta.14
- @osdk/generator-converters@2.4.0-beta.14

## 0.2.0-beta.13

### Minor Changes

- 4bc848b: Add interface link support.

### Patch Changes

- Updated dependencies [4bc848b]
  - @osdk/generator-converters@2.4.0-beta.13
  - @osdk/api@2.4.0-beta.13

## 0.2.0-beta.12

### Patch Changes

- @osdk/api@2.4.0-beta.12
- @osdk/generator-converters@2.4.0-beta.12

## 0.2.0-beta.11

### Patch Changes

- Updated dependencies [f277b30]
  - @osdk/generator-converters@2.4.0-beta.11
  - @osdk/api@2.4.0-beta.11

## 0.2.0-beta.10

### Patch Changes

- @osdk/api@2.4.0-beta.10
- @osdk/generator-converters@2.4.0-beta.10

## 0.2.0-beta.9

### Patch Changes

- Updated dependencies [9101bad]
  - @osdk/api@2.4.0-beta.9
  - @osdk/generator-converters@2.4.0-beta.9

## 0.2.0-beta.8

### Patch Changes

- Updated dependencies [9f4fe9e]
  - @osdk/api@2.4.0-beta.8
  - @osdk/generator-converters@2.4.0-beta.8

## 0.2.0-beta.7

### Patch Changes

- @osdk/api@2.4.0-beta.7
- @osdk/generator-converters@2.4.0-beta.7

## 0.2.0-beta.6

### Patch Changes

- @osdk/api@2.4.0-beta.6
- @osdk/generator-converters@2.4.0-beta.6

## 0.2.0-beta.5

### Minor Changes

- 1c1c2c4: Properly handles one to many links

### Patch Changes

- @osdk/api@2.4.0-beta.5
- @osdk/generator-converters@2.4.0-beta.5

## 0.2.0-beta.4

### Patch Changes

- @osdk/api@2.4.0-beta.4
- @osdk/generator-converters@2.4.0-beta.4

## 0.2.0-beta.3

### Patch Changes

- @osdk/api@2.4.0-beta.3
- @osdk/generator-converters@2.4.0-beta.3

## 0.2.0-beta.2

### Patch Changes

- Updated dependencies [29d2ada]
- Updated dependencies [8c95154]
- Updated dependencies [c32dcf2]
  - @osdk/api@2.4.0-beta.2
  - @osdk/generator-converters@2.4.0-beta.2

## 0.1.0-beta.6

### Patch Changes

- @osdk/api@2.3.0-beta.10
- @osdk/generator-converters@2.3.0-beta.10

## 0.1.0-beta.5

### Patch Changes

- @osdk/api@2.3.0-beta.9
- @osdk/generator-converters@2.3.0-beta.9

## 0.1.0-beta.4

### Patch Changes

- Updated dependencies [12d599f]
  - @osdk/api@2.3.0-beta.8
  - @osdk/generator-converters@2.3.0-beta.8

## 0.1.0-beta.3

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [f8db93d]
  - @osdk/generator-converters@2.3.0-beta.7
  - @osdk/api@2.3.0-beta.7

## 0.1.0-beta.2

### Minor Changes

- e99a614: Split FauxFoundry to its own package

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

- 43c5547: Add 'getMediaReference' method to Media
- 3736624: Ensure count operations return numbers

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

- 5a12181: Quick fix for geohash params.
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

### Patch Changes

- Updated dependencies [6abf078]
  - @osdk/api@2.2.0-beta.14
  - @osdk/generator-converters@2.2.0-beta.14

## 2.2.0-beta.13

### Minor Changes

- 488b51c: Add support for using aggregations and GeoJSON types from runtime derived properties

### Patch Changes

- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
  - @osdk/api@2.2.0-beta.13
  - @osdk/generator-converters@2.2.0-beta.13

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

### Minor Changes

- 12843cb: Add ability to load all underlying properties of an interface.

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
  - @osdk/api@2.2.0-beta.9

## 2.2.0-beta.8

### Minor Changes

- 63b2e63: Update Platform SDK Dependencies
- 26c2d95: Add experimental function to load page of objects by rid.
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
- 805df40: Fix interface action types.

### Patch Changes

- Updated dependencies [7416ce4]
- Updated dependencies [7416ce4]
- Updated dependencies [805df40]
  - @osdk/api@2.2.0-beta.7

## 2.2.0-beta.6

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

### Minor Changes

- fccd9ac: "Allow selecting derived properties"

### Patch Changes

- Updated dependencies [fccd9ac]
  - @osdk/api@2.2.0-beta.2

## 2.1.0

### Minor Changes

- d794c19: Adding support for struct action params.
- 6f50516: Fix bug where object return types in a query were not properly mapped when wrapped in a struct.
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 9c4efe6: Support uploading media parameters through actions
- 1812118: Add geotime support for OSDK.
- d927a1d: Throws error in createClient when passed an invalid ontology RID
- bc1761c: Update platform API dependencies.
- f1145ff: Adds support for runtime derived properties
- c80ca45: Add ability to create interfaces through actions now.
- bb8b219: Use new external packages instead of the internal ones.
- 03f95eb: Add support for interface params in actions.
- 91cfa3a: Fixing url parsing for client.
- 9d35a1f: Remove unused imports
- 9298f75: Using new interface APIs for backend.
- f34b3d4: Add ability to fetch by rid, experimentally.
- acbfab9: Fixes where clauses for interfaces with no properties.
- c9da74c: Improves code quality by fixing linting errors
- 62c1d63: Add support for reading media reference property in OSDK.
- 91cfa3a: Fixing URL parsing for custom entry points.
- abfe4b3: Add support for reading struct properties.
- 5e78575: Fix queries that have response types with nested values, like arrays.
- 9af346e: Fixing proxy handlers.
- 9018dc2: Updating platform api dependencies.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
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

### Patch Changes

- Updated dependencies [bb8b219]
- Updated dependencies [ee6224b]
- Updated dependencies [5fe2c8d]
  - @osdk/api@2.1.0-beta.31

## 2.1.0-beta.30

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [f03e39f]
- Updated dependencies [1591f04]
- Updated dependencies [785f663]
- Updated dependencies [2d5e648]
  - @osdk/api@2.1.0-beta.30

## 2.1.0-beta.29

### Minor Changes

- f1145ff: Adds support for runtime derived properties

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

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/api@2.1.0-beta.24

## 2.1.0-beta.23

### Minor Changes

- d794c19: Adding support for struct action params.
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

### Minor Changes

- f34b3d4: Add ability to fetch by rid, experimentally.

### Patch Changes

- Updated dependencies [3ea2e79]
- Updated dependencies [656f975]
- Updated dependencies [f34b3d4]
  - @osdk/api@2.1.0-beta.21

## 2.1.0-beta.20

### Minor Changes

- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.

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

- 91cfa3a: Fixing url parsing for client.
- 91cfa3a: Fixing URL parsing for custom entry points.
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
- 9298f75: Using new interface APIs for backend.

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

### Minor Changes

- acbfab9: Fixes where clauses for interfaces with no properties.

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

- 6f50516: Fix bug where object return types in a query were not properly mapped when wrapped in a struct.
- 09eaf24: Update to latest platform sdks

### Patch Changes

- Updated dependencies [05febf4]
- Updated dependencies [b79becf]
  - @osdk/api@2.1.0-beta.3

## 2.1.0-beta.2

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

- d927a1d: Throws error in createClient when passed an invalid ontology RID
- 5e78575: Fix queries that have response types with nested values, like arrays.
- 9af346e: Fixing proxy handlers.

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [03e1941]
- Updated dependencies [e548b9b]
  - @osdk/api@2.1.0-beta.0

## 2.0.0

### Major Changes

- 1252d94: ESM Only

### Minor Changes

- dc25fb4: Further simplify types
- e6ade8b: Adds fetchMetadata method to client
- dc25fb4: Renamed definition types to metadata
- c94e4dd: Internal file refactor for query endpoints
- 01724ae: Remove unnecessary dependency
- dc25fb4: Modified return type of fetchMetadata to return Object/Interface Definitions
- 5d6d5ab: Internally refactored to support new API versions
- dc25fb4: Simplified types
- dc25fb4: Renamed Min_Definition to \_Definition
- d4d6605: Audited and cleaned up deps
- 64818dc: Drop support for internal gateway package

### Patch Changes

- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [3affe49]
- Updated dependencies [b946e00]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ea1a17]
- Updated dependencies [dc25fb4]
- Updated dependencies [9b0617d]
- Updated dependencies [1770490]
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
  - @osdk/internal.foundry.ontologiesv2@0.2.0
  - @osdk/internal.foundry.ontologies@0.2.0
  - @osdk/internal.foundry.core@0.2.0
  - @osdk/internal.foundry.geo@0.1.0
  - @osdk/api@2.0.0

## 2.0.0-beta.12

### Minor Changes

- dc25fb4: Further simplify types

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
  - @osdk/api@2.0.0-beta.16
  - @osdk/internal.foundry.core@0.2.0-beta.10
  - @osdk/internal.foundry.geo@0.1.0-beta.3
  - @osdk/internal.foundry.ontologies@0.2.0-beta.10
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.10

## 2.0.0-beta.11

### Minor Changes

- dc25fb4: Simplified types

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@2.0.0-beta.15

## 2.0.0-beta.10

### Minor Changes

- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [5d6d5ab]
- Updated dependencies [a2c7b37]
- Updated dependencies [fe9547e]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.9
  - @osdk/internal.foundry.ontologies@0.2.0-beta.9
  - @osdk/internal.foundry.core@0.2.0-beta.9
  - @osdk/internal.foundry.geo@0.1.0-beta.2
  - @osdk/api@2.0.0-beta.14

## 2.0.0-beta.9

### Minor Changes

- 1488144: Renamed definition types to metadata
- c28792e: Modified return type of fetchMetadata to return Object/Interface Definitions
- 6ab5d2e: Renamed Min_Definition to \_Definition

### Patch Changes

- Updated dependencies [1488144]
- Updated dependencies [c28792e]
- Updated dependencies [26ee3bd]
- Updated dependencies [6ab5d2e]
  - @osdk/api@2.0.0-beta.13
  - @osdk/internal.foundry.core@0.2.0-beta.8
  - @osdk/internal.foundry.geo@0.1.0-beta.1
  - @osdk/internal.foundry.ontologies@0.2.0-beta.8
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.8

## 2.0.0-beta.8

### Patch Changes

- @osdk/api@2.0.0-beta.12

## 2.0.0-beta.7

### Patch Changes

- @osdk/api@2.0.0-beta.11

## 2.0.0-beta.6

### Major Changes

- 1252d94: ESM Only

### Minor Changes

- e6ade8b: Adds fetchMetadata method to client
- 5d6d5ab: Internally refactored to support new API versions

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [5d6d5ab]
- Updated dependencies [56df85a]
  - @osdk/api@2.0.0-beta.10
  - @osdk/internal.foundry.core@0.2.0-beta.7
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.7
  - @osdk/internal.foundry.ontologies@0.2.0-beta.7
  - @osdk/internal.foundry.geo@0.1.0-beta.0

## 1.7.0-beta.5

### Minor Changes

- 01724ae: Remove unnecessary dependency

### Patch Changes

- Updated dependencies [b946e00]
  - @osdk/api@2.0.0-beta.9
  - @osdk/internal.foundry.core@0.2.0-beta.6
  - @osdk/internal.foundry.ontologies@0.2.0-beta.6
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.6

## 1.7.0-beta.4

### Minor Changes

- 64818dc: Drop support for internal gateway package

### Patch Changes

- @osdk/api@2.0.0-beta.8
- @osdk/internal.foundry.core@0.2.0-beta.5
- @osdk/internal.foundry.ontologies@0.2.0-beta.5
- @osdk/internal.foundry.ontologiesv2@0.2.0-beta.5

## 1.7.0-beta.3

### Patch Changes

- Updated dependencies [9b0617d]
  - @osdk/api@2.0.0-beta.7

## 1.7.0-beta.2

### Patch Changes

- Updated dependencies [3affe49]
- Updated dependencies [5d6d5ab]
  - @osdk/api@2.0.0-beta.6
  - @osdk/gateway@2.5.0-beta.0

## 1.7.0-beta.1

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@1.10.0-beta.1

## 1.7.0-beta.0

### Minor Changes

- c94e4dd: Internal file refactor for query endpoints

### Patch Changes

- Updated dependencies [7c2db00]
  - @osdk/api@1.10.0-beta.0

## 1.6.0

### Minor Changes

- e2ab8db: Fix long aggregations in legacy-client

## 1.6.0-beta.0

### Minor Changes

- e2ab8db: Fix long aggregations in legacy-client

## 1.5.0

### Minor Changes

- 141953f: Expose $title property in OsdkBase
- 034f7ea: Add support for no query time series pulls.
- 388dba9: Change all internal dependencies to be tilde not caret
- 3ec7c38: Add support for queries in 2.0
- bc89b62: Spelling fixes and spell check in CI
- 489d13f: Add support for timeseries in 2.0 syntax.
- 413e511: Added attachment uploading, reading, and metadata fetching support to 2.0.

### Patch Changes

- Updated dependencies [388dba9]
- Updated dependencies [d8edf10]
- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0
  - @osdk/gateway@2.4.0

## 1.5.0-beta.3

### Minor Changes

- 3ec7c38: Add support for queries in 2.0
- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0-beta.1
  - @osdk/gateway@2.4.0-beta.0

## 1.5.0-beta.2

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret

### Patch Changes

- Updated dependencies [388dba9]
  - @osdk/api@1.9.0-beta.0

## 1.5.0-beta.1

### Minor Changes

- 141953f: Expose $title property in OsdkBase

## 1.5.0-beta.0

### Minor Changes

- 413e511: Added attachment uploading, reading, and metadata fetching support to 2.0.

## 1.4.0

### Minor Changes

- c9f3214: Adds support for latest api definitions

### Patch Changes

- Updated dependencies [c9f3214]
- Updated dependencies [c9f3214]
  - @osdk/gateway@2.3.0
  - @osdk/api@1.8.0

## 1.3.0

### Minor Changes

- 9906a41: Initial Interfaces Support
- 9906a41: Tweak openapi gen
- 9906a41: Partial interface down selection and conversion to object and back
- 9906a41: Use readonly for arrays in the gateway
- 9906a41: Bump TS and make writing test network mocks easier
- 9906a41: Minor improvements everywhere
- 9906a41: Improves tsconfig
- 9906a41: add asyncIter

### Patch Changes

- @osdk/api@1.7.0

## 1.1.1

### Patch Changes

- e1a94f22: Revert change to how we generate the built package types
- Updated dependencies [e1a94f22]
  - @osdk/gateway@1.1.1
  - @osdk/api@1.1.1
  - @osdk/cli@0.1.1

## 1.1.0

### Minor Changes

- a0d5e431: Update build to ship packages compliant with @arethetypeswrong/cli

### Patch Changes

- Updated dependencies [a0d5e431]
  - @osdk/gateway@1.1.0
  - @osdk/api@1.1.0
  - @osdk/cli@0.1.0

## 1.0.4

### Patch Changes

- Updated dependencies [206c2275]
  - @osdk/cli@0.0.20

## 1.0.3

### Patch Changes

- Updated dependencies [25dd12ae]
  - @osdk/legacy-client@1.0.2
  - @osdk/gateway@1.0.2
  - @osdk/cli@0.0.19

## 1.0.2

### Patch Changes

- @osdk/cli@0.0.18
