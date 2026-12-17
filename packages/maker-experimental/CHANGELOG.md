# @osdk/maker-experimental

## 0.104.0

### Minor Changes

- 87e5fee: Convert `addRequiredLinkTypeConstraint` interface schema migrations to Marketplace block data.
- 9677b7b: Add `type: "editsOnly"` datasource support for object types with no backing datasource.
- c160161: Simplify interface schema migration end-to-end testing.

### Patch Changes

- Updated dependencies [de39d02]
- Updated dependencies [a93807f]
- Updated dependencies [9677b7b]
- Updated dependencies [3026abd]
  - @osdk/maker@0.104.0
  - @osdk/maker-import@0.67.0
  - @osdk/api@2.108.0
  - @osdk/client.unstable@2.108.0
  - @osdk/generator-converters.ontologyir@2.108.0

## 0.103.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.
- d59d01f: Give a mediaReference or geotimeSeries property datasource a distinct name when the property shares its object type's apiName, so the two datasources no longer resolve to the same datasource RID
- b9038e9: Make allowed values conversion exhaustive and throw on unknown types instead of emitting an invalid IR variant
- fcb78f3: Add explicit Marketplace package names and Maven coordinates to generated as-code exports so downstream recommendations and product dependencies no longer rely on API namespaces.
- 555023e: Forward base formatter to published interface defined properties

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
- Updated dependencies [d59d01f]
- Updated dependencies [b9038e9]
- Updated dependencies [eb46fab]
- Updated dependencies [fcb78f3]
- Updated dependencies [3e629d1]
- Updated dependencies [555023e]
  - @osdk/api@2.107.0
  - @osdk/generator-converters.ontologyir@2.107.0
  - @osdk/generator-converters.preview@0.74.0
  - @osdk/maker-import@0.66.0
  - @osdk/maker@0.103.0
  - @osdk/client.unstable@2.107.0

## 0.102.0

### Minor Changes

- 8c4f603: Omit imported interface link inputs, parent references, and recommendations when their target has no declared shape in the ontology block.

## 0.101.0

### Minor Changes

- aced6b5: Allow virtual tables, including Iceberg tables, as Marketplace inputs for dataset-backed object types.
- 9f712db: allow multiple import jsons in generate-sdk

### Patch Changes

- Updated dependencies [8611f87]
- Updated dependencies [9f712db]
  - @osdk/generator-converters.ontologyir@2.106.0
  - @osdk/generator-converters.preview@0.73.0
  - @osdk/api@2.106.0
  - @osdk/client.unstable@2.106.0

## 0.100.0

### Minor Changes

- 4c509fe: Republish `@osdk/maker-experimental` and `@osdk/maker-import` with updated `~0.102.0` `@osdk/maker` dependency ranges.

### Patch Changes

- Updated dependencies [4c509fe]
  - @osdk/maker-import@0.65.0

## 0.99.0

### Minor Changes

- 185ca5a: Include empty additional allowed input schemas in generated backing media sets to prevent validation warnings that block Marketplace automatic upgrades.

### Patch Changes

- Updated dependencies [1c3109d]
  - @osdk/maker@0.101.0
  - @osdk/api@2.104.0
  - @osdk/client.unstable@2.104.0
  - @osdk/generator-converters.ontologyir@2.104.0

## 0.98.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.
- 718ed16: Add the `addRequiredLinkTypeConstraint` interface schema migration instruction to the DSL, with validation.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [7a5573a]
- Updated dependencies [a35e1c1]
- Updated dependencies [718ed16]
- Updated dependencies [667e686]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/generator-converters.ontologyir@2.102.0
  - @osdk/generator-converters.preview@0.72.0
  - @osdk/maker-import@0.64.0
  - @osdk/maker@0.100.0
  - @osdk/client.unstable@2.102.0

## 0.97.0

### Minor Changes

- 2f42b53: Add the addRequiredLinkTypeConstraint interface schema migration API bindings.
- 6592f53: Produce shape spec for external imports
- d04510e: Revert requiring consumed functions to exist before the ontology block reconciles

### Patch Changes

- Updated dependencies [949a982]
- Updated dependencies [2f42b53]
  - @osdk/maker@0.99.0
  - @osdk/client.unstable@2.101.0
  - @osdk/generator-converters.ontologyir@2.101.0
  - @osdk/generator-converters.preview@0.71.0
  - @osdk/maker-import@0.63.0
  - @osdk/api@2.101.0

## 0.96.0

### Minor Changes

- 6899597: Fix imported actions referencing locally defined object types by including local types when resolving imported parameter shapes.

### Patch Changes

- Updated dependencies [4ef3d69]
  - @osdk/api@2.100.0
  - @osdk/maker@0.98.0
  - @osdk/generator-converters.preview@0.70.0
  - @osdk/client.unstable@2.100.0
  - @osdk/generator-converters.ontologyir@2.100.0
  - @osdk/maker-import@0.62.0

## 0.95.0

### Minor Changes

- 3ced2e7: Resolve imported interface references in function-backed action parameters and function shapes before snapshotting known identifiers.

### Patch Changes

- Updated dependencies [602f966]
  - @osdk/generator-converters.ontologyir@2.99.0
  - @osdk/api@2.99.0
  - @osdk/client.unstable@2.99.0

## 0.94.0

### Minor Changes

- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.
- 0bea75d: Support new SuperRepo imports file format

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [e11de05]
- Updated dependencies [595b8ee]
- Updated dependencies [0bea75d]
  - @osdk/api@2.98.0
  - @osdk/generator-converters.ontologyir@2.98.0
  - @osdk/generator-converters.preview@0.69.0
  - @osdk/maker-import@0.61.0
  - @osdk/maker@0.97.0
  - @osdk/client.unstable@2.98.0

## 0.93.0

### Minor Changes

- 4e25f2a: Reconcile the functions block before action types that use its functions
- 73a4248: Add conflict resolution strategy to defineObject

### Patch Changes

- Updated dependencies [73a4248]
  - @osdk/maker@0.96.0
  - @osdk/api@2.97.0
  - @osdk/client.unstable@2.97.0
  - @osdk/generator-converters.ontologyir@2.97.0

## 0.92.0

### Minor Changes

- 097e7d5: emit OntologySchemaMigrationInputs backfill candidates and markings inputs

### Patch Changes

- Updated dependencies [fe6f8e1]
- Updated dependencies [097e7d5]
  - @osdk/generator-converters.ontologyir@2.96.0
  - @osdk/client.unstable@2.96.0
  - @osdk/generator-converters.preview@0.68.0
  - @osdk/maker@0.95.0
  - @osdk/api@2.96.0
  - @osdk/maker-import@0.60.0

## 0.91.0

### Minor Changes

- f7e7797: Move interface edit validation and action type implementation reference checks into `validateOntology`.
- 0f1892a: Update the interface schema migration API bindings.
- 2a61bb4: Clean ups to the interface schema migration code paths.
- 7b5ed14: End to end test the `addRequiredActionTypeConstraint` and `replace` migrations through the CLI's `--write-locks` flow.
- c0c2712: Convert `addRequiredActionTypeConstraint` interface schema migrations to Marketplace block data.
- 2e9c64b: Add validation for the `addRequiredActionTypeConstraint` interface schema migration.
- 8f5182b: Convert `replace` interface schema migrations to block data.
- 5c5709f: Map struct fields in `replace` interface schema migrations.
- 468e9ad: Support parameterConfiguration, nonParameterMappings, sections, parameterOrdering, actionLevelValidation and tableConfiguration on function-backed actions

### Patch Changes

- Updated dependencies [f7e7797]
- Updated dependencies [6df3a72]
- Updated dependencies [0f1892a]
- Updated dependencies [2a61bb4]
- Updated dependencies [cf66559]
- Updated dependencies [c0c2712]
- Updated dependencies [2e9c64b]
- Updated dependencies [8e0c9b1]
- Updated dependencies [1cb70cb]
- Updated dependencies [cb205d9]
- Updated dependencies [5c5709f]
- Updated dependencies [e2ed62d]
- Updated dependencies [a5bdff2]
- Updated dependencies [468e9ad]
  - @osdk/maker@0.94.0
  - @osdk/client.unstable@2.95.0
  - @osdk/api@2.95.0
  - @osdk/maker-import@0.59.0
  - @osdk/generator-converters.ontologyir@2.95.0
  - @osdk/generator-converters.preview@0.67.0

## 0.90.0

### Minor Changes

- 277db79: Add flag to write imported block data output

## 0.89.0

### Minor Changes

- 367cd32: Support marking input groups on generated backing media sets and assume the same markings on their ontology datasources.

### Patch Changes

- Updated dependencies [367cd32]
- Updated dependencies [2b42dc7]
  - @osdk/maker@0.93.0
  - @osdk/maker-import@0.58.0
  - @osdk/api@2.94.0
  - @osdk/client.unstable@2.94.0
  - @osdk/generator-converters.ontologyir@2.94.0

## 0.88.0

### Minor Changes

- 00c8e96: Convert interface action type constraint edit validations into Marketplace block data with packaged references.
- 1987502: Add `interfaceActionsEnabled` to `defineObject` to set an object type's interface action settings
- 1e58a90: Collect independent validation issues in interface, interface action-type constraint, folder, and interface-link action helper definitions. Rename the collecting method to `check`, add `assert` for terminal checks that narrow types, and update downstream collector usage.
- e726b2a: expose action isolation settings
- f1d12b0: Add spt mappings for non-interface object props

### Patch Changes

- Updated dependencies [b1658a9]
- Updated dependencies [1987502]
- Updated dependencies [6b847a0]
- Updated dependencies [1e58a90]
- Updated dependencies [e726b2a]
- Updated dependencies [f1d12b0]
  - @osdk/maker@0.92.0
  - @osdk/generator-converters.ontologyir@2.93.0
  - @osdk/maker-import@0.57.0
  - @osdk/api@2.93.0
  - @osdk/client.unstable@2.93.0

## 0.87.0

### Minor Changes

- f4d94ba: Support multiple named media-set inputs and explicit upload destinations on scalar media properties.
- 3282ead: Support TSv2 query/FBA source importing for Preview

### Patch Changes

- Updated dependencies [f4d94ba]
- Updated dependencies [8aa522d]
- Updated dependencies [749af7f]
- Updated dependencies [3282ead]
  - @osdk/maker@0.91.0
  - @osdk/api@2.92.0
  - @osdk/generator-converters.ontologyir@2.92.0
  - @osdk/generator-converters.preview@0.66.0
  - @osdk/maker-import@0.56.0
  - @osdk/client.unstable@2.92.0

## 0.86.0

### Minor Changes

- d13bd9f: Support geo point and geo shape function inputs and outputs during local SDK generation, and use exhaustive discovery type conversion.

### Patch Changes

- Updated dependencies [1fd4023]
- Updated dependencies [c331bfd]
- Updated dependencies [c740c26]
- Updated dependencies [406d3b6]
- Updated dependencies [d13bd9f]
  - @osdk/generator-converters.ontologyir@2.91.0
  - @osdk/maker@0.90.0
  - @osdk/generator-converters.preview@0.65.0
  - @osdk/api@2.91.0
  - @osdk/client.unstable@2.91.0
  - @osdk/maker-import@0.55.0

## 0.85.0

### Minor Changes

- 7fed367: Add datasource-scoped `markingConstraints` with `mandatory.allowEmptyMarkings` and `cbac.allowEmptyMarkings` so installers can supply empty allowed marking sets independently for mandatory and classification constraints.

### Patch Changes

- Updated dependencies [b8cfd7c]
- Updated dependencies [7fed367]
  - @osdk/api@2.90.0
  - @osdk/maker@0.89.0
  - @osdk/generator-converters.preview@0.64.0
  - @osdk/maker-import@0.54.0
  - @osdk/client.unstable@2.90.0
  - @osdk/generator-converters.ontologyir@2.90.0

## 0.84.0

### Patch Changes

- @osdk/generator-converters.preview@0.63.0
- @osdk/api@2.89.0
- @osdk/client.unstable@2.89.0
- @osdk/generator-converters.ontologyir@2.89.0
- @osdk/maker@0.88.0
- @osdk/maker-import@0.53.0

## 0.83.0

### Patch Changes

- Updated dependencies [eb1fc8f]
  - @osdk/api@2.88.0
  - @osdk/maker@0.87.0
  - @osdk/client.unstable@2.88.0
  - @osdk/generator-converters.ontologyir@2.88.0
  - @osdk/generator-converters.preview@0.62.0
  - @osdk/maker-import@0.52.0

## 0.82.0

### Minor Changes

- e837c76: Default decimal properties to precision 5 and scale 2 when unspecified, matching OMS defaults.
- 0f211db: defineFunctionBackedAction now accepts additional simple configurations.

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [e837c76]
- Updated dependencies [ff00439]
- Updated dependencies [ef3e772]
- Updated dependencies [8300415]
  - @osdk/api@2.87.0
  - @osdk/maker@0.86.0
  - @osdk/generator-converters.preview@0.61.0
  - @osdk/client.unstable@2.87.0
  - @osdk/generator-converters.ontologyir@2.87.0
  - @osdk/maker-import@0.51.0

## 0.81.0

### Minor Changes

- 6b9b2c0: Preserve `isRequiredParameterOnConcreteAction` in Maker and Marketplace shapes. When the flag is true, check that mapped Action parameters are required.
- f7333d4: Add support for rebase to scenario clients, support `geoshape` query types, and update `@osdk/foundry.ontologies` to 2.86.0.

### Patch Changes

- Updated dependencies [6b9b2c0]
- Updated dependencies [f7333d4]
  - @osdk/client.unstable@2.86.0
  - @osdk/maker@0.85.0
  - @osdk/api@2.86.0
  - @osdk/generator-converters.ontologyir@2.86.0
  - @osdk/generator-converters.preview@0.60.0
  - @osdk/maker-import@0.50.0

## 0.80.0

### Minor Changes

- d583566: Emit derived `avg`, `sum`, `min`, `max`, `approximateCardinality` and `exactCardinality` aggregations with the property type identifier directly under the aggregation key, so packaging no longer fails with "missing field `type`".
- c34a294: Validate interface action constraint references are valid
- d53bef9: Add external recommendations for interface action type constraints

### Patch Changes

- Updated dependencies [d583566]
- Updated dependencies [646d01d]
- Updated dependencies [a0c6e14]
- Updated dependencies [8f34b57]
- Updated dependencies [050417c]
- Updated dependencies [34c76cd]
  - @osdk/maker@0.84.0
  - @osdk/client.unstable@2.85.0
  - @osdk/maker-import@0.49.0
  - @osdk/api@2.85.0
  - @osdk/generator-converters.ontologyir@2.85.0
  - @osdk/generator-converters.preview@0.59.0

## 0.79.0

### Minor Changes

- 6df3c1e: Support folder structure in OAC
- e2414a2: Deduplicate marking input group names when building an object's datasource marking constraint, so properties that share a group no longer create a separate repeated-name Marketplace input such as `group/group`.
- aa664cc: Introduce defineFolder to clean up maker folder api

### Patch Changes

- Updated dependencies [6df3c1e]
- Updated dependencies [e2414a2]
- Updated dependencies [aa664cc]
  - @osdk/maker@0.83.0
  - @osdk/api@2.84.0
  - @osdk/client.unstable@2.84.0
  - @osdk/generator-converters.ontologyir@2.84.0

## 0.78.0

### Minor Changes

- 4c59807: Support authored value type references in struct constraints, including inline constraints on struct and array-of-struct object properties, and package their Marketplace dependencies with consistent value type input titles and descriptions across blocks. Move `OntologyIrV2` from `@osdk/client.unstable` to `@osdk/maker-experimental` and include value type dependencies in its `valueTypes` entries.

### Patch Changes

- Updated dependencies [8818fcf]
- Updated dependencies [4c59807]
  - @osdk/maker-import@0.48.0
  - @osdk/client.unstable@2.83.0
  - @osdk/maker@0.82.0
  - @osdk/generator-converters.ontologyir@2.83.0
  - @osdk/generator-converters.preview@0.58.0
  - @osdk/api@2.83.0

## 0.77.0

### Patch Changes

- Updated dependencies [2089ca9]
- Updated dependencies [9f97981]
  - @osdk/maker@0.81.0
  - @osdk/api@2.82.0
  - @osdk/maker-import@0.47.0
  - @osdk/generator-converters.preview@0.57.0
  - @osdk/client.unstable@2.82.0
  - @osdk/generator-converters.ontologyir@2.82.0

## 0.76.0

### Minor Changes

- d9eb929: Resolve derived property traversal directions consistently during validation and generation, and reference the final linked object's property RIDs. Allow derived datasources alongside empty backing datasets and exclude derived properties from generated backing columns.
- 1ab9e14: Enforce the interface schema migration lockfile in `maker-experimental` before writing block data, with `--lockfile`, `--write-locks`, and `--yes` options matching `maker`.

### Patch Changes

- Updated dependencies [24630ae]
- Updated dependencies [d9eb929]
- Updated dependencies [1ab9e14]
- Updated dependencies [23701c5]
- Updated dependencies [bc63bd9]
- Updated dependencies [f28586c]
- Updated dependencies [8bc6e4a]
  - @osdk/api@2.81.0
  - @osdk/maker@0.80.0
  - @osdk/generator-converters.preview@0.56.0
  - @osdk/generator-converters.ontologyir@2.81.0
  - @osdk/client.unstable@2.81.0
  - @osdk/maker-import@0.46.0

## 0.75.0

### Minor Changes

- e9bf2de: Add edge packaging to oac

### Patch Changes

- Updated dependencies [e9bf2de]
  - @osdk/client.unstable@2.80.0
  - @osdk/api@2.80.0
  - @osdk/generator-converters.ontologyir@2.80.0

## 0.74.0

### Minor Changes

- 533f264: Emit relevant interface schema migration output shapes when converting DSL to block-data/shapes in maker-experimental.
- 5b15676: Support explicit and conditional struct field defaults in Marketplace actions, and automatically prefill struct and struct-array fields in modify and create-or-modify object actions.

### Patch Changes

- Updated dependencies [533f264]
- Updated dependencies [d63eb64]
- Updated dependencies [5b15676]
  - @osdk/client.unstable@2.78.0
  - @osdk/maker@0.79.0
  - @osdk/generator-converters.ontologyir@2.78.0
  - @osdk/generator-converters.preview@0.55.0
  - @osdk/maker-import@0.45.0
  - @osdk/api@2.78.0

## 0.73.0

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
- Updated dependencies [e365fc1]
- Updated dependencies [6f2b7e6]
  - @osdk/api@2.77.0
  - @osdk/maker-import@0.44.0
  - @osdk/generator-converters.preview@0.54.0
  - @osdk/maker@0.78.0
  - @osdk/client.unstable@2.77.0
  - @osdk/generator-converters.ontologyir@2.77.0

## 0.72.0

### Minor Changes

- de4d83e: Add phonetic search support to string properties.

### Patch Changes

- Updated dependencies [de4d83e]
  - @osdk/maker@0.77.0

## 0.71.0

### Minor Changes

- 13ad212: Fix imported object and property mappings being written under an `undefined` key in Marketplace packages.

### Patch Changes

- Updated dependencies [43dd010]
- Updated dependencies [dec2ee4]
- Updated dependencies [a9fafd0]
- Updated dependencies [c11669e]
- Updated dependencies [21a0d8c]
- Updated dependencies [a38af5a]
  - @osdk/generator-converters.ontologyir@2.76.0
  - @osdk/maker@0.76.0
  - @osdk/generator-converters.preview@0.53.0
  - @osdk/maker-import@0.43.0
  - @osdk/client.unstable@2.76.0
  - @osdk/api@2.76.0

## 0.70.0

### Minor Changes

- 3e47b21: Fix empty backing dataset generation for geopoint and geoshape properties, including arrays, by using string columns.

## 0.69.0

### Minor Changes

- e5da515: Set `includeData: false` for generated empty object and link backing datasets.

### Patch Changes

- @osdk/api@2.75.0
- @osdk/client.unstable@2.75.0
- @osdk/generator-converters.ontologyir@2.75.0

## 0.68.0

### Minor Changes

- c25e568: Fix primitive paramType matching for lists
- 60fdae9: Include group dependencies from raw security policy comparisons in Marketplace packages.
- 4f9768f: Use resolved shape presets for imported ontology parent shapes

### Patch Changes

- Updated dependencies [aa9fe40]
- Updated dependencies [e316cb7]
  - @osdk/generator-converters.ontologyir@2.74.0
  - @osdk/generator-converters.preview@0.52.0
  - @osdk/maker@0.75.0
  - @osdk/api@2.74.0
  - @osdk/client.unstable@2.74.0
  - @osdk/maker-import@0.41.0

## 0.67.0

### Patch Changes

- Updated dependencies [2c60601]
- Updated dependencies [5e1b2c7]
- Updated dependencies [9fa9a26]
  - @osdk/maker@0.74.0
  - @osdk/generator-converters.preview@0.51.0

## 0.66.0

### Minor Changes

- ef25a02: Fix markings ids

### Patch Changes

- Updated dependencies [10e859d]
- Updated dependencies [639e933]
- Updated dependencies [f6f9da0]
- Updated dependencies [e5023d0]
- Updated dependencies [88b0ce8]
- Updated dependencies [00d9299]
- Updated dependencies [b3b4987]
- Updated dependencies [56136b6]
- Updated dependencies [e51927c]
- Updated dependencies [3d90eb7]
- Updated dependencies [5221028]
- Updated dependencies [7cfd651]
- Updated dependencies [3ebe3d0]
  - @osdk/generator-converters.ontologyir@2.72.0
  - @osdk/generator-converters.preview@0.50.0
  - @osdk/maker@0.72.0
  - @osdk/api@2.72.0
  - @osdk/client.unstable@2.72.0

## 0.65.0

### Patch Changes

- Updated dependencies [528d0ca]
  - @osdk/generator-converters.preview@0.49.0
  - @osdk/api@2.71.0
  - @osdk/client.unstable@2.71.0
  - @osdk/generator-converters.ontologyir@2.71.0
  - @osdk/maker@0.71.0
  - @osdk/maker-import@0.40.0

## 0.64.0

### Minor Changes

- 61756f1: Concrete link + action constraint interface implementations
- b452773: Fix parameter constraint serialization
- e13da8f: Make more consistent how interface schema migration instructions handle target properties, and adopt latest bindings.
- 4109d2d: Fix maker and maker-experimental test flakes from re-using the same output directory for their defineOntology calls.
- fe2777f: Get recs for value types from imported SPTs and object props
- 9f9b4d9: add struct array value type shapes

### Patch Changes

- Updated dependencies [61756f1]
- Updated dependencies [a8c8e82]
- Updated dependencies [528f094]
- Updated dependencies [f1b178d]
- Updated dependencies [3e9cf79]
- Updated dependencies [e13da8f]
- Updated dependencies [901a334]
- Updated dependencies [25ddf83]
- Updated dependencies [0aba00e]
- Updated dependencies [abff5c0]
- Updated dependencies [4109d2d]
- Updated dependencies [9589f03]
- Updated dependencies [27e9994]
  - @osdk/maker@0.70.0
  - @osdk/client.unstable@2.70.0
  - @osdk/generator-converters.preview@0.48.0
  - @osdk/generator-converters.ontologyir@2.70.0
  - @osdk/api@2.70.0

## 0.63.0

### Patch Changes

- @osdk/api@2.69.0
- @osdk/client.unstable@2.69.0
- @osdk/generator-converters.ontologyir@2.69.0
- @osdk/maker@0.69.0
- @osdk/generator-converters.preview@0.47.0
- @osdk/maker-import@0.39.0

## 0.62.0

### Minor Changes

- 8c2c988: Fix TypeScript function discovery for functions that edit imported ontology types.
- 1dc6b40: Fix CBAC marking generation
- d67b69f: Adds the interface type schema migration authoring DSL, enabling defineInterface to specify a schemaMigrations block declaring in-flight schema migrations.
- 6c8152a: Interface schema migrations are now included in the ontology block data.
- 8f47483: Interface schema transitions now carry a rid, adopting the latest bindings.
- ba7b5ce: Preserve readable-to-internal block identities in generated ontology and value type block results.
- 57c2087: Include imported ontology metadata when discovering TypeScript Function signatures.

### Patch Changes

- Updated dependencies [8c2c988]
- Updated dependencies [d67b69f]
- Updated dependencies [6c8152a]
- Updated dependencies [8f47483]
  - @osdk/generator-converters.ontologyir@2.68.0
  - @osdk/generator-converters.preview@0.46.0
  - @osdk/maker-import@0.38.0
  - @osdk/maker@0.68.0
  - @osdk/client.unstable@2.68.0
  - @osdk/api@2.68.0

## 0.61.0

### Minor Changes

- 43bfe44: Sync the generated ontology-metadata interface type schema migration types.
- 595621c: Adds isInterfacePropertyRequired, resolving whether implementing object types must provide a property across interface-defined and shared-property-backed properties on an interface type.
- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.
- 192d1cb: Add support for more types to function backed actions

### Patch Changes

- Updated dependencies [43bfe44]
- Updated dependencies [595621c]
- Updated dependencies [488376f]
- Updated dependencies [7681809]
- Updated dependencies [192d1cb]
  - @osdk/client.unstable@2.67.0
  - @osdk/maker@0.67.0
  - @osdk/api@2.67.0
  - @osdk/generator-converters.ontologyir@2.67.0
  - @osdk/generator-converters.preview@0.45.0

## 0.60.0

### Patch Changes

- @osdk/api@2.66.0
- @osdk/client.unstable@2.66.0
- @osdk/generator-converters.ontologyir@2.66.0
- @osdk/maker@0.66.0
- @osdk/generator-converters.preview@0.44.0

## 0.59.0

### Minor Changes

- 84bcd53: Allow actions to upload media for properties backed by Maker-created Media Sets.
- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

### Patch Changes

- Updated dependencies [84bcd53]
- Updated dependencies [eb0c920]
- Updated dependencies [e3a381d]
  - @osdk/maker@0.65.0
  - @osdk/api@2.65.0
  - @osdk/generator-converters.ontologyir@2.65.0
  - @osdk/generator-converters.preview@0.43.0
  - @osdk/client.unstable@2.65.0

## 0.58.0

### Minor Changes

- 1fe5887: Require generated backing Media Sets to exist before ontology reconciliation.

### Patch Changes

- @osdk/api@2.64.0
- @osdk/client.unstable@2.64.0
- @osdk/generator-converters.ontologyir@2.64.0
- @osdk/maker@0.64.0
- @osdk/generator-converters.preview@0.42.0

## 0.57.0

### Minor Changes

- ab7c384: Add opt-in generation of empty backing Media Sets for media reference properties.
- d316359: Add vector property support

### Patch Changes

- Updated dependencies [ab7c384]
- Updated dependencies [d316359]
  - @osdk/maker@0.63.0

## 0.56.0

### Minor Changes

- 3742aad: Preserve nullability for value type props

### Patch Changes

- Updated dependencies [08ba782]
- Updated dependencies [3742aad]
  - @osdk/api@2.63.0
  - @osdk/maker@0.62.0
  - @osdk/client.unstable@2.63.0
  - @osdk/generator-converters.ontologyir@2.63.0
  - @osdk/generator-converters.preview@0.41.0

## 0.55.0

### Patch Changes

- @osdk/api@2.62.0
- @osdk/client.unstable@2.62.0
- @osdk/generator-converters.ontologyir@2.62.0
- @osdk/maker@0.61.0
- @osdk/generator-converters.preview@0.40.0

## 0.54.0

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
- Updated dependencies [c742209]
  - @osdk/api@2.61.0
  - @osdk/maker@0.60.0
  - @osdk/client.unstable@2.61.0
  - @osdk/generator-converters.ontologyir@2.61.0
  - @osdk/generator-converters.preview@0.39.0

## 0.53.0

### Minor Changes

- 32cd3f8: Stop generating input shapes for spt-backed interface props

## 0.52.0

### Minor Changes

- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
  - @osdk/generator-converters.ontologyir@2.60.0
  - @osdk/api@2.60.0
  - @osdk/generator-converters.preview@0.38.0
  - @osdk/maker@0.59.0
  - @osdk/client.unstable@2.60.0

## 0.51.0

### Minor Changes

- 6fe08e8: direct datasources
- b68174d: Bug fixes

### Patch Changes

- Updated dependencies [2d75a53]
  - @osdk/generator-converters.preview@0.37.0

## 0.50.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

### Patch Changes

- Updated dependencies [ab557b4]
- Updated dependencies [90cce42]
  - @osdk/generator-converters.ontologyir@2.58.0
  - @osdk/generator-converters.preview@0.36.0
  - @osdk/api@2.58.0
  - @osdk/client.unstable@2.58.0
  - @osdk/maker@0.58.0

## 0.49.0

### Minor Changes

- a035a89: Allow empty collections for marking props

### Patch Changes

- Updated dependencies [b28235f]
  - @osdk/maker@0.57.0

## 0.48.0

### Minor Changes

- cea978e: Add configurable missing descriptions to all entities
- 240964f: Convert recursive security conditions

### Patch Changes

- Updated dependencies [cea978e]
  - @osdk/maker@0.56.0

## 0.47.0

### Minor Changes

- 519e448: Fix bug with edit only properties.
- e9d7ffa: Add struct action parameter validation types and serialization support.
- bd9e86a: Fix spt-backed interface property shapes

### Patch Changes

- Updated dependencies [8ce066f]
- Updated dependencies [3bfccdb]
- Updated dependencies [e9d7ffa]
  - @osdk/generator-converters.ontologyir@2.57.0
  - @osdk/client.unstable@2.57.0
  - @osdk/maker@0.55.0
  - @osdk/generator-converters.preview@0.35.0
  - @osdk/api@2.57.0

## 0.46.0

### Minor Changes

- 849f34e: Port over knownIdentifier logic for imported interface props from java
- e8584ec: Fix value type shapes

### Patch Changes

- Updated dependencies [7b85fa7]
- Updated dependencies [342c492]
  - @osdk/generator-converters.preview@0.34.0
  - @osdk/api@2.56.0
  - @osdk/client.unstable@2.56.0
  - @osdk/generator-converters.ontologyir@2.56.0

## 0.45.0

### Minor Changes

- e786c2a: Write direct oac imports to metadata file
- b336b1d: generate external recs for interface props

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/maker@0.54.0
  - @osdk/client.unstable@2.55.0
  - @osdk/generator-converters.ontologyir@2.55.0
  - @osdk/generator-converters.preview@0.33.0

## 0.44.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

### Patch Changes

- Updated dependencies [5bd3024]
- Updated dependencies [c14abb8]
  - @osdk/generator-converters.preview@0.32.0
  - @osdk/generator-converters.ontologyir@2.53.0
  - @osdk/api@2.53.0
  - @osdk/client.unstable@2.53.0
  - @osdk/maker@0.53.0

## 0.43.0

### Minor Changes

- 7ae7004: Revert re-enabling the `unicorn/no-useless-switch-case` oxlint rule; the rule is disabled again and the explicit `case` labels are restored. Behavior-preserving with no runtime or API changes.
- d349c0b: Support presets for imports
- e0cbc70: Add propertiesV2 to imported interface shapes

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [7ae7004]
- Updated dependencies [eab0750]
- Updated dependencies [bf4580a]
- Updated dependencies [7667b67]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/maker@0.52.0
  - @osdk/generator-converters.ontologyir@2.52.0
  - @osdk/client.unstable@2.52.0
  - @osdk/generator-converters.preview@0.31.0

## 0.42.0

### Minor Changes

- bce917e: Write dependency file for maker-experimental

### Patch Changes

- Updated dependencies [bce917e]
- Updated dependencies [9d75f4e]
  - @osdk/maker@0.51.0
  - @osdk/generator-converters.ontologyir@2.50.0
  - @osdk/api@2.50.0
  - @osdk/client.unstable@2.50.0

## 0.41.0

### Minor Changes

- f4f70fb: Make codegen and build dir different arguments
- ecfcf3d: Fix transitive interface link imports

### Patch Changes

- Updated dependencies [3a1c5a2]
  - @osdk/maker@0.50.0
  - @osdk/api@2.49.0
  - @osdk/client.unstable@2.49.0
  - @osdk/generator-converters.ontologyir@2.49.0

## 0.40.0

### Minor Changes

- 62f9714: Re-enable the `unicorn/no-useless-switch-case` oxlint rule and drop the redundant empty `case` labels that fell straight through to `default`. Behavior-preserving with no runtime or API changes.

### Patch Changes

- Updated dependencies [62f9714]
  - @osdk/maker@0.49.0
  - @osdk/api@2.48.0
  - @osdk/client.unstable@2.48.0
  - @osdk/generator-converters.ontologyir@2.48.0
  - @osdk/generator-converters.preview@0.30.0

## 0.39.0

### Patch Changes

- @osdk/api@2.47.0
- @osdk/client.unstable@2.47.0
- @osdk/generator-converters.ontologyir@2.47.0
- @osdk/maker@0.48.0
- @osdk/generator-converters.preview@0.29.0

## 0.38.0

### Patch Changes

- @osdk/api@2.46.0
- @osdk/client.unstable@2.46.0
- @osdk/generator-converters.ontologyir@2.46.0
- @osdk/maker@0.47.0
- @osdk/generator-converters.preview@0.28.0

## 0.37.0

### Minor Changes

- 93958d7: Support interface link actions in maker-experimental

### Patch Changes

- Updated dependencies [93958d7]
- Updated dependencies [db2bfa2]
  - @osdk/generator-converters.ontologyir@2.45.0
  - @osdk/generator-converters.preview@0.27.0
  - @osdk/api@2.45.0
  - @osdk/client.unstable@2.45.0

## 0.36.0

### Minor Changes

- 1b33456: Enable the require-await lint rule: drop the redundant `async` keyword from test callbacks that never await, and keep intentionally-async (Promise-returning) functions as-is

### Patch Changes

- Updated dependencies [1b33456]
  - @osdk/client.unstable@2.44.0
  - @osdk/api@2.44.0
  - @osdk/generator-converters.ontologyir@2.44.0

## 0.35.0

### Minor Changes

- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

### Patch Changes

- Updated dependencies [da96711]
- Updated dependencies [566ecd3]
  - @osdk/generator-converters.ontologyir@2.43.0
  - @osdk/maker@0.46.0
  - @osdk/api@2.43.0
  - @osdk/client.unstable@2.43.0

## 0.34.0

### Minor Changes

- f49b4af: Migrate @osdk/maker, @osdk/maker-experimental, and @osdk/maker-import to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint. Each package is reformatted with oxfmt, with its newly-surfaced error-level lint rules turned off in a nested oxlint config to keep the change behavior-preserving.

### Patch Changes

- Updated dependencies [830d791]
- Updated dependencies [0021ee4]
- Updated dependencies [f49b4af]
  - @osdk/api@2.42.0
  - @osdk/client.unstable@2.42.0
  - @osdk/maker@0.45.0
  - @osdk/generator-converters.ontologyir@2.42.0

## 0.33.0

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0
  - @osdk/maker@0.44.0
  - @osdk/client.unstable@2.41.0
  - @osdk/generator-converters.ontologyir@2.41.0
  - @osdk/generator-converters.preview@0.26.0

## 0.32.0

### Patch Changes

- Updated dependencies [fcde4c0]
- Updated dependencies [3e915ee]
  - @osdk/maker@0.43.0
  - @osdk/api@2.40.0
  - @osdk/client.unstable@2.40.0
  - @osdk/generator-converters.ontologyir@2.40.0
  - @osdk/generator-converters.preview@0.25.0

## 0.31.0

### Minor Changes

- 397ce96: support interface action type constraint in maker experimental

### Patch Changes

- Updated dependencies [397ce96]
- Updated dependencies [1796140]
  - @osdk/client.unstable@2.39.0
  - @osdk/maker@0.42.0
  - @osdk/api@2.39.0
  - @osdk/generator-converters.ontologyir@2.39.0

## 0.30.0

### Patch Changes

- @osdk/api@2.38.0
- @osdk/client.unstable@2.38.0
- @osdk/generator-converters.ontologyir@2.38.0
- @osdk/maker@0.41.0
- @osdk/generator-converters.preview@0.24.0

## 0.29.0

### Patch Changes

- @osdk/api@2.37.0
- @osdk/client.unstable@2.37.0
- @osdk/generator-converters.ontologyir@2.37.0
- @osdk/maker@0.40.0
- @osdk/generator-converters.preview@0.23.0

## 0.28.0

### Patch Changes

- Updated dependencies [59115b1]
  - @osdk/maker@0.39.0
  - @osdk/generator-converters.preview@0.22.0
  - @osdk/api@2.35.0
  - @osdk/client.unstable@2.35.0
  - @osdk/generator-converters.ontologyir@2.35.0

## 0.27.0

### Minor Changes

- 07eaaff: Fix function backed actions with interfaces
- d9a1c65: Fix FBA metadata
- 5957560: Fix parameter required validation for function backed actions

### Patch Changes

- Updated dependencies [07eaaff]
- Updated dependencies [4a25731]
- Updated dependencies [db028a0]
- Updated dependencies [48eb46e]
- Updated dependencies [ab19740]
  - @osdk/generator-converters.ontologyir@2.34.0
  - @osdk/maker@0.37.0
  - @osdk/api@2.34.0
  - @osdk/client.unstable@2.34.0
  - @osdk/generator-converters.preview@0.21.0

## 0.26.0

### Minor Changes

- cae84bd: Fix optional inputs for OAC FBA
- cf7c06b: Add more type support for empty backing datasets

### Patch Changes

- Updated dependencies [cae84bd]
- Updated dependencies [9e602f2]
- Updated dependencies [0032d94]
- Updated dependencies [a9de941]
  - @osdk/maker@0.36.0
  - @osdk/generator-converters.ontologyir@2.33.0
  - @osdk/api@2.33.0
  - @osdk/client.unstable@2.33.0

## 0.25.0

### Minor Changes

- b5d0a61: transitive OAC imports
- 833f47a: add support for interface action type constraint in ontology as code
- 1bb7513: external recommendations

### Patch Changes

- Updated dependencies [b5d0a61]
- Updated dependencies [06adca1]
- Updated dependencies [833f47a]
  - @osdk/generator-converters.ontologyir@2.32.0
  - @osdk/client.unstable@2.32.0
  - @osdk/maker@0.35.0
  - @osdk/api@2.32.0
  - @osdk/generator-converters.preview@0.20.0

## 0.24.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0
  - @osdk/client.unstable@2.31.0
  - @osdk/generator-converters.ontologyir@2.31.0
  - @osdk/maker@0.34.0
  - @osdk/generator-converters.preview@0.19.0

## 0.23.0

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0
  - @osdk/generator-converters.ontologyir@2.29.0
  - @osdk/generator-converters.preview@0.18.0
  - @osdk/maker@0.33.0
  - @osdk/client.unstable@2.29.0

## 0.22.0

### Minor Changes

- 1bc01d1: Add property validation for direct datasources

### Patch Changes

- Updated dependencies [1bc01d1]
  - @osdk/maker@0.32.0
  - @osdk/api@2.28.0
  - @osdk/client.unstable@2.28.0
  - @osdk/generator-converters.ontologyir@2.28.0
  - @osdk/generator-converters.preview@0.17.0

## 0.21.0

### Patch Changes

- Updated dependencies [8965bdf]
- Updated dependencies [bd90dba]
  - @osdk/generator-converters.ontologyir@2.25.0
  - @osdk/generator-converters.preview@0.15.0
  - @osdk/api@2.25.0
  - @osdk/maker@0.31.0
  - @osdk/client.unstable@2.25.0

## 0.20.0

### Minor Changes

- 466aa8a: fix value type block gen

### Patch Changes

- Updated dependencies [a492285]
- Updated dependencies [60aff19]
- Updated dependencies [d087189]
  - @osdk/api@2.24.0
  - @osdk/generator-converters.ontologyir@2.24.0
  - @osdk/generator-converters.preview@0.14.0
  - @osdk/maker@0.30.0
  - @osdk/client.unstable@2.24.0

## 0.19.0

### Minor Changes

- 56c2c9f: write static object file

### Patch Changes

- Updated dependencies [198f219]
- Updated dependencies [56c2c9f]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/api@2.23.0
  - @osdk/maker@0.29.0
  - @osdk/client.unstable@2.23.0
  - @osdk/generator-converters.ontologyir@2.23.0
  - @osdk/generator-converters.preview@0.13.0

## 0.18.0

### Minor Changes

- dea392c: Fix maker experimental imports
- d8f3dfd: fix imported interface shapes

### Patch Changes

- Updated dependencies [dea392c]
- Updated dependencies [d8f3dfd]
  - @osdk/generator-converters.ontologyir@2.22.0
  - @osdk/generator-converters.preview@0.12.0
  - @osdk/maker@0.28.0
  - @osdk/api@2.22.0
  - @osdk/client.unstable@2.22.0

## 0.17.0

### Minor Changes

- 6bca4fd: fix cbac default nullability
- 5b89f25: Fix IDP packaging
- b98e084: fix interface resolution for action logic rules

### Patch Changes

- Updated dependencies [1a07c91]
- Updated dependencies [6bca4fd]
- Updated dependencies [5b89f25]
- Updated dependencies [b98e084]
  - @osdk/api@2.21.0
  - @osdk/maker@0.27.0
  - @osdk/generator-converters.ontologyir@2.21.0
  - @osdk/client.unstable@2.21.0
  - @osdk/generator-converters.preview@0.11.0

## 0.16.0

### Minor Changes

- b05a5bc: remove jiti
- be93bc8: Support value types

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0
  - @osdk/maker@0.26.0
  - @osdk/client.unstable@2.20.0
  - @osdk/generator-converters.ontologyir@2.20.0
  - @osdk/generator-converters.preview@0.10.0

## 0.15.0

### Minor Changes

- 46c553f: fix interface bugs

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [46c553f]
- Updated dependencies [d962309]
  - @osdk/api@2.19.0
  - @osdk/generator-converters.ontologyir@2.19.0
  - @osdk/maker@0.25.0
  - @osdk/client.unstable@2.19.0
  - @osdk/generator-converters.preview@0.9.0

## 0.14.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).
- ebc5f0c: Experimental function backed actions in OAC

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [ebc5f0c]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0
  - @osdk/client.unstable@2.16.0
  - @osdk/generator-converters.ontologyir@2.16.0
  - @osdk/generator-converters.preview@0.8.0
  - @osdk/maker@0.24.0

## 0.13.0

### Patch Changes

- @osdk/api@2.15.0
- @osdk/client.unstable@2.15.0
- @osdk/maker@0.23.0

## 0.12.0

### Minor Changes

- 2f40eee: Support edits history

### Patch Changes

- Updated dependencies [02a5765]
- Updated dependencies [bab1421]
- Updated dependencies [2f40eee]
- Updated dependencies [20e9678]
  - @osdk/maker@0.22.0
  - @osdk/client.unstable@2.14.0
  - @osdk/api@2.14.0

## 0.11.0

### Patch Changes

- @osdk/api@2.13.0
- @osdk/client.unstable@2.13.0
- @osdk/maker@0.21.0

## 0.10.0

### Patch Changes

- Updated dependencies [9225ee3]
- Updated dependencies [91f34a9]
  - @osdk/maker@0.20.0
  - @osdk/api@2.12.0
  - @osdk/client.unstable@2.12.0

## 0.9.0

### Minor Changes

- a6f4208: configure entity perms in OAC

### Patch Changes

- Updated dependencies [a6f4208]
  - @osdk/client.unstable@2.11.0
  - @osdk/maker@0.19.0
  - @osdk/api@2.11.0

## 0.8.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs
- b1b8a8b: Support string analyzers
- 32691ed: Make compass resource shape optional for output datasets
- 9333a4a: Support imports in maker experimental

### Patch Changes

- Updated dependencies [f01a8f4]
- Updated dependencies [151d258]
- Updated dependencies [b1b8a8b]
  - @osdk/client.unstable@2.10.0
  - @osdk/maker@0.18.0
  - @osdk/api@2.10.0

## 0.7.0

### Minor Changes

- 492db18: Expand the set of types acceptable in references

### Patch Changes

- Updated dependencies [b90fb8e]
- Updated dependencies [cbc8e9c]
- Updated dependencies [e8d14a0]
- Updated dependencies [2394ca7]
- Updated dependencies [492db18]
  - @osdk/maker@0.17.0
  - @osdk/api@2.9.0
  - @osdk/client.unstable@2.9.0

## 0.6.0

### Minor Changes

- 425cb92: Simulated release
- f487a6a: Maker experimental
- e462938: Support PSGs in OAC
- a73bafd: Fix link type block data gen
- fd3f6d3: Add support for empty backing datasources
- 9ee82f4: Dedupe many-to-many PK property names in datasource
- 771e3e6: Update datasource generation
- 764fe55: Support multi block-generation-result outputs.
- e8ca289: Fix key resolution
- 35f2f1a: Add Media inputs/outputs for Queries
- 4ec5877: Fix link dataset shapes
- eac64f4: Link backing dataset generation

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [322c5bc]
- Updated dependencies [cc7f505]
- Updated dependencies [4bb9769]
- Updated dependencies [8f92197]
- Updated dependencies [f294f5a]
- Updated dependencies [963626f]
- Updated dependencies [f487a6a]
- Updated dependencies [e462938]
- Updated dependencies [6499ff9]
- Updated dependencies [0e45a37]
- Updated dependencies [fcf81ba]
- Updated dependencies [ab50d31]
- Updated dependencies [034081a]
- Updated dependencies [77aa4a9]
- Updated dependencies [fd3f6d3]
- Updated dependencies [9ee82f4]
- Updated dependencies [0df859a]
- Updated dependencies [5b938ef]
- Updated dependencies [d284bf2]
- Updated dependencies [4ef6adc]
- Updated dependencies [60b5ffb]
- Updated dependencies [7fa6de3]
- Updated dependencies [2b15836]
- Updated dependencies [684b6c6]
- Updated dependencies [8c30908]
- Updated dependencies [acb4ed6]
- Updated dependencies [e8ca289]
- Updated dependencies [4a856cb]
- Updated dependencies [b68cebd]
- Updated dependencies [35f2f1a]
- Updated dependencies [e0ba9eb]
- Updated dependencies [972bda6]
- Updated dependencies [6941b4f]
- Updated dependencies [e9f9f58]
- Updated dependencies [eac64f4]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0
  - @osdk/client.unstable@2.8.0
  - @osdk/maker@0.16.0

## 0.6.0-beta.9

### Minor Changes

- 4ec5877: Fix link dataset shapes

### Patch Changes

- @osdk/api@2.8.0-beta.32
- @osdk/client.unstable@2.8.0-beta.32

## 0.6.0-beta.8

### Minor Changes

- a73bafd: Fix link type block data gen
- e8ca289: Fix key resolution

### Patch Changes

- Updated dependencies [e8ca289]
  - @osdk/maker@0.16.0-beta.15

## 0.6.0-beta.7

### Minor Changes

- 771e3e6: Update datasource generation

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [d284bf2]
- Updated dependencies [684b6c6]
- Updated dependencies [b68cebd]
  - @osdk/api@2.8.0-beta.28
  - @osdk/maker@0.16.0-beta.14
  - @osdk/client.unstable@2.8.0-beta.28

## 0.6.0-beta.6

### Minor Changes

- 9ee82f4: Dedupe many-to-many PK property names in datasource

### Patch Changes

- Updated dependencies [9ee82f4]
- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/maker@0.16.0-beta.13
  - @osdk/api@2.8.0-beta.26
  - @osdk/client.unstable@2.8.0-beta.26

## 0.6.0-beta.5

### Minor Changes

- fd3f6d3: Add support for empty backing datasources
- 764fe55: Support multi block-generation-result outputs.

### Patch Changes

- Updated dependencies [cc7f505]
- Updated dependencies [4bb9769]
- Updated dependencies [0e45a37]
- Updated dependencies [fcf81ba]
- Updated dependencies [fd3f6d3]
  - @osdk/maker@0.16.0-beta.11
  - @osdk/api@2.8.0-beta.23
  - @osdk/client.unstable@2.8.0-beta.23

## 0.6.0-beta.4

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/api@2.8.0-beta.14
  - @osdk/client.unstable@2.8.0-beta.14
  - @osdk/maker@0.16.0-beta.8

## 0.6.0-beta.3

### Minor Changes

- f487a6a: Maker experimental

### Patch Changes

- Updated dependencies [f487a6a]
- Updated dependencies [acb4ed6]
  - @osdk/client.unstable@2.8.0-beta.11
  - @osdk/maker@0.16.0-beta.7
  - @osdk/api@2.8.0-beta.11

## 0.6.0-beta.2

### Minor Changes

- e462938: Support PSGs in OAC

### Patch Changes

- @osdk/api@2.8.0-beta.2

## 0.3.0

### Patch Changes

- 425cb92: Simulated release
- a6f49e9: Fix Maker Rid Generation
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

## 0.3.0-beta.5

### Minor Changes

- e62408b: Fix Maker Rid Generation

### Patch Changes

- Updated dependencies [b7edfb5]
  - @osdk/api@2.5.0-beta.14

## 0.3.0-beta.4

### Patch Changes

- @osdk/api@2.5.0-beta.4

## 0.3.0-beta.3

### Patch Changes

- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0-beta.3

## 0.3.0-beta.2

### Patch Changes

- Updated dependencies [7160276]
- Updated dependencies [76905f5]
  - @osdk/api@2.5.0-beta.2

## 0.2.0-beta.0

### Minor Changes

- 3ff44da: Existing OTs as action parameters in OAC

### Patch Changes

- @osdk/api@2.4.0-beta.17
