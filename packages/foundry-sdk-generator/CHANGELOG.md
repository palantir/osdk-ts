# @osdk/foundry-sdk-generator

## 2.108.0

### Patch Changes

- @osdk/api@2.108.0
- @osdk/client.unstable@2.108.0
- @osdk/client@2.108.0
- @osdk/generator-converters@2.108.0
- @osdk/generator-utils@2.108.0
- @osdk/generator@2.108.0

## 2.107.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/generator@2.107.0
  - @osdk/generator-converters@2.107.0
  - @osdk/client@2.107.0
  - @osdk/client.unstable@2.107.0
  - @osdk/generator-utils@2.107.0

## 2.106.0

### Patch Changes

- @osdk/api@2.106.0
- @osdk/client.unstable@2.106.0
- @osdk/client@2.106.0
- @osdk/generator-converters@2.106.0
- @osdk/generator-utils@2.106.0
- @osdk/generator@2.106.0

## 2.105.0

### Patch Changes

- Updated dependencies [9ba9a8a]
- Updated dependencies [b19c572]
- Updated dependencies [d0cfd63]
  - @osdk/client@2.105.0
  - @osdk/api@2.105.0
  - @osdk/client.unstable@2.105.0
  - @osdk/generator-converters@2.105.0
  - @osdk/generator-utils@2.105.0
  - @osdk/generator@2.105.0

## 2.104.0

### Patch Changes

- Updated dependencies [31ec1e1]
  - @osdk/client@2.104.0
  - @osdk/api@2.104.0
  - @osdk/client.unstable@2.104.0
  - @osdk/generator-converters@2.104.0
  - @osdk/generator-utils@2.104.0
  - @osdk/generator@2.104.0

## 2.103.0

### Patch Changes

- Updated dependencies [3beea92]
  - @osdk/client@2.103.0
  - @osdk/api@2.103.0
  - @osdk/client.unstable@2.103.0
  - @osdk/generator-converters@2.103.0
  - @osdk/generator-utils@2.103.0
  - @osdk/generator@2.103.0

## 2.102.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [a462957]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/client@2.102.0
  - @osdk/generator@2.102.0
  - @osdk/generator-converters@2.102.0
  - @osdk/client.unstable@2.102.0
  - @osdk/generator-utils@2.102.0

## 2.101.0

### Patch Changes

- Updated dependencies [16bc4e9]
- Updated dependencies [a9dc340]
- Updated dependencies [2f42b53]
  - @osdk/client@2.101.0
  - @osdk/client.unstable@2.101.0
  - @osdk/api@2.101.0
  - @osdk/generator-converters@2.101.0
  - @osdk/generator-utils@2.101.0
  - @osdk/generator@2.101.0

## 2.100.0

### Patch Changes

- Updated dependencies [6cdc4aa]
- Updated dependencies [7c1b423]
- Updated dependencies [4ef3d69]
  - @osdk/client@2.100.0
  - @osdk/api@2.100.0
  - @osdk/generator-converters@2.100.0
  - @osdk/generator@2.100.0
  - @osdk/client.unstable@2.100.0
  - @osdk/generator-utils@2.100.0

## 2.99.0

### Patch Changes

- @osdk/api@2.99.0
- @osdk/client.unstable@2.99.0
- @osdk/client@2.99.0
- @osdk/generator-converters@2.99.0
- @osdk/generator-utils@2.99.0
- @osdk/generator@2.99.0

## 2.98.0

### Minor Changes

- 8e86eae: Add types for function-backed action return values: `ActionMetadata.returnType` (an `ActionDataTypeDefinition`), the `ActionResult` namespace, `ActionReturnValue`, and a `ReturnValue` type parameter on `ActionEditResponse` and `ActionReturnTypeForOptions` (defaults keep existing types unchanged). The action metadata converter now fills in `returnType` and throws a `GeneratorError` for return types the OSDK cannot represent; the SDK generator's metadata resolver reports them as errors. Generated actions with a return type now export a `ReturnType` and type `applyAction` as `ActionReturnTypeForOptions<OP, ReturnType>`, and `@osdk/client` re-exports `ActionResult` and `ActionReturnValue` for the generated code.
- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [7123173]
- Updated dependencies [e11de05]
  - @osdk/api@2.98.0
  - @osdk/client@2.98.0
  - @osdk/generator@2.98.0
  - @osdk/generator-converters@2.98.0
  - @osdk/client.unstable@2.98.0
  - @osdk/generator-utils@2.98.0

## 2.97.0

### Patch Changes

- Updated dependencies [07d9262]
- Updated dependencies [dbdad58]
  - @osdk/client@2.97.0
  - @osdk/api@2.97.0
  - @osdk/client.unstable@2.97.0
  - @osdk/generator-converters@2.97.0
  - @osdk/generator-utils@2.97.0
  - @osdk/generator@2.97.0

## 2.96.0

### Patch Changes

- Updated dependencies [696bac6]
- Updated dependencies [097e7d5]
- Updated dependencies [730df0d]
- Updated dependencies [0bfdfd7]
- Updated dependencies [8ae7abf]
  - @osdk/client@2.96.0
  - @osdk/client.unstable@2.96.0
  - @osdk/api@2.96.0
  - @osdk/generator-converters@2.96.0
  - @osdk/generator-utils@2.96.0
  - @osdk/generator@2.96.0

## 2.95.0

### Patch Changes

- Updated dependencies [0f1892a]
- Updated dependencies [5c5709f]
- Updated dependencies [a5bdff2]
- Updated dependencies [9a1c66b]
- Updated dependencies [7a3917d]
  - @osdk/client.unstable@2.95.0
  - @osdk/generator@2.95.0
  - @osdk/api@2.95.0
  - @osdk/client@2.95.0
  - @osdk/generator-converters@2.95.0
  - @osdk/generator-utils@2.95.0

## 2.94.0

### Patch Changes

- Updated dependencies [4ebde4f]
  - @osdk/client@2.94.0
  - @osdk/api@2.94.0
  - @osdk/client.unstable@2.94.0
  - @osdk/generator-converters@2.94.0
  - @osdk/generator-utils@2.94.0
  - @osdk/generator@2.94.0

## 2.93.0

### Patch Changes

- Updated dependencies [4ca8bbe]
- Updated dependencies [f5e52d1]
  - @osdk/client@2.93.0
  - @osdk/api@2.93.0
  - @osdk/client.unstable@2.93.0
  - @osdk/generator-converters@2.93.0
  - @osdk/generator-utils@2.93.0
  - @osdk/generator@2.93.0

## 2.92.0

### Patch Changes

- Updated dependencies [4d5f672]
- Updated dependencies [749af7f]
  - @osdk/generator@2.92.0
  - @osdk/api@2.92.0
  - @osdk/client@2.92.0
  - @osdk/client.unstable@2.92.0
  - @osdk/generator-converters@2.92.0
  - @osdk/generator-utils@2.92.0

## 2.91.0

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
- Updated dependencies [7fd2775]
  - @osdk/client@2.91.0
  - @osdk/generator@2.91.0
  - @osdk/api@2.91.0
  - @osdk/client.unstable@2.91.0
  - @osdk/generator-converters@2.91.0
  - @osdk/generator-utils@2.91.0

## 2.90.0

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0
  - @osdk/client@2.90.0
  - @osdk/generator@2.90.0
  - @osdk/generator-converters@2.90.0
  - @osdk/client.unstable@2.90.0
  - @osdk/generator-utils@2.90.0

## 2.89.0

### Patch Changes

- Updated dependencies [62ebddd]
  - @osdk/client@2.89.0
  - @osdk/generator@2.89.0
  - @osdk/api@2.89.0
  - @osdk/client.unstable@2.89.0
  - @osdk/generator-converters@2.89.0
  - @osdk/generator-utils@2.89.0

## 2.88.0

### Patch Changes

- Updated dependencies [358fbfa]
- Updated dependencies [1d0b110]
- Updated dependencies [eb1fc8f]
- Updated dependencies [e1ca298]
  - @osdk/client@2.88.0
  - @osdk/api@2.88.0
  - @osdk/generator@2.88.0
  - @osdk/generator-converters@2.88.0
  - @osdk/client.unstable@2.88.0
  - @osdk/generator-utils@2.88.0

## 2.87.0

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [3c3014d]
- Updated dependencies [e674a83]
- Updated dependencies [8300415]
- Updated dependencies [9c93e57]
  - @osdk/api@2.87.0
  - @osdk/client@2.87.0
  - @osdk/generator@2.87.0
  - @osdk/generator-converters@2.87.0
  - @osdk/client.unstable@2.87.0
  - @osdk/generator-utils@2.87.0

## 2.86.0

### Minor Changes

- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [af66ef0]
- Updated dependencies [6b9b2c0]
- Updated dependencies [f7333d4]
  - @osdk/client@2.86.0
  - @osdk/client.unstable@2.86.0
  - @osdk/api@2.86.0
  - @osdk/generator-converters@2.86.0
  - @osdk/generator@2.86.0
  - @osdk/generator-utils@2.86.0

## 2.85.0

### Minor Changes

- 94e35b4: Propagate the generator TRACE_ID environment variable as valid B3 trace context on ontology metadata requests for log correlation.
- a0c6e14: New TimeSeriesReference action parameter

### Patch Changes

- Updated dependencies [396ffce]
- Updated dependencies [646d01d]
- Updated dependencies [a0c6e14]
  - @osdk/client@2.85.0
  - @osdk/client.unstable@2.85.0
  - @osdk/generator-converters@2.85.0
  - @osdk/api@2.85.0
  - @osdk/generator@2.85.0
  - @osdk/generator-utils@2.85.0

## 2.84.0

### Patch Changes

- @osdk/api@2.84.0
- @osdk/client.unstable@2.84.0
- @osdk/client@2.84.0
- @osdk/generator-converters@2.84.0
- @osdk/generator-utils@2.84.0
- @osdk/generator@2.84.0

## 2.83.0

### Patch Changes

- Updated dependencies [4c59807]
  - @osdk/client.unstable@2.83.0
  - @osdk/client@2.83.0
  - @osdk/api@2.83.0
  - @osdk/generator-converters@2.83.0
  - @osdk/generator-utils@2.83.0
  - @osdk/generator@2.83.0

## 2.82.0

### Minor Changes

- 553461f: Add client generation for agents.

### Patch Changes

- Updated dependencies [9f97981]
- Updated dependencies [553461f]
  - @osdk/api@2.82.0
  - @osdk/client@2.82.0
  - @osdk/generator-converters@2.82.0
  - @osdk/generator@2.82.0
  - @osdk/client.unstable@2.82.0
  - @osdk/generator-utils@2.82.0

## 2.81.0

### Patch Changes

- Updated dependencies [3677309]
- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
  - @osdk/client@2.81.0
  - @osdk/api@2.81.0
  - @osdk/generator@2.81.0
  - @osdk/generator-converters@2.81.0
  - @osdk/client.unstable@2.81.0
  - @osdk/generator-utils@2.81.0

## 2.80.0

### Patch Changes

- Updated dependencies [e9bf2de]
  - @osdk/client.unstable@2.80.0
  - @osdk/client@2.80.0
  - @osdk/api@2.80.0
  - @osdk/generator-converters@2.80.0
  - @osdk/generator-utils@2.80.0
  - @osdk/generator@2.80.0

## 2.79.0

### Patch Changes

- Updated dependencies [86c708b]
  - @osdk/api@2.79.0
  - @osdk/client@2.79.0
  - @osdk/client.unstable@2.79.0
  - @osdk/generator-converters@2.79.0
  - @osdk/generator-utils@2.79.0
  - @osdk/generator@2.79.0

## 2.78.0

### Patch Changes

- Updated dependencies [533f264]
  - @osdk/client.unstable@2.78.0
  - @osdk/client@2.78.0
  - @osdk/api@2.78.0
  - @osdk/generator-converters@2.78.0
  - @osdk/generator-utils@2.78.0
  - @osdk/generator@2.78.0

## 2.77.0

### Minor Changes

- 6f2b7e6: Remove package.json creation duplication from the OSDK generators

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
- Updated dependencies [bd50cd9]
  - @osdk/api@2.77.0
  - @osdk/client@2.77.0
  - @osdk/generator@2.77.0
  - @osdk/generator-converters@2.77.0
  - @osdk/client.unstable@2.77.0
  - @osdk/generator-utils@2.77.0

## 2.76.0

### Patch Changes

- Updated dependencies [b1616e3]
- Updated dependencies [21a0d8c]
- Updated dependencies [b8f103c]
- Updated dependencies [0c09251]
- Updated dependencies [a38af5a]
  - @osdk/client@2.76.0
  - @osdk/client.unstable@2.76.0
  - @osdk/shared.client.impl@1.15.0
  - @osdk/api@2.76.0
  - @osdk/generator-converters@2.76.0
  - @osdk/generator-utils@2.76.0
  - @osdk/generator@2.76.0

## 2.75.0

### Patch Changes

- Updated dependencies [a3dd285]
  - @osdk/client@2.75.0
  - @osdk/api@2.75.0
  - @osdk/client.unstable@2.75.0
  - @osdk/generator-converters@2.75.0
  - @osdk/generator-utils@2.75.0
  - @osdk/generator@2.75.0

## 2.74.0

### Minor Changes

- e2539c9: Split safe compile time error messages during ontology metadata resolver

### Patch Changes

- Updated dependencies [6ca7442]
- Updated dependencies [f2e0591]
  - @osdk/client@2.74.0
  - @osdk/generator@2.74.0
  - @osdk/api@2.74.0
  - @osdk/client.unstable@2.74.0
  - @osdk/generator-converters@2.74.0
  - @osdk/generator-utils@2.74.0

## 2.73.0

### Patch Changes

- @osdk/api@2.73.0
- @osdk/client.unstable@2.73.0
- @osdk/client@2.73.0
- @osdk/generator-converters@2.73.0
- @osdk/generator-utils@2.73.0
- @osdk/generator@2.73.0

## 2.72.0

### Patch Changes

- Updated dependencies [1172332]
  - @osdk/client@2.72.0
  - @osdk/api@2.72.0
  - @osdk/client.unstable@2.72.0
  - @osdk/generator-converters@2.72.0
  - @osdk/generator-utils@2.72.0
  - @osdk/generator@2.72.0

## 2.71.0

### Minor Changes

- 528d0ca: Add support for generating and executing query functions using semantic version ranges on ontology branches.

### Patch Changes

- Updated dependencies [ae55749]
- Updated dependencies [528d0ca]
  - @osdk/generator-converters@2.71.0
  - @osdk/generator@2.71.0
  - @osdk/client@2.71.0
  - @osdk/api@2.71.0
  - @osdk/client.unstable@2.71.0
  - @osdk/generator-utils@2.71.0

## 2.70.0

### Patch Changes

- Updated dependencies [e13da8f]
  - @osdk/client.unstable@2.70.0
  - @osdk/client@2.70.0
  - @osdk/api@2.70.0
  - @osdk/generator-converters@2.70.0
  - @osdk/generator-utils@2.70.0
  - @osdk/generator@2.70.0

## 2.69.0

### Patch Changes

- Updated dependencies [688dd40]
- Updated dependencies [e108284]
  - @osdk/client@2.69.0
  - @osdk/api@2.69.0
  - @osdk/client.unstable@2.69.0
  - @osdk/generator-converters@2.69.0
  - @osdk/generator-utils@2.69.0
  - @osdk/generator@2.69.0

## 2.68.0

### Patch Changes

- Updated dependencies [8f47483]
- Updated dependencies [e37d2eb]
  - @osdk/client.unstable@2.68.0
  - @osdk/client@2.68.0
  - @osdk/api@2.68.0
  - @osdk/generator-converters@2.68.0
  - @osdk/generator-utils@2.68.0
  - @osdk/generator@2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

### Patch Changes

- Updated dependencies [aec9d54]
- Updated dependencies [43bfe44]
- Updated dependencies [488376f]
  - @osdk/client@2.67.0
  - @osdk/client.unstable@2.67.0
  - @osdk/api@2.67.0
  - @osdk/client.unstable.tpsa@0.16.0
  - @osdk/generator@2.67.0
  - @osdk/generator-converters@2.67.0
  - @osdk/generator-utils@2.67.0
  - @osdk/shared.client.impl@1.14.0

## 2.66.0

### Patch Changes

- Updated dependencies [3404eda]
  - @osdk/client@2.66.0
  - @osdk/api@2.66.0
  - @osdk/client.unstable@2.66.0
  - @osdk/generator-converters@2.66.0
  - @osdk/generator-utils@2.66.0
  - @osdk/generator@2.66.0

## 2.65.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [e3a381d]
- Updated dependencies [b1bb84a]
- Updated dependencies [aacb86b]
  - @osdk/api@2.65.0
  - @osdk/client@2.65.0
  - @osdk/generator@2.65.0
  - @osdk/generator-converters@2.65.0
  - @osdk/client.unstable@2.65.0
  - @osdk/generator-utils@2.65.0

## 2.64.0

### Patch Changes

- Updated dependencies [6adfde4]
- Updated dependencies [06cd3ea]
  - @osdk/client@2.64.0
  - @osdk/api@2.64.0
  - @osdk/client.unstable@2.64.0
  - @osdk/generator-converters@2.64.0
  - @osdk/generator-utils@2.64.0
  - @osdk/generator@2.64.0

## 2.63.0

### Patch Changes

- Updated dependencies [08ba782]
  - @osdk/api@2.63.0
  - @osdk/client@2.63.0
  - @osdk/generator@2.63.0
  - @osdk/generator-converters@2.63.0
  - @osdk/client.unstable@2.63.0
  - @osdk/generator-utils@2.63.0

## 2.62.0

### Patch Changes

- Updated dependencies [691c32e]
- Updated dependencies [13649db]
  - @osdk/client@2.62.0
  - @osdk/api@2.62.0
  - @osdk/client.unstable@2.62.0
  - @osdk/generator-converters@2.62.0
  - @osdk/generator-utils@2.62.0
  - @osdk/generator@2.62.0

## 2.61.0

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
  - @osdk/api@2.61.0
  - @osdk/client@2.61.0
  - @osdk/generator@2.61.0
  - @osdk/generator-converters@2.61.0
  - @osdk/client.unstable@2.61.0
  - @osdk/generator-utils@2.61.0

## 2.60.0

### Minor Changes

- e879ad7: Bump platform SDKs and add loadOntologyDefinedDerivedProperties flag, which defaults to true
- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
- Updated dependencies [6cf2be9]
  - @osdk/generator-converters@2.60.0
  - @osdk/generator@2.60.0
  - @osdk/client@2.60.0
  - @osdk/api@2.60.0
  - @osdk/client.unstable@2.60.0
  - @osdk/generator-utils@2.60.0

## 2.59.0

### Patch Changes

- Updated dependencies [4ae6d8b]
- Updated dependencies [1aff7f4]
  - @osdk/api@2.59.0
  - @osdk/client@2.59.0
  - @osdk/client.unstable@2.59.0
  - @osdk/generator-converters@2.59.0
  - @osdk/generator-utils@2.59.0
  - @osdk/generator@2.59.0

## 2.58.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.
- 90cce42: Generate ontology metadata under experimental path

### Patch Changes

- Updated dependencies [ab557b4]
- Updated dependencies [90cce42]
  - @osdk/client@2.58.0
  - @osdk/generator@2.58.0
  - @osdk/generator-converters@2.58.0
  - @osdk/api@2.58.0
  - @osdk/client.unstable@2.58.0
  - @osdk/generator-utils@2.58.0

## 2.57.0

### Patch Changes

- Updated dependencies [e9d7ffa]
  - @osdk/client.unstable@2.57.0
  - @osdk/client@2.57.0
  - @osdk/api@2.57.0
  - @osdk/generator-converters@2.57.0
  - @osdk/generator-utils@2.57.0
  - @osdk/generator@2.57.0

## 2.56.0

### Patch Changes

- Updated dependencies [342c492]
  - @osdk/api@2.56.0
  - @osdk/client@2.56.0
  - @osdk/client.unstable@2.56.0
  - @osdk/generator-converters@2.56.0
  - @osdk/generator-utils@2.56.0
  - @osdk/generator@2.56.0

## 2.55.0

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/client@2.55.0
  - @osdk/generator@2.55.0
  - @osdk/generator-converters@2.55.0
  - @osdk/client.unstable@2.55.0
  - @osdk/generator-utils@2.55.0

## 2.54.0

### Minor Changes

- 8bd0053: Gate ontology metadata generation behind the additive, opt-in `--experimentalOntologyMetadata` flag, replacing the unreleased negative `--disableOntologyMetadataExport`

### Patch Changes

- @osdk/api@2.54.0
- @osdk/client.unstable@2.54.0
- @osdk/client@2.54.0
- @osdk/generator-converters@2.54.0
- @osdk/generator-utils@2.54.0
- @osdk/generator@2.54.0

## 2.53.0

### Minor Changes

- 5bd3024: Type the ontology metadata json subpath per resolution mode instead of per generated package type, and honor --generateOntologyMetadata when generating sources in place (without --asPackage)
- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- Updated dependencies [5bd3024]
- Updated dependencies [c14abb8]
  - @osdk/generator@2.53.0
  - @osdk/client@2.53.0
  - @osdk/generator-converters@2.53.0
  - @osdk/api@2.53.0
  - @osdk/client.unstable@2.53.0
  - @osdk/generator-utils@2.53.0

## 2.52.0

### Minor Changes

- 913563f: Generated SDKs now ship the full ontology metadata as a typed `./experimental/ontology-metadata` subpath export.

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/client@2.52.0
  - @osdk/generator-converters@2.52.0
  - @osdk/generator@2.52.0
  - @osdk/client.unstable@2.52.0
  - @osdk/generator-utils@2.52.0

## 2.51.0

### Patch Changes

- Updated dependencies [b99b0bb]
- Updated dependencies [d96b5de]
  - @osdk/api@2.51.0
  - @osdk/client@2.51.0
  - @osdk/client.unstable@2.51.0
  - @osdk/generator-converters@2.51.0
  - @osdk/generator-utils@2.51.0
  - @osdk/generator@2.51.0

## 2.50.0

### Patch Changes

- Updated dependencies [a754871]
  - @osdk/generator-utils@2.50.0
  - @osdk/api@2.50.0
  - @osdk/client.unstable@2.50.0
  - @osdk/client@2.50.0
  - @osdk/generator-converters@2.50.0
  - @osdk/generator@2.50.0

## 2.49.0

### Patch Changes

- @osdk/api@2.49.0
- @osdk/client.unstable@2.49.0
- @osdk/client@2.49.0
- @osdk/generator-converters@2.49.0
- @osdk/generator-utils@2.49.0
- @osdk/generator@2.49.0

## 2.48.0

### Patch Changes

- Updated dependencies [079b488]
- Updated dependencies [b46473d]
  - @osdk/generator-utils@2.48.0
  - @osdk/client@2.48.0
  - @osdk/api@2.48.0
  - @osdk/client.unstable@2.48.0
  - @osdk/generator-converters@2.48.0
  - @osdk/generator@2.48.0

## 2.47.0

### Minor Changes

- cbeaccc: Add branch to package.json

### Patch Changes

- @osdk/api@2.47.0
- @osdk/client.unstable@2.47.0
- @osdk/client@2.47.0
- @osdk/generator-converters@2.47.0
- @osdk/generator-utils@2.47.0
- @osdk/generator@2.47.0

## 2.46.0

### Patch Changes

- Updated dependencies [c26e051]
  - @osdk/client@2.46.0
  - @osdk/api@2.46.0
  - @osdk/client.unstable@2.46.0
  - @osdk/generator-converters@2.46.0
  - @osdk/generator-utils@2.46.0
  - @osdk/generator@2.46.0

## 2.45.0

### Patch Changes

- Updated dependencies [db2bfa2]
- Updated dependencies [cbf692b]
  - @osdk/client@2.45.0
  - @osdk/api@2.45.0
  - @osdk/client.unstable@2.45.0
  - @osdk/generator-converters@2.45.0
  - @osdk/generator-utils@2.45.0
  - @osdk/generator@2.45.0

## 2.44.0

### Patch Changes

- Updated dependencies [f29a4df]
- Updated dependencies [1b33456]
- Updated dependencies [ffa3daa]
  - @osdk/generator@2.44.0
  - @osdk/client.unstable.tpsa@0.15.0
  - @osdk/client.unstable@2.44.0
  - @osdk/client@2.44.0
  - @osdk/api@2.44.0
  - @osdk/generator-converters@2.44.0
  - @osdk/generator-utils@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [3c48f5a]
- Updated dependencies [566ecd3]
  - @osdk/client@2.43.0
  - @osdk/api@2.43.0
  - @osdk/client.unstable@2.43.0
  - @osdk/generator-converters@2.43.0
  - @osdk/generator-utils@2.43.0
  - @osdk/generator@2.43.0

## 2.42.0

### Patch Changes

- Updated dependencies [830d791]
- Updated dependencies [0021ee4]
  - @osdk/api@2.42.0
  - @osdk/client.unstable@2.42.0
  - @osdk/client.unstable.tpsa@0.14.0
  - @osdk/client@2.42.0
  - @osdk/generator-converters@2.42.0
  - @osdk/generator-utils@2.42.0
  - @osdk/generator@2.42.0

## 2.41.0

### Minor Changes

- 15a35f2: Add CipherText support for codegen and implement decryption interface

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/client@2.41.0
  - @osdk/api@2.41.0
  - @osdk/generator-converters@2.41.0
  - @osdk/generator@2.41.0
  - @osdk/client.unstable@2.41.0
  - @osdk/generator-utils@2.41.0

## 2.40.0

### Minor Changes

- 3e915ee: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [3e915ee]
- Updated dependencies [742fe69]
- Updated dependencies [ac0303b]
  - @osdk/generator-converters@2.40.0
  - @osdk/generator@2.40.0
  - @osdk/client@2.40.0
  - @osdk/api@2.40.0
  - @osdk/client.unstable@2.40.0
  - @osdk/generator-utils@2.40.0

## 2.39.0

### Patch Changes

- Updated dependencies [397ce96]
  - @osdk/client.unstable@2.39.0
  - @osdk/client@2.39.0
  - @osdk/api@2.39.0
  - @osdk/generator-converters@2.39.0
  - @osdk/generator-utils@2.39.0
  - @osdk/generator@2.39.0

## 2.38.0

### Patch Changes

- Updated dependencies [11c7eb8]
- Updated dependencies [bbb89ce]
  - @osdk/client@2.38.0
  - @osdk/api@2.38.0
  - @osdk/client.unstable@2.38.0
  - @osdk/generator-converters@2.38.0
  - @osdk/generator-utils@2.38.0
  - @osdk/generator@2.38.0

## 2.37.0

### Patch Changes

- Updated dependencies [b174a28]
- Updated dependencies [75a5c26]
- Updated dependencies [915d245]
- Updated dependencies [ff11b06]
- Updated dependencies [01bea93]
  - @osdk/client@2.37.0
  - @osdk/shared.client.impl@1.13.0
  - @osdk/api@2.37.0
  - @osdk/client.unstable@2.37.0
  - @osdk/generator-converters@2.37.0
  - @osdk/generator-utils@2.37.0
  - @osdk/generator@2.37.0

## 2.36.0

### Patch Changes

- Updated dependencies [83d2603]
  - @osdk/client@2.36.0
  - @osdk/api@2.36.0
  - @osdk/client.unstable@2.36.0
  - @osdk/generator-converters@2.36.0
  - @osdk/generator-utils@2.36.0
  - @osdk/generator@2.36.0

## 2.35.0

### Patch Changes

- Updated dependencies [54dc175]
  - @osdk/generator@2.35.0
  - @osdk/api@2.35.0
  - @osdk/client.unstable@2.35.0
  - @osdk/client@2.35.0
  - @osdk/generator-converters@2.35.0
  - @osdk/generator-utils@2.35.0

## 2.34.0

### Minor Changes

- db028a0: Add optional struct param support for actions.

### Patch Changes

- Updated dependencies [db028a0]
- Updated dependencies [ab19740]
  - @osdk/generator-converters@2.34.0
  - @osdk/client@2.34.0
  - @osdk/api@2.34.0
  - @osdk/generator@2.34.0
  - @osdk/client.unstable@2.34.0
  - @osdk/generator-utils@2.34.0

## 2.33.0

### Patch Changes

- @osdk/api@2.33.0
- @osdk/client.unstable@2.33.0
- @osdk/client@2.33.0
- @osdk/generator-converters@2.33.0
- @osdk/generator-utils@2.33.0
- @osdk/generator@2.33.0

## 2.32.0

### Patch Changes

- Updated dependencies [b5d0a61]
- Updated dependencies [06adca1]
- Updated dependencies [833f47a]
- Updated dependencies [79f8a6e]
  - @osdk/client.unstable@2.32.0
  - @osdk/client@2.32.0
  - @osdk/api@2.32.0
  - @osdk/generator@2.32.0
  - @osdk/generator-converters@2.32.0
  - @osdk/generator-utils@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0
  - @osdk/client@2.31.0
  - @osdk/client.unstable@2.31.0
  - @osdk/generator-converters@2.31.0
  - @osdk/generator-utils@2.31.0
  - @osdk/generator@2.31.0

## 2.30.0

### Patch Changes

- Updated dependencies [db8df24]
  - @osdk/client@2.30.0
  - @osdk/api@2.30.0
  - @osdk/client.unstable@2.30.0
  - @osdk/generator-converters@2.30.0
  - @osdk/generator-utils@2.30.0
  - @osdk/generator@2.30.0

## 2.29.0

### Minor Changes

- 08e921c: Bump `foundry-platform-typescript` catalog to 2.63.0 and surface the new CBAC/MANDATORY marking subtype on `ObjectMetadata.Property` via a new `typeMetadata` discriminated-union field. For marking properties, `typeMetadata` is `{ type: "marking"; subtype?: "CBAC" | "MANDATORY" }`, letting consumers distinguish classification-based markings from mandatory markings on object property columns. Future per-`type` metadata should be added as additional variants of `typeMetadata` rather than as new top-level optionals on `Property`.

### Patch Changes

- Updated dependencies [08e921c]
- Updated dependencies [4b38963]
- Updated dependencies [9081e32]
  - @osdk/api@2.29.0
  - @osdk/generator-converters@2.29.0
  - @osdk/client@2.29.0
  - @osdk/generator@2.29.0
  - @osdk/client.unstable@2.29.0
  - @osdk/generator-utils@2.29.0

## 2.28.0

### Patch Changes

- Updated dependencies [a5066b5]
- Updated dependencies [3e03544]
- Updated dependencies [13132b8]
  - @osdk/client@2.28.0
  - @osdk/api@2.28.0
  - @osdk/client.unstable@2.28.0
  - @osdk/generator-converters@2.28.0
  - @osdk/generator-utils@2.28.0
  - @osdk/generator@2.28.0

## 2.27.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

### Patch Changes

- Updated dependencies [5ff7aa5]
  - @osdk/client@2.27.0
  - @osdk/generator@2.27.0
  - @osdk/generator-converters@2.27.0
  - @osdk/api@2.27.0
  - @osdk/client.unstable@2.27.0
  - @osdk/generator-utils@2.27.0

## 2.26.0

### Patch Changes

- @osdk/api@2.26.0
- @osdk/client.unstable@2.26.0
- @osdk/client@2.26.0
- @osdk/generator-converters@2.26.0
- @osdk/generator-utils@2.26.0
- @osdk/generator@2.26.0

## 2.25.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [8965bdf]
- Updated dependencies [8965bdf]
- Updated dependencies [bd90dba]
- Updated dependencies [643c450]
- Updated dependencies [d0845dd]
  - @osdk/client@2.25.0
  - @osdk/generator@2.25.0
  - @osdk/generator-converters@2.25.0
  - @osdk/api@2.25.0
  - @osdk/client.unstable@2.25.0
  - @osdk/generator-utils@2.25.0

## 2.24.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

### Patch Changes

- Updated dependencies [a492285]
- Updated dependencies [60aff19]
- Updated dependencies [35ad6d1]
- Updated dependencies [6923158]
  - @osdk/api@2.24.0
  - @osdk/client@2.24.0
  - @osdk/generator@2.24.0
  - @osdk/generator-converters@2.24.0
  - @osdk/client.unstable@2.24.0
  - @osdk/generator-utils@2.24.0

## 2.23.0

### Minor Changes

- 9fb5afb: Emit structured `service.1` JSON logs to stdout for log forwarders, with timing for ontology metadata loading and OSDK package generation phases. Reads `JOB_ID` and `TRACE_ID` from env and threads them into every record's params for cross-process correlation. The previous human-readable console output (via consola) has been removed; the CLI now exits with a non-zero status code on failure.

### Patch Changes

- Updated dependencies [9fb5afb]
- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/generator@2.23.0
  - @osdk/generator-converters@2.23.0
  - @osdk/api@2.23.0
  - @osdk/client@2.23.0
  - @osdk/client.unstable@2.23.0
  - @osdk/generator-utils@2.23.0

## 2.22.0

### Patch Changes

- @osdk/api@2.22.0
- @osdk/client.unstable@2.22.0
- @osdk/client@2.22.0
- @osdk/generator-utils@2.22.0
- @osdk/generator@2.22.0

## 2.21.0

### Patch Changes

- Updated dependencies [1a07c91]
- Updated dependencies [2db1450]
  - @osdk/api@2.21.0
  - @osdk/client@2.21.0
  - @osdk/generator@2.21.0
  - @osdk/client.unstable@2.21.0
  - @osdk/generator-utils@2.21.0

## 2.20.0

### Patch Changes

- Updated dependencies [f90a2da]
- Updated dependencies [9eb67e4]
- Updated dependencies [51b3bce]
- Updated dependencies [75f877f]
  - @osdk/client@2.20.0
  - @osdk/api@2.20.0
  - @osdk/generator@2.20.0
  - @osdk/client.unstable@2.20.0
  - @osdk/generator-utils@2.20.0

## 2.19.0

### Minor Changes

- 02c796c: Array Reducers and Struct Main Value support

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [2a2b672]
- Updated dependencies [d962309]
  - @osdk/generator@2.19.0
  - @osdk/client@2.19.0
  - @osdk/api@2.19.0
  - @osdk/client.unstable@2.19.0
  - @osdk/generator-utils@2.19.0

## 2.18.0

### Patch Changes

- Updated dependencies [69ebc43]
- Updated dependencies [85a248d]
  - @osdk/client@2.18.0
  - @osdk/api@2.18.0
  - @osdk/client.unstable@2.18.0
  - @osdk/generator-utils@2.18.0
  - @osdk/generator@2.18.0

## 2.17.0

### Patch Changes

- Updated dependencies [147166c]
  - @osdk/api@2.17.0
  - @osdk/client@2.17.0
  - @osdk/client.unstable@2.17.0
  - @osdk/generator-utils@2.17.0
  - @osdk/generator@2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [ebc5f0c]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0
  - @osdk/client@2.16.0
  - @osdk/client.unstable@2.16.0
  - @osdk/client.unstable.tpsa@0.13.0
  - @osdk/generator@2.16.0
  - @osdk/generator-utils@2.16.0
  - @osdk/shared.client.impl@1.12.0

## 2.15.0

### Patch Changes

- Updated dependencies [203331e]
  - @osdk/client@2.15.0
  - @osdk/api@2.15.0
  - @osdk/client.unstable@2.15.0
  - @osdk/generator-utils@2.15.0
  - @osdk/generator@2.15.0

## 2.14.0

### Minor Changes

- bab1421: Add check for bundling to ensure entry points work even if dev deps change.

### Patch Changes

- Updated dependencies [f12977d]
- Updated dependencies [eb36e21]
- Updated dependencies [d892397]
- Updated dependencies [c5a6047]
- Updated dependencies [45be476]
- Updated dependencies [bab1421]
- Updated dependencies [2f40eee]
- Updated dependencies [20e9678]
  - @osdk/client@2.14.0
  - @osdk/client.unstable.tpsa@0.12.0
  - @osdk/client.unstable@2.14.0
  - @osdk/api@2.14.0
  - @osdk/generator-utils@2.14.0
  - @osdk/generator@2.14.0

## 2.13.0

### Patch Changes

- Updated dependencies [7b457a5]
  - @osdk/client@2.13.0
  - @osdk/api@2.13.0
  - @osdk/client.unstable@2.13.0
  - @osdk/generator-utils@2.13.0
  - @osdk/generator@2.13.0

## 2.12.0

### Patch Changes

- Updated dependencies [19b7913]
- Updated dependencies [01fbb74]
- Updated dependencies [91f34a9]
- Updated dependencies [df1a4f8]
- Updated dependencies [46a00bc]
- Updated dependencies [267f324]
  - @osdk/client@2.12.0
  - @osdk/api@2.12.0
  - @osdk/shared.client.impl@1.11.0
  - @osdk/generator@2.12.0
  - @osdk/client.unstable@2.12.0
  - @osdk/generator-utils@2.12.0

## 2.11.0

### Patch Changes

- Updated dependencies [a6f4208]
- Updated dependencies [58248f8]
- Updated dependencies [e456da5]
  - @osdk/client.unstable@2.11.0
  - @osdk/client@2.11.0
  - @osdk/api@2.11.0
  - @osdk/generator-utils@2.11.0
  - @osdk/generator@2.11.0

## 2.10.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

### Patch Changes

- Updated dependencies [29ab35a]
- Updated dependencies [0fb9c8a]
- Updated dependencies [f01a8f4]
- Updated dependencies [f34a1ce]
- Updated dependencies [7e7f70b]
  - @osdk/generator@2.10.0
  - @osdk/client@2.10.0
  - @osdk/client.unstable.tpsa@0.11.0
  - @osdk/shared.client.impl@1.10.0
  - @osdk/client.unstable@2.10.0
  - @osdk/generator-utils@2.10.0
  - @osdk/api@2.10.0

## 2.9.0

### Minor Changes

- cbc8e9c: Add recursive query support
- 1d2e6c7: Bump rollup dep with ^

### Patch Changes

- Updated dependencies [f8b9f12]
- Updated dependencies [bcf359f]
- Updated dependencies [0b349bd]
- Updated dependencies [12f9b36]
- Updated dependencies [cbc8e9c]
- Updated dependencies [9171453]
- Updated dependencies [e8d14a0]
- Updated dependencies [51ccca8]
- Updated dependencies [fb85818]
- Updated dependencies [ec06b26]
- Updated dependencies [3390ea2]
- Updated dependencies [2394ca7]
- Updated dependencies [48e0cab]
  - @osdk/client@2.9.0
  - @osdk/shared.client.impl@1.9.0
  - @osdk/generator@2.9.0
  - @osdk/api@2.9.0
  - @osdk/client.unstable@2.9.0
  - @osdk/generator-utils@2.9.0

## 2.8.0

### Minor Changes

- 322c5bc: Simulated release
- abb0e0f: Bump Platform SDK dependencies
- c8384de: Add experimental branch param.
- 16e5112: Update package lock
- ad0bf7d: Fix generator
- 4df8696: Validate --linkTypes references missing object types in foundry-sdk-generator
- 35f2f1a: Add Media inputs/outputs for Queries
- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type
- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [c40444b]
- Updated dependencies [4bb9769]
- Updated dependencies [09e5659]
- Updated dependencies [abb0e0f]
- Updated dependencies [fceb4ce]
- Updated dependencies [520398c]
- Updated dependencies [73e617e]
- Updated dependencies [cbfa135]
- Updated dependencies [c8384de]
- Updated dependencies [f294f5a]
- Updated dependencies [dfc8019]
- Updated dependencies [599426b]
- Updated dependencies [e64bf0b]
- Updated dependencies [f487a6a]
- Updated dependencies [27a5902]
- Updated dependencies [e462938]
- Updated dependencies [f4604c2]
- Updated dependencies [642be5f]
- Updated dependencies [baba327]
- Updated dependencies [8825f8c]
- Updated dependencies [2b01323]
- Updated dependencies [8c60682]
- Updated dependencies [dda14be]
- Updated dependencies [ffc6efe]
- Updated dependencies [2855223]
- Updated dependencies [6499ff9]
- Updated dependencies [15e1686]
- Updated dependencies [034081a]
- Updated dependencies [1706c79]
- Updated dependencies [26cec61]
- Updated dependencies [0df859a]
- Updated dependencies [d1ad4d1]
- Updated dependencies [0d174a2]
- Updated dependencies [d284bf2]
- Updated dependencies [4ef6adc]
- Updated dependencies [2ebe62c]
- Updated dependencies [60b5ffb]
- Updated dependencies [abb0e0f]
- Updated dependencies [8c30908]
- Updated dependencies [4cd7389]
- Updated dependencies [4a856cb]
- Updated dependencies [92e7297]
- Updated dependencies [b68cebd]
- Updated dependencies [35f2f1a]
- Updated dependencies [c9d954d]
- Updated dependencies [d607557]
- Updated dependencies [044eb80]
- Updated dependencies [9d234b9]
- Updated dependencies [f5f95e2]
- Updated dependencies [972bda6]
- Updated dependencies [6941b4f]
- Updated dependencies [60531c9]
- Updated dependencies [46f0a47]
- Updated dependencies [7775359]
- Updated dependencies [4470c0d]
- Updated dependencies [d80c234]
- Updated dependencies [61e33ab]
- Updated dependencies [71e28ef]
- Updated dependencies [5848e3c]
  - @osdk/api@2.8.0
  - @osdk/client@2.8.0
  - @osdk/client.unstable@2.8.0
  - @osdk/client.unstable.tpsa@0.10.0
  - @osdk/generator@2.8.0
  - @osdk/generator-utils@2.8.0
  - @osdk/shared.client.impl@1.8.0

## 2.8.0-beta.32

### Minor Changes

- 46f0a47: Update platform SDK to 2.57.0 and handle new typeReference query data type

### Patch Changes

- Updated dependencies [d607557]
- Updated dependencies [46f0a47]
  - @osdk/generator@2.8.0-beta.32
  - @osdk/client@2.8.0-beta.32
  - @osdk/api@2.8.0-beta.32
  - @osdk/client.unstable@2.8.0-beta.32
  - @osdk/generator-utils@2.8.0-beta.32

## 2.8.0-beta.31

### Patch Changes

- Updated dependencies [2b01323]
  - @osdk/client@2.8.0-beta.31
  - @osdk/api@2.8.0-beta.31
  - @osdk/client.unstable@2.8.0-beta.31
  - @osdk/generator-utils@2.8.0-beta.31
  - @osdk/generator@2.8.0-beta.31

## 2.8.0-beta.30

### Patch Changes

- Updated dependencies [4ef6adc]
  - @osdk/generator@2.8.0-beta.30
  - @osdk/client@2.8.0-beta.30
  - @osdk/api@2.8.0-beta.30
  - @osdk/client.unstable@2.8.0-beta.30
  - @osdk/generator-utils@2.8.0-beta.30

## 2.8.0-beta.29

### Patch Changes

- Updated dependencies [520398c]
- Updated dependencies [ffc6efe]
- Updated dependencies [4a856cb]
  - @osdk/client@2.8.0-beta.29
  - @osdk/api@2.8.0-beta.29
  - @osdk/client.unstable@2.8.0-beta.29
  - @osdk/generator-utils@2.8.0-beta.29
  - @osdk/generator@2.8.0-beta.29

## 2.8.0-beta.28

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [2855223]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
  - @osdk/client@2.8.0-beta.28
  - @osdk/api@2.8.0-beta.28
  - @osdk/client.unstable@2.8.0-beta.28
  - @osdk/generator-utils@2.8.0-beta.28
  - @osdk/generator@2.8.0-beta.28

## 2.8.0-beta.27

### Patch Changes

- Updated dependencies [fceb4ce]
- Updated dependencies [7775359]
  - @osdk/client@2.8.0-beta.27
  - @osdk/generator@2.8.0-beta.27
  - @osdk/api@2.8.0-beta.27
  - @osdk/client.unstable@2.8.0-beta.27
  - @osdk/generator-utils@2.8.0-beta.27

## 2.8.0-beta.26

### Patch Changes

- Updated dependencies [599426b]
- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/client@2.8.0-beta.26
  - @osdk/api@2.8.0-beta.26
  - @osdk/generator@2.8.0-beta.26
  - @osdk/client.unstable@2.8.0-beta.26
  - @osdk/generator-utils@2.8.0-beta.26

## 2.8.0-beta.25

### Patch Changes

- Updated dependencies [0df859a]
  - @osdk/api@2.8.0-beta.25
  - @osdk/client@2.8.0-beta.25
  - @osdk/client.unstable@2.8.0-beta.25
  - @osdk/generator-utils@2.8.0-beta.25
  - @osdk/generator@2.8.0-beta.25

## 2.8.0-beta.24

### Minor Changes

- 4df8696: Validate --linkTypes references missing object types in foundry-sdk-generator

### Patch Changes

- @osdk/api@2.8.0-beta.24
- @osdk/client.unstable@2.8.0-beta.24
- @osdk/client@2.8.0-beta.24
- @osdk/generator-utils@2.8.0-beta.24
- @osdk/generator@2.8.0-beta.24

## 2.8.0-beta.23

### Patch Changes

- Updated dependencies [4bb9769]
  - @osdk/api@2.8.0-beta.23
  - @osdk/generator@2.8.0-beta.23
  - @osdk/client@2.8.0-beta.23
  - @osdk/client.unstable@2.8.0-beta.23
  - @osdk/generator-utils@2.8.0-beta.23

## 2.8.0-beta.22

### Patch Changes

- Updated dependencies [cbfa135]
- Updated dependencies [f4604c2]
  - @osdk/client@2.8.0-beta.22
  - @osdk/api@2.8.0-beta.22
  - @osdk/client.unstable@2.8.0-beta.22
  - @osdk/generator-utils@2.8.0-beta.22
  - @osdk/generator@2.8.0-beta.22

## 2.8.0-beta.21

### Patch Changes

- Updated dependencies [c40444b]
- Updated dependencies [dda14be]
  - @osdk/client@2.8.0-beta.21
  - @osdk/api@2.8.0-beta.21
  - @osdk/client.unstable@2.8.0-beta.21
  - @osdk/generator-utils@2.8.0-beta.21
  - @osdk/generator@2.8.0-beta.21

## 2.8.0-beta.20

### Minor Changes

- 16e5112: Update package lock

### Patch Changes

- @osdk/api@2.8.0-beta.20
- @osdk/client.unstable@2.8.0-beta.20
- @osdk/client@2.8.0-beta.20
- @osdk/generator-utils@2.8.0-beta.20
- @osdk/generator@2.8.0-beta.20

## 2.8.0-beta.19

### Minor Changes

- ad0bf7d: Fix generator

### Patch Changes

- @osdk/api@2.8.0-beta.19
- @osdk/client.unstable@2.8.0-beta.19
- @osdk/client@2.8.0-beta.19
- @osdk/generator@2.8.0-beta.19

## 2.8.0-beta.18

### Minor Changes

- c8384de: Add experimental branch param.

### Patch Changes

- Updated dependencies [c8384de]
  - @osdk/client@2.8.0-beta.18
  - @osdk/api@2.8.0-beta.18
  - @osdk/generator@2.8.0-beta.18

## 2.8.0-beta.17

### Patch Changes

- Updated dependencies [8c30908]
  - @osdk/client@2.8.0-beta.17
  - @osdk/api@2.8.0-beta.17
  - @osdk/generator@2.8.0-beta.17

## 2.8.0-beta.16

### Patch Changes

- Updated dependencies [09e5659]
- Updated dependencies [2ebe62c]
  - @osdk/client@2.8.0-beta.16
  - @osdk/api@2.8.0-beta.16
  - @osdk/generator@2.8.0-beta.16

## 2.8.0-beta.15

### Patch Changes

- Updated dependencies [dfc8019]
  - @osdk/client@2.8.0-beta.15
  - @osdk/api@2.8.0-beta.15
  - @osdk/generator@2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [e64bf0b]
- Updated dependencies [baba327]
- Updated dependencies [d1ad4d1]
- Updated dependencies [35f2f1a]
- Updated dependencies [71e28ef]
  - @osdk/client@2.8.0-beta.14
  - @osdk/api@2.8.0-beta.14
  - @osdk/generator@2.8.0-beta.14
  - @osdk/shared.client.impl@1.8.0-beta.2

## 2.8.0-beta.13

### Minor Changes

- 4470c0d: Add support to execute queries on branches.

### Patch Changes

- Updated dependencies [4470c0d]
  - @osdk/generator@2.8.0-beta.13
  - @osdk/client@2.8.0-beta.13
  - @osdk/api@2.8.0-beta.13

## 2.8.0-beta.12

### Patch Changes

- Updated dependencies [8825f8c]
  - @osdk/client@2.8.0-beta.12
  - @osdk/api@2.8.0-beta.12
  - @osdk/generator@2.8.0-beta.12

## 2.8.0-beta.11

### Patch Changes

- Updated dependencies [642be5f]
- Updated dependencies [525f277]
- Updated dependencies [f5f95e2]
- Updated dependencies [d80c234]
  - @osdk/client@2.8.0-beta.11
  - @osdk/api@2.8.0-beta.11
  - @osdk/generator@2.8.0-beta.11

## 2.8.0-beta.10

### Patch Changes

- Updated dependencies [27a5902]
- Updated dependencies [60531c9]
  - @osdk/client@2.8.0-beta.10
  - @osdk/generator@2.8.0-beta.10
  - @osdk/api@2.8.0-beta.10

## 2.8.0-beta.9

### Minor Changes

- abb0e0f: Bump Platform SDK dependencies

### Patch Changes

- Updated dependencies [abb0e0f]
- Updated dependencies [abb0e0f]
  - @osdk/generator@2.8.0-beta.9
  - @osdk/client@2.8.0-beta.9
  - @osdk/api@2.8.0-beta.9

## 2.8.0-beta.8

### Patch Changes

- @osdk/api@2.8.0-beta.8
- @osdk/client@2.8.0-beta.8
- @osdk/generator@2.8.0-beta.8

## 2.8.0-beta.7

### Patch Changes

- Updated dependencies [4cd7389]
  - @osdk/client@2.8.0-beta.7
  - @osdk/api@2.8.0-beta.7
  - @osdk/generator@2.8.0-beta.7

## 2.8.0-beta.6

### Patch Changes

- Updated dependencies [8c60682]
- Updated dependencies [15e1686]
- Updated dependencies [c9d954d]
- Updated dependencies [044eb80]
- Updated dependencies [9d234b9]
  - @osdk/client@2.8.0-beta.6
  - @osdk/api@2.8.0-beta.6
  - @osdk/generator@2.8.0-beta.6

## 2.8.0-beta.5

### Patch Changes

- @osdk/client@2.8.0-beta.5
- @osdk/api@2.8.0-beta.5
- @osdk/generator@2.8.0-beta.5

## 2.8.0-beta.4

### Patch Changes

- Updated dependencies [73e617e]
- Updated dependencies [5848e3c]
  - @osdk/client@2.8.0-beta.4
  - @osdk/api@2.8.0-beta.4
  - @osdk/generator@2.8.0-beta.4

## 2.8.0-beta.3

### Patch Changes

- Updated dependencies [26cec61]
- Updated dependencies [0d174a2]
  - @osdk/client@2.8.0-beta.3
  - @osdk/api@2.8.0-beta.3
  - @osdk/generator@2.8.0-beta.3

## 2.8.0-beta.2

### Patch Changes

- Updated dependencies [1706c79]
  - @osdk/generator@2.8.0-beta.2
  - @osdk/client@2.8.0-beta.2
  - @osdk/api@2.8.0-beta.2

## 2.7.0-beta.14

### Patch Changes

- Updated dependencies [24730c7]
- Updated dependencies [ecd18e2]
  - @osdk/client@2.7.0-beta.14
  - @osdk/api@2.7.0-beta.14
  - @osdk/generator@2.7.0-beta.14

## 2.7.0-beta.13

### Patch Changes

- Updated dependencies [fb83808]
  - @osdk/client@2.7.0-beta.13
  - @osdk/api@2.7.0-beta.13
  - @osdk/generator@2.7.0-beta.13

## 2.7.0-beta.12

### Patch Changes

- Updated dependencies [3fc5fe6]
- Updated dependencies [bb9d25c]
  - @osdk/client@2.7.0-beta.12
  - @osdk/api@2.7.0-beta.12
  - @osdk/generator@2.7.0-beta.12

## 2.7.0-beta.11

### Patch Changes

- Updated dependencies [6cfe14a]
- Updated dependencies [211cb0d]
- Updated dependencies [ec6ad57]
- Updated dependencies [38d5958]
- Updated dependencies [d5cfc38]
  - @osdk/client@2.7.0-beta.11
  - @osdk/generator@2.7.0-beta.11
  - @osdk/api@2.7.0-beta.11

## 2.7.0-beta.10

### Minor Changes

- db44f6b: Add property security metadata to objects when requested

### Patch Changes

- Updated dependencies [db44f6b]
- Updated dependencies [24a1e29]
- Updated dependencies [266b901]
  - @osdk/client@2.7.0-beta.10
  - @osdk/api@2.7.0-beta.10
  - @osdk/generator@2.7.0-beta.10

## 2.7.0-beta.9

### Patch Changes

- Updated dependencies [6b27d8a]
  - @osdk/client@2.7.0-beta.9
  - @osdk/api@2.7.0-beta.9
  - @osdk/generator@2.7.0-beta.9

## 2.7.0-beta.8

### Patch Changes

- Updated dependencies [c6124eb]
  - @osdk/client@2.7.0-beta.8
  - @osdk/api@2.7.0-beta.8
  - @osdk/generator@2.7.0-beta.8

## 2.7.0-beta.7

### Patch Changes

- Updated dependencies [adca853]
- Updated dependencies [0b0be9f]
  - @osdk/client@2.7.0-beta.7
  - @osdk/api@2.7.0-beta.7
  - @osdk/generator@2.7.0-beta.7

## 2.7.0-beta.6

### Patch Changes

- Updated dependencies [c9ca08d]
- Updated dependencies [c332598]
- Updated dependencies [0b2cd91]
  - @osdk/api@2.7.0-beta.6
  - @osdk/client@2.7.0-beta.6
  - @osdk/generator@2.7.0-beta.6

## 2.7.0-beta.5

### Minor Changes

- ceb5e70: Fix linkType parsing for object types with dots in API names

### Patch Changes

- Updated dependencies [dc33f68]
  - @osdk/generator@2.7.0-beta.5
  - @osdk/client@2.7.0-beta.5
  - @osdk/api@2.7.0-beta.5

## 2.7.0-beta.4

### Patch Changes

- Updated dependencies [1e3c147]
  - @osdk/client@2.7.0-beta.4
  - @osdk/api@2.7.0-beta.4
  - @osdk/generator@2.7.0-beta.4

## 2.7.0-beta.3

### Patch Changes

- Updated dependencies [448763f]
- Updated dependencies [a23784c]
- Updated dependencies [f0a57a5]
  - @osdk/api@2.7.0-beta.3
  - @osdk/client@2.7.0-beta.3
  - @osdk/generator@2.7.0-beta.3

## 2.7.0-beta.2

### Minor Changes

- 03db734: Move platform SDK deps to pnpm catalog

### Patch Changes

- Updated dependencies [03db734]
- Updated dependencies [c8da6b7]
  - @osdk/generator@2.7.0-beta.2
  - @osdk/client@2.7.0-beta.2
  - @osdk/api@2.7.0-beta.2

## 2.6.0-beta.13

### Minor Changes

- 84f0eef: Bumping OSDK apis

### Patch Changes

- Updated dependencies [84f0eef]
- Updated dependencies [486ef7e]
- Updated dependencies [ea077c6]
  - @osdk/generator@2.6.0-beta.13
  - @osdk/client@2.6.0-beta.13
  - @osdk/api@2.6.0-beta.13

## 2.6.0-beta.12

### Patch Changes

- Updated dependencies [9961f06]
  - @osdk/client@2.6.0-beta.12
  - @osdk/api@2.6.0-beta.12
  - @osdk/generator@2.6.0-beta.12

## 2.6.0-beta.11

### Patch Changes

- Updated dependencies [c5a3815]
  - @osdk/client@2.6.0-beta.11
  - @osdk/api@2.6.0-beta.11
  - @osdk/generator@2.6.0-beta.11

## 2.6.0-beta.10

### Minor Changes

- 3fbb596: Pipe through transactionId to endpoints that load data via object sets

### Patch Changes

- Updated dependencies [3fbb596]
  - @osdk/generator@2.6.0-beta.10
  - @osdk/client@2.6.0-beta.10
  - @osdk/api@2.6.0-beta.10

## 2.6.0-beta.9

### Patch Changes

- Updated dependencies [b307201]
  - @osdk/api@2.6.0-beta.9
  - @osdk/client@2.6.0-beta.9
  - @osdk/generator@2.6.0-beta.9

## 2.6.0-beta.8

### Minor Changes

- a1ffb20: Use new ephemeral media upload endpoint.

### Patch Changes

- Updated dependencies [a1ffb20]
- Updated dependencies [e62c692]
  - @osdk/generator@2.6.0-beta.8
  - @osdk/client@2.6.0-beta.8
  - @osdk/api@2.6.0-beta.8

## 2.6.0-beta.7

### Minor Changes

- f234d5c: Don't throw for nested array query params

### Patch Changes

- Updated dependencies [507ec7f]
  - @osdk/client@2.6.0-beta.7
  - @osdk/api@2.6.0-beta.7
  - @osdk/generator@2.6.0-beta.7

## 2.6.0-beta.6

### Patch Changes

- Updated dependencies [b959085]
  - @osdk/generator@2.6.0-beta.6
  - @osdk/client@2.6.0-beta.6
  - @osdk/api@2.6.0-beta.6

## 2.6.0-beta.5

### Patch Changes

- Updated dependencies [b48526f]
- Updated dependencies [2556c64]
  - @osdk/client@2.6.0-beta.5
  - @osdk/api@2.6.0-beta.5
  - @osdk/generator@2.6.0-beta.5

## 2.6.0-beta.4

### Patch Changes

- Updated dependencies [61eb5b0]
- Updated dependencies [e7bf02a]
  - @osdk/client@2.6.0-beta.4
  - @osdk/api@2.6.0-beta.4
  - @osdk/generator@2.6.0-beta.4

## 2.6.0-beta.3

### Patch Changes

- Updated dependencies [831a285]
- Updated dependencies [3fa28d4]
  - @osdk/client@2.6.0-beta.3
  - @osdk/api@2.6.0-beta.3
  - @osdk/generator@2.6.0-beta.3

## 2.6.0-beta.2

### Minor Changes

- 84e61fc: Add propertyValueFormatting type to property metadata

### Patch Changes

- Updated dependencies [84e61fc]
- Updated dependencies [c4f8529]
- Updated dependencies [b762231]
- Updated dependencies [f7ae38a]
- Updated dependencies [f085283]
  - @osdk/generator@2.6.0-beta.2
  - @osdk/client@2.6.0-beta.2
  - @osdk/api@2.6.0-beta.2

## 2.5.0-beta.15

### Patch Changes

- Updated dependencies [b01375c]
- Updated dependencies [6e60727]
  - @osdk/client@2.5.0-beta.15
  - @osdk/api@2.5.0-beta.15
  - @osdk/generator@2.5.0-beta.15

## 2.5.2

### Patch Changes

- 41274c7: Don't throw for nested array query params
  - @osdk/api@2.5.2
  - @osdk/client@2.5.2
  - @osdk/generator@2.5.2

## 2.5.1

### Patch Changes

- Updated dependencies [099b4d8]
  - @osdk/generator@2.5.1
  - @osdk/client@2.5.1
  - @osdk/api@2.5.1

## 2.5.0

### Patch Changes

- 322c5bc: Simulated release
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- 774dc06: Throw an error when trying to generate nested arrays for queries and actions
- 7bdac45: Update Platform SDK dependency
- a96d89e: Update Platform SDK dependencies
- 7bdac45: Support value type enum generation for strings and booleans
- cbcf2ad: Add branching support
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [b05075d]
- Updated dependencies [4b4a458]
- Updated dependencies [badfbc4]
- Updated dependencies [d797f0c]
- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [a00d2ed]
- Updated dependencies [ab29baa]
- Updated dependencies [85e8edb]
- Updated dependencies [d29cdfb]
- Updated dependencies [eeaf8eb]
- Updated dependencies [3d7461d]
- Updated dependencies [a6f49e9]
- Updated dependencies [7bdac45]
- Updated dependencies [37eb75b]
- Updated dependencies [7b97128]
- Updated dependencies [b9e9a88]
- Updated dependencies [76905f5]
- Updated dependencies [48d52b7]
- Updated dependencies [a96d89e]
- Updated dependencies [48040a8]
- Updated dependencies [78be29f]
- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [cbcf2ad]
- Updated dependencies [052a96b]
- Updated dependencies [f49171a]
- Updated dependencies [4248b80]
- Updated dependencies [ca1fabe]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0
  - @osdk/client@2.5.0
  - @osdk/generator@2.5.0
  - @osdk/shared.client.impl@1.5.0

## 2.5.0-rc.15

### Patch Changes

- Updated dependencies [37eb75b]
  - @osdk/client@2.5.0-rc.15
  - @osdk/api@2.5.0-rc.15
  - @osdk/generator@2.5.0-rc.15

## 2.5.0-beta.14

### Patch Changes

- Updated dependencies [b7edfb5]
- Updated dependencies [6ddb3ed]
  - @osdk/client@2.5.0-beta.14
  - @osdk/api@2.5.0-beta.14
  - @osdk/generator@2.5.0-beta.14

## 2.5.0-beta.13

### Minor Changes

- 774dc06: Throw an error when trying to generate nested arrays for queries and actions

### Patch Changes

- @osdk/api@2.5.0-beta.13
- @osdk/client@2.5.0-beta.13
- @osdk/generator@2.5.0-beta.13

## 2.5.0-beta.12

### Patch Changes

- Updated dependencies [4b4a458]
- Updated dependencies [85e8edb]
  - @osdk/generator@2.5.0-beta.12
  - @osdk/client@2.5.0-beta.12
  - @osdk/api@2.5.0-beta.12

## 2.5.0-beta.11

### Patch Changes

- Updated dependencies [7b97128]
  - @osdk/client@2.5.0-beta.11
  - @osdk/api@2.5.0-beta.11
  - @osdk/generator@2.5.0-beta.11

## 2.5.0-beta.10

### Patch Changes

- Updated dependencies [48040a8]
  - @osdk/client@2.5.0-beta.10
  - @osdk/api@2.5.0-beta.10
  - @osdk/generator@2.5.0-beta.10

## 2.5.0-beta.9

### Patch Changes

- Updated dependencies [d29cdfb]
- Updated dependencies [eeaf8eb]
- Updated dependencies [f49171a]
  - @osdk/generator@2.5.0-beta.9
  - @osdk/client@2.5.0-beta.9
  - @osdk/api@2.5.0-beta.9

## 2.5.0-beta.8

### Patch Changes

- Updated dependencies [78be29f]
- Updated dependencies [ca1fabe]
  - @osdk/generator@2.5.0-beta.8
  - @osdk/api@2.5.0-beta.8
  - @osdk/client@2.5.0-beta.8

## 2.5.0-beta.7

### Patch Changes

- Updated dependencies [ab29baa]
  - @osdk/client@2.5.0-beta.7
  - @osdk/api@2.5.0-beta.7
  - @osdk/generator@2.5.0-beta.7

## 2.5.0-beta.6

### Minor Changes

- cbcf2ad: Add branching support

### Patch Changes

- Updated dependencies [badfbc4]
- Updated dependencies [d797f0c]
- Updated dependencies [cbcf2ad]
  - @osdk/shared.client.impl@1.5.0-beta.2
  - @osdk/client@2.5.0-beta.6
  - @osdk/generator@2.5.0-beta.6
  - @osdk/api@2.5.0-beta.6

## 2.5.0-beta.5

### Patch Changes

- Updated dependencies [3d7461d]
- Updated dependencies [052a96b]
- Updated dependencies [4248b80]
  - @osdk/client@2.5.0-beta.5
  - @osdk/api@2.5.0-beta.5
  - @osdk/generator@2.5.0-beta.5

## 2.5.0-beta.4

### Minor Changes

- a00d2ed: Update Platform SDK dependencies
- a96d89e: Update Platform SDK dependencies

### Patch Changes

- Updated dependencies [a00d2ed]
- Updated dependencies [a96d89e]
  - @osdk/generator@2.5.0-beta.4
  - @osdk/client@2.5.0-beta.4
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
  - @osdk/generator@2.5.0-beta.3
  - @osdk/client@2.5.0-beta.3
  - @osdk/api@2.5.0-beta.3

## 2.5.0-beta.2

### Minor Changes

- 7cdab1d: Update platform sdk dependencies

### Patch Changes

- Updated dependencies [b05075d]
- Updated dependencies [7160276]
- Updated dependencies [7cdab1d]
- Updated dependencies [b9e9a88]
- Updated dependencies [76905f5]
- Updated dependencies [48d52b7]
  - @osdk/client@2.5.0-beta.2
  - @osdk/api@2.5.0-beta.2
  - @osdk/generator@2.5.0-beta.2

## 2.4.0-beta.17

### Patch Changes

- Updated dependencies [06fd45a]
  - @osdk/client@2.4.0-beta.17
  - @osdk/api@2.4.0-beta.17
  - @osdk/generator@2.4.0-beta.17

## 2.4.0-beta.16

### Patch Changes

- Updated dependencies [c763807]
  - @osdk/client@2.4.0-beta.16
  - @osdk/api@2.4.0-beta.16
  - @osdk/generator@2.4.0-beta.16

## 2.4.0-beta.15

### Patch Changes

- Updated dependencies [d2d36e1]
  - @osdk/client@2.4.0-beta.15
  - @osdk/api@2.4.0-beta.15
  - @osdk/generator@2.4.0-beta.15

## 2.4.0-beta.14

### Patch Changes

- @osdk/client@2.4.0-beta.14
- @osdk/api@2.4.0-beta.14
- @osdk/generator@2.4.0-beta.14

## 2.4.0-beta.13

### Minor Changes

- 4bc848b: Add interface link support.

### Patch Changes

- Updated dependencies [4bc848b]
  - @osdk/generator@2.4.0-beta.13
  - @osdk/client@2.4.0-beta.13
  - @osdk/api@2.4.0-beta.13

## 2.4.0-beta.12

### Patch Changes

- Updated dependencies [402eb67]
  - @osdk/client@2.4.0-beta.12
  - @osdk/api@2.4.0-beta.12
  - @osdk/generator@2.4.0-beta.12

## 2.4.0-beta.11

### Patch Changes

- Updated dependencies [f277b30]
  - @osdk/generator@2.4.0-beta.11
  - @osdk/client@2.4.0-beta.11
  - @osdk/api@2.4.0-beta.11

## 2.4.0-beta.10

### Patch Changes

- Updated dependencies [f022ffe]
  - @osdk/client@2.4.0-beta.10
  - @osdk/api@2.4.0-beta.10
  - @osdk/generator@2.4.0-beta.10

## 2.4.0-beta.9

### Patch Changes

- Updated dependencies [9101bad]
  - @osdk/client@2.4.0-beta.9
  - @osdk/api@2.4.0-beta.9
  - @osdk/generator@2.4.0-beta.9

## 2.4.0-beta.8

### Patch Changes

- Updated dependencies [9f4fe9e]
  - @osdk/client@2.4.0-beta.8
  - @osdk/api@2.4.0-beta.8
  - @osdk/generator@2.4.0-beta.8

## 2.4.0-beta.7

### Minor Changes

- af0ea3c: Add package rid as optional generator argument.

### Patch Changes

- @osdk/api@2.4.0-beta.7
- @osdk/client@2.4.0-beta.7
- @osdk/generator@2.4.0-beta.7

## 2.4.0-beta.6

### Patch Changes

- @osdk/client@2.4.0-beta.6
- @osdk/api@2.4.0-beta.6
- @osdk/generator@2.4.0-beta.6

## 2.4.0-beta.5

### Patch Changes

- @osdk/client@2.4.0-beta.5
- @osdk/api@2.4.0-beta.5
- @osdk/generator@2.4.0-beta.5

## 2.4.0-beta.4

### Patch Changes

- @osdk/client@2.4.0-beta.4
- @osdk/api@2.4.0-beta.4
- @osdk/generator@2.4.0-beta.4

## 2.4.0-beta.3

### Patch Changes

- @osdk/client@2.4.0-beta.3
- @osdk/api@2.4.0-beta.3
- @osdk/generator@2.4.0-beta.3

## 2.4.0-beta.2

### Patch Changes

- Updated dependencies [29d2ada]
- Updated dependencies [8c95154]
- Updated dependencies [c32dcf2]
- Updated dependencies [37c7c0b]
  - @osdk/api@2.4.0-beta.2
  - @osdk/client@2.4.0-beta.2
  - @osdk/generator@2.4.0-beta.2

## 2.3.0-beta.10

### Patch Changes

- Updated dependencies [991dbd4]
- Updated dependencies [266b756]
- Updated dependencies [8d69555]
  - @osdk/client@2.3.0-beta.10
  - @osdk/api@2.3.0-beta.10
  - @osdk/generator@2.3.0-beta.10

## 2.3.0-beta.9

### Patch Changes

- Updated dependencies [5a15cfd]
  - @osdk/client@2.3.0-beta.9
  - @osdk/api@2.3.0-beta.9
  - @osdk/generator@2.3.0-beta.9

## 2.3.0-beta.8

### Patch Changes

- Updated dependencies [12d599f]
  - @osdk/api@2.3.0-beta.8
  - @osdk/client@2.3.0-beta.8
  - @osdk/generator@2.3.0-beta.8

## 2.3.0-beta.7

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [2a23cca]
- Updated dependencies [f8db93d]
  - @osdk/client@2.3.0-beta.7
  - @osdk/generator@2.3.0-beta.7
  - @osdk/api@2.3.0-beta.7

## 2.3.0-beta.6

### Patch Changes

- Updated dependencies [9839eab]
- Updated dependencies [cd911a6]
- Updated dependencies [2c800e5]
- Updated dependencies [cd911a6]
  - @osdk/client@2.3.0-beta.6
  - @osdk/api@2.3.0-beta.6
  - @osdk/generator@2.3.0-beta.6

## 2.3.0-beta.5

### Patch Changes

- Updated dependencies [e8c4aed]
  - @osdk/api@2.3.0-beta.5
  - @osdk/client@2.3.0-beta.5
  - @osdk/generator@2.3.0-beta.5

## 2.3.0-beta.4

### Patch Changes

- Updated dependencies [43c5547]
- Updated dependencies [fe00f84]
- Updated dependencies [3736624]
- Updated dependencies [ef46ed6]
- Updated dependencies [3b5ccaa]
  - @osdk/client@2.3.0-beta.4
  - @osdk/api@2.3.0-beta.4
  - @osdk/generator@2.3.0-beta.4

## 2.3.0-beta.3

### Patch Changes

- @osdk/client@2.3.0-beta.3
- @osdk/api@2.3.0-beta.3
- @osdk/generator@2.3.0-beta.3

## 2.3.0-beta.2

### Patch Changes

- @osdk/api@2.3.0-beta.2
- @osdk/client@2.3.0-beta.2
- @osdk/generator@2.3.0-beta.2

## 2.2.0

### Patch Changes

- 322c5bc: Simulated release
- 12843cb: Add ability to load all underlying properties of an interface.
- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- 21e33a5: Upgrade consola to 3.4.0
- b9bc65e: Improved validation for query map types
- 63b2e63: Update Platform SDK Dependencies
- 7416ce4: Update Platform SDK Dependencies
- fbaeff5: Add support for marking types when loading action parameters.
- 889e84b: Release
- 67e772e: Fixes action parameter generation to enforce strict fields
- a72bf30: Fix normalization of paths for generator on windows.
- 791e655: Add support for geoshape and geohash action parameters.
- 317b555: Release
- cc380b5: Use the latest Platform APIs
- 26a850c: Fix windows generation bug.
- 5774599: Fix resolution of new action parameter type.
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [b61e9f5]
- Updated dependencies [b68adea]
- Updated dependencies [c6bee50]
- Updated dependencies [7416ce4]
- Updated dependencies [1ba3871]
- Updated dependencies [7170fd1]
- Updated dependencies [12843cb]
- Updated dependencies [18ba34f]
- Updated dependencies [6abf078]
- Updated dependencies [f82767c]
- Updated dependencies [cdd3154]
- Updated dependencies [21e33a5]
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
- Updated dependencies [49a91dc]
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
- Updated dependencies [67e772e]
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
  - @osdk/generator@2.2.0
  - @osdk/shared.client.impl@1.2.0

## 2.2.0-beta.23

### Patch Changes

- Updated dependencies [4183a55]
  - @osdk/client@2.2.0-beta.23
  - @osdk/api@2.2.0-beta.23
  - @osdk/generator@2.2.0-beta.23

## 2.2.0-beta.22

### Minor Changes

- 18ba34f: Adds the ability to generate and execute functions at pinned versions

### Patch Changes

- Updated dependencies [18ba34f]
  - @osdk/generator@2.2.0-beta.22
  - @osdk/client@2.2.0-beta.22
  - @osdk/api@2.2.0-beta.22

## 2.2.0-beta.21

### Minor Changes

- 317b555: Release

### Patch Changes

- Updated dependencies [317b555]
  - @osdk/generator@2.2.0-beta.21
  - @osdk/client@2.2.0-beta.21
  - @osdk/api@2.2.0-beta.21

## 2.2.0-beta.20

### Minor Changes

- 889e84b: Release

### Patch Changes

- Updated dependencies [889e84b]
  - @osdk/generator@2.2.0-beta.20
  - @osdk/client@2.2.0-beta.20
  - @osdk/api@2.2.0-beta.20

## 2.2.0-beta.19

### Patch Changes

- Updated dependencies [1f6842f]
  - @osdk/client@2.2.0-beta.19
  - @osdk/api@2.2.0-beta.19
  - @osdk/generator@2.2.0-beta.19

## 2.2.0-beta.18

### Patch Changes

- Updated dependencies [56aa502]
  - @osdk/client@2.2.0-beta.18
  - @osdk/api@2.2.0-beta.18
  - @osdk/generator@2.2.0-beta.18

## 2.2.0-beta.17

### Minor Changes

- 67e772e: Fixes action parameter generation to enforce strict fields
- 791e655: Add support for geoshape and geohash action parameters.

### Patch Changes

- Updated dependencies [b61e9f5]
- Updated dependencies [c6bee50]
- Updated dependencies [abe4897]
- Updated dependencies [5a12181]
- Updated dependencies [430dee3]
- Updated dependencies [67e772e]
- Updated dependencies [70b4464]
- Updated dependencies [791e655]
- Updated dependencies [751e5b3]
  - @osdk/generator@2.2.0-beta.17
  - @osdk/client@2.2.0-beta.17
  - @osdk/api@2.2.0-beta.17

## 2.2.0-beta.16

### Patch Changes

- @osdk/client@2.2.0-beta.16
- @osdk/api@2.2.0-beta.16
- @osdk/generator@2.2.0-beta.16

## 2.2.0-beta.15

### Minor Changes

- fbaeff5: Add support for marking types when loading action parameters.
- cc380b5: Use the latest Platform APIs

### Patch Changes

- Updated dependencies [ed69666]
- Updated dependencies [1e16dcb]
- Updated dependencies [1e16dcb]
- Updated dependencies [f4370e3]
- Updated dependencies [cc380b5]
  - @osdk/client@2.2.0-beta.15
  - @osdk/api@2.2.0-beta.15
  - @osdk/generator@2.2.0-beta.15

## 2.2.0-beta.14

### Patch Changes

- Updated dependencies [6abf078]
- Updated dependencies [49a91dc]
  - @osdk/api@2.2.0-beta.14
  - @osdk/generator@2.2.0-beta.14
  - @osdk/client@2.2.0-beta.14

## 2.2.0-beta.13

### Patch Changes

- Updated dependencies [2ce3659]
- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
- Updated dependencies [e873024]
- Updated dependencies [88591f7]
  - @osdk/client@2.2.0-beta.13
  - @osdk/api@2.2.0-beta.13
  - @osdk/generator@2.2.0-beta.13

## 2.2.0-beta.12

### Patch Changes

- Updated dependencies [c92fe73]
  - @osdk/client@2.2.0-beta.12
  - @osdk/api@2.2.0-beta.12
  - @osdk/generator@2.2.0-beta.12

## 2.2.0-beta.11

### Patch Changes

- Updated dependencies [7170fd1]
  - @osdk/api@2.2.0-beta.11
  - @osdk/client@2.2.0-beta.11
  - @osdk/generator@2.2.0-beta.11

## 2.2.0-beta.10

### Minor Changes

- a72bf30: Fix normalization of paths for generator on windows.

### Patch Changes

- Updated dependencies [23ea0e4]
- Updated dependencies [46cede4]
- Updated dependencies [81c0d8c]
- Updated dependencies [81c0d8c]
  - @osdk/api@2.2.0-beta.10
  - @osdk/client@2.2.0-beta.10
  - @osdk/generator@2.2.0-beta.10

## 2.2.0-beta.9

### Minor Changes

- 12843cb: Add ability to load all underlying properties of an interface.
- 26a850c: Fix windows generation bug.

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
- Updated dependencies [2517750]
- Updated dependencies [2517750]
- Updated dependencies [2517750]
- Updated dependencies [2517750]
  - @osdk/generator@2.2.0-beta.9
  - @osdk/client@2.2.0-beta.9
  - @osdk/api@2.2.0-beta.9

## 2.2.0-beta.8

### Minor Changes

- 63b2e63: Update Platform SDK Dependencies

### Patch Changes

- Updated dependencies [1ba3871]
- Updated dependencies [0e874b1]
- Updated dependencies [63b2e63]
- Updated dependencies [26c2d95]
- Updated dependencies [63b2e63]
- Updated dependencies [63b2e63]
  - @osdk/client@2.2.0-beta.8
  - @osdk/api@2.2.0-beta.8
  - @osdk/generator@2.2.0-beta.8
  - @osdk/shared.client.impl@1.2.0-beta.2

## 2.2.0-beta.7

### Minor Changes

- 21e33a5: Upgrade consola to 3.4.0
- 7416ce4: Update Platform SDK Dependencies
- 5774599: Fix resolution of new action parameter type.

### Patch Changes

- Updated dependencies [7416ce4]
- Updated dependencies [21e33a5]
- Updated dependencies [7416ce4]
- Updated dependencies [879b6c3]
- Updated dependencies [805df40]
  - @osdk/client@2.2.0-beta.7
  - @osdk/api@2.2.0-beta.7
  - @osdk/generator@2.2.0-beta.7

## 2.2.0-beta.6

### Patch Changes

- Updated dependencies [b68adea]
- Updated dependencies [cddfbf9]
- Updated dependencies [a6e5f89]
- Updated dependencies [ea4e4b1]
  - @osdk/generator@2.2.0-beta.6
  - @osdk/client@2.2.0-beta.6
  - @osdk/api@2.2.0-beta.6

## 2.2.0-beta.5

### Patch Changes

- Updated dependencies [62e5965]
- Updated dependencies [2f6206c]
  - @osdk/client@2.2.0-beta.5
  - @osdk/api@2.2.0-beta.5
  - @osdk/generator@2.2.0-beta.5

## 2.2.0-beta.4

### Patch Changes

- Updated dependencies [fe0cc43]
  - @osdk/client@2.2.0-beta.4
  - @osdk/api@2.2.0-beta.4
  - @osdk/generator@2.2.0-beta.4

## 2.2.0-beta.3

### Patch Changes

- Updated dependencies [761e69d]
  - @osdk/client@2.2.0-beta.3
  - @osdk/api@2.2.0-beta.3
  - @osdk/generator@2.2.0-beta.3

## 2.2.0-beta.2

### Patch Changes

- Updated dependencies [fccd9ac]
  - @osdk/client@2.2.0-beta.2
  - @osdk/api@2.2.0-beta.2
  - @osdk/generator@2.2.0-beta.2

## 2.1.0

### Minor Changes

- 3dc9676: Explicitly label package.json as type module now.
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- 1b60b3d: Packages use more specific versions instead of indirection through shared.net
- c70821e: Fix generation of actions with new parameter types.
- 71b5a9d: Packages generated with foundry-sdk-generator are now properly esm
- 1812118: Add geotime support for OSDK.
- bc1761c: Update platform API dependencies.
- 3a85529: Generated SDKS produce valid ESM packages
- bb8b219: Use new external packages instead of the internal ones.
- 44e62f6: Updating fetch for auth and other packages.
- 91cfa3a: Fixing url parsing for client.
- 9d35a1f: Remove unused imports
- 2c63bc5: Fixes being unable to generate in dev console without --beta
- c9da74c: Improves code quality by fixing linting errors
- abfe4b3: Add support for reading struct properties.
- 908c8f6: We now generate osdk libs that support commonjs
- 0beaf9d: Generated packages should have proper package.json
- cf57a8d: Fixing resolution for object type parameters.
- 9018dc2: Updating platform api dependencies.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
- 0beaf9d: Generated packages now use ^ dependencies on @osdk/api and @osdk/client
- 09eaf24: Update to latest platform sdks
- 71dfb4c: Now export all api shapes from client, so use that dependency instead.
- d665147: Update platform sdk deps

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
- Updated dependencies [1b60b3d]
- Updated dependencies [11a05cc]
- Updated dependencies [7865cb6]
- Updated dependencies [e6fbd94]
- Updated dependencies [9c4efe6]
- Updated dependencies [0a7c747]
- Updated dependencies [f0b519d]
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
- Updated dependencies [027db73]
- Updated dependencies [c9da74c]
- Updated dependencies [27f0f77]
- Updated dependencies [015279b]
- Updated dependencies [62c1d63]
- Updated dependencies [3c9ac22]
- Updated dependencies [1591f04]
- Updated dependencies [91cfa3a]
- Updated dependencies [03e1941]
- Updated dependencies [e86e91d]
- Updated dependencies [963addb]
- Updated dependencies [abfe4b3]
- Updated dependencies [b79becf]
- Updated dependencies [27866a8]
- Updated dependencies [0cd1603]
- Updated dependencies [a7a4aef]
- Updated dependencies [e5fe7c0]
- Updated dependencies [1b2e8c9]
- Updated dependencies [9f3807c]
- Updated dependencies [ecd4aee]
- Updated dependencies [d12c92b]
- Updated dependencies [0c56d21]
- Updated dependencies [a5a0ea4]
- Updated dependencies [e548b9b]
- Updated dependencies [6671a39]
- Updated dependencies [5e78575]
- Updated dependencies [ee6224b]
- Updated dependencies [1dc0228]
- Updated dependencies [6c60414]
- Updated dependencies [5fe2c8d]
- Updated dependencies [fa02ebf]
- Updated dependencies [696c59c]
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
- Updated dependencies [518972b]
- Updated dependencies [0d8ac3b]
- Updated dependencies [73fa373]
- Updated dependencies [bf0e3b4]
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
  - @osdk/generator@2.1.0
  - @osdk/shared.client.impl@1.1.0

## 2.1.0-beta.31

### Minor Changes

- bb8b219: Use new external packages instead of the internal ones.

### Patch Changes

- Updated dependencies [bb8b219]
- Updated dependencies [ecd4aee]
- Updated dependencies [ee6224b]
- Updated dependencies [5fe2c8d]
  - @osdk/generator@2.1.0-beta.31
  - @osdk/client@2.1.0-beta.31
  - @osdk/api@2.1.0-beta.31

## 2.1.0-beta.30

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [f03e39f]
- Updated dependencies [1591f04]
- Updated dependencies [785f663]
- Updated dependencies [0d8ac3b]
- Updated dependencies [2d5e648]
  - @osdk/client@2.1.0-beta.30
  - @osdk/api@2.1.0-beta.30
  - @osdk/generator@2.1.0-beta.30

## 2.1.0-beta.29

### Patch Changes

- Updated dependencies [f1145ff]
- Updated dependencies [8026baf]
  - @osdk/client@2.1.0-beta.29
  - @osdk/api@2.1.0-beta.29
  - @osdk/generator@2.1.0-beta.29

## 2.1.0-beta.28

### Patch Changes

- Updated dependencies [f446d0c]
  - @osdk/client@2.1.0-beta.28
  - @osdk/api@2.1.0-beta.28
  - @osdk/generator@2.1.0-beta.28

## 2.1.0-beta.27

### Minor Changes

- c70821e: Fix generation of actions with new parameter types.

### Patch Changes

- @osdk/api@2.1.0-beta.27
- @osdk/client@2.1.0-beta.27
- @osdk/generator@2.1.0-beta.27

## 2.1.0-beta.26

### Minor Changes

- 44e62f6: Updating fetch for auth and other packages.
- 908c8f6: We now generate osdk libs that support commonjs

### Patch Changes

- Updated dependencies [7865cb6]
- Updated dependencies [e6fbd94]
- Updated dependencies [9c4efe6]
- Updated dependencies [44e62f6]
- Updated dependencies [94463b6]
- Updated dependencies [f19da8e]
  - @osdk/client@2.1.0-beta.26
  - @osdk/api@2.1.0-beta.26
  - @osdk/generator@2.1.0-beta.26

## 2.1.0-beta.25

### Patch Changes

- Updated dependencies [c80ca45]
  - @osdk/client@2.1.0-beta.25
  - @osdk/api@2.1.0-beta.25
  - @osdk/generator@2.1.0-beta.25

## 2.1.0-beta.24

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/generator@2.1.0-beta.24
  - @osdk/client@2.1.0-beta.24
  - @osdk/api@2.1.0-beta.24
  - @osdk/shared.client.impl@1.1.0-beta.5

## 2.1.0-beta.23

### Minor Changes

- d665147: Update platform sdk deps

### Patch Changes

- Updated dependencies [d794c19]
- Updated dependencies [f0b519d]
- Updated dependencies [7a95618]
- Updated dependencies [62c1d63]
- Updated dependencies [696c59c]
- Updated dependencies [3fc2ee6]
- Updated dependencies [d665147]
  - @osdk/generator@2.1.0-beta.23
  - @osdk/client@2.1.0-beta.23
  - @osdk/api@2.1.0-beta.23

## 2.1.0-beta.22

### Minor Changes

- c9da74c: Improves code quality by fixing linting errors

### Patch Changes

- Updated dependencies [c9da74c]
- Updated dependencies [73fa373]
  - @osdk/generator@2.1.0-beta.22
  - @osdk/client@2.1.0-beta.22
  - @osdk/api@2.1.0-beta.22

## 2.1.0-beta.21

### Patch Changes

- Updated dependencies [3ea2e79]
- Updated dependencies [656f975]
- Updated dependencies [f34b3d4]
- Updated dependencies [e86e91d]
  - @osdk/client@2.1.0-beta.21
  - @osdk/api@2.1.0-beta.21
  - @osdk/generator@2.1.0-beta.21
  - @osdk/shared.client.impl@1.1.0-beta.4

## 2.1.0-beta.20

### Minor Changes

- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.

### Patch Changes

- Updated dependencies [b773513]
- Updated dependencies [9d35a1f]
- Updated dependencies [abfe4b3]
- Updated dependencies [c537e2d]
- Updated dependencies [bf0e3b4]
  - @osdk/client@2.1.0-beta.20
  - @osdk/generator@2.1.0-beta.20
  - @osdk/api@2.1.0-beta.20

## 2.1.0-beta.19

### Patch Changes

- Updated dependencies [cddc196]
- Updated dependencies [720218d]
- Updated dependencies [eb27b54]
- Updated dependencies [27f0f77]
- Updated dependencies [a7a4aef]
- Updated dependencies [6671a39]
- Updated dependencies [a6c320d]
  - @osdk/client@2.1.0-beta.19
  - @osdk/api@2.1.0-beta.19
  - @osdk/generator@2.1.0-beta.19

## 2.1.0-beta.18

### Patch Changes

- @osdk/api@2.1.0-beta.18
- @osdk/client@2.1.0-beta.18
- @osdk/generator@2.1.0-beta.18

## 2.1.0-beta.17

### Minor Changes

- 1b60b3d: Packages use more specific versions instead of indirection through shared.net

### Patch Changes

- Updated dependencies [1b60b3d]
  - @osdk/shared.client.impl@1.1.0-beta.3
  - @osdk/client@2.1.0-beta.17
  - @osdk/api@2.1.0-beta.17
  - @osdk/generator@2.1.0-beta.17

## 2.1.0-beta.16

### Minor Changes

- 3a85529: Generated SDKS produce valid ESM packages

### Patch Changes

- Updated dependencies [e5fe7c0]
  - @osdk/client@2.1.0-beta.16
  - @osdk/api@2.1.0-beta.16
  - @osdk/generator@2.1.0-beta.16

## 2.1.0-beta.15

### Patch Changes

- Updated dependencies [1c59d93]
  - @osdk/client@2.1.0-beta.15
  - @osdk/api@2.1.0-beta.15
  - @osdk/generator@2.1.0-beta.15

## 2.1.0-beta.14

### Minor Changes

- 91cfa3a: Fixing url parsing for client.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response

### Patch Changes

- Updated dependencies [0a7c747]
- Updated dependencies [91cfa3a]
- Updated dependencies [015279b]
- Updated dependencies [91cfa3a]
- Updated dependencies [0c56d21]
- Updated dependencies [6b6c8a1]
  - @osdk/client@2.1.0-beta.14
  - @osdk/generator@2.1.0-beta.14
  - @osdk/api@2.1.0-beta.14

## 2.1.0-beta.13

### Patch Changes

- Updated dependencies [c4f88a8]
  - @osdk/client@2.1.0-beta.13
  - @osdk/api@2.1.0-beta.13
  - @osdk/generator@2.1.0-beta.13

## 2.1.0-beta.12

### Minor Changes

- 71b5a9d: Packages generated with foundry-sdk-generator are now properly esm

### Patch Changes

- @osdk/api@2.1.0-beta.12
- @osdk/client@2.1.0-beta.12
- @osdk/generator@2.1.0-beta.12

## 2.1.0-beta.11

### Minor Changes

- bc1761c: Update platform API dependencies.

### Patch Changes

- Updated dependencies [bc1761c]
- Updated dependencies [9298f75]
  - @osdk/generator@2.1.0-beta.11
  - @osdk/client@2.1.0-beta.11
  - @osdk/api@2.1.0-beta.11

## 2.1.0-beta.10

### Patch Changes

- Updated dependencies [11a05cc]
- Updated dependencies [14624f7]
- Updated dependencies [11088aa]
- Updated dependencies [d88fdb9]
  - @osdk/client@2.1.0-beta.10
  - @osdk/api@2.1.0-beta.10
  - @osdk/generator@2.1.0-beta.10

## 2.1.0-beta.9

### Patch Changes

- Updated dependencies [acbfab9]
  - @osdk/client@2.1.0-beta.9
  - @osdk/api@2.1.0-beta.9
  - @osdk/generator@2.1.0-beta.9

## 2.1.0-beta.8

### Minor Changes

- 3dc9676: Explicitly label package.json as type module now.
- 71dfb4c: Now export all api shapes from client, so use that dependency instead.

### Patch Changes

- Updated dependencies [9f3807c]
- Updated dependencies [71dfb4c]
  - @osdk/client@2.1.0-beta.8
  - @osdk/api@2.1.0-beta.8
  - @osdk/generator@2.1.0-beta.8

## 2.1.0-beta.7

### Minor Changes

- 9018dc2: Updating platform api dependencies.

### Patch Changes

- Updated dependencies [27866a8]
- Updated dependencies [0cd1603]
- Updated dependencies [9018dc2]
- Updated dependencies [31e7d70]
  - @osdk/client@2.1.0-beta.7
  - @osdk/api@2.1.0-beta.7
  - @osdk/generator@2.1.0-beta.7

## 2.1.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.

### Patch Changes

- Updated dependencies [25fd9f0]
- Updated dependencies [1a89f23]
- Updated dependencies [1b2e8c9]
  - @osdk/api@2.1.0-beta.6
  - @osdk/client@2.1.0-beta.6
  - @osdk/generator@2.1.0-beta.6
  - @osdk/shared.net@2.1.0-beta.2

## 2.1.0-beta.5

### Minor Changes

- 0beaf9d: Generated packages should have proper package.json
- 0beaf9d: Generated packages now use ^ dependencies on @osdk/api and @osdk/client

### Patch Changes

- Updated dependencies [027db73]
- Updated dependencies [963addb]
- Updated dependencies [fa02ebf]
  - @osdk/generator@2.1.0-beta.5
  - @osdk/shared.net@2.1.0-beta.1
  - @osdk/client@2.1.0-beta.5
  - @osdk/api@2.1.0-beta.5

## 2.1.0-beta.4

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [d12c92b]
- Updated dependencies [1dc0228]
- Updated dependencies [d3b3f35]
  - @osdk/generator@2.1.0-beta.4
  - @osdk/client@2.1.0-beta.4
  - @osdk/api@2.1.0-beta.4

## 2.1.0-beta.3

### Minor Changes

- 09eaf24: Update to latest platform sdks

### Patch Changes

- Updated dependencies [05febf4]
- Updated dependencies [a06ec35]
- Updated dependencies [3703d81]
- Updated dependencies [6f50516]
- Updated dependencies [b79becf]
- Updated dependencies [09eaf24]
  - @osdk/client@2.1.0-beta.3
  - @osdk/api@2.1.0-beta.3
  - @osdk/shared.net@2.1.0-beta.0
  - @osdk/generator@2.1.0-beta.3

## 2.1.0-beta.2

### Patch Changes

- @osdk/client@2.1.0-beta.2
- @osdk/generator@2.1.0-beta.2
- @osdk/api@2.1.0-beta.2

## 2.1.0-beta.1

### Minor Changes

- 1812118: Add geotime support for OSDK.
- 2c63bc5: Fixes being unable to generate in dev console without --beta

### Patch Changes

- Updated dependencies [1812118]
- Updated dependencies [72c1905]
- Updated dependencies [a5a0ea4]
- Updated dependencies [6c60414]
- Updated dependencies [518972b]
- Updated dependencies [8e6a5f4]
  - @osdk/generator@2.1.0-beta.1
  - @osdk/client@2.1.0-beta.1
  - @osdk/api@2.1.0-beta.1

## 2.1.0-beta.0

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [d927a1d]
- Updated dependencies [d464009]
- Updated dependencies [8eb2378]
- Updated dependencies [03e1941]
- Updated dependencies [e548b9b]
- Updated dependencies [5e78575]
- Updated dependencies [9af346e]
- Updated dependencies [c682504]
  - @osdk/generator@2.1.0-beta.0
  - @osdk/client@2.1.0-beta.0
  - @osdk/api@2.1.0-beta.0

## 2.0.0

### Major Changes

- 1252d94: ESM Only

### Minor Changes

- ff718df: Fixes an issue where ambiguous ontology api names can conflict. Used rid instead.
- 9eb7c6e: Properly handles \_\_dirname
- 45b8178: Generation now works with or without https prefix on stack name
- 9eb7c6e: Upgrades version of rollup used internally
- e6ade8b: Adds fetchMetadata method to client
- a6486f6: Add peer dependency on client for code generation.
- 0a374d6: Remove legacy client
- 9eb7c6e: Restore cjs exports
- 1f633f7: Removed dependency on @osdk/client.api
- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [39525b8]
- Updated dependencies [5d6d5ab]
- Updated dependencies [ac4f4fd]
- Updated dependencies [f86f8d0]
- Updated dependencies [dc25fb4]
- Updated dependencies [3affe49]
- Updated dependencies [b946e00]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ea1a17]
- Updated dependencies [7494995]
- Updated dependencies [dc25fb4]
- Updated dependencies [9b0617d]
- Updated dependencies [0b20066]
- Updated dependencies [76a7adb]
- Updated dependencies [33759fb]
- Updated dependencies [1770490]
- Updated dependencies [94105a5]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [51fe88c]
- Updated dependencies [68a8dc7]
- Updated dependencies [a2c7b37]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [e6ade8b]
- Updated dependencies [5d6d5ab]
- Updated dependencies [f009bb2]
- Updated dependencies [dc25fb4]
- Updated dependencies [5d6d5ab]
- Updated dependencies [dc25fb4]
- Updated dependencies [5a41e5e]
- Updated dependencies [a2c7b37]
- Updated dependencies [795777a]
- Updated dependencies [fe9547e]
- Updated dependencies [95f9247]
- Updated dependencies [5d6d5ab]
- Updated dependencies [d2f75f9]
- Updated dependencies [bbfebfd]
- Updated dependencies [b7cd0a1]
- Updated dependencies [7494995]
- Updated dependencies [512ee35]
- Updated dependencies [0ae2b07]
- Updated dependencies [e86c505]
- Updated dependencies [6eeca39]
- Updated dependencies [01724ae]
- Updated dependencies [dc25fb4]
- Updated dependencies [0ce2858]
- Updated dependencies [dc25fb4]
- Updated dependencies [5c89065]
- Updated dependencies [5d6d5ab]
- Updated dependencies [7c2db00]
- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [fc28eae]
- Updated dependencies [56df85a]
- Updated dependencies [5d6d5ab]
- Updated dependencies [0a374d6]
- Updated dependencies [dc25fb4]
- Updated dependencies [885c8e4]
- Updated dependencies [96ea876]
- Updated dependencies [5d6d5ab]
- Updated dependencies [6f93c8b]
- Updated dependencies [a9923f3]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
- Updated dependencies [96ea876]
- Updated dependencies [64818dc]
- Updated dependencies [081114f]
  - @osdk/client@2.0.0
  - @osdk/internal.foundry.ontologiesv2@0.2.0
  - @osdk/internal.foundry.ontologies@0.2.0
  - @osdk/internal.foundry.core@0.2.0
  - @osdk/generator@2.0.0
  - @osdk/api@2.0.0
  - @osdk/shared.net@2.0.0

## 2.0.0-beta.16

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
  - @osdk/generator@2.0.0-beta.16
  - @osdk/client@2.0.0-beta.16
  - @osdk/api@2.0.0-beta.16
  - @osdk/internal.foundry.core@0.2.0-beta.10
  - @osdk/internal.foundry.ontologies@0.2.0-beta.10
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.10
  - @osdk/shared.net@2.0.0-beta.6

## 2.0.0-beta.15

### Minor Changes

- a6486f6: Add peer dependency on client for code generation.

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/generator@2.0.0-beta.15
  - @osdk/client@2.0.0-beta.15
  - @osdk/api@2.0.0-beta.15

## 2.0.0-beta.14

### Minor Changes

- 9eb7c6e: Properly handles \_\_dirname
- 9eb7c6e: Upgrades version of rollup used internally
- 1f633f7: Removed dependency on @osdk/client.api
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
  - @osdk/client@2.0.0-beta.14
  - @osdk/api@2.0.0-beta.14
  - @osdk/generator@2.0.0-beta.14
  - @osdk/shared.net@2.0.0-beta.5

## 2.0.0-beta.13

### Patch Changes

- Updated dependencies [1488144]
- Updated dependencies [d2f75f9]
- Updated dependencies [bbfebfd]
- Updated dependencies [b7cd0a1]
- Updated dependencies [f6e2880]
- Updated dependencies [c28792e]
- Updated dependencies [26ee3bd]
- Updated dependencies [6ab5d2e]
- Updated dependencies [885c8e4]
  - @osdk/generator@2.0.0-beta.13
  - @osdk/client@2.0.0-beta.13
  - @osdk/api@2.0.0-beta.13
  - @osdk/client.api@2.0.0-beta.13
  - @osdk/internal.foundry.core@0.2.0-beta.8
  - @osdk/internal.foundry.ontologies@0.2.0-beta.8
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.8
  - @osdk/shared.net@2.0.0-beta.4

## 2.0.0-beta.12

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/client.api@2.0.0-beta.12
  - @osdk/client@2.0.0-beta.12
  - @osdk/generator@2.0.0-beta.12
  - @osdk/api@2.0.0-beta.12

## 2.0.0-beta.11

### Patch Changes

- Updated dependencies [f009bb2]
- Updated dependencies [6eeca39]
  - @osdk/client@2.0.0-beta.11
  - @osdk/client.api@2.0.0-beta.11
  - @osdk/generator@2.0.0-beta.11
  - @osdk/api@2.0.0-beta.11

## 2.0.0-beta.10

### Major Changes

- 1252d94: ESM Only

### Minor Changes

- e6ade8b: Adds fetchMetadata method to client

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [0b20066]
- Updated dependencies [94105a5]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [e6ade8b]
- Updated dependencies [95f9247]
- Updated dependencies [0ae2b07]
- Updated dependencies [5d6d5ab]
- Updated dependencies [56df85a]
  - @osdk/client.api@2.0.0-beta.10
  - @osdk/generator@2.0.0-beta.10
  - @osdk/client@2.0.0-beta.10
  - @osdk/api@2.0.0-beta.10
  - @osdk/internal.foundry.core@0.2.0-beta.7
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.7
  - @osdk/shared.net@2.0.0-beta.3
  - @osdk/internal.foundry.ontologies@0.2.0-beta.7

## 2.0.0-beta.9

### Patch Changes

- Updated dependencies [b946e00]
- Updated dependencies [01724ae]
  - @osdk/generator@2.0.0-beta.9
  - @osdk/client@2.0.0-beta.9
  - @osdk/api@2.0.0-beta.9
  - @osdk/shared.net@2.0.0-beta.2
  - @osdk/client.api@2.0.0-beta.9
  - @osdk/internal.foundry.core@0.2.0-beta.6
  - @osdk/internal.foundry.ontologies@0.2.0-beta.6
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.6

## 2.0.0-beta.8

### Minor Changes

- 45b8178: Generation now works with or without https prefix on stack name

### Patch Changes

- Updated dependencies [96ea876]
- Updated dependencies [64818dc]
  - @osdk/generator@2.0.0-beta.8
  - @osdk/shared.net@2.0.0-beta.1
  - @osdk/client.api@2.0.0-beta.8
  - @osdk/client@2.0.0-beta.8
  - @osdk/api@2.0.0-beta.8
  - @osdk/internal.foundry.core@0.2.0-beta.5
  - @osdk/internal.foundry.ontologies@0.2.0-beta.5
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.5

## 2.0.0-beta.7

### Patch Changes

- Updated dependencies [39525b8]
- Updated dependencies [9b0617d]
- Updated dependencies [33759fb]
- Updated dependencies [5d6d5ab]
- Updated dependencies [512ee35]
- Updated dependencies [e86c505]
- Updated dependencies [5c89065]
- Updated dependencies [fc28eae]
  - @osdk/client@2.0.0-beta.7
  - @osdk/api@2.0.0-beta.7
  - @osdk/generator@2.0.0-beta.7
  - @osdk/internal.foundry.ontologiesv2@0.2.0-beta.4
  - @osdk/internal.foundry.ontologies@0.2.0-beta.4
  - @osdk/internal.foundry.core@0.2.0-beta.4
  - @osdk/client.api@2.0.0-beta.7

## 2.0.0-beta.6

### Minor Changes

- 0a374d6: Remove legacy client

### Patch Changes

- Updated dependencies [3affe49]
- Updated dependencies [76a7adb]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ce2858]
- Updated dependencies [5d6d5ab]
- Updated dependencies [0a374d6]
- Updated dependencies [96ea876]
- Updated dependencies [5d6d5ab]
- Updated dependencies [6f93c8b]
- Updated dependencies [a9923f3]
  - @osdk/api@2.0.0-beta.6
  - @osdk/client@2.0.0-beta.6
  - @osdk/client.api@2.0.0-beta.6
  - @osdk/generator@2.0.0-beta.6
  - @osdk/gateway@2.5.0-beta.0

## 1.4.0-beta.5

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/client.api@0.22.0-beta.5
  - @osdk/generator@1.14.0-beta.4
  - @osdk/client@0.22.0-beta.5
  - @osdk/api@1.10.0-beta.1
  - @osdk/legacy-client@2.6.0-beta.1

## 1.4.0-beta.4

### Patch Changes

- Updated dependencies [0ea1a17]
  - @osdk/client.api@0.22.0-beta.4
  - @osdk/client@0.22.0-beta.4

## 1.4.0-beta.3

### Patch Changes

- Updated dependencies [c983a26]
- Updated dependencies [7c2db00]
  - @osdk/legacy-client@2.6.0-beta.0
  - @osdk/api@1.10.0-beta.0
  - @osdk/client@0.22.0-beta.3
  - @osdk/client.api@0.22.0-beta.3
  - @osdk/generator@1.14.0-beta.3

## 1.4.0-beta.2

### Patch Changes

- Updated dependencies [68a8dc7]
- Updated dependencies [081114f]
  - @osdk/client.api@0.22.0-beta.2
  - @osdk/generator@1.14.0-beta.2
  - @osdk/client@0.22.0-beta.2
  - @osdk/legacy-client@2.5.0

## 1.4.0-beta.1

### Patch Changes

- Updated dependencies [51fe88c]
  - @osdk/client.api@0.22.0-beta.1
  - @osdk/generator@1.14.0-beta.1
  - @osdk/client@0.22.0-beta.1
  - @osdk/legacy-client@2.5.0

## 1.4.0-beta.0

### Minor Changes

- ff718df: Fixes an issue where ambiguous ontology api names can conflict. Used rid instead.
- 9eb7c6e: Restore cjs exports

### Patch Changes

- Updated dependencies [ac4f4fd]
- Updated dependencies [f86f8d0]
- Updated dependencies [a2c7b37]
- Updated dependencies [7494995]
- Updated dependencies [1770490]
- Updated dependencies [5a41e5e]
- Updated dependencies [795777a]
  - @osdk/generator@1.14.0-beta.0
  - @osdk/client@0.22.0-beta.0
  - @osdk/client.api@0.22.0-beta.0
  - @osdk/legacy-client@2.5.0

## 1.3.0

### Patch Changes

- Updated dependencies [2deb4d9]
- Updated dependencies [e54f413]
- Updated dependencies [6387a92]
- Updated dependencies [f91cd58]
- Updated dependencies [cd37441]
- Updated dependencies [8c76c1a]
- Updated dependencies [651c1b8]
- Updated dependencies [e2ab8db]
  - @osdk/client.api@0.21.0
  - @osdk/client@0.21.0
  - @osdk/legacy-client@2.5.0
  - @osdk/generator@1.13.0

## 1.3.0-beta.1

### Patch Changes

- Updated dependencies [f91cd58]
- Updated dependencies [e2ab8db]
  - @osdk/client@0.21.0-beta.1
  - @osdk/legacy-client@2.5.0-beta.1
  - @osdk/generator@1.13.0-beta.1
  - @osdk/client.api@0.21.0-beta.1

## 1.3.0-beta.0

### Patch Changes

- Updated dependencies [2deb4d9]
- Updated dependencies [e54f413]
- Updated dependencies [6387a92]
- Updated dependencies [cd37441]
- Updated dependencies [8c76c1a]
- Updated dependencies [651c1b8]
  - @osdk/client.api@0.21.0-beta.0
  - @osdk/client@0.21.0-beta.0
  - @osdk/legacy-client@2.5.0-beta.0
  - @osdk/generator@1.13.0-beta.0

## 1.2.0

### Minor Changes

- 6bf66d5: Actually fix the script to run
- 141953f: Expose $title property in OsdkBase
- fee51a3: Add interface support
- 388dba9: Change all internal dependencies to be tilde not caret
- bc89b62: Spelling fixes and spell check in CI
- 029d816: Fixes bin script being interpreted as esm

### Patch Changes

- Updated dependencies [b5ac8a8]
- Updated dependencies [7505880]
- Updated dependencies [02c65c5]
- Updated dependencies [564adbf]
- Updated dependencies [141953f]
- Updated dependencies [505b993]
- Updated dependencies [a6119bd]
- Updated dependencies [c1924df]
- Updated dependencies [bfdb123]
- Updated dependencies [62bae76]
- Updated dependencies [034f7ea]
- Updated dependencies [f6d8850]
- Updated dependencies [388dba9]
- Updated dependencies [527e8ab]
- Updated dependencies [a519655]
- Updated dependencies [7afa226]
- Updated dependencies [572e322]
- Updated dependencies [57b68db]
- Updated dependencies [d8edf10]
- Updated dependencies [5378312]
- Updated dependencies [3ec7c38]
- Updated dependencies [0ecd42b]
- Updated dependencies [b3563e0]
- Updated dependencies [7adf5c7]
- Updated dependencies [4824449]
- Updated dependencies [700c894]
- Updated dependencies [dd6033a]
- Updated dependencies [bc89b62]
- Updated dependencies [3615522]
- Updated dependencies [4dbac7e]
- Updated dependencies [489d13f]
- Updated dependencies [8cff4f0]
- Updated dependencies [116d848]
- Updated dependencies [dec005b]
- Updated dependencies [5e9d7d2]
- Updated dependencies [413e511]
- Updated dependencies [44add10]
- Updated dependencies [67c1fd6]
- Updated dependencies [a92e032]
  - @osdk/client.api@0.20.0
  - @osdk/client@0.20.0
  - @osdk/legacy-client@2.4.0
  - @osdk/generator@1.12.0
  - @osdk/api@1.9.0
  - @osdk/gateway@2.4.0

## 1.2.0-beta.4

### Minor Changes

- 6bf66d5: Actually fix the script to run
- 029d816: Fixes bin script being interpreted as esm

## 1.2.0-beta.3

### Minor Changes

- fee51a3: Add interface support
- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [7afa226]
- Updated dependencies [572e322]
- Updated dependencies [3ec7c38]
- Updated dependencies [4824449]
- Updated dependencies [bc89b62]
- Updated dependencies [116d848]
- Updated dependencies [a92e032]
  - @osdk/client@0.20.0-beta.4
  - @osdk/legacy-client@2.4.0-beta.2
  - @osdk/client.api@0.20.0-beta.4
  - @osdk/generator@1.12.0-beta.2
  - @osdk/api@1.9.0-beta.1
  - @osdk/gateway@2.4.0-beta.0

## 1.2.0-beta.2

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret

### Patch Changes

- Updated dependencies [388dba9]
  - @osdk/legacy-client@2.4.0-beta.1
  - @osdk/generator@1.12.0-beta.1
  - @osdk/api@1.9.0-beta.0

## 1.2.0-beta.1

### Minor Changes

- 141953f: Expose $title property in OsdkBase

### Patch Changes

- @osdk/legacy-client@2.4.0-beta.0

## 1.2.0-beta.0

### Patch Changes

- Updated dependencies [c1924df]
- Updated dependencies [5378312]
- Updated dependencies [0ecd42b]
  - @osdk/legacy-client@2.4.0-beta.0
  - @osdk/generator@1.12.0-beta.0

## 1.1.1

### Patch Changes

- 212f651: Add fetchOne, that is get replacement without result wrapper
- e690399: Fix $rid, $apiName and $primaryKey population
- 212f651: Deprecate get and add fetchOneWithErrors, which functionally is the same
- Updated dependencies [212f651]
- Updated dependencies [e690399]
- Updated dependencies [212f651]
  - @osdk/legacy-client@2.2.1

## 1.1.0

### Minor Changes

- 11434b9: Deprecated bulk actions with renamed batchActions functionality
- 948c634: Add pivot to functionality and deprecate searchAround calls
- 9906a41: add asyncIter

### Patch Changes

- Updated dependencies [11434b9]
- Updated dependencies [948c634]
- Updated dependencies [9906a41]
- Updated dependencies [9906a41]
- Updated dependencies [9906a41]
- Updated dependencies [9906a41]
- Updated dependencies [9906a41]
- Updated dependencies [9906a41]
- Updated dependencies [9906a41]
- Updated dependencies [f7287ae]
- Updated dependencies [3c51797]
  - @osdk/legacy-client@2.2.0
  - @osdk/generator@1.10.0
  - @osdk/api@1.7.0

## 1.0.0

### Major Changes

- Creating first major version of sdk generator with 1.0 version of typescript OSDK

## 0.201.1

### Patch Changes

- e1a94f22: Revert change to how we generate the built package types
- Updated dependencies [e1a94f22]
  - @osdk/legacy-client@1.1.1
  - @osdk/generator@1.1.1
  - @osdk/gateway@1.1.1
  - @osdk/api@1.1.1

## 0.201.0

### Minor Changes

- a0d5e431: Update build to ship packages compliant with @arethetypeswrong/cli

### Patch Changes

- 8c5b85c1: Better error handling around server errors when getting ontology metadata
- Updated dependencies [a0d5e431]
  - @osdk/legacy-client@1.1.0
  - @osdk/generator@1.1.0
  - @osdk/gateway@1.1.0
  - @osdk/api@1.1.0

## 0.200.6

### Patch Changes

- Updated dependencies [a6e61428]
  - @osdk/legacy-client@1.0.4

## 0.200.5

### Patch Changes

- 7ef64883: Fix generated package.json to have default export at the end to prevent runtime errors
- Updated dependencies [ef7f8d8e]
  - @osdk/legacy-client@1.0.3

## 0.200.4

### Patch Changes

- 35803ca0: Fix back-compat break where the script exports were removed

## 0.200.3

### Patch Changes

- 67eea35e: Fixing bundling for package generation

## 0.200.2

### Patch Changes

- fa50ae80: Fixing package generation

## 0.200.1

### Patch Changes

- Updated dependencies [25dd12ae]
  - @osdk/legacy-client@1.0.2
  - @osdk/gateway@1.0.2
  - @osdk/api@1.0.2
  - @osdk/generator@1.0.4

## 0.200.0

### Minor Changes

- 61f48963: test bump

## 0.0.1

### Patch Changes

- 82e53f7d: Releasing foundry-sdk-generator
- Updated dependencies [52ff84a8]
- Updated dependencies [693478bd]
  - @osdk/generator@1.0.3
