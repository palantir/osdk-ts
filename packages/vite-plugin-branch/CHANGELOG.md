# @osdk/vite-plugin-branch

## 2.108.0

## 2.107.0

## 2.106.0

## 2.105.0

## 2.104.0

## 2.103.0

## 2.102.0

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

### Minor Changes

- f39ea7a: OSDK apps using the Vite plugin are now reloaded when the Foundry branch changes. Requires Vite 6+.

## 2.68.0

## 2.67.0

### Minor Changes

- aec9d54: Inject the current Foundry branch into a CSP-safe HTML meta tag so switching git branches cannot reuse a stale branch from Vite's optimized dependency cache. The client reads this runtime value from the document, while the Vite plugin accepts the server-only `FOUNDRY_BRANCH_RID` override during development and production builds. Replace any `VITE_FOUNDRY_BRANCH_RID` override with `FOUNDRY_BRANCH_RID`.
- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

## 2.66.0

## 2.65.0

## 2.64.0

## 2.63.0

## 2.62.0

### Minor Changes

- dc46b5d: Add branch-aware local development and update CLI branch detection.
