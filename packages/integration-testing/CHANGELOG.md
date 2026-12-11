# @osdk/integration-testing

## 0.22.0

### Minor Changes

- a05f806: Fix `createIntegrationServer` crashing when object types in the ontology metadata have no `implementsInterfaces` fields

### Patch Changes

- Updated dependencies [9ba9a8a]
- Updated dependencies [b19c572]
- Updated dependencies [d0cfd63]
  - @osdk/client@2.105.0
  - @osdk/api@2.105.0

## 0.21.0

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
  - @osdk/generator-converters.preview@0.67.0
  - @osdk/unit-testing@1.1.0

## 0.20.0

### Minor Changes

- ee1136a: Less noisy logging for non-imported interface types

### Patch Changes

- Updated dependencies [4ebde4f]
  - @osdk/client@2.94.0
  - @osdk/api@2.94.0

## 0.19.0

### Patch Changes

- Updated dependencies [749af7f]
- Updated dependencies [3282ead]
  - @osdk/api@2.92.0
  - @osdk/generator-converters.preview@0.66.0
  - @osdk/client@2.92.0
  - @osdk/unit-testing@1.1.0

## 0.18.0

### Minor Changes

- 7fd2775: Declare generated experimental ontology metadata as `unknown` without importing `@osdk/foundry.ontologies` or adding a generated dependency. Integration-testing also accepts metadata as `unknown`, avoiding type mismatches between platform SDK versions.

### Patch Changes

- Updated dependencies [5fade0a]
- Updated dependencies [a37fdfc]
- Updated dependencies [5d80e0f]
- Updated dependencies [0bcfdc9]
- Updated dependencies [f1a74a8]
- Updated dependencies [2e21fee]
- Updated dependencies [a37fdfc]
  - @osdk/client@2.91.0
  - @osdk/generator-converters.preview@0.65.0
  - @osdk/api@2.91.0
  - @osdk/unit-testing@1.1.0

## 0.17.0

### Minor Changes

- 0bd74bb: Drop unimported interfaces in integration testing server startup

### Patch Changes

- Updated dependencies [358fbfa]
- Updated dependencies [1d0b110]
- Updated dependencies [eb1fc8f]
- Updated dependencies [e1ca298]
  - @osdk/client@2.88.0
  - @osdk/api@2.88.0
  - @osdk/unit-testing@1.1.0
  - @osdk/generator-converters.preview@0.62.0

## 0.16.0

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [ef3e772]
- Updated dependencies [3c3014d]
- Updated dependencies [e674a83]
- Updated dependencies [8300415]
- Updated dependencies [9c93e57]
  - @osdk/api@2.87.0
  - @osdk/client@2.87.0
  - @osdk/generator-converters.preview@0.61.0
  - @osdk/unit-testing@1.1.0

## 0.15.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [af66ef0]
- Updated dependencies [f7333d4]
  - @osdk/client@2.86.0
  - @osdk/api@2.86.0
  - @osdk/generator-converters.preview@0.60.0
  - @osdk/unit-testing@1.1.0

## 0.14.0

### Patch Changes

- Updated dependencies [396ffce]
- Updated dependencies [a0c6e14]
- Updated dependencies [34c76cd]
- Updated dependencies [d0f3019]
  - @osdk/client@2.85.0
  - @osdk/api@2.85.0
  - @osdk/generator-converters.preview@0.59.0
  - @osdk/unit-testing@1.1.0

## 0.13.0

### Patch Changes

- Updated dependencies [e20b58d]
  - @osdk/unit-testing@1.0.0

## 0.12.0

### Patch Changes

- Updated dependencies [3677309]
- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
- Updated dependencies [bc63bd9]
  - @osdk/client@2.81.0
  - @osdk/api@2.81.0
  - @osdk/generator-converters.preview@0.56.0
  - @osdk/unit-testing@0.27.0

## 0.11.0

### Patch Changes

- Updated dependencies [d72c082]
  - @osdk/unit-testing@0.27.0
  - @osdk/client@2.78.0
  - @osdk/generator-converters.preview@0.55.0
  - @osdk/api@2.78.0

## 0.10.0

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
- Updated dependencies [bd50cd9]
- Updated dependencies [6f2b7e6]
  - @osdk/api@2.77.0
  - @osdk/client@2.77.0
  - @osdk/generator-converters.preview@0.54.0
  - @osdk/unit-testing@0.26.0

## 0.9.0

### Patch Changes

- Updated dependencies [a9fafd0]
- Updated dependencies [b1616e3]
- Updated dependencies [b8f103c]
  - @osdk/generator-converters.preview@0.53.0
  - @osdk/client@2.76.0
  - @osdk/unit-testing@0.26.0
  - @osdk/api@2.76.0

## 0.8.0

### Patch Changes

- Updated dependencies [aa9fe40]
- Updated dependencies [6ca7442]
- Updated dependencies [e316cb7]
  - @osdk/generator-converters.preview@0.52.0
  - @osdk/client@2.74.0
  - @osdk/unit-testing@0.26.0
  - @osdk/api@2.74.0

## 0.7.0

### Patch Changes

- Updated dependencies [9fa9a26]
  - @osdk/generator-converters.preview@0.51.0

## 0.6.0

### Minor Changes

- 5c8bdb0: Read the code and artifacts service URLs from FOUNDRY_SERVICE_DISCOVERY_V2 when installing the Foundry CLI, preserving routing paths and retaining the existing Foundry host fallback when discovery is not configured.

### Patch Changes

- Updated dependencies [688dd40]
- Updated dependencies [e108284]
  - @osdk/client@2.69.0
  - @osdk/api@2.69.0
  - @osdk/unit-testing@0.26.0
  - @osdk/generator-converters.preview@0.47.0

## 0.5.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [aec9d54]
- Updated dependencies [488376f]
  - @osdk/client@2.67.0
  - @osdk/api@2.67.0
  - @osdk/generator-converters.preview@0.45.0
  - @osdk/unit-testing@0.26.0

## 0.4.0

### Minor Changes

- cde832a: Warn instead of failing package installation when automatic Foundry CLI installation fails, and validate that it is installed when creating an integration client.

### Patch Changes

- Updated dependencies [3404eda]
  - @osdk/client@2.66.0
  - @osdk/unit-testing@0.25.0
  - @osdk/api@2.66.0
  - @osdk/generator-converters.preview@0.44.0

## 0.3.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [e3a381d]
- Updated dependencies [b1bb84a]
- Updated dependencies [aacb86b]
  - @osdk/api@2.65.0
  - @osdk/client@2.65.0
  - @osdk/generator-converters.preview@0.43.0
  - @osdk/unit-testing@0.25.0

## 0.2.0

### Minor Changes

- 54ed99f: Update postinstall script to skip installation when in development osdk-ts repo
- f3a7fd6: detect JEMMA token

### Patch Changes

- Updated dependencies [ab557b4]
- Updated dependencies [90cce42]
  - @osdk/client@2.58.0
  - @osdk/generator-converters.preview@0.36.0
  - @osdk/unit-testing@0.22.0
  - @osdk/api@2.58.0

## 0.1.0

### Minor Changes

- 638f2c9: Widen `@osdk/integration-testing` peer dependency ranges so a minor bump of a peer no longer forces a major version bump
- cec01e5: Introduce the `@osdk/integration-testing` package for Ontology SDK integration-testing helpers, and add `SeedClient.set` for replacing the seeded state rather than adding to it.

### Patch Changes

- Updated dependencies [7b85fa7]
- Updated dependencies [342c492]
  - @osdk/generator-converters.preview@0.34.0
  - @osdk/api@2.56.0
  - @osdk/client@2.56.0
