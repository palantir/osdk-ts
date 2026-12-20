# @osdk/create-app.template.typescript-library.beta

## 2.108.0

### Minor Changes

- bbd07f2: Every oxlint template now has the same `lint:fix` (`oxlint --fix`) and `fix` (`oxlint --fix && oxfmt`) scripts. `typecheck` (`tsc --noEmit`) moves from the React 2.x templates to Expo, the only template whose `build` doesn't typecheck. The typescript-library template drops `test:watch`.
- 40c90f8: Scaffolded projects now use TypeScript 7 (Expo and Vue stay on TypeScript 6), oxlint 1.97, oxfmt 0.82 and oxlint-tsgolint 7. The tutorial, widget and Expo templates no longer set state inside effects, so they pass the new React lint rules. The `lint` script is now plain `oxlint`, with `maxWarnings` and `reportUnusedDisableDirectives` set in `.oxlintrc.json`.
- e4e550a: Scaffolded projects now use Vitest 5 and Vite 8.4, and Expo moves from Vite 7 to Vite 8. Running tests in a new project needs Node.js 22.12 or later.
- d0b79b2: The typescript-library template now uses plain oxlint (type-aware) and oxfmt configs instead of ultracite, and gains a `format:check` script.

## 2.107.0

## 2.106.0

## 2.105.0

## 2.104.0

## 2.103.0

## 2.102.0

### Minor Changes

- f1d8a44: Scaffold new apps, widgets and libraries on TypeScript 6.0.

## 2.101.0

## 2.100.0

## 2.99.0

## 2.98.0

## 2.97.0

## 2.96.0

## 2.95.0

## 2.94.0

## 2.93.0

## 2.92.0

## 2.91.0

## 2.90.0

## 2.89.0

## 2.88.0

## 2.87.0

## 2.86.0

## 2.85.0

## 2.84.0

### Minor Changes

- 2de7af2: Remove .nvmrc from the typescript-library template; node version pinning now comes from osdk-templates-bundle

## 2.83.0

## 2.82.0

## 2.81.0

## 2.80.0

## 2.79.0

## 2.78.0

## 2.77.0

## 2.76.0

## 2.75.0

## 2.74.0

## 2.73.0

## 2.72.0

## 2.71.0

## 2.70.0

## 2.69.0

## 2.68.0

## 2.67.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

## 2.66.0

## 2.65.0

## 2.64.0

## 2.63.0

## 2.62.0

## 2.61.0

## 2.60.0

## 2.59.0

## 2.58.0

## 2.57.0

## 2.56.0

## 2.55.0

## 2.54.0

## 2.53.0

## 2.52.0

## 2.51.0

## 2.50.0

### Minor Changes

- 5e380f2: Template scripts express every check as a standard lint/typecheck/test task instead of a bespoke `check` script, so a scaffolded project's verification runs under the same tasks its CI already runs. The TypeScript Library template folds formatting into `lint` (`ultracite check`); the React template gains a `typecheck` script (`tsc --noEmit`). Both drop their standalone `check` script.
- a754871: Reverting "Lowercase generated package.json name fields" (#3681) due to unintended side effects.

## 2.49.0

### Minor Changes

- 98c7343: Fix the TypeScript Library template so a freshly scaffolded project passes `ultracite check`: exclude package.json/tsconfig.json from oxfmt (their key order is owned by the package manager and tsc) and remove the stray blank line between imports in oxlint.config.ts

## 2.48.0

### Minor Changes

- 079b488: Lowercase the generated package.json name field so scaffolded projects with uppercase names are npm-publishable

## 2.47.0

## 2.46.0

## 2.45.0

## 2.44.0

## 2.43.0

## 2.42.0

## 2.41.0

## 2.40.0

## 2.39.0

## 2.38.0
