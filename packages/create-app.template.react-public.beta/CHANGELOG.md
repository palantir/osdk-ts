# @osdk/create-app.template.react-public.beta

## 2.108.0

### Minor Changes

- bbd07f2: Every oxlint template now has the same `lint:fix` (`oxlint --fix`) and `fix` (`oxlint --fix && oxfmt`) scripts. `typecheck` (`tsc --noEmit`) moves from the React 2.x templates to Expo, the only template whose `build` doesn't typecheck. The typescript-library template drops `test:watch`.
- c6974fd: Scaffolded projects now format with oxfmt, including import sorting, replacing prettier. A new `format:check` script checks formatting without changing files.
- b06516e: Scaffolded projects now lint with type-aware oxlint, with React rules in React templates, replacing eslint.
- 40c90f8: Scaffolded projects now use TypeScript 7 (Expo and Vue stay on TypeScript 6), oxlint 1.97, oxfmt 0.82 and oxlint-tsgolint 7. The tutorial, widget and Expo templates no longer set state inside effects, so they pass the new React lint rules. The `lint` script is now plain `oxlint`, with `maxWarnings` and `reportUnusedDisableDirectives` set in `.oxlintrc.json`.
- e4e550a: Scaffolded projects now use Vitest 5 and Vite 8.4, and Expo moves from Vite 7 to Vite 8. Running tests in a new project needs Node.js 22.12 or later.

## 2.107.0

## 2.106.0

## 2.105.0

## 2.104.0

## 2.103.0

## 2.102.0

### Minor Changes

- f1d8a44: Scaffold new apps, widgets and libraries on TypeScript 6.0.

## 2.101.0

### Minor Changes

- 9d8bb69: Scaffold new apps and widgets on Vite 8, with @vitejs/plugin-react 6, @vitejs/plugin-vue 6 and vitest 4. @osdk/widget.vite-plugin now accepts Vite 8 as a peer.

## 2.100.0

## 2.99.0

## 2.98.0

## 2.97.0

## 2.96.0

## 2.95.0

## 2.94.0

## 2.93.0

### Minor Changes

- 2f414e9: Bump vite in create-app and create-widget templates to ^7.3.8 to patch the dev server remote code execution advisory (https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7)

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

### Minor Changes

- 96257a7: React public template depends on @osdk/foundry with caret range

## 2.75.0

## 2.74.0

## 2.73.0

## 2.72.0

## 2.71.0

## 2.70.0

## 2.69.0

## 2.68.0

## 2.67.0

## 2.66.0
