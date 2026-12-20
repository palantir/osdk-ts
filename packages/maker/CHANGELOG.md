# @osdk/maker

## 0.104.0

### Minor Changes

- de39d02: Lock an interface's directly-declared link type constraints in the ontology lockfile.
- a93807f: Record addRequiredLinkTypeConstraint transitions in the ontology schema lockfile and classify their finalization or deletion
- 9677b7b: Add `type: "editsOnly"` datasource support for object types with no backing datasource.
- 3026abd: Include IR documentation on generated declarative TypeScript types and properties, and regenerate resource types and Zod schemas from API Gateway 1.1979.0.

### Patch Changes

- @osdk/api@2.108.0
- @osdk/generator-converters.ontologyir@2.108.0

## 0.103.0

### Minor Changes

- d59d01f: Give a mediaReference or geotimeSeries property datasource a distinct name when the property shares its object type's apiName, so the two datasources no longer resolve to the same datasource RID
- b9038e9: Make allowed values conversion exhaustive and throw on unknown types instead of emitting an invalid IR variant
- eb46fab: Infer range allowed values for custom decimal parameters and preserve decimal bounds in derived action parameters. Default omitted local decimal bounds to precision 5 and scale 2. Require complete bounds on decimal shared property types used to back object properties, and use the shared property's type instead of the object's authored type. Preserve supplied decimal precision and scale in imported property types.
- fcb78f3: Add explicit Marketplace package names and Maven coordinates to generated as-code exports so downstream recommendations and product dependencies no longer rely on API namespaces.
- 3e629d1: Emit a valid `delegateToAllowedStructFieldValues` variant for struct action parameter allowed values
- 555023e: Forward base formatter to published interface defined properties

### Patch Changes

- Updated dependencies [2f7a717]
- Updated dependencies [00c3f1b]
  - @osdk/api@2.107.0
  - @osdk/generator-converters.ontologyir@2.107.0
  - @osdk/typescript-sdk-docs@0.32.0

## 0.102.0

### Minor Changes

- 7c76e72: Emit versioned static value type files alongside the unversioned latest export in writeStaticObjects

## 0.101.0

### Minor Changes

- 1c3109d: Add a `hasTypedParameters` flag to the 2.1.0 applyAction and batchApplyAction templates and set it in Maker, so Maker's action snippets take the SDK's typed parameters and compile for actions with required parameters.

### Patch Changes

- Updated dependencies [1c3109d]
  - @osdk/typescript-sdk-docs@0.31.0
  - @osdk/api@2.104.0
  - @osdk/generator-converters.ontologyir@2.104.0

## 0.100.0

### Minor Changes

- 7a5573a: Use inherited interface properties for Maker code snippets and omit ordering, filtering, and subscribe options when an interface has no applicable properties
- a35e1c1: Pass titleProperty and quoted propertyNames when generating object code snippets
- 718ed16: Add the `addRequiredLinkTypeConstraint` interface schema migration instruction to the DSL, with validation.

### Patch Changes

- Updated dependencies [3763d5e]
- Updated dependencies [7a5573a]
- Updated dependencies [667e686]
- Updated dependencies [714a219]
  - @osdk/api@2.102.0
  - @osdk/generator-converters.ontologyir@2.102.0
  - @osdk/typescript-sdk-docs@0.30.0

## 0.99.0

### Minor Changes

- 949a982: Bump @osdk/typescript-sdk-docs to ^0.29.0 for generated code snippets

### Patch Changes

- @osdk/generator-converters.ontologyir@2.101.0
- @osdk/api@2.101.0

## 0.98.0

### Patch Changes

- Updated dependencies [4ef3d69]
  - @osdk/api@2.100.0
  - @osdk/generator-converters.ontologyir@2.100.0

## 0.97.0

### Minor Changes

- 595b8ee: Describe the new replace and addRequiredActionTypeConstraint interface type schema migrations in the docs.

### Patch Changes

- Updated dependencies [8e86eae]
- Updated dependencies [e11de05]
- Updated dependencies [0bea75d]
  - @osdk/api@2.98.0
  - @osdk/generator-converters.ontologyir@2.98.0
  - @osdk/typescript-sdk-docs@0.29.0

## 0.96.0

### Minor Changes

- 73a4248: Add conflict resolution strategy to defineObject

### Patch Changes

- @osdk/api@2.97.0
- @osdk/generator-converters.ontologyir@2.97.0

## 0.95.0

### Patch Changes

- Updated dependencies [fe6f8e1]
  - @osdk/generator-converters.ontologyir@2.96.0
  - @osdk/api@2.96.0

## 0.94.0

### Minor Changes

- f7e7797: Move interface edit validation and action type implementation reference checks into `validateOntology`.
- 6df3a72: Generate Zod schemas for every component from the declarative IR.
- 2a61bb4: Clean ups to the interface schema migration code paths.
- cf66559: Add the `addRequiredActionTypeConstraint` and `replace` interface schema migration instruction types to the DSL
- c0c2712: Convert `addRequiredActionTypeConstraint` interface schema migrations to Marketplace block data.
- 2e9c64b: Add validation for the `addRequiredActionTypeConstraint` interface schema migration.
- 8e0c9b1: Lock an interface's directly-declared action type constraints in the ontology lockfile.
- 1cb70cb: Record addRequiredActionTypeConstraint transitions in the ontology schema lockfile and classify their finalization or deletion
- cb205d9: Record replace transitions in the ontology schema lockfile.
- 5c5709f: Map struct fields in `replace` interface schema migrations.
- e2ed62d: Validate `replace` interface schema migrations.
- 468e9ad: Support parameterConfiguration, nonParameterMappings, sections, parameterOrdering, actionLevelValidation and tableConfiguration on function-backed actions

### Patch Changes

- Updated dependencies [a5bdff2]
  - @osdk/api@2.95.0
  - @osdk/generator-converters.ontologyir@2.95.0

## 0.93.0

### Minor Changes

- 367cd32: Support marking input groups on generated backing media sets and assume the same markings on their ontology datasources.
- 2b42dc7: Collect independent action definition and convenience-action validation issues before registration. Return a boolean from validation collector checks so callers can reuse each result.

### Patch Changes

- @osdk/api@2.94.0
- @osdk/generator-converters.ontologyir@2.94.0

## 0.92.0

### Minor Changes

- b1658a9: Add support for edit validations in interface action type constraints.
- 1987502: Add `interfaceActionsEnabled` to `defineObject` to set an object type's interface action settings
- 6b847a0: Collect validation issues in a single error when defining links, shared property types, value types, and interface link constraints.
- 1e58a90: Collect independent validation issues in interface, interface action-type constraint, folder, and interface-link action helper definitions. Rename the collecting method to `check`, add `assert` for terminal checks that narrow types, and update downstream collector usage.
- e726b2a: expose action isolation settings
- f1d12b0: Add spt mappings for non-interface object props

### Patch Changes

- Updated dependencies [f1d12b0]
  - @osdk/generator-converters.ontologyir@2.93.0
  - @osdk/api@2.93.0

## 0.91.0

### Minor Changes

- f4d94ba: Support multiple named media-set inputs and explicit upload destinations on scalar media properties.
- 8aa522d: Use SDK identifiers in generated snippets for namespaced objects, interfaces, and actions, and for hyphenated action names.

### Patch Changes

- Updated dependencies [749af7f]
- Updated dependencies [3282ead]
  - @osdk/api@2.92.0
  - @osdk/generator-converters.ontologyir@2.92.0

## 0.90.0

### Minor Changes

- c331bfd: Fix the CommonJS declaration build by collecting datasource marking constraint validation errors with the other object validation issues.
- c740c26: Add structured Maker validation errors and an issue collector. Integrate the new validation errors into `defineObject`.

### Patch Changes

- Updated dependencies [1fd4023]
- Updated dependencies [406d3b6]
- Updated dependencies [d13bd9f]
  - @osdk/generator-converters.ontologyir@2.91.0
  - @osdk/api@2.91.0

## 0.89.0

### Minor Changes

- 7fed367: Add datasource-scoped `markingConstraints` with `mandatory.allowEmptyMarkings` and `cbac.allowEmptyMarkings` so installers can supply empty allowed marking sets independently for mandatory and classification constraints.

### Patch Changes

- Updated dependencies [b8cfd7c]
  - @osdk/api@2.90.0
  - @osdk/generator-converters.ontologyir@2.90.0

## 0.88.0

### Patch Changes

- @osdk/api@2.89.0
- @osdk/generator-converters.ontologyir@2.89.0

## 0.87.0

### Patch Changes

- Updated dependencies [eb1fc8f]
  - @osdk/api@2.88.0
  - @osdk/generator-converters.ontologyir@2.88.0

## 0.86.0

### Minor Changes

- e837c76: Default decimal properties to precision 5 and scale 2 when unspecified, matching OMS defaults.

### Patch Changes

- Updated dependencies [093d27c]
- Updated dependencies [ff00439]
- Updated dependencies [8300415]
  - @osdk/api@2.87.0
  - @osdk/generator-converters.ontologyir@2.87.0

## 0.85.0

### Minor Changes

- 6b9b2c0: Preserve `isRequiredParameterOnConcreteAction` in Maker and Marketplace shapes. When the flag is true, check that mapped Action parameters are required.

### Patch Changes

- Updated dependencies [f7333d4]
  - @osdk/api@2.86.0
  - @osdk/generator-converters.ontologyir@2.86.0

## 0.84.0

### Minor Changes

- d583566: Emit derived `avg`, `sum`, `min`, `max`, `approximateCardinality` and `exactCardinality` aggregations with the property type identifier directly under the aggregation key, so packaging no longer fails with "missing field `type`".
- a0c6e14: New TimeSeriesReference action parameter
- 050417c: Exclude derived properties from auto-generated modify object action parameters and logic rule, matching create and create-or-modify actions

### Patch Changes

- Updated dependencies [a0c6e14]
- Updated dependencies [8f34b57]
  - @osdk/api@2.85.0
  - @osdk/generator-converters.ontologyir@2.85.0

## 0.83.0

### Minor Changes

- 6df3c1e: Support folder structure in OAC
- e2414a2: Deduplicate marking input group names when building an object's datasource marking constraint, so properties that share a group no longer create a separate repeated-name Marketplace input such as `group/group`.
- aa664cc: Introduce defineFolder to clean up maker folder api

### Patch Changes

- @osdk/api@2.84.0
- @osdk/generator-converters.ontologyir@2.84.0

## 0.82.0

### Minor Changes

- 4c59807: Support authored value type references in struct constraints, including inline constraints on struct and array-of-struct object properties, and package their Marketplace dependencies with consistent value type input titles and descriptions across blocks. Move `OntologyIrV2` from `@osdk/client.unstable` to `@osdk/maker-experimental` and include value type dependencies in its `valueTypes` entries.

### Patch Changes

- @osdk/generator-converters.ontologyir@2.83.0
- @osdk/api@2.83.0

## 0.81.0

### Minor Changes

- 2089ca9: Extend link validation to match upstream

### Patch Changes

- Updated dependencies [9f97981]
  - @osdk/api@2.82.0
  - @osdk/generator-converters.ontologyir@2.82.0

## 0.80.0

### Minor Changes

- d9eb929: Resolve derived property traversal directions consistently during validation and generation, and reference the final linked object's property RIDs. Allow derived datasources alongside empty backing datasets and exclude derived properties from generated backing columns.
- 1ab9e14: Enforce the interface schema migration lockfile in `maker-experimental` before writing block data, with `--lockfile`, `--write-locks`, and `--yes` options matching `maker`.

### Patch Changes

- Updated dependencies [24630ae]
- Updated dependencies [23701c5]
- Updated dependencies [f28586c]
- Updated dependencies [8bc6e4a]
  - @osdk/api@2.81.0
  - @osdk/generator-converters.ontologyir@2.81.0

## 0.79.0

### Minor Changes

- d63eb64: Bring in blueprintjs and re-export icon names
- 5b15676: Support explicit and conditional struct field defaults in Marketplace actions, and automatically prefill struct and struct-array fields in modify and create-or-modify object actions.

### Patch Changes

- @osdk/generator-converters.ontologyir@2.78.0
- @osdk/api@2.78.0

## 0.78.0

### Patch Changes

- Updated dependencies [2ab4d7c]
- Updated dependencies [75a8f07]
  - @osdk/api@2.77.0
  - @osdk/typescript-sdk-docs@0.26.0
  - @osdk/generator-converters.ontologyir@2.77.0

## 0.77.0

### Minor Changes

- de4d83e: Add phonetic search support to string properties.

## 0.76.0

### Minor Changes

- dec2ee4: Preserve action-level validation and failure messages in interface delete actions.
- c11669e: Fix incomplete Marketplace mappings for SPTs imported ontology objects
- a38af5a: Regenerate OMS bindings to add phonetic search support and align Maker with marketplace datasource types.

### Patch Changes

- Updated dependencies [43dd010]
- Updated dependencies [a9fafd0]
  - @osdk/generator-converters.ontologyir@2.76.0
  - @osdk/api@2.76.0

## 0.75.0

### Patch Changes

- Updated dependencies [aa9fe40]
  - @osdk/generator-converters.ontologyir@2.74.0
  - @osdk/api@2.74.0

## 0.74.0

### Minor Changes

- 2c60601: Fix default geoshape type classes
- 5e1b2c7: Check for same spt backing multiple props on an object

## 0.73.0

### Minor Changes

- a0d1f1a: Require a whole interface hierarchy to opt into interface schema migrations together, rather than one interface at a time.
- a3d87ea: Clean up internal ontology schema lockfile validation terminology and tests.
- 50a7d66: Return a render hint for struct and structList action parameters instead of throwing.

### Patch Changes

- @osdk/api@2.73.0
- @osdk/generator-converters.ontologyir@2.73.0

## 0.72.0

### Minor Changes

- f6f9da0: Record a property's arrayedness in the ontology schema lockfile, so that adding or dropping `array` on an interface property is reported as the breaking type change it is.
- e5023d0: Record a property's type classes in the ontology schema lockfile, so that adding, dropping or swapping a render hint on an interface property is reported as the breaking change it is.
- 88b0ce8: Record whether a shared property type backs an interface property, so that swapping it for an inline definition (or back) is reported as the breaking change it is.
- 00d9299: Warn when an interface property stops being required, so that relaxing the schema is visible to the author without blocking the release.
- b3b4987: Record an interface property's primary key constraint in the ontology schema lockfile, rejecting a change that implementing object types would have to be remapped to satisfy, and warning when one is dropped.
- 56136b6: Record an interface property's nullability in the ontology schema lockfile, rejecting a change that newly forbids nulls or empty collections, and warning when one is loosened.
- e51927c: Record the value type an interface property references in the ontology schema lockfile, rejecting a change to which value type it is and warning when the reference is dropped.
- 3d90eb7: Record the interfaces an interface extends in the ontology schema lockfile, rejecting a newly extended interface and warning when one is dropped.
- 5221028: Document interface schema migrations in the maker README.

### Patch Changes

- Updated dependencies [10e859d]
- Updated dependencies [7cfd651]
- Updated dependencies [3ebe3d0]
  - @osdk/generator-converters.ontologyir@2.72.0
  - @osdk/api@2.72.0

## 0.71.0

### Patch Changes

- @osdk/api@2.71.0
- @osdk/generator-converters.ontologyir@2.71.0

## 0.70.0

### Minor Changes

- 61756f1: Concrete link + action constraint interface implementations
- a8c8e82: Render ontology schema lockfile findings and warnings as author-facing prose
- 528f094: Reconcile the interface schema lockfile on disk, checking it or bringing it up to date
- f1b178d: Add `--lockfile`, `--write-locks`, `--yes` and `--verbose` to the maker CLI, checking interface schema migrations before any ontology is written
- 3e9cf79: Test the interface schema migration lifecycle end to end
- e13da8f: Make more consistent how interface schema migration instructions handle target properties, and adopt latest bindings.
- 901a334: Add the interface schema lockfile data model and its generation from a source ontology.
- 25ddf83: Parse persisted ontology schema lockfiles.
- 0aba00e: Add applying an interface schema migration transition to a locked schema.
- abff5c0: Diff a generated ontology schema lockfile against the persisted one, reporting changes that would be rejected at installation-time.
- 4109d2d: Fix maker and maker-experimental test flakes from re-using the same output directory for their defineOntology calls.

### Patch Changes

- Updated dependencies [9589f03]
- Updated dependencies [27e9994]
  - @osdk/generator-converters.ontologyir@2.70.0
  - @osdk/api@2.70.0

## 0.69.0

### Patch Changes

- @osdk/api@2.69.0
- @osdk/generator-converters.ontologyir@2.69.0

## 0.68.0

### Minor Changes

- d67b69f: Adds the interface type schema migration authoring DSL, enabling defineInterface to specify a schemaMigrations block declaring in-flight schema migrations.
- 6c8152a: Interface schema migrations are now included in the ontology block data.
- 8f47483: Interface schema transitions now carry a rid, adopting the latest bindings.

### Patch Changes

- Updated dependencies [8c2c988]
  - @osdk/generator-converters.ontologyir@2.68.0
  - @osdk/api@2.68.0

## 0.67.0

### Minor Changes

- 43bfe44: Sync the generated ontology-metadata interface type schema migration types.
- 595621c: Adds isInterfacePropertyRequired, resolving whether implementing object types must provide a property across interface-defined and shared-property-backed properties on an interface type.
- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.
- 7681809: Validate display name and description lengths during ontology compilation to catch errors before installation.

### Patch Changes

- Updated dependencies [488376f]
- Updated dependencies [192d1cb]
  - @osdk/api@2.67.0
  - @osdk/generator-converters.ontologyir@2.67.0
  - @osdk/typescript-sdk-docs@0.25.0

## 0.66.0

### Patch Changes

- @osdk/api@2.66.0
- @osdk/generator-converters.ontologyir@2.66.0

## 0.65.0

### Minor Changes

- 84bcd53: Allow actions to upload media for properties backed by Maker-created Media Sets.
- eb0c920: Allow dots in namespaced api names

### Patch Changes

- Updated dependencies [e3a381d]
  - @osdk/api@2.65.0
  - @osdk/generator-converters.ontologyir@2.65.0
  - @osdk/typescript-sdk-docs@0.24.0

## 0.64.0

### Patch Changes

- @osdk/api@2.64.0
- @osdk/generator-converters.ontologyir@2.64.0

## 0.63.0

### Minor Changes

- ab7c384: Add opt-in generation of empty backing Media Sets for media reference properties.
- d316359: Add vector property support

## 0.62.0

### Minor Changes

- 3742aad: Preserve nullability for value type props

### Patch Changes

- Updated dependencies [08ba782]
  - @osdk/api@2.63.0
  - @osdk/generator-converters.ontologyir@2.63.0

## 0.61.0

### Patch Changes

- @osdk/api@2.62.0
- @osdk/generator-converters.ontologyir@2.62.0

## 0.60.0

### Minor Changes

- c742209: Sanitize underscores in link api names

### Patch Changes

- Updated dependencies [bdf45fa]
- Updated dependencies [34cb7e0]
  - @osdk/api@2.61.0
  - @osdk/generator-converters.ontologyir@2.61.0

## 0.59.0

### Patch Changes

- Updated dependencies [e879ad7]
- Updated dependencies [bbbeca8]
  - @osdk/generator-converters.ontologyir@2.60.0
  - @osdk/api@2.60.0
  - @osdk/typescript-sdk-docs@0.23.0

## 0.58.0

### Patch Changes

- Updated dependencies [ab557b4]
  - @osdk/generator-converters.ontologyir@2.58.0
  - @osdk/typescript-sdk-docs@0.22.0
  - @osdk/api@2.58.0

## 0.57.0

### Minor Changes

- b28235f: check for duplicate links

## 0.56.0

### Minor Changes

- cea978e: Add configurable missing descriptions to all entities

## 0.55.0

### Minor Changes

- e9d7ffa: Add struct action parameter validation types and serialization support.

### Patch Changes

- Updated dependencies [8ce066f]
- Updated dependencies [3bfccdb]
  - @osdk/generator-converters.ontologyir@2.57.0
  - @osdk/api@2.57.0

## 0.54.0

### Patch Changes

- Updated dependencies [c40b6e5]
- Updated dependencies [f27a119]
  - @osdk/api@2.55.0
  - @osdk/typescript-sdk-docs@0.21.0
  - @osdk/generator-converters.ontologyir@2.55.0

## 0.53.0

### Patch Changes

- Updated dependencies [c14abb8]
  - @osdk/generator-converters.ontologyir@2.53.0
  - @osdk/typescript-sdk-docs@0.20.0
  - @osdk/api@2.53.0

## 0.52.0

### Minor Changes

- 7ae7004: Revert re-enabling the `unicorn/no-useless-switch-case` oxlint rule; the rule is disabled again and the explicit `case` labels are restored. Behavior-preserving with no runtime or API changes.
- 7667b67: export interface link constraints

### Patch Changes

- Updated dependencies [5d92381]
- Updated dependencies [7ae7004]
- Updated dependencies [9ef0982]
- Updated dependencies [eab0750]
- Updated dependencies [bf4580a]
- Updated dependencies [9d0b21e]
  - @osdk/api@2.52.0
  - @osdk/typescript-sdk-docs@0.19.0
  - @osdk/generator-converters.ontologyir@2.52.0

## 0.51.0

### Minor Changes

- bce917e: Write dependency file for maker-experimental

### Patch Changes

- Updated dependencies [9d75f4e]
  - @osdk/generator-converters.ontologyir@2.50.0
  - @osdk/api@2.50.0

## 0.50.0

### Minor Changes

- 3a1c5a2: Fix inherited optional property being required

### Patch Changes

- @osdk/api@2.49.0
- @osdk/generator-converters.ontologyir@2.49.0

## 0.49.0

### Minor Changes

- 62f9714: Re-enable the `unicorn/no-useless-switch-case` oxlint rule and drop the redundant empty `case` labels that fell straight through to `default`. Behavior-preserving with no runtime or API changes.

### Patch Changes

- Updated dependencies [62f9714]
  - @osdk/typescript-sdk-docs@0.18.0
  - @osdk/api@2.48.0
  - @osdk/generator-converters.ontologyir@2.48.0

## 0.48.0

### Patch Changes

- @osdk/api@2.47.0
- @osdk/generator-converters.ontologyir@2.47.0

## 0.47.0

### Patch Changes

- @osdk/api@2.46.0
- @osdk/generator-converters.ontologyir@2.46.0

## 0.46.0

### Minor Changes

- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

### Patch Changes

- Updated dependencies [da96711]
- Updated dependencies [566ecd3]
  - @osdk/generator-converters.ontologyir@2.43.0
  - @osdk/typescript-sdk-docs@0.17.0
  - @osdk/api@2.43.0

## 0.45.0

### Minor Changes

- f49b4af: Migrate @osdk/maker, @osdk/maker-experimental, and @osdk/maker-import to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint. Each package is reformatted with oxfmt, with its newly-surfaced error-level lint rules turned off in a nested oxlint config to keep the change behavior-preserving.

### Patch Changes

- Updated dependencies [830d791]
- Updated dependencies [cbcdce1]
  - @osdk/api@2.42.0
  - @osdk/typescript-sdk-docs@0.16.0
  - @osdk/generator-converters.ontologyir@2.42.0

## 0.44.0

### Patch Changes

- Updated dependencies [9b150d7]
- Updated dependencies [15a35f2]
  - @osdk/api@2.41.0
  - @osdk/generator-converters.ontologyir@2.41.0

## 0.43.0

### Minor Changes

- fcde4c0: Add `defineDeleteInterfaceLinkAction`.

### Patch Changes

- Updated dependencies [3e915ee]
  - @osdk/api@2.40.0
  - @osdk/generator-converters.ontologyir@2.40.0

## 0.42.0

### Minor Changes

- 1796140: Fix list-type action parameters being generated with a scalar required/notRequired configuration.

### Patch Changes

- @osdk/api@2.39.0
- @osdk/generator-converters.ontologyir@2.39.0

## 0.41.0

### Patch Changes

- Updated dependencies [58b3367]
  - @osdk/typescript-sdk-docs@0.15.0
  - @osdk/api@2.38.0
  - @osdk/generator-converters.ontologyir@2.38.0

## 0.40.0

### Patch Changes

- Updated dependencies [0bd4a2e]
  - @osdk/typescript-sdk-docs@0.14.0
  - @osdk/api@2.37.0
  - @osdk/generator-converters.ontologyir@2.37.0

## 0.39.0

### Minor Changes

- 59115b1: Add `defineCreateInterfaceLinkAction`

### Patch Changes

- @osdk/api@2.35.0
- @osdk/generator-converters.ontologyir@2.35.0

## 0.38.0

### Minor Changes

- 90c415f: Support interface link actions

## 0.37.0

### Minor Changes

- 07eaaff: Fix function backed actions with interfaces

### Patch Changes

- Updated dependencies [07eaaff]
- Updated dependencies [4a25731]
- Updated dependencies [db028a0]
- Updated dependencies [48eb46e]
- Updated dependencies [ab19740]
  - @osdk/generator-converters.ontologyir@2.34.0
  - @osdk/api@2.34.0

## 0.36.0

### Minor Changes

- cae84bd: Fix optional inputs for OAC FBA
- 9e602f2: allow require implementation for interface action type constraint
- 0032d94: fix cyclical interfaces on all internal types

### Patch Changes

- Updated dependencies [a9de941]
  - @osdk/generator-converters.ontologyir@2.33.0
  - @osdk/api@2.33.0

## 0.35.0

### Minor Changes

- b5d0a61: transitive OAC imports
- 833f47a: add support for interface action type constraint in ontology as code

### Patch Changes

- Updated dependencies [b5d0a61]
- Updated dependencies [06adca1]
- Updated dependencies [833f47a]
  - @osdk/generator-converters.ontologyir@2.32.0
  - @osdk/api@2.32.0

## 0.34.0

### Patch Changes

- Updated dependencies [57cbc6d]
  - @osdk/api@2.31.0
  - @osdk/generator-converters.ontologyir@2.31.0

## 0.33.0

### Patch Changes

- Updated dependencies [08e921c]
  - @osdk/api@2.29.0
  - @osdk/generator-converters.ontologyir@2.29.0

## 0.32.0

### Minor Changes

- 1bc01d1: Add property validation for direct datasources

### Patch Changes

- @osdk/api@2.28.0
- @osdk/generator-converters.ontologyir@2.28.0

## 0.31.0

### Patch Changes

- Updated dependencies [8965bdf]
- Updated dependencies [bd90dba]
  - @osdk/generator-converters.ontologyir@2.25.0
  - @osdk/typescript-sdk-docs@0.12.0
  - @osdk/api@2.25.0

## 0.30.0

### Patch Changes

- Updated dependencies [a492285]
- Updated dependencies [60aff19]
- Updated dependencies [d087189]
  - @osdk/api@2.24.0
  - @osdk/generator-converters.ontologyir@2.24.0
  - @osdk/typescript-sdk-docs@0.11.0

## 0.29.0

### Minor Changes

- 56c2c9f: write static object file

### Patch Changes

- Updated dependencies [198f219]
- Updated dependencies [ef156b6]
- Updated dependencies [8290dd7]
  - @osdk/api@2.23.0
  - @osdk/generator-converters.ontologyir@2.23.0

## 0.28.0

### Minor Changes

- dea392c: Fix maker experimental imports

### Patch Changes

- Updated dependencies [dea392c]
- Updated dependencies [d8f3dfd]
  - @osdk/generator-converters.ontologyir@2.22.0
  - @osdk/api@2.22.0

## 0.27.0

### Minor Changes

- 6bca4fd: fix cbac default nullability

### Patch Changes

- Updated dependencies [1a07c91]
- Updated dependencies [5b89f25]
- Updated dependencies [b98e084]
  - @osdk/api@2.21.0
  - @osdk/generator-converters.ontologyir@2.21.0

## 0.26.0

### Patch Changes

- Updated dependencies [9eb67e4]
  - @osdk/api@2.20.0
  - @osdk/generator-converters.ontologyir@2.20.0

## 0.25.0

### Patch Changes

- Updated dependencies [02c796c]
- Updated dependencies [46c553f]
- Updated dependencies [d962309]
  - @osdk/api@2.19.0
  - @osdk/generator-converters.ontologyir@2.19.0

## 0.24.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).
- ebc5f0c: Experimental function backed actions in OAC

### Patch Changes

- Updated dependencies [56c5630]
- Updated dependencies [ebc5f0c]
- Updated dependencies [17d7ba2]
  - @osdk/api@2.16.0
  - @osdk/generator-converters.ontologyir@2.16.0
  - @osdk/typescript-sdk-docs@0.10.0

## 0.23.0

### Patch Changes

- @osdk/api@2.15.0
- @osdk/generator-converters.ontologyir@2.15.0

## 0.22.0

### Minor Changes

- 02a5765: fix ts discovery api break
- 2f40eee: Support edits history

### Patch Changes

- Updated dependencies [02a5765]
- Updated dependencies [20e9678]
  - @osdk/generator-converters.ontologyir@2.14.0
  - @osdk/api@2.14.0

## 0.21.0

### Patch Changes

- Updated dependencies [f522327]
  - @osdk/typescript-sdk-docs@0.9.0
  - @osdk/api@2.13.0
  - @osdk/generator-converters.ontologyir@2.13.0

## 0.20.0

### Minor Changes

- 9225ee3: interface property string analyzers

### Patch Changes

- Updated dependencies [91f34a9]
  - @osdk/api@2.12.0
  - @osdk/generator-converters.ontologyir@2.12.0

## 0.19.0

### Minor Changes

- a6f4208: configure entity perms in OAC

### Patch Changes

- Updated dependencies [a6f4208]
  - @osdk/generator-converters.ontologyir@2.11.0
  - @osdk/api@2.11.0

## 0.18.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs
- 151d258: Wire typeclasses to links and actions
- b1b8a8b: Support string analyzers

### Patch Changes

- Updated dependencies [f01a8f4]
  - @osdk/generator-converters.ontologyir@2.10.0
  - @osdk/typescript-sdk-docs@0.8.0
  - @osdk/api@2.10.0

## 0.17.0

### Minor Changes

- b90fb8e: Fix typo
- 492db18: Expand the set of types acceptable in references

### Patch Changes

- Updated dependencies [cbc8e9c]
- Updated dependencies [e8d14a0]
- Updated dependencies [3390ea2]
- Updated dependencies [2394ca7]
  - @osdk/api@2.9.0
  - @osdk/generator-converters.ontologyir@2.9.0

## 0.16.0

### Minor Changes

- 322c5bc: Simulated release
- cc7f505: Add maximum length validation (100 characters) for API names to match server-side constraints
- 8f92197: update code snippet to have interface dependent properties
- 963626f: Add function discovery support (TypeScript and Python) and generate intermediate OSDK from CLI for use by function definitions
- f487a6a: Maker experimental
- e462938: Support PSGs in OAC
- 6499ff9: Support reducers and struct main values in oac
- 0e45a37: Add better api name validation for OAC
- fcf81ba: Validate link api names
- ab50d31: Remove propertiesV2 from code-snippets
- 034081a: oac direct datasources
- 77aa4a9: Detect imported objects for OAC links
- fd3f6d3: Add support for empty backing datasources
- 9ee82f4: Dedupe many-to-many PK property names in datasource
- 5b938ef: Enforce OT and prop statuses match
- 7fa6de3: Revert breaking change
- 2b15836: Disallow ILCs on imported interfaces
- 684b6c6: Always use valid import path
- acb4ed6: Support custom decimal types
- e8ca289: Fix key resolution
- 35f2f1a: Add Media inputs/outputs for Queries
- e0ba9eb: Shallow clone arrays in definition when passed in to defineFoo methods
- 972bda6: Support assumed markings for oac PSGs
- 6941b4f: extendsInterfaceMetadata on the IR to fix interface impl
- e9f9f58: Allow primitive struct main values to be title props
- eac64f4: Link backing dataset generation

### Patch Changes

- Updated dependencies [322c5bc]
- Updated dependencies [150da1a]
- Updated dependencies [776ae8a]
- Updated dependencies [4bb9769]
- Updated dependencies [abb0e0f]
- Updated dependencies [4762f4b]
- Updated dependencies [beba0cd]
- Updated dependencies [8561a8b]
- Updated dependencies [f294f5a]
- Updated dependencies [908b519]
- Updated dependencies [c4d7052]
- Updated dependencies [0df859a]
- Updated dependencies [d284bf2]
- Updated dependencies [4ef6adc]
- Updated dependencies [60b5ffb]
- Updated dependencies [8c30908]
- Updated dependencies [4a856cb]
- Updated dependencies [b68cebd]
- Updated dependencies [35f2f1a]
- Updated dependencies [cde6b85]
- Updated dependencies [32c6a0c]
- Updated dependencies [12fe33f]
- Updated dependencies [46f0a47]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0
  - @osdk/generator-converters.ontologyir@2.8.0
  - @osdk/typescript-sdk-docs@0.7.0

## 0.16.0-beta.15

### Minor Changes

- e8ca289: Fix key resolution

## 0.16.0-beta.14

### Minor Changes

- 684b6c6: Always use valid import path

### Patch Changes

- Updated dependencies [f294f5a]
- Updated dependencies [d284bf2]
- Updated dependencies [b68cebd]
- Updated dependencies [12fe33f]
  - @osdk/api@2.8.0-beta.28
  - @osdk/generator-converters.ontologyir@2.8.0-beta.28

## 0.16.0-beta.13

### Minor Changes

- 9ee82f4: Dedupe many-to-many PK property names in datasource

### Patch Changes

- Updated dependencies [60b5ffb]
- Updated dependencies [61e33ab]
  - @osdk/api@2.8.0-beta.26
  - @osdk/generator-converters.ontologyir@2.8.0-beta.26

## 0.16.0-beta.12

### Minor Changes

- 77aa4a9: Detect imported objects for OAC links

### Patch Changes

- @osdk/api@2.8.0-beta.24
- @osdk/generator-converters.ontologyir@2.8.0-beta.24

## 0.16.0-beta.11

### Minor Changes

- cc7f505: Add maximum length validation (100 characters) for API names to match server-side constraints
- 0e45a37: Add better api name validation for OAC
- fcf81ba: Validate link api names
- fd3f6d3: Add support for empty backing datasources

### Patch Changes

- Updated dependencies [4bb9769]
- Updated dependencies [beba0cd]
- Updated dependencies [c4d7052]
- Updated dependencies [32c6a0c]
  - @osdk/api@2.8.0-beta.23
  - @osdk/typescript-sdk-docs@0.7.0-beta.3
  - @osdk/generator-converters.ontologyir@2.8.0-beta.23

## 0.16.0-beta.10

### Minor Changes

- 6941b4f: extendsInterfaceMetadata on the IR to fix interface impl

### Patch Changes

- @osdk/api@2.8.0-beta.16
- @osdk/generator-converters.ontologyir@2.8.0-beta.16

## 0.16.0-beta.9

### Minor Changes

- 7fa6de3: Revert breaking change

## 0.16.0-beta.8

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

### Patch Changes

- Updated dependencies [35f2f1a]
  - @osdk/api@2.8.0-beta.14
  - @osdk/generator-converters.ontologyir@2.8.0-beta.14
  - @osdk/typescript-sdk-docs@0.7.0-beta.2

## 0.16.0-beta.7

### Minor Changes

- f487a6a: Maker experimental
- acb4ed6: Support custom decimal types

### Patch Changes

- @osdk/api@2.8.0-beta.11
- @osdk/generator-converters.ontologyir@2.8.0-beta.11

## 0.16.0-beta.6

### Minor Changes

- 963626f: Add function discovery support (TypeScript and Python) and generate intermediate OSDK from CLI for use by function definitions
- 972bda6: Support assumed markings for oac PSGs

### Patch Changes

- @osdk/api@2.8.0-beta.10
- @osdk/generator-converters.ontologyir@2.8.0-beta.10

## 0.16.0-beta.5

### Minor Changes

- 034081a: oac direct datasources

### Patch Changes

- @osdk/api@2.8.0-beta.7

## 0.16.0-beta.4

### Minor Changes

- ab50d31: Remove propertiesV2 from code-snippets
- 2b15836: Disallow ILCs on imported interfaces
- e0ba9eb: Shallow clone arrays in definition when passed in to defineFoo methods

### Patch Changes

- @osdk/api@2.8.0-beta.6

## 0.16.0-beta.3

### Minor Changes

- 8f92197: update code snippet to have interface dependent properties
- 6499ff9: Support reducers and struct main values in oac
- 5b938ef: Enforce OT and prop statuses match
- e9f9f58: Allow primitive struct main values to be title props

### Patch Changes

- @osdk/api@2.8.0-beta.5

## 0.16.0-beta.2

### Minor Changes

- e462938: Support PSGs in OAC

### Patch Changes

- @osdk/api@2.8.0-beta.2

## 0.15.0-beta.9

### Minor Changes

- ace2d68: Allow custom "then" configuration on visibility overrides
- 044f478: Wire propertiesV2 to implementsInterface
- 3693275: Add flag to add namespace prefix to value type api names

## 0.15.0-beta.8

### Minor Changes

- c773e8f: Expose more status options on OAC

### Patch Changes

- Updated dependencies [bb9d25c]
  - @osdk/api@2.7.0-beta.12

## 0.15.0-beta.7

### Minor Changes

- 8381ac2: Alias and render hint overrides for oac
- c95f3bc: Support IDPs in OAC

### Patch Changes

- @osdk/api@2.7.0-beta.9

## 0.15.0-beta.6

### Minor Changes

- 2fd6f6e: Fix self-referential derived datasources

## 0.15.0-beta.5

### Minor Changes

- 1cb0862: fix property parameter defaults

## 0.15.0-beta.4

### Minor Changes

- 9088072: Add users from static groups as action parameters in OAC
- bb8d059: Support customizations for delete object action parameters
- 33e10e3: Implement user and group action parameters

### Patch Changes

- Updated dependencies [c9ca08d]
  - @osdk/api@2.7.0-beta.6

## 0.15.0-beta.3

### Minor Changes

- e743064: Expose icon param in actions

### Patch Changes

- Updated dependencies [1e3c147]
- Updated dependencies [579e518]
  - @osdk/api@2.7.0-beta.4
  - @osdk/typescript-sdk-docs@0.6.0-beta.3

## 0.15.0-beta.2

### Minor Changes

- 448caa8: Support formatting for SPTs

### Patch Changes

- Updated dependencies [03db734]
  - @osdk/typescript-sdk-docs@0.6.0-beta.2
  - @osdk/api@2.7.0-beta.2

## 0.14.0-beta.15

### Minor Changes

- a26bfab: Remove import section from readme
- 88ac696: Remove apiName field from user object property definitions

### Patch Changes

- Updated dependencies [823c756]
- Updated dependencies [0e863aa]
  - @osdk/typescript-sdk-docs@0.5.0-beta.5
  - @osdk/api@2.6.0-beta.11

## 0.14.0-beta.14

### Minor Changes

- 9e2d70a: Interface actions have the option to not include namespaces on parameters for Java OSDK generation

### Patch Changes

- Updated dependencies [a035fdc]
  - @osdk/typescript-sdk-docs@0.5.0-beta.3

## 0.14.0-beta.13

### Minor Changes

- 9ddb3b4: Update snippet names and get latest template

### Patch Changes

- Updated dependencies [b307201]
  - @osdk/api@2.6.0-beta.9

## 0.14.0-beta.12

### Minor Changes

- 5e4aabd: Add decimal property type customizations

### Patch Changes

- @osdk/api@2.6.0-beta.7

## 0.14.0-beta.11

### Minor Changes

- 09242c5: Move mustache dependency

## 0.14.0-beta.10

### Minor Changes

- 6532b54: Move osdk/typescript-sdk-docs from dev dependencies to normal dep

### Patch Changes

- Updated dependencies [b959085]
  - @osdk/api@2.6.0-beta.6

## 0.14.0-beta.9

### Minor Changes

- 55e104e: Add code snippet generation into osdk/maker
- 949646b: Fix delete interface bug

### Patch Changes

- Updated dependencies [2556c64]
  - @osdk/api@2.6.0-beta.5

## 0.14.0-beta.8

### Minor Changes

- 296b34d: Add support for interface deletes

## 0.14.0-beta.7

### Minor Changes

- 7fd788b: Support derived properties

### Patch Changes

- Updated dependencies [e7bf02a]
  - @osdk/api@2.6.0-beta.4

## 0.14.0-beta.6

### Minor Changes

- 04bfbfc: Add default format and table config options to OAC interface actions
- 6ddabf4: Fix bug with action level validation on interface actions

## 0.14.0-beta.5

### Minor Changes

- a03ea8d: Sections, submission metadata, layout switching for OAC interface actions

### Patch Changes

- @osdk/api@2.6.0-beta.3

## 0.14.0-beta.4

### Minor Changes

- aca0e5d: Add parameter/property configuration for OAC interface actions
- 878c2eb: Add display name, api name, status customizations to OAC interface actions

### Patch Changes

- Updated dependencies [84e61fc]
- Updated dependencies [c4f8529]
- Updated dependencies [f7ae38a]
  - @osdk/api@2.6.0-beta.2

## 0.14.0-beta.3

### Minor Changes

- 995064b: Make tests run synchronously

## 0.14.0-beta.2

### Minor Changes

- 7601f9f: Fix condition validation

## 0.13.0-beta.18

### Minor Changes

- 6dee3cc: Typechecks improvement
- 242cdb7: Remove uuid import from maker

## 0.13.0-beta.17

### Minor Changes

- 58e9f56: Add condition validations for oac actions

## 0.13.0-beta.16

### Minor Changes

- 7f22c27: Finish wiring up randomness key

### Patch Changes

- @osdk/api@2.5.0-beta.15

## 0.13.0

### Patch Changes

- 322c5bc: Simulated release
- 6da8fd2: Write value type IR correctly
- 37eb75b: readme update and missing changeset for wiring up randomness key
- a6f49e9: Intermediary links in oac
- a6f49e9: Fix Maker Rid Generation
- f025f30: Fix semantic merge conflict
- 1b60527: Remove foundry.ontologies dependency
- 7cdab1d: Update platform sdk dependencies
- a00d2ed: Update Platform SDK dependencies
- 40d43c2: Make codegen TS compiler friendly
- d815339: Allow interface props to be excluded from actions
- f9b6dc4: Write value types to ontology IR file
- 07083e1: Action submission conditions can have custom metadata
- b1c99bf: Revert .js -> .ts extension for codegen
- 11fd3fb: Add api name validation for object types
- 5f72188: Fix object action param optionality for non-array props
- 5fd12eb: Fix interface display metadata to include icon
- 7bdac45: Update Platform SDK dependency
- a96d89e: Update Platform SDK dependencies
- f2dbc3d: Fix test from semantic merge conflict
- cbcf2ad: Add branching support
- 04fe946: Use block data type for imports
- 7f0ad5c: Check extended interfaces when verifying interface actions
- 712dfbe: Improve interface action validation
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

## 0.13.0-beta.15

### Minor Changes

- 04e664e: readme update and missing changeset for wiring up randomness key

## 0.13.0-beta.14

### Minor Changes

- 9dd5a63: Intermediary links in oac
- e62408b: Fix Maker Rid Generation

### Patch Changes

- Updated dependencies [b7edfb5]
  - @osdk/api@2.5.0-beta.14

## 0.13.0-beta.13

### Minor Changes

- d815339: Allow interface props to be excluded from actions

### Patch Changes

- @osdk/api@2.5.0-beta.13

## 0.13.0-beta.12

### Minor Changes

- f025f30: Fix semantic merge conflict
- 7f0ad5c: Check extended interfaces when verifying interface actions

### Patch Changes

- @osdk/api@2.5.0-beta.12

## 0.13.0-beta.11

### Minor Changes

- 5fd12eb: Fix interface display metadata to include icon
- f2dbc3d: Fix test from semantic merge conflict
- 712dfbe: Improve interface action validation

### Patch Changes

- Updated dependencies [7b97128]
  - @osdk/api@2.5.0-beta.11

## 0.13.0-beta.10

### Minor Changes

- 11fd3fb: Add api name validation for object types

### Patch Changes

- @osdk/api@2.5.0-beta.10

## 0.13.0-beta.9

### Minor Changes

- 1b60527: Remove foundry.ontologies dependency

### Patch Changes

- @osdk/api@2.5.0-beta.9

## 0.13.0-beta.8

### Minor Changes

- f9b6dc4: Write value types to ontology IR file
- b1c99bf: Revert .js -> .ts extension for codegen

### Patch Changes

- Updated dependencies [ca1fabe]
  - @osdk/api@2.5.0-beta.8

## 0.13.0-beta.7

### Minor Changes

- 6da8fd2: Write value type IR correctly

## 0.13.0-beta.6

### Minor Changes

- 07083e1: Action submission conditions can have custom metadata

### Patch Changes

- @osdk/api@2.5.0-beta.7

## 0.13.0-beta.5

### Minor Changes

- cbcf2ad: Add branching support
- 04fe946: Use block data type for imports

### Patch Changes

- @osdk/api@2.5.0-beta.6

## 0.13.0-beta.4

### Minor Changes

- a00d2ed: Update Platform SDK dependencies
- a96d89e: Update Platform SDK dependencies

### Patch Changes

- @osdk/api@2.5.0-beta.4

## 0.13.0-beta.3

### Minor Changes

- 7bdac45: Update Platform SDK dependency

### Patch Changes

- Updated dependencies [7bdac45]
- Updated dependencies [20962bc]
- Updated dependencies [e48be06]
  - @osdk/api@2.5.0-beta.3

## 0.13.0-beta.2

### Minor Changes

- 7cdab1d: Update platform sdk dependencies
- 40d43c2: Make codegen TS compiler friendly
- 5f72188: Fix object action param optionality for non-array props

### Patch Changes

- Updated dependencies [7160276]
- Updated dependencies [76905f5]
  - @osdk/api@2.5.0-beta.2

## 0.12.0-beta.21

### Minor Changes

- 3ff44da: Existing OTs as action parameters in OAC
- 367cc04: Add default value and constraint overrides to OAC action parameters
- 283905f: Better error message for invalid parameter ordering on actions
- e62a890: Custom submission options for OAC actions
- 94beece: Enable "other" option for oneOf constraints on OAC actions

### Patch Changes

- @osdk/api@2.4.0-beta.17

## 0.12.0-beta.20

### Minor Changes

- 45ed433: Target objects are configurable and default parameter ordering is better in OAC actions

## 0.12.0-beta.19

### Patch Changes

- @osdk/api@2.4.0-beta.16

## 0.12.0-beta.18

### Patch Changes

- @osdk/api@2.4.0-beta.15

## 0.12.0-beta.17

### Minor Changes

- f1f587b: Support custom parameters in OAC actions
- 641bc0c: Fix create-or-modify non parameter mapped property bug
- 25bae67: OAC modify object actions set parameter defaults to match the selected object
- 5c76e33: Trim value type before putting it in SPT IR

### Patch Changes

- @osdk/api@2.4.0-beta.14

## 0.12.0-beta.16

### Patch Changes

- Updated dependencies [4bc848b]
  - @osdk/api@2.4.0-beta.13

## 0.12.0-beta.15

### Minor Changes

- a1736f3: Actions can have properties that are not mapped to parameters
- c621638: Create or Modify actions in OAC

### Patch Changes

- @osdk/api@2.4.0-beta.12

## 0.12.0-beta.14

### Minor Changes

- d384b4c: Add custom display names and descriptions for action parameters in OAC
- 02be685: Remove jiti

### Patch Changes

- @osdk/api@2.4.0-beta.11

## 0.12.0-beta.13

### Minor Changes

- ed41359: Action sections in OAC

## 0.12.0-beta.12

### Minor Changes

- 666787f: fix text allowed values name

### Patch Changes

- @osdk/api@2.4.0-beta.10

## 0.12.0-beta.11

### Minor Changes

- b0955ef: Action parameter defaults and table forms
- defc2cf: change parameterLevelValidations to parameterConfiguration

### Patch Changes

- Updated dependencies [9101bad]
  - @osdk/api@2.4.0-beta.9

## 0.12.0-beta.10

### Minor Changes

- 4dffba1: Support extended string params in actions

### Patch Changes

- Updated dependencies [9f4fe9e]
  - @osdk/api@2.4.0-beta.8

## 0.12.0-beta.9

### Minor Changes

- ac0029e: Improve CRUD actions customization

### Patch Changes

- @osdk/api@2.4.0-beta.7

## 0.12.0-beta.8

### Minor Changes

- 764e5f1: Add marking constraints

### Patch Changes

- @osdk/api@2.4.0-beta.6

## 0.12.0-beta.7

### Minor Changes

- 75fbd09: Type classes and list validation for object actions

### Patch Changes

- @osdk/api@2.4.0-beta.5

## 0.12.0-beta.6

### Minor Changes

- 3dcd9b1: Modify object actions cannot modify pk

## 0.12.0-beta.5

### Minor Changes

- a01b8d4: Revert import block data changes

### Patch Changes

- @osdk/api@2.4.0-beta.4

## 0.12.0-beta.4

### Minor Changes

- e647175: Skip struct props for object create + modify actions

## 0.12.0-beta.3

### Minor Changes

- 988bf66: Use block data type for imports

### Patch Changes

- @osdk/api@2.4.0-beta.3

## 0.12.0-beta.2

### Minor Changes

- 8bb08eb: Turn on module cache
- 5994895: Interface struct properties are skipped in crud actions

### Patch Changes

- Updated dependencies [29d2ada]
- Updated dependencies [8c95154]
- Updated dependencies [c32dcf2]
  - @osdk/api@2.4.0-beta.2

## 0.11.0-beta.14

### Minor Changes

- 79cb6eb: Fix imported interface properties in IR

### Patch Changes

- @osdk/api@2.3.0-beta.10

## 0.11.0-beta.13

### Minor Changes

- 402aa94: Use namespaced api names for interface properties

## 0.11.0-beta.12

### Minor Changes

- 1847bcb: Support arrays in OT props
- 3ae0cfd: Remove import/dep from codegen
- 7d232fb: Added searchable field to interface definitions
- 60b0029: Check extended interfaces when validating object property mapping
- 0abeec3: Make codegen prettier

### Patch Changes

- @osdk/api@2.3.0-beta.9

## 0.11.0-beta.11

### Patch Changes

- Updated dependencies [12d599f]
  - @osdk/api@2.3.0-beta.8

## 0.11.0-beta.10

### Minor Changes

- 99b90af: Fix dependency injection to use OAC version and not maker version

## 0.11.0-beta.9

### Minor Changes

- 508ecd6: Improve defineLink syntax

## 0.11.0-beta.8

### Minor Changes

- f8db93d: improve media upload (beta)

### Patch Changes

- Updated dependencies [f8db93d]
  - @osdk/api@2.3.0-beta.7

## 0.11.0-beta.7

### Minor Changes

- 77674dd: Remove alias
- c305ea8: link id sanitation
- ab2ef22: Fix dependency injection
- 1608ba5: Make modify action params optional
- dc7d201: Fix geopoint bug

### Patch Changes

- @osdk/api@2.3.0-beta.6

## 0.11.0-beta.6

### Minor Changes

- e34ee12: Add output dir CLI flag
- 37cdc7e: Propagate interface extension to static objects
- 982d3ce: Start tracking and injecting OAC dependencies

### Patch Changes

- Updated dependencies [e8c4aed]
  - @osdk/api@2.3.0-beta.5

## 0.11.0-beta.5

### Minor Changes

- 4d13e4d: Restricted view datasources in OAC
- b8d0526: OAC edit only properties for dataset backed objects
- 0d5feaa: Docs for maker
- e20c5d6: Validate edit only properties are not primary keys
- 27cdb1d: Adding concrete object value type support
- c177bf0: Update property default typeClasses to match SPT default typeClasses

### Patch Changes

- Updated dependencies [43c5547]
- Updated dependencies [ef46ed6]
- Updated dependencies [3b5ccaa]
  - @osdk/api@2.3.0-beta.4

## 0.11.0-beta.4

### Minor Changes

- 474f4ca: Group permissions for OAC actions

### Patch Changes

- @osdk/api@2.3.0-beta.3

## 0.11.0-beta.3

### Minor Changes

- 3c840d9: Support array type SPTs in legacy OAC importing workflow

## 0.11.0-beta.2

### Minor Changes

- fea541b: Support old importing workflow

### Patch Changes

- @osdk/api@2.3.0-beta.2

## 0.10.0

### Patch Changes

- 322c5bc: Simulated release
- 6eeb423: Simple create and modify actions for interfaces
- 4a02a1f: Make string more configurable
- 38ad25b: Make properties nullable
- 489ea17: Wire through nullability to SPT
- 1a09a8e: Enforce that struct, mediaReference, and GTSR type SPTs cannot have render hints
- 12843cb: Add ability to load all underlying properties of an interface.
- a08bdfb: Support stream datasources in OAC
- 0a41cec: Support optional interface properties
- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- 21e33a5: Upgrade consola to 3.4.0
- 63b2e63: Update Platform SDK Dependencies
- 75f6b51: Propagate required/optional fields from interfaces to actions
- 7416ce4: Update Platform SDK Dependencies
- 10da391: Links as Code
- c0aa106: Add visibility field to shared property type in maker
- 7bb2971: OAC support for actions on objects
- f1b1188: OAC Imports v0
- cff551a: Update OAC codegen
- 5745d3e: Make Object PKs singular
- ca5d920: Fix marking/list validation
- e287c5b: Support marking types in SPTs in Interfaces in Actions
- 5e8e839: Bump OMS API to include links in ontology IR
- 24c4b12: Add geotime and mediaset datasources to OAC
- 889e84b: Release
- 395ae07: Actions as code
- 94663ab: Change the status definitions for objects and add validation for timestamps.
- 791e655: Add support for geoshape and geohash action parameters.
- f12caa4: Fix marking list for modify action
- 317b555: Release
- c7f7a99: Export defineOntology method
- 8f67e1e: OAC Struct Property Field Mapping Support
- cc380b5: Use the latest Platform APIs
- 340ba44: Fix test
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

## 0.10.0-beta.25

### Minor Changes

- 1a09a8e: Enforce that struct, mediaReference, and GTSR type SPTs cannot have render hints
- 8f67e1e: OAC Struct Property Field Mapping Support

## 0.10.0-beta.24

### Patch Changes

- Updated dependencies [4183a55]
  - @osdk/api@2.2.0-beta.23

## 0.10.0-beta.23

### Minor Changes

- 18ba34f: Adds the ability to generate and execute functions at pinned versions
- f1b1188: OAC Imports v0

### Patch Changes

- Updated dependencies [18ba34f]
  - @osdk/api@2.2.0-beta.22

## 0.10.0-beta.22

### Minor Changes

- 75f6b51: Propagate required/optional fields from interfaces to actions

## 0.10.0-beta.21

### Minor Changes

- 94663ab: Change the status definitions for objects and add validation for timestamps.
- f12caa4: Fix marking list for modify action
- 317b555: Release

### Patch Changes

- Updated dependencies [317b555]
  - @osdk/api@2.2.0-beta.21

## 0.10.0-beta.20

### Minor Changes

- 7bb2971: OAC support for actions on objects
- ca5d920: Fix marking/list validation
- 889e84b: Release

### Patch Changes

- Updated dependencies [889e84b]
  - @osdk/api@2.2.0-beta.20

## 0.10.0-beta.19

### Minor Changes

- e287c5b: Support marking types in SPTs in Interfaces in Actions

### Patch Changes

- @osdk/api@2.2.0-beta.19

## 0.10.0-beta.18

### Minor Changes

- 489ea17: Wire through nullability to SPT

### Patch Changes

- Updated dependencies [56aa502]
  - @osdk/api@2.2.0-beta.18

## 0.10.0-beta.17

### Minor Changes

- 6eeb423: Simple create and modify actions for interfaces
- 38ad25b: Make properties nullable
- 5745d3e: Make Object PKs singular
- 791e655: Add support for geoshape and geohash action parameters.

### Patch Changes

- Updated dependencies [c6bee50]
- Updated dependencies [abe4897]
- Updated dependencies [70b4464]
- Updated dependencies [791e655]
  - @osdk/api@2.2.0-beta.17

## 0.10.0-beta.16

### Minor Changes

- 4a02a1f: Make string more configurable
- c0aa106: Add visibility field to shared property type in maker
- 395ae07: Actions as code
- c7f7a99: Export defineOntology method

### Patch Changes

- @osdk/api@2.2.0-beta.16

## 0.10.0-beta.15

### Minor Changes

- 24c4b12: Add geotime and mediaset datasources to OAC
- cc380b5: Use the latest Platform APIs

### Patch Changes

- Updated dependencies [ed69666]
  - @osdk/api@2.2.0-beta.15

## 0.10.0-beta.14

### Minor Changes

- a08bdfb: Support stream datasources in OAC

### Patch Changes

- Updated dependencies [6abf078]
  - @osdk/api@2.2.0-beta.14

## 0.10.0-beta.13

### Patch Changes

- Updated dependencies [488b51c]
- Updated dependencies [71462e9]
  - @osdk/api@2.2.0-beta.13

## 0.10.0-beta.12

### Patch Changes

- @osdk/api@2.2.0-beta.12

## 0.10.0-beta.11

### Minor Changes

- 10da391: Links as Code
- 340ba44: Fix test

### Patch Changes

- Updated dependencies [7170fd1]
  - @osdk/api@2.2.0-beta.11

## 0.10.0-beta.10

### Minor Changes

- 0a41cec: Support optional interface properties
- 5e8e839: Bump OMS API to include links in ontology IR

### Patch Changes

- Updated dependencies [23ea0e4]
- Updated dependencies [46cede4]
  - @osdk/api@2.2.0-beta.10

## 0.10.0-beta.9

### Minor Changes

- 12843cb: Add ability to load all underlying properties of an interface.

### Patch Changes

- Updated dependencies [12843cb]
- Updated dependencies [f82767c]
  - @osdk/api@2.2.0-beta.9

## 0.10.0-beta.8

### Minor Changes

- 63b2e63: Update Platform SDK Dependencies

### Patch Changes

- Updated dependencies [0e874b1]
- Updated dependencies [63b2e63]
- Updated dependencies [26c2d95]
- Updated dependencies [63b2e63]
- Updated dependencies [63b2e63]
  - @osdk/api@2.2.0-beta.8

## 0.10.0-beta.7

### Minor Changes

- 21e33a5: Upgrade consola to 3.4.0
- 7416ce4: Update Platform SDK Dependencies

### Patch Changes

- Updated dependencies [7416ce4]
- Updated dependencies [7416ce4]
- Updated dependencies [805df40]
  - @osdk/api@2.2.0-beta.7

## 0.10.0-beta.6

### Patch Changes

- Updated dependencies [cddfbf9]
- Updated dependencies [a6e5f89]
  - @osdk/api@2.2.0-beta.6

## 0.10.0-beta.5

### Patch Changes

- @osdk/api@2.2.0-beta.5

## 0.10.0-beta.4

### Patch Changes

- @osdk/api@2.2.0-beta.4

## 0.10.0-beta.3

### Patch Changes

- Updated dependencies [761e69d]
  - @osdk/api@2.2.0-beta.3

## 0.10.0-beta.2

### Patch Changes

- Updated dependencies [fccd9ac]
  - @osdk/api@2.2.0-beta.2

## 0.9.0

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- f0b519d: Upgrade to vitest 3 and vite 6
- 1812118: Add geotime support for OSDK.
- bc1761c: Update platform API dependencies.
- bb8b219: Use new external packages instead of the internal ones.
- 44e62f6: Updating fetch for auth and other packages.
- 91cfa3a: Fixing url parsing for client.
- c9e855d: Allowing interfaces to extend other interfaces for ontology as code.
- 94463b6: Support objects as code
- 9d35a1f: Remove unused imports
- 8d8bebb: Fix nullability
- 7a95618: Generate new OMS APIs
- c9da74c: Improves code quality by fixing linting errors
- abfe4b3: Add support for reading struct properties.
- caf1abc: Support generating linked products for marketplace
- cd8d657: Support importing foreign SPTs
- b8a1a58: Add nullability to markings because of course they need to be nullable. This sucks in the data model, I should talk to the ontology team about this.
- b0544d4: Add additional marking configuration
- 9018dc2: Updating platform api dependencies.
- f569124: Add media reference to maker
- 0a4f131: Fix value types so they actually serialize correctly.
- 8e5e49a: Add optional link constraints
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response
- 2b35ed4: Structs in maker package
- 09eaf24: Update to latest platform sdks
- 06e66dc: Making interface type status configurable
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

## 0.9.0-beta.31

### Minor Changes

- bb8b219: Use new external packages instead of the internal ones.

### Patch Changes

- Updated dependencies [bb8b219]
- Updated dependencies [ee6224b]
- Updated dependencies [5fe2c8d]
  - @osdk/api@2.1.0-beta.31

## 0.9.0-beta.30

### Patch Changes

- Updated dependencies [966d408]
- Updated dependencies [f03e39f]
- Updated dependencies [1591f04]
- Updated dependencies [785f663]
- Updated dependencies [2d5e648]
  - @osdk/api@2.1.0-beta.30

## 0.9.0-beta.29

### Patch Changes

- Updated dependencies [f1145ff]
  - @osdk/api@2.1.0-beta.29

## 0.9.0-beta.28

### Patch Changes

- Updated dependencies [f446d0c]
  - @osdk/api@2.1.0-beta.28

## 0.9.0-beta.27

### Patch Changes

- @osdk/api@2.1.0-beta.27

## 0.9.0-beta.26

### Minor Changes

- 44e62f6: Updating fetch for auth and other packages.
- 94463b6: Support objects as code

### Patch Changes

- Updated dependencies [7865cb6]
- Updated dependencies [9c4efe6]
- Updated dependencies [f19da8e]
  - @osdk/api@2.1.0-beta.26

## 0.9.0-beta.25

### Patch Changes

- Updated dependencies [c80ca45]
  - @osdk/api@2.1.0-beta.25

## 0.9.0-beta.24

### Patch Changes

- Updated dependencies [03f95eb]
- Updated dependencies [c691c8b]
- Updated dependencies [3c9ac22]
  - @osdk/api@2.1.0-beta.24

## 0.9.0-beta.23

### Minor Changes

- f0b519d: Upgrade to vitest 3 and vite 6
- 7a95618: Generate new OMS APIs
- d665147: Update platform sdk deps

### Patch Changes

- Updated dependencies [d794c19]
- Updated dependencies [62c1d63]
  - @osdk/api@2.1.0-beta.23

## 0.9.0-beta.22

### Minor Changes

- 8d8bebb: Fix nullability
- c9da74c: Improves code quality by fixing linting errors

### Patch Changes

- Updated dependencies [73fa373]
  - @osdk/api@2.1.0-beta.22

## 0.9.0-beta.21

### Patch Changes

- Updated dependencies [3ea2e79]
- Updated dependencies [656f975]
- Updated dependencies [f34b3d4]
  - @osdk/api@2.1.0-beta.21

## 0.9.0-beta.20

### Minor Changes

- 9d35a1f: Remove unused imports
- abfe4b3: Add support for reading struct properties.
- 06e66dc: Making interface type status configurable

### Patch Changes

- Updated dependencies [9d35a1f]
- Updated dependencies [abfe4b3]
- Updated dependencies [c537e2d]
  - @osdk/api@2.1.0-beta.20

## 0.9.0-beta.19

### Patch Changes

- Updated dependencies [cddc196]
  - @osdk/api@2.1.0-beta.19

## 0.9.0-beta.18

### Patch Changes

- @osdk/api@2.1.0-beta.18

## 0.9.0-beta.17

### Patch Changes

- @osdk/api@2.1.0-beta.17

## 0.9.0-beta.16

### Minor Changes

- 0a4f131: Fix value types so they actually serialize correctly.
- 8e5e49a: Add optional link constraints

### Patch Changes

- Updated dependencies [e5fe7c0]
  - @osdk/api@2.1.0-beta.16

## 0.9.0-beta.15

### Patch Changes

- @osdk/api@2.1.0-beta.15

## 0.9.0-beta.14

### Minor Changes

- 91cfa3a: Fixing url parsing for client.
- 6b6c8a1: Updates gateway endpoints and changes fetchContents for attachments to return a response

### Patch Changes

- Updated dependencies [0c56d21]
- Updated dependencies [6b6c8a1]
  - @osdk/api@2.1.0-beta.14

## 0.9.0-beta.13

### Patch Changes

- @osdk/api@2.1.0-beta.13

## 0.9.0-beta.12

### Patch Changes

- @osdk/api@2.1.0-beta.12

## 0.9.0-beta.11

### Minor Changes

- bc1761c: Update platform API dependencies.
- caf1abc: Support generating linked products for marketplace

### Patch Changes

- Updated dependencies [bc1761c]
- Updated dependencies [9298f75]
  - @osdk/api@2.1.0-beta.11

## 0.9.0-beta.10

### Patch Changes

- Updated dependencies [11a05cc]
- Updated dependencies [11088aa]
  - @osdk/api@2.1.0-beta.10

## 0.9.0-beta.9

### Patch Changes

- Updated dependencies [acbfab9]
  - @osdk/api@2.1.0-beta.9

## 0.9.0-beta.8

### Minor Changes

- b8a1a58: Add nullability to markings because of course they need to be nullable. This sucks in the data model, I should talk to the ontology team about this.

### Patch Changes

- Updated dependencies [9f3807c]
  - @osdk/api@2.1.0-beta.8

## 0.9.0-beta.7

### Minor Changes

- cd8d657: Support importing foreign SPTs
- 9018dc2: Updating platform api dependencies.

### Patch Changes

- Updated dependencies [27866a8]
- Updated dependencies [31e7d70]
  - @osdk/api@2.1.0-beta.7

## 0.9.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.

### Patch Changes

- Updated dependencies [25fd9f0]
- Updated dependencies [1a89f23]
- Updated dependencies [1b2e8c9]
  - @osdk/api@2.1.0-beta.6

## 0.9.0-beta.5

### Minor Changes

- b0544d4: Add additional marking configuration
- 2b35ed4: Structs in maker package

### Patch Changes

- @osdk/api@2.1.0-beta.5

## 0.9.0-beta.4

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [1dc0228]
- Updated dependencies [d3b3f35]
  - @osdk/api@2.1.0-beta.4

## 0.9.0-beta.3

### Minor Changes

- 09eaf24: Update to latest platform sdks

### Patch Changes

- Updated dependencies [05febf4]
- Updated dependencies [b79becf]
  - @osdk/api@2.1.0-beta.3

## 0.9.0-beta.2

### Patch Changes

- @osdk/api@2.1.0-beta.2

## 0.9.0-beta.1

### Minor Changes

- 1812118: Add geotime support for OSDK.

### Patch Changes

- Updated dependencies [1812118]
- Updated dependencies [72c1905]
- Updated dependencies [6c60414]
- Updated dependencies [8e6a5f4]
  - @osdk/api@2.1.0-beta.1

## 0.9.0-beta.0

### Minor Changes

- c9e855d: Allowing interfaces to extend other interfaces for ontology as code.
- f569124: Add media reference to maker

### Patch Changes

- Updated dependencies [0dc40b0]
- Updated dependencies [03e1941]
- Updated dependencies [e548b9b]
  - @osdk/api@2.1.0-beta.0

## 0.8.0

### Minor Changes

- b916b3d: Fix api namespacing of shared property types
- 465660b: Add icon support to maker
- dc25fb4: Further simplify types
- 1252d94: ESM Only
- ee39a61: Adding value types to ont as code
- 6e3726b: Support namespacing maker generate ontologies
- 465660b: Fix double namespacing bug.
- ee39a61: Add support for gotham mapping of SPTs in maker
- 7282cf6: Add Default Type Classes to maker
- d4d6605: Audited and cleaned up deps
- 64818dc: Drop support for internal gateway package

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [3affe49]
- Updated dependencies [b946e00]
- Updated dependencies [a2c7b37]
- Updated dependencies [0ea1a17]
- Updated dependencies [dc25fb4]
- Updated dependencies [9b0617d]
- Updated dependencies [94105a5]
- Updated dependencies [dc25fb4]
- Updated dependencies [a2c7b37]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [e6ade8b]
- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [a2c7b37]
- Updated dependencies [795777a]
- Updated dependencies [fe9547e]
- Updated dependencies [95f9247]
- Updated dependencies [d2f75f9]
- Updated dependencies [b7cd0a1]
- Updated dependencies [512ee35]
- Updated dependencies [e86c505]
- Updated dependencies [dc25fb4]
- Updated dependencies [0ce2858]
- Updated dependencies [dc25fb4]
- Updated dependencies [7c2db00]
- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [fc28eae]
- Updated dependencies [56df85a]
- Updated dependencies [dc25fb4]
- Updated dependencies [a9923f3]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
- Updated dependencies [64818dc]
  - @osdk/api@2.0.0

## 0.8.0-beta.12

### Minor Changes

- dc25fb4: Further simplify types

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
  - @osdk/api@2.0.0-beta.16

## 0.8.0-beta.11

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@2.0.0-beta.15

## 0.8.0-beta.10

### Minor Changes

- d4d6605: Audited and cleaned up deps

### Patch Changes

- Updated dependencies [a2c7b37]
- Updated dependencies [fe9547e]
- Updated dependencies [1f633f7]
- Updated dependencies [d4d6605]
  - @osdk/api@2.0.0-beta.14

## 0.8.0-beta.9

### Patch Changes

- Updated dependencies [1488144]
- Updated dependencies [c28792e]
- Updated dependencies [26ee3bd]
- Updated dependencies [6ab5d2e]
  - @osdk/api@2.0.0-beta.13

## 0.8.0-beta.8

### Patch Changes

- @osdk/api@2.0.0-beta.12

## 0.8.0-beta.7

### Patch Changes

- @osdk/api@2.0.0-beta.11

## 0.8.0-beta.6

### Minor Changes

- 1252d94: ESM Only
- 465660b: Fix double namespacing bug.

### Patch Changes

- Updated dependencies [dc25fb4]
- Updated dependencies [dc25fb4]
- Updated dependencies [1252d94]
- Updated dependencies [56df85a]
  - @osdk/api@2.0.0-beta.10

## 0.8.0-beta.5

### Patch Changes

- Updated dependencies [b946e00]
  - @osdk/api@2.0.0-beta.9

## 0.8.0-beta.4

### Minor Changes

- 7282cf6: Add Default Type Classes to maker
- 64818dc: Drop support for internal gateway package

### Patch Changes

- @osdk/api@2.0.0-beta.8

## 0.8.0-beta.3

### Minor Changes

- b916b3d: Fix api namespacing of shared property types
- 465660b: Add icon support to maker
- ee39a61: Add support for gotham mapping of SPTs in maker

### Patch Changes

- Updated dependencies [9b0617d]
  - @osdk/api@2.0.0-beta.7

## 0.8.0-beta.2

### Patch Changes

- Updated dependencies [3affe49]
- Updated dependencies [5d6d5ab]
  - @osdk/api@2.0.0-beta.6
  - @osdk/gateway@2.5.0-beta.0

## 0.8.0-beta.1

### Minor Changes

- 6e3726b: Support namespacing maker generate ontologies

### Patch Changes

- Updated dependencies [dc25fb4]
  - @osdk/api@1.10.0-beta.1

## 0.8.0-beta.0

### Patch Changes

- Updated dependencies [7c2db00]
  - @osdk/api@1.10.0-beta.0

## 0.7.0

### Minor Changes

- 1112433: Adds support for defining interface link constraints
- 388dba9: Change all internal dependencies to be tilde not caret
- dc93aa6: Update ontology as code interface link types to reflect internal expectations of ontology integration
- 1112433: Align syntax to be easier to read
- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [388dba9]
- Updated dependencies [d8edf10]
- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0
  - @osdk/gateway@2.4.0

## 0.7.0-beta.2

### Minor Changes

- bc89b62: Spelling fixes and spell check in CI

### Patch Changes

- Updated dependencies [3ec7c38]
- Updated dependencies [bc89b62]
  - @osdk/api@1.9.0-beta.1
  - @osdk/gateway@2.4.0-beta.0

## 0.7.0-beta.1

### Minor Changes

- 388dba9: Change all internal dependencies to be tilde not caret
- dc93aa6: Update ontology as code interface link types to reflect internal expectations of ontology integration

### Patch Changes

- Updated dependencies [388dba9]
  - @osdk/api@1.9.0-beta.0

## 0.7.0-beta.0

### Minor Changes

- 1112433: Adds support for defining interface link constraints
- 1112433: Align syntax to be easier to read

## 0.6.0

### Minor Changes

- c9f3214: Adds support for latest api definitions

### Patch Changes

- Updated dependencies [c9f3214]
- Updated dependencies [c9f3214]
  - @osdk/gateway@2.3.0
  - @osdk/api@1.8.0

## 0.5.0

### Patch Changes

- @osdk/api@1.7.0
