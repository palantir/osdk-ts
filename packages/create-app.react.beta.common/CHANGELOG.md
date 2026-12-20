# @osdk/create-app.react.beta.common

## 2.26.0

### Minor Changes

- c6974fd: Scaffolded projects now format with oxfmt, including import sorting, replacing prettier. A new `format:check` script checks formatting without changing files.
- b06516e: Scaffolded projects now lint with type-aware oxlint, with React rules in React templates, replacing eslint.
- 40c90f8: Scaffolded projects now use TypeScript 7 (Expo and Vue stay on TypeScript 6), oxlint 1.97, oxfmt 0.82 and oxlint-tsgolint 7. The tutorial, widget and Expo templates no longer set state inside effects, so they pass the new React lint rules. The `lint` script is now plain `oxlint`, with `maxWarnings` and `reportUnusedDisableDirectives` set in `.oxlintrc.json`.

## 2.25.0

### Minor Changes

- f1d8a44: Scaffold new apps, widgets and libraries on TypeScript 6.0.

## 2.24.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.
