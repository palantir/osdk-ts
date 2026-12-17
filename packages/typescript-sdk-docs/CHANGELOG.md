# @osdk/typescript-sdk-docs

## 0.32.0

### Minor Changes

- 00c3f1b: Bump the `@osdk/foundry.*` platform SDKs to 2.94.0.

## 0.31.0

### Minor Changes

- 1c3109d: Add a `hasTypedParameters` flag to the 2.1.0 applyAction and batchApplyAction templates and set it in Maker, so Maker's action snippets take the SDK's typed parameters and compile for actions with required parameters.

## 0.30.0

### Minor Changes

- 3763d5e: Support geotime-series references, interface object sets, and geohash struct fields in action parameters. Update the Foundry platform SDK to 2.90.0 to consume the new parameter definitions. Keep React action forms compatible with the added parameter types.
- 7a5573a: Use inherited interface properties for Maker code snippets and omit ordering, filtering, and subscribe options when an interface has no applicable properties

## 0.29.0

### Minor Changes

- e11de05: Bump the `@osdk/foundry.*` platform SDKs to 2.88.0, which adds `ActionTypeV2.returnType` and `SyncApplyActionResponseV2.returnValue`.

## 0.28.0

### Minor Changes

- 592d119: Adding docs for selectProperties and reducers

## 0.27.0

### Minor Changes

- 86c708b: Recommend $select in object loading snippets and JSDoc, stop collecting asyncIter() into arrays in "load all objects" snippets, and document snapshot behavior of fetchPage vs asyncIter

## 0.26.0

### Minor Changes

- 2ab4d7c: Clarify that ontology-defined derived properties require explicit selection, distinguish runtime-defined derived properties, and add object-loading examples.

## 0.25.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

## 0.24.0

### Minor Changes

- e3a381d: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.77.0`. Generated experimental ontology metadata now includes full action type metadata and logic rules.

## 0.23.0

### Minor Changes

- bbbeca8: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.75.0`, which reinstates the `streamingExecute` query endpoint as a Server-Sent Events (`text/event-stream`) stream. The experimental `executeStreamingFunction` helper is reimplemented on top of it and no longer throws: it yields each result as it arrives, flattening batched results so array-returning queries emit one element at a time.

## 0.22.0

### Minor Changes

- ab557b4: Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.73.0`. `ObjectTypeInterfaceImplementation` now requires an `actionTypes` field, and the generally available media set `read`, `info`, `metadata` and `uploadMedia` endpoints no longer accept a `preview` parameter.

## 0.21.0

### Minor Changes

- c40b6e5: Remove the experimental `__EXPERIMENTAL__NOT_SUPPORTED_YET__createMediaReference` export. To upload media, pass `{ data, fileName }` directly to an Action's media parameter; the client uploads it via `uploadMedia` and links the resulting media item.

## 0.20.0

### Minor Changes

- c14abb8: Streaming query execution is not currently supported in the TypeScript OSDK, so the experimental `executeStreamingFunction` helper now throws. Bump the `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries to `2.70.0`. The ontology-as-code full-metadata converters now populate the object type `aliases` and `datasources` fields.

## 0.19.0

### Minor Changes

- 7ae7004: Revert re-enabling the `unicorn/no-useless-switch-case` oxlint rule; the rule is disabled again and the explicit `case` labels are restored. Behavior-preserving with no runtime or API changes.
- 9ef0982: Fix empty {} placeholder for interface action parameters in docs

## 0.18.0

### Minor Changes

- 62f9714: Re-enable the `unicorn/no-useless-switch-case` oxlint rule and drop the redundant empty `case` labels that fell straight through to `default`. Behavior-preserving with no runtime or API changes.

## 0.17.0

### Minor Changes

- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

## 0.16.0

### Minor Changes

- cbcdce1: Re-enable the oxlint rules the `**/*.{js,mjs,cjs}` override had disabled and delete the override, so JS build scripts, bin shims, and config files are held to the same ruleset as TypeScript. Changes are behavior-preserving (lint/format fixes to build tooling only).

## 0.15.0

### Minor Changes

- 58b3367: Migrate @osdk/language-models, @osdk/react-sdk-docs, and @osdk/typescript-sdk-docs to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (second increment of the repo-wide oxc migration)

## 0.14.0

### Minor Changes

- 0bd4a2e: Document array element-subtype filters via $contains

## 0.13.0

### Minor Changes

- 5ff7aa5: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.61.0` to `2.63.0`. The OntologyScenarios endpoints now expose a `preview` query-param slot, so `createScenario` and the `EXPERIMENTAL_ScenarioClient` read methods pass `{ preview: true }` directly instead of relying on a fetch-level URL rewrite.

## 0.12.0

### Minor Changes

- 8965bdf: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

## 0.11.0

### Minor Changes

- 60aff19: Bump `@osdk/foundry.*` and `@osdk/internal.foundry.*` catalog entries from `2.57.0` to `2.61.0`. Includes type-fixups for the new `applyScenario` / `scenarioReference` discriminated-union variants and the now-required `QueryParameterV2.required` field.

## 0.10.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

## 0.9.0

### Minor Changes

- f522327: Render the object-action-parameter alternative hint as a block comment so the trailing comma the template appends after non-last entries isn't swallowed by a line comment

## 0.8.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

## 0.7.0

### Minor Changes

- 776ae8a: Simulated release
- beba0cd: Simplify actionParameter docs generation code
- 8561a8b: Render custom type fields in function doc snippets instead of empty `{}`
- c4d7052: Fix OSDK docs showing invalid { \_\_primaryKey } format for object action parameters
- 35f2f1a: Add Media inputs/outputs for Queries

## 0.7.0-beta.4

### Minor Changes

- 8561a8b: Render custom type fields in function doc snippets instead of empty `{}`

## 0.7.0-beta.3

### Minor Changes

- beba0cd: Simplify actionParameter docs generation code
- c4d7052: Fix OSDK docs showing invalid { \_\_primaryKey } format for object action parameters

## 0.7.0-beta.2

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

## 0.6.0-beta.5

### Minor Changes

- 7572644: Bump @osdk/docs-spec-core to 0.6.0

## 0.6.0-beta.4

### Minor Changes

- 3bfde5a: Add rendering support for objectSet action parameters

## 0.6.0-beta.3

### Minor Changes

- 579e518: Move new Media upload docs from 2.6 to 2.1

## 0.6.0-beta.2

### Minor Changes

- 03db734: Move platform SDK deps to pnpm catalog

## 0.5.0-beta.5

### Minor Changes

- 823c756: Update object parameter format in TypeScript SDK documentation to directly provide the primary key as a string
- 0e863aa: Tweak media upload snippet

## 0.5.0-beta.4

### Minor Changes

- dd8c385: Update upload media ontology edits docs

## 0.5.0-beta.3

### Minor Changes

- a035fdc: Add draft of media upload docs

## 0.5.0-beta.2

### Minor Changes

- 7cac2f8: Upgrade to latest spec and fix attachment template"

## 0.4.0-beta.6

### Minor Changes

- 81af4c8: A set of compiled examples based on the documentation YAML

## 0.4.0

### Patch Changes

- 776ae8a: Simulated release
- e9239a1: Add pivot docs.
- f38abb0: Nearest neighbor docs
- 2bb698d: Fix knn doc snippet
- 1796b98: Update load all objects snippet

## 0.4.0-beta.5

### Minor Changes

- 1796b98: Update load all objects snippet

## 0.4.0-beta.4

### Minor Changes

- 2bb698d: Fix knn doc snippet

## 0.4.0-beta.3

### Minor Changes

- f38abb0: Nearest neighbor docs

## 0.4.0-beta.2

### Minor Changes

- e9239a1: Add pivot docs.

## 0.3.0-beta.4

### Minor Changes

- 5659984: Fix formatting of subscribeToObjectSetInstructions template and fix aggregationTemplate syntax error

## 0.3.0-beta.3

### Minor Changes

- d8cdf4d: fix aggregation doc example

## 0.3.0-beta.2

### Minor Changes

- 29d2ada: Fix type in docs and tests

## 0.2.0-beta.3

### Minor Changes

- f8db93d: improve media upload (beta)

## 0.2.0-beta.2

### Minor Changes

- 57e414b: Array subtype doc examples
- 5183311: Update documentation for subscriptions

## 0.1.0

### Patch Changes

- 023d76a: Fix TS OSDK types
- dc418de: Add doc snippets for contains + searchAround
- 37cba2a: Create @osdk/typescript-sdk-docs

## 0.1.0-beta.1

### Minor Changes

- dc418de: Add doc snippets for contains + searchAround

## 0.1.0-beta.0

### Minor Changes

- 023d76a: Fix TS OSDK types
- 37cba2a: Create @osdk/typescript-sdk-docs
