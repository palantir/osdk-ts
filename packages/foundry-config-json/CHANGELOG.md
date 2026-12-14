# @osdk/foundry-config-json

## 1.16.0

### Minor Changes

- cec9759: Add support for CDN-Cache-Control and Cloudflare-CDN-Cache-Control rules in site.headers, with the same validation and build output as Cache-Control.

## 1.15.0

### Minor Changes

- 3463460: Add site headers config to foundry.config.json

## 1.14.0

### Minor Changes

- c7d3f6c: Allow config loading and version resolution from a caller-supplied working directory using the cwd option.

## 1.13.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

## 1.12.0

### Minor Changes

- 1b33456: Enable the require-await lint rule: drop the redundant `async` keyword from test callbacks that never await, and keep intentionally-async (Promise-returning) functions as-is

## 1.11.0

### Minor Changes

- 3c48f5a: Set the `name` property on custom error classes so thrown errors report their own class name
- 566ecd3: Add the `u` (unicode) flag to regular expressions to satisfy the require-unicode-regexp lint rule

## 1.10.0

### Minor Changes

- 6010d45: Migrate @osdk/aip-core, @osdk/foundry-config-json, @osdk/seed-compiler, @osdk/seed-helpers, @osdk/oauth, @osdk/faux, and @osdk/osdk-docs-context to lint with oxlint and format with oxfmt (configured via Ultracite) instead of ESLint and dprint (eleventh increment of the repo-wide oxc migration; the standard libraries). Each package is reformatted with oxfmt, with its newly-surfaced error-level lint rules turned off in a nested oxlint config to keep the change behavior-preserving.

## 1.9.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

## 1.8.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

## 1.7.0

### Minor Changes

- 322c5bc: Simulated release
- 35f2f1a: Add Media inputs/outputs for Queries

## 1.7.0-beta.2

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries

## 1.4.0

### Patch Changes

- 322c5bc: Simulated release

## 1.1.0

### Patch Changes

- 322c5bc: Simulated release

## 1.0.0

### Major Changes

- c4fdca1: Make @osdk/foundry-config-json public

### Minor Changes

- 1dca4cb: Use @osdk/foundry-config-json in @osdk/widget.vite-plugin.unstable for shared config and auto versioning
- cf9dcbe: Split out @osdk/foundry-config-json package
- 8766327: CLI unstable widgetset commands
- 83e7ea3: Move from a single-widget to widget set model for custom widget libraries

## 1.0.0-beta.4

### Minor Changes

- 8766327: CLI unstable widgetset commands

## 1.0.0-beta.3

### Major Changes

- c4fdca1: Make @osdk/foundry-config-json public

## 0.1.0-beta.2

### Minor Changes

- 83e7ea3: Move from a single-widget to widget set model for custom widget libraries

## 0.1.0-beta.1

### Minor Changes

- 1dca4cb: Use @osdk/foundry-config-json in @osdk/widget.vite-plugin.unstable for shared config and auto versioning

## 0.1.0-beta.0

### Minor Changes

- cf9dcbe: Split out @osdk/foundry-config-json package
