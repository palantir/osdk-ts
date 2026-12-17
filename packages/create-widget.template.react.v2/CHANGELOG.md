# @osdk/create-widget.template.react.v2

## 3.108.0

### Minor Changes

- bbd07f2: Every oxlint template now has the same `lint:fix` (`oxlint --fix`) and `fix` (`oxlint --fix && oxfmt`) scripts. `typecheck` (`tsc --noEmit`) moves from the React 2.x templates to Expo, the only template whose `build` doesn't typecheck. The typescript-library template drops `test:watch`.
- c6974fd: Scaffolded projects now format with oxfmt, including import sorting, replacing prettier. A new `format:check` script checks formatting without changing files.
- b06516e: Scaffolded projects now lint with type-aware oxlint, with React rules in React templates, replacing eslint.
- 40c90f8: Scaffolded projects now use TypeScript 7 (Expo and Vue stay on TypeScript 6), oxlint 1.97, oxfmt 0.82 and oxlint-tsgolint 7. The tutorial, widget and Expo templates no longer set state inside effects, so they pass the new React lint rules. The `lint` script is now plain `oxlint`, with `maxWarnings` and `reportUnusedDisableDirectives` set in `.oxlintrc.json`.
- e4e550a: Scaffolded projects now use Vitest 5 and Vite 8.4, and Expo moves from Vite 7 to Vite 8. Running tests in a new project needs Node.js 22.12 or later.

## 3.107.0

## 3.106.0

## 3.105.0

## 3.104.0

## 3.103.0

## 3.102.0

### Minor Changes

- f1d8a44: Scaffold new apps, widgets and libraries on TypeScript 6.0.

## 3.101.0

### Minor Changes

- 9d8bb69: Scaffold new apps and widgets on Vite 8, with @vitejs/plugin-react 6, @vitejs/plugin-vue 6 and vitest 4. @osdk/widget.vite-plugin now accepts Vite 8 as a peer.

## 3.100.0

## 3.99.0

## 3.98.0

## 3.97.0

## 3.96.0

## 3.95.0

## 3.94.0

## 3.93.0

### Minor Changes

- 2f414e9: Bump vite in create-app and create-widget templates to ^7.3.8 to patch the dev server remote code execution advisory (https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7)

## 3.92.0

## 3.91.0

## 3.90.0

## 3.89.0

## 3.88.0

## 3.87.0

## 3.86.0

### Minor Changes

- 65dcc11: Bump widget library versions in create-widget templates to ^3.85.0 to pick up hotkey forwarding support.

## 3.85.0

## 3.84.0

## 3.83.0

## 3.82.0

## 3.81.0

## 3.80.0

## 3.79.0

## 3.78.0

## 3.77.0

## 3.76.0

## 3.75.0

## 3.74.0

## 3.73.0

## 3.72.0

## 3.71.0

## 3.70.0

## 3.69.0

## 3.68.0

## 3.67.0

## 3.66.0

### Minor Changes

- 488376f: Configure the CI JUnit reporter in each package's vitest config instead of passing it as a turbo `--` argument. Turbo folds passthrough arguments into its global hash, so passing them there made every task in a `turbo run test` invocation a cache miss rather than only the `test` tasks. Test configuration only; no runtime or API changes.

## 3.65.0

## 3.64.0

## 3.63.0

## 3.62.0

## 3.61.0

## 3.60.0

## 3.59.0

## 3.58.0

## 3.57.0

### Minor Changes

- b913397: Remove the create-widget minimal-react template which is now replaced by the react template rendered without OSDK. The minimal-react template is still available via CLI selection for compatibility and is simply an alias of the react template rendered without OSDK.
- 7c4c517: Use minimal react template structure for react template

## 3.56.0

### Minor Changes

- 8718d53: create-widget.template.react.v2 can be used with or without an osdk package

## 3.55.0

## 3.54.0

## 3.53.0

## 3.52.0

## 3.51.0

## 3.50.0

## 3.49.0

## 3.48.0

### Minor Changes

- a754871: Reverting "Lowercase generated package.json name fields" (#3681) due to unintended side effects.

## 3.47.0

## 3.46.0

### Minor Changes

- 079b488: Lowercase the generated package.json name field so scaffolded projects with uppercase names are npm-publishable

## 3.45.0

## 3.44.0

## 3.43.0

## 3.42.0

## 3.41.0

## 3.40.0

### Minor Changes

- 164ed08: Update dev mode guidance

## 3.39.0

## 3.38.0

## 3.37.0

## 3.36.0

## 3.35.0

## 3.34.0

## 3.33.0

## 3.32.0

## 3.31.0

## 3.30.0

## 3.29.0

## 3.28.0

## 3.27.0

### Minor Changes

- b73f9b1: Bump widget library versions in create-widget templates to ^3.26.0

## 3.26.0

## 3.25.0

## 3.24.0

## 3.23.0

## 3.22.0

## 3.21.0

## 3.20.0

## 3.19.0

## 3.18.0

## 3.17.0

## 3.16.0

## 3.15.0

## 3.14.0

## 3.13.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

## 3.12.0

## 3.11.0

## 3.10.0

### Minor Changes

- e2bad8f: add @osdk/react dep and OsdkProvider wrapping in app and widget react templates so the commented useOsdkClient example works when uncommented

## 3.9.0

## 3.8.0

## 3.7.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

## 3.6.0

## 3.5.0

### Minor Changes

- 322c5bc: Simulated release
- 12dcb6a: Bump node and vite versions
- 0ff602a: Bump vite to ^7.3.1
- 9011069: Remove unused react-router-dom dependency from widget templates
- 35f2f1a: Add Media inputs/outputs for Queries
- 6260835: Revert node bump

## 3.5.0-beta.32

## 3.5.0-beta.31

## 3.5.0-beta.30

## 3.5.0-beta.29

## 3.5.0-beta.28

## 3.5.0-beta.27

## 3.5.0-beta.26

## 3.5.0-beta.25

## 3.5.0-beta.24

## 3.5.0-beta.23

## 3.5.0-beta.22

## 3.5.0-beta.21

## 3.5.0-beta.20

## 3.5.0-beta.19

## 3.5.0-beta.18

## 3.5.0-beta.17

## 3.5.0-beta.16

### Minor Changes

- 0ff602a: Bump vite to ^7.3.1

## 3.5.0-beta.15

## 3.5.0-beta.14

### Minor Changes

- 35f2f1a: Add Media inputs/outputs for Queries
- 6260835: Revert node bump

## 3.5.0-beta.13

## 3.5.0-beta.12

## 3.5.0-beta.11

## 3.5.0-beta.10

## 3.5.0-beta.9

## 3.5.0-beta.8

### Minor Changes

- 12dcb6a: Bump node and vite versions

## 3.5.0-beta.7

## 3.5.0-beta.6

### Minor Changes

- 9011069: Remove unused react-router-dom dependency from widget templates

## 3.5.0-beta.5

## 3.5.0-beta.4

## 3.5.0-beta.3

## 3.5.0-beta.2

## 3.4.0-beta.14

## 3.4.0-beta.13

## 3.4.0-beta.12

### Minor Changes

- cbd0725: Widget template dark mode support

## 3.4.0-beta.11

## 3.4.0-beta.10

## 3.4.0-beta.9

## 3.4.0-beta.8

## 3.4.0-beta.7

## 3.4.0-beta.6

## 3.4.0-beta.5

### Minor Changes

- c7bd7c0: Use createFoundryWidgetTokenProvider in widget template
- 3ab2c66: Provide FoundryWidget#client by default

## 3.4.0-beta.4

## 3.4.0-beta.3

## 3.4.0-beta.2

### Minor Changes

- 265b09b: Update generated `.npmrc` file

## 3.3.0-beta.11

### Minor Changes

- 02fb0ac: Bump widget template dependency versions on widget libraries

## 3.3.0-beta.10

## 3.3.0-beta.9

## 3.3.0-beta.8

## 3.3.0-beta.7

## 3.3.0-beta.6

## 3.3.0-beta.5

## 3.3.0-beta.4

## 3.3.0-beta.3

## 3.3.0-beta.2

## 3.2.5

### Patch Changes

- a2df5ba: Introduce widget resize message for automatic heights
- 71f33ca: Bump widget template dependency versions on widget libraries

## 3.2.4

## 3.2.3

## 3.2.2

## 3.2.1

## 3.2.0

### Patch Changes

- 322c5bc: Simulated release
- 6e87cd9: Disable initial Radix theme

## 3.2.0-beta.5

## 3.2.0-beta.4

## 3.2.0-beta.3

## 3.2.0-beta.2

### Minor Changes

- 6e87cd9: Disable initial Radix theme

## 3.1.0-beta.5

## 3.1.0-beta.4

### Minor Changes

- cea4b6e: Mention FOUNDRY_TOKEN/first release in widget READMEs

## 3.1.0-beta.3

### Minor Changes

- 058df50: Include osdk client creation example in widget template

## 3.1.0-beta.2

### Minor Changes

- ca35776: Add reminder to publish new widget set on main.config.ts change
- 4dd8c36: Update create-widget templates to use 3.x.x widget libraries

## 3.0.0-beta.6

### Minor Changes

- b8936de: Use root id rather than body for widgets react-dom
- ed598cb: Use latest rather than beta tags for widget template README commands referencing @osdk/cli

## 3.0.0-beta.5

### Minor Changes

- f8db93d: improve media upload (beta)

## 3.0.0-beta.4

### Minor Changes

- 7901ae0: Remove unstable suffix from widget packages
- ba2171a: Fix create-widget templates workspace dependency version

## 3.0.0-beta.3

## 2.2.0-beta.2

## 2.1.0

### Patch Changes

- 322c5bc: Simulated release
- d4c962c: Fix typos for widgets libraries
- fa02507: Use options overload when initializing client in create-app templates and standardize formatting
- 317b555: Release

## 2.1.0-beta.11

## 2.1.0-beta.10

### Minor Changes

- 317b555: Release

## 2.1.0-beta.9

### Minor Changes

- d4c962c: Fix typos for widgets libraries

## 2.1.0-beta.8

## 2.1.0-beta.7

## 2.1.0-beta.6

## 2.1.0-beta.5

## 2.1.0-beta.4

### Minor Changes

- fa02507: Use options overload when initializing client in create-app templates and standardize formatting

## 2.1.0-beta.3

## 2.1.0-beta.2

## 2.0.0

### Minor Changes

- f0b519d: Upgrade to vitest 3 and vite 6
- 776ae5d: Initial create widget CLI
- ff1ece7: Update create-widget template README and autoVersion strategy
- c5f9fe0: Rename widget template component name consistent
- 2bd3ba3: Fix a typo in the generated widget description
- adf3b12: Rename @osdk/widget.manifest-vite-plugin to @osdk/widget.vite-plugin.unstable
- 121475a: Release versions 1.1.0 of Custom Widget client libraries
- 83e7ea3: Move from a single-widget to widget set model for custom widget libraries
- 7507ed7: Upgrade to Vite v6
- d430386: Rename unstable create-widget --widgetSetRid arg to --widgetSet
- 23754dd: Correct widget template package dependency versions
- da8585b: Updated implementation for the custom widget Vite plugin

## 2.0.0-beta.16

## 2.0.0-beta.15

### Minor Changes

- c5f9fe0: Rename widget template component name consistent

## 2.0.0-beta.14

## 2.0.0-beta.13

### Minor Changes

- ff1ece7: Update create-widget template README and autoVersion strategy
- 121475a: Release versions 1.1.0 of Custom Widget client libraries
- da8585b: Updated implementation for the custom widget Vite plugin

## 2.0.0-beta.12

### Minor Changes

- 2bd3ba3: Fix a typo in the generated widget description

## 2.0.0-beta.11

### Minor Changes

- d430386: Rename unstable create-widget --widgetSetRid arg to --widgetSet

## 2.0.0-beta.10

## 2.0.0-beta.9

## 2.0.0-beta.8

### Minor Changes

- f0b519d: Upgrade to vitest 3 and vite 6
- 83e7ea3: Move from a single-widget to widget set model for custom widget libraries
- 7507ed7: Upgrade to Vite v6

## 2.0.0-beta.7

## 2.0.0-beta.6

## 2.0.0-beta.5

### Minor Changes

- adf3b12: Rename @osdk/widget.manifest-vite-plugin to @osdk/widget.vite-plugin.unstable
- 23754dd: Correct widget template package dependency versions

## 2.0.0-beta.4

### Patch Changes

- Updated dependencies [5a4ebd7]
- Updated dependencies [cddc196]
- Updated dependencies [720218d]
- Updated dependencies [eb27b54]
- Updated dependencies [27f0f77]
- Updated dependencies [a7a4aef]
- Updated dependencies [6671a39]
- Updated dependencies [a6c320d]
  - @osdk/widget.client-react.unstable@2.0.0-beta.4
  - @osdk/widget.client.unstable@2.0.0-beta.4
  - @osdk/client@2.1.0-beta.19

## 0.3.0-beta.3

### Patch Changes

- @osdk/client@2.1.0-beta.18
- @osdk/widget.client.unstable@0.3.0-beta.3
- @osdk/widget.client-react.unstable@0.3.0-beta.3

## 0.3.0-beta.2

### Patch Changes

- @osdk/client@2.1.0-beta.17
- @osdk/widget.client.unstable@0.3.0-beta.2
- @osdk/widget.client-react.unstable@0.3.0-beta.2

## 0.3.0-beta.1

### Patch Changes

- Updated dependencies [e5fe7c0]
  - @osdk/client@2.1.0-beta.16
  - @osdk/widget.client.unstable@0.3.0-beta.1
  - @osdk/widget.client-react.unstable@0.3.0-beta.1

## 0.2.0-beta.0

### Minor Changes

- 776ae5d: Initial create widget CLI

### Patch Changes

- Updated dependencies [1c59d93]
- Updated dependencies [e4839b9]
  - @osdk/client@2.1.0-beta.15
  - @osdk/widget.client.unstable@0.2.0-beta.0
  - @osdk/widget.client-react.unstable@0.2.0-beta.0
