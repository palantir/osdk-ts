# @osdk/create-app.template.react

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

### Minor Changes

- e3855b2: Add new branch-aware changes to unstable features

## 2.63.0

## 2.62.0

## 2.61.0

### Minor Changes

- d055f3f: Templates depend on @osdk/foundry with caret range

## 2.60.0

## 2.59.0

## 2.58.0

## 2.57.0

### Minor Changes

- ff0ef7e: Add React components guidance to generated React applications.
- 212eb8c: Polish generated React Next steps card alignment and spacing.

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

## 2.37.0

## 2.36.0

## 2.35.0

## 2.34.0

## 2.33.0

## 2.32.0

## 2.31.0

## 2.30.0

## 2.29.0

## 2.28.0

## 2.27.0

## 2.26.0

## 2.25.0

## 2.24.0

## 2.23.0

## 2.22.0

## 2.21.0

## 2.20.0

## 2.19.0

## 2.18.0

## 2.17.0

## 2.16.0

### Minor Changes

- 56c5630: Drop redundant `--config $(find-up dprint.json)` from `lint`, `fix-lint`, and `format` scripts. dprint already auto-discovers `dprint.json` by walking up from cwd; the substitution was a no-op anyway since `find-up` is an npm package, not a CLI. Also fix the `uploadMediaOntologyEdits` documentation example so its `// @ts-ignore` survives dprint reformatting (the broken `format` step had been masking this).

## 2.15.0

## 2.14.0

## 2.13.0

### Minor Changes

- e2bad8f: add @osdk/react dep and OsdkProvider wrapping in app and widget react templates so the commented useOsdkClient example works when uncommented

## 2.12.0

## 2.11.0

## 2.10.0

### Minor Changes

- f01a8f4: improvements(build): significant reduction in build task graphs

## 2.9.0

### Minor Changes

- 89def41: patch bump associated with BlueprintJS upgrade

## 2.8.0

### Minor Changes

- 322c5bc: Simulated release
- 12dcb6a: Bump node and vite versions
- c22dcac: Bump @types/node to 24.10.13
- 0ff602a: Bump vite to ^7.3.1
- e22f91c: Make template a11y compatible
- 5f9fb46: Bump @types/node
- 35f2f1a: Add Media inputs/outputs for Queries
- a41b817: Add Blueprint6 to create-app react.beta template
- 001c64c: Link to guide on how to add OSDK to templates
- 60dc05a: Make osdk react template responsive
- 9c48891: Fix templates nit
- 6260835: Revert node bump
- e68e9b1: add dx improvements to react.beta template: path aliases, error boundary, stricter eslint, prettier import sorting, editorconfig, vscode settings
- 5562739: React/Vue templates UI polish

## 2.8.0-beta.32

## 2.8.0-beta.31

## 2.8.0-beta.30

## 2.8.0-beta.29

## 2.8.0-beta.28

### Minor Changes

- 5f9fb46: Bump @types/node
- e68e9b1: add dx improvements to react.beta template: path aliases, error boundary, stricter eslint, prettier import sorting, editorconfig, vscode settings

## 2.8.0-beta.27

## 2.8.0-beta.26

## 2.8.0-beta.25

## 2.8.0-beta.24

## 2.8.0-beta.23

### Minor Changes

- a41b817: Add Blueprint6 to create-app react.beta template
- 001c64c: Link to guide on how to add OSDK to templates
- 60dc05a: Make osdk react template responsive
- 9c48891: Fix templates nit

## 2.8.0-beta.22

## 2.8.0-beta.21

## 2.8.0-beta.20

## 2.8.0-beta.19

## 2.8.0-beta.18

## 2.8.0-beta.17

### Minor Changes

- 5562739: React/Vue templates UI polish

## 2.8.0-beta.16

### Minor Changes

- 0ff602a: Bump vite to ^7.3.1
- e22f91c: Make template a11y compatible

## 2.8.0-beta.15

## 2.8.0-beta.14

### Minor Changes

- c22dcac: Bump @types/node to 24.10.13
- 35f2f1a: Add Media inputs/outputs for Queries
- 6260835: Revert node bump

## 2.8.0-beta.13

## 2.8.0-beta.12

## 2.8.0-beta.11

## 2.8.0-beta.10

## 2.8.0-beta.9

## 2.8.0-beta.8

### Minor Changes

- 12dcb6a: Bump node and vite versions

## 2.8.0-beta.7

## 2.8.0-beta.6

## 2.8.0-beta.5

## 2.8.0-beta.4

## 2.8.0-beta.3

## 2.8.0-beta.2

## 2.7.0-beta.14

## 2.7.0-beta.13

## 2.7.0-beta.12

## 2.7.0-beta.11

## 2.7.0-beta.10

## 2.7.0-beta.9

## 2.7.0-beta.8

## 2.7.0-beta.7

## 2.7.0-beta.6

## 2.7.0-beta.5

## 2.7.0-beta.4

### Minor Changes

- 5ba2346: Add `osdk/foundry` to `create-app` templates
- 968dca0: Add padding and export `client` as a named export

## 2.7.0-beta.3

## 2.7.0-beta.2

### Minor Changes

- 265b09b: Update generated `.npmrc` file
- 1c57da8: Fix icon imports
- 935b7ac: Allow CLI template bootstrapping without an OSDK
- 4e96d14: Update create-app React, Vue, and Expo templates

## 2.6.0-beta.13

## 2.6.0-beta.12

## 2.6.0-beta.11

## 2.6.0-beta.10

## 2.6.0-beta.9

## 2.6.0-beta.8

## 2.6.0-beta.7

## 2.6.0-beta.6

## 2.6.0-beta.5

## 2.6.0-beta.4

## 2.6.0-beta.3

## 2.6.0-beta.2

## 2.5.0-beta.15

## 2.5.2

## 2.5.1

## 2.5.0

### Patch Changes

- 322c5bc: Simulated release

## 2.5.0-rc.15

## 2.5.0-beta.14

## 2.5.0-beta.13

## 2.5.0-beta.12

## 2.5.0-beta.11

## 2.5.0-beta.10

## 2.5.0-beta.9

## 2.5.0-beta.8

## 2.5.0-beta.7

## 2.5.0-beta.6

## 2.5.0-beta.5

## 2.5.0-beta.4

## 2.5.0-beta.3

## 2.5.0-beta.2

## 2.4.0-beta.17

## 2.4.0-beta.16

## 2.4.0-beta.15

## 2.4.0-beta.14

## 2.4.0-beta.13

## 2.4.0-beta.12

## 2.4.0-beta.11

## 2.4.0-beta.10

## 2.4.0-beta.9

## 2.4.0-beta.8

## 2.4.0-beta.7

## 2.4.0-beta.6

## 2.4.0-beta.5

## 2.4.0-beta.4

## 2.4.0-beta.3

## 2.4.0-beta.2

## 2.3.0-beta.10

## 2.3.0-beta.9

## 2.3.0-beta.8

## 2.3.0-beta.7

### Minor Changes

- f8db93d: improve media upload (beta)

## 2.3.0-beta.6

## 2.3.0-beta.5

## 2.3.0-beta.4

## 2.3.0-beta.3

## 2.3.0-beta.2

### Minor Changes

- 595a81c: Remove dangling comma in root render function

## 2.2.0

### Patch Changes

- 322c5bc: Simulated release
- 1444362: Read environment variables from index.html meta tags
- d4c962c: Fix typos for widgets libraries
- fa02507: Use options overload when initializing client in create-app templates and standardize formatting
- 43283db: Use client.ts
- 889e84b: Release
- b2e8fc5: Set @osdk/create version to non-beta
- 317b555: Release

## 2.2.0-beta.23

## 2.2.0-beta.22

## 2.2.0-beta.21

### Minor Changes

- 317b555: Release

## 2.2.0-beta.20

### Minor Changes

- d4c962c: Fix typos for widgets libraries
- 889e84b: Release

## 2.2.0-beta.19

## 2.2.0-beta.18

## 2.2.0-beta.17

## 2.2.0-beta.16

### Minor Changes

- b2e8fc5: Set @osdk/create version to non-beta

## 2.2.0-beta.15

### Minor Changes

- 1444362: Read environment variables from index.html meta tags

## 2.2.0-beta.14

## 2.2.0-beta.13

### Minor Changes

- 43283db: Use client.ts

## 2.2.0-beta.12

## 2.2.0-beta.11

## 2.2.0-beta.10

### Minor Changes

- fa02507: Use options overload when initializing client in create-app templates and standardize formatting

## 2.2.0-beta.9

## 2.2.0-beta.8

## 2.2.0-beta.7

## 2.2.0-beta.6

## 2.2.0-beta.5

## 2.2.0-beta.4

## 2.2.0-beta.3

## 2.2.0-beta.2

## 2.1.0

### Minor Changes

- 62a3d1f: Use fixed versions for create-app client and oauth deps
- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.
- f0b519d: Upgrade to vitest 3 and vite 6
- 35efba7: Upgraded to eslint 9
- 04e69b4: Remove warning about import paths
- 51b270d: Support 2.0 syntax in Next and Vue templates
- f99c04d: fix ts2.0 template so it doesn't break on lint task
- 6671a39: Upgrade execa where used
- 425dda2: Fixes create-app template for beta versions
- 1f7e0a1: "Fixes dependency on OSDK"
- bab844f: Update vitest to 2.1.2
- f99c04d: update dev dependencies
- bab844f: Upgrade vite to 5.4.8
- 0e1a2e3: Add the scopes option to OSDK CLI and update all example generators to include the scopes if provided, else, hide the scopes to avoid confusion

## 2.1.0-beta.31

## 2.1.0-beta.30

## 2.1.0-beta.29

## 2.1.0-beta.28

## 2.1.0-beta.27

## 2.1.0-beta.26

## 2.1.0-beta.25

## 2.1.0-beta.24

## 2.1.0-beta.23

### Minor Changes

- f0b519d: Upgrade to vitest 3 and vite 6

## 2.1.0-beta.22

## 2.1.0-beta.21

## 2.1.0-beta.20

## 2.1.0-beta.19

### Minor Changes

- 6671a39: Upgrade execa where used

## 2.1.0-beta.18

### Minor Changes

- 425dda2: Fixes create-app template for beta versions

## 2.1.0-beta.17

### Minor Changes

- 1f7e0a1: "Fixes dependency on OSDK"

## 2.1.0-beta.16

## 2.1.0-beta.15

## 2.1.0-beta.14

## 2.1.0-beta.13

## 2.1.0-beta.12

## 2.1.0-beta.11

## 2.1.0-beta.10

## 2.1.0-beta.9

## 2.1.0-beta.8

### Minor Changes

- 0e1a2e3: Add the scopes option to OSDK CLI and update all example generators to include the scopes if provided, else, hide the scopes to avoid confusion

## 2.1.0-beta.7

## 2.1.0-beta.6

### Minor Changes

- 25fd9f0: Updating package.json to have better entry points to support react native bundlers.

## 2.1.0-beta.5

### Minor Changes

- 62a3d1f: Use fixed versions for create-app client and oauth deps
- 35efba7: Upgraded to eslint 9
- 04e69b4: Remove warning about import paths

## 0.20.0-beta.3

### Minor Changes

- 51b270d: Support 2.0 syntax in Next and Vue templates

## 0.20.0-beta.2

## 0.20.0-beta.1

### Minor Changes

- bab844f: Update vitest to 2.1.2
- bab844f: Upgrade vite to 5.4.8

## 0.20.0-beta.0

### Minor Changes

- f99c04d: fix ts2.0 template so it doesn't break on lint task
- f99c04d: update dev dependencies

## 0.19.0

### Minor Changes

- 5d98af2: fix ontologyRid in react beta template
- 5d98af2: Add dev dependency
- 5d98af2: Add env variable checks to react beta template
- a0330ef: create TS 2.0 template, update the create app to use it when needed and the generate example to generate it
- 5d98af2: fix import client from beta
- d4d6605: Audited and cleaned up deps
- 646081b: fix latest to "workspace:\*" on examples

## 0.19.0-beta.7

## 0.19.0-beta.6

### Minor Changes

- d4d6605: Audited and cleaned up deps

## 0.19.0-beta.5

### Minor Changes

- 5d98af2: fix import client from beta

## 0.19.0-beta.4

### Minor Changes

- 646081b: fix latest to "workspace:\*" on examples

## 0.19.0-beta.3

### Minor Changes

- 5d98af2: Add dev dependency

## 0.19.0-beta.2

### Minor Changes

- 5d98af2: fix ontologyRid in react beta template
- 5d98af2: Add env variable checks to react beta template
- a0330ef: create TS 2.0 template, update the create app to use it when needed and the generate example to generate it

## 0.19.0-beta.0

## 0.18.0

## 0.18.0-beta.0

## 0.17.0
