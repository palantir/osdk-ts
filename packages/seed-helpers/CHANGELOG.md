# @osdk/seed-helpers

## 0.38.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/client@2.107.0

## 0.37.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [a462957]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/client@2.102.0

## 0.36.0

### Minor Changes

- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [7123173]
- Updated dependencies [e11de05]
  - @osdk/api@2.98.0
  - @osdk/client@2.98.0

## 0.35.0

### Minor Changes

- 7824c2c: Add `mergeSeedData(files, metadata)` to merge ontology and Foundry seed files and return a `Promise<FoundrySeedOutput>`. `compileSeedData` accepts both input formats and writes ontology JSON by default. Pass `"foundry"` as its fourth argument or use `--format foundry` on the CLI to write the full result.

  Add `AdminSeedBuilder.addAll` to merge an existing admin seed into the builder.

### Patch Changes

- Updated dependencies [696bac6]
- Updated dependencies [730df0d]
- Updated dependencies [0bfdfd7]
- Updated dependencies [8ae7abf]
  - @osdk/client@2.96.0
  - @osdk/api@2.96.0

## 0.34.0

### Minor Changes

- 1fb1034: Add admin user seeding through `AdminSeedBuilder` and `createFoundrySeed`, including selection of the current user.

  Rename the ontology seed helpers to `createOntologySeedWithMetadata` and `OntologySeed*`. The original exports remain available as deprecated aliases.

  Use the new ontology seed exports in the seed compiler and integration-testing client. The integration-testing client now requires `@osdk/seed-helpers` 0.34.0 or later within 0.x.

### Patch Changes

- Updated dependencies [a5bdff2]
- Updated dependencies [9a1c66b]
- Updated dependencies [7a3917d]
  - @osdk/api@2.95.0
  - @osdk/client@2.95.0

## 0.33.0

### Minor Changes

- 7a6dfaa: Allow undefined for any non-primary-key seed property, including properties marked required in ontology metadata. On create, undefined leaves the property empty. On update, undefined clears the property while omitted properties keep their values.

### Patch Changes

- Updated dependencies [358fbfa]
- Updated dependencies [1d0b110]
- Updated dependencies [eb1fc8f]
- Updated dependencies [e1ca298]
  - @osdk/client@2.88.0
  - @osdk/api@2.88.0

## 0.32.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [af66ef0]
- Updated dependencies [f7333d4]
  - @osdk/client@2.86.0
  - @osdk/api@2.86.0

## 0.31.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [aec9d54]
- Updated dependencies [488376f]
  - @osdk/client@2.67.0
  - @osdk/api@2.67.0

## 0.30.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [e3a381d]
- Updated dependencies [b1bb84a]
- Updated dependencies [aacb86b]
  - @osdk/api@2.65.0
  - @osdk/client@2.65.0

## 0.29.0

### Minor Changes

- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
- Updated dependencies [6cf2be9]
  - @osdk/client@2.60.0
  - @osdk/api@2.60.0

## 0.28.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.
- 38c812b: allow null values in seed builder update

### Patch Changes

- Updated dependencies [ab557b4]
  - @osdk/client@2.58.0
  - @osdk/api@2.58.0

## 0.27.0

### Minor Changes

- fb5b752: Reduce `@osdk/seed-compiler` to merging. Seed files are fed through a single `SeedBuilder` from `@osdk/seed-helpers`, which already validates objects, rejects duplicate primary keys, and deduplicates links — so the compiler's own wire-type tables and validator are gone, along with the `mergeSeedOutputs`, `validateSeedOutput`, and `schemaFromMetadata` exports. `compileSeedData` is the only remaining export and now takes `OntologyFullMetadata` in place of a `SchemaMap`. Sharing one builder lets a link reference objects from another seed file, and primary-key conflicts name the file that introduced them. Seed files may default-export either the `createSeed(...)` result (`{ output, context }`) or its `.output`; anything else is rejected with a message naming what was found instead. `SeedBuilder` now names the object type in its not-in-metadata error.

## 0.26.0

### Minor Changes

- cec01e5: Introduce the `@osdk/integration-testing` package for Ontology SDK integration-testing helpers, and add `SeedClient.set` for replacing the seeded state rather than adding to it.

### Patch Changes

- Updated dependencies [342c492]
  - @osdk/api@2.56.0
  - @osdk/client@2.56.0

## 0.25.0

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/client@2.55.0

## 0.24.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- Updated dependencies [c14abb8]
  - @osdk/client@2.53.0
  - @osdk/api@2.53.0

## 0.23.0

### Minor Changes

- fc3e4b9: Implement new seed builder with built-in validation

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/client@2.52.0

## 0.22.0

### Patch Changes

- @osdk/api@2.48.0

## 0.21.0

### Patch Changes

- @osdk/api@2.47.0

## 0.20.0

### Patch Changes

- @osdk/api@2.46.0

## 0.19.0

### Minor Changes

- 6010d45: Migrate @osdk/aip-core, @osdk/foundry-config-json, @osdk/seed-compiler, @osdk/seed-helpers, @osdk/oauth, @osdk/faux, and @osdk/osdk-docs-context to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (eleventh increment of the repo-wide oxc migration; the standard libraries). Each package is reformatted with oxfmt, with its newly-surfaced error-level lint rules turned off in a nested oxlint config to keep the change behavior-preserving.

### Patch Changes

- Updated dependencies [830d791]
  - @osdk/api@2.42.0

## 0.18.0

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0

## 0.17.0

### Patch Changes

- Updated dependencies [3e915ee]
  - @osdk/api@2.40.0

## 0.16.0

### Patch Changes

- @osdk/api@2.38.0

## 0.15.0

### Patch Changes

- @osdk/api@2.37.0

## 0.14.0

### Patch Changes

- @osdk/api@2.35.0

## 0.13.0

### Patch Changes

- Updated dependencies [db028a0]
- Updated dependencies [ab19740]
  - @osdk/api@2.34.0

## 0.12.0

### Patch Changes

- Updated dependencies [06adca1]
  - @osdk/api@2.32.0

## 0.11.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0

## 0.10.0

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0

## 0.9.0

### Patch Changes

- @osdk/api@2.28.0

## 0.8.0

### Patch Changes

- Updated dependencies [bd90dba]
  - @osdk/api@2.25.0

## 0.7.0

### Patch Changes

- Updated dependencies [a492285]
  - @osdk/api@2.24.0

## 0.6.0

### Patch Changes

- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/api@2.23.0

## 0.5.0

### Patch Changes

- Updated dependencies [1a07c91]
  - @osdk/api@2.21.0

## 0.4.0

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0

## 0.3.0

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [d962309]
  - @osdk/api@2.19.0

## 0.2.0

### Minor Changes

- d6f67f6: add seed data compiler. New `@osdk/seed-helpers` package exports `createSeed` and `SeedBuilder` for declaring typed seed objects and links. New `@osdk/seed-compiler` package compiles all top-level `.mts` files in a directory into a merged seed JSON (sorted by filename for deterministic output) for foundry-cli's local ontology server to load into SQLite on startup. Schema-aware validation (primary-key uniqueness, string format checks for `timestamp`/`date`/`datetime`/`long`/`decimal`) reads from `ontology-metadata.json` produced by the SDK generator, so the same compiler works against both ontology-as-code projects and imported ontologies.

### Patch Changes

- @osdk/api@2.18.0
