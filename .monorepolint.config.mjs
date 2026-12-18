/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// @ts-check

import * as child_process from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { archetypes, ifTrue } from "@monorepolint/archetypes";
import {
  alphabeticalDependencies,
  alphabeticalScripts,
  createRuleFactory,
  fileContents,
  packageEntry,
  packageOrder,
  packageScript,
  requireDependency,
  standardTsconfig,
} from "@monorepolint/rules";
import * as semver from "semver";

const rootPackageJson = JSON.parse(
  await fs.readFile(
    path.join(path.dirname(fileURLToPath(import.meta.url)), "package.json"),
    "utf-8",
  ),
);

const LATEST_TYPESCRIPT_DEP = "~5.5.4";

// Shipped to new apps through the template packages' devDependencies.
const TEMPLATE_TYPESCRIPT_DEP = "~7.0.2";

// vue-tsc and Expo CLI need the TypeScript JS API, which TypeScript 7 doesn't ship.
const TEMPLATE_TYPESCRIPT_6_DEP = "~6.0.3";

const DELETE_SCRIPT_ENTRY = { options: [undefined], fixValue: undefined };

const OUTPUT_NORMAL =
  /** @type {const} */ ({ browser: "normal", cjs: "bundle", esm: "normal" });

const OUTPUT_BUNDLE_ALL =
  /** @type {const} */ ({ browser: "bundle", cjs: "bundle", esm: "bundle" });

const OUTPUT_ESM_ONLY =
  /** @type {const} */ ({ browser: undefined, cjs: undefined, esm: "normal" });

/** @type {OsdkPackageOptions}  */
const LIBRARY_RULES = {
  tsVersion: LATEST_TYPESCRIPT_DEP,
  repositoryUrl: "https://github.com/palantir/osdk-ts.git",
  output: OUTPUT_NORMAL,
  private: false,
  aliasConsola: false,
};

/** @type {OsdkPackageOptions}  */
const INTERNAL_LIBRARY_RULES = {
  ...LIBRARY_RULES,
  output: OUTPUT_ESM_ONLY,
  skipAttw: true,
  private: true,
};

const archetypeRules = archetypes(standardPackageRules, {
  unmatched: "error",
})
  .addArchetype("clientPackage", ["@osdk/client"], {
    ...LIBRARY_RULES,
    checkApi: true,
    typecheckProject: "tsconfig.typecheck.json",
    // Migrated to the oxc toolchain (oxlint + oxfmt). Carries a nested oxlint
    // config (oxcConfig) holding behavior-preserving carve-outs for the
    // error-level Ultracite rules this hand-written package first surfaces.
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  .addArchetype(
    "tests and benchmarks",
    ["@osdk/tests.*", "@osdk/benchmarks.*"],
    {
      ...LIBRARY_RULES,
      minimalChangesOnly: true,
      private: true,
    },
  )
  .addArchetype(
    "minimal packages",
    [
      // @osdk/e2e.generated.1.1.x migrated to the oxc toolchain (it joins "oxc
      // migrated minimal packages" below).
      "@osdk/examples.*",
      "@osdk/monorepo.*",
    ],
    {
      ...LIBRARY_RULES,
      minimalChangesOnly: true,
      private: true,
    },
  )
  .addArchetype(
    "standardLibraries",
    [
      // The generator packages stay on ESLint (generators are excluded from the oxc
      // migration). The vite-plugin-* packages migrated to the oxc toolchain (they
      // join "oxc migrated libraries with carve-outs" below).
      "@osdk/generator-converters",
      "@osdk/generator-converters.ontologyir",
      "@osdk/generator-converters.preview",
      "@osdk/generator-utils",
      "@osdk/generator",
    ],
    {
      ...LIBRARY_RULES,
    },
  )
  .addArchetype(
    "consumerCliPackages",
    [
      // @osdk/cli, @osdk/create-app, and @osdk/create-widget migrated to the oxc
      // toolchain (see "oxc migrated consumer clis" below); @osdk/foundry-sdk-generator
      // is a generator package and stays on ESLint.
      "@osdk/foundry-sdk-generator",
    ],
    {
      ...LIBRARY_RULES,
      output: {
        browser: undefined,
        cjs: undefined,
        esm: "bundle",
      },
      fixedDepsOnly: true,
    },
  )
  .addArchetype("consumerCliWithSite", ["@osdk/ontology-explorer"], {
    ...LIBRARY_RULES,
    output: {
      browser: undefined,
      cjs: undefined,
      esm: "bundle",
    },
    fixedDepsOnly: true,
    extraPublishFiles: ["build/site"],
    // Migrated to the oxc toolchain; carries a nested oxlint config for the
    // error-level Ultracite rules its source first surfaces.
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  .addArchetype(
    "internal clis",
    [
      // @osdk/create-app.template-packager, @osdk/tool.*, and @osdk/version-updater
      // migrated to the oxc toolchain (see "oxc migrated internal clis" below); the
      // *-generator packages stay on ESLint (generators are excluded from the oxc
      // migration).
      "@osdk/example-generator",
      "@osdk/typescript-docs-example-generator",
      "@osdk/osdk-docs-context-generator",
    ],
    {
      ...INTERNAL_LIBRARY_RULES,
      skipTypes: true,
    },
  )
  // Internal libraries / templates migrated to the oxc toolchain. Split by whether
  // the package's source first surfaces error-level Ultracite rules the prior
  // ESLint config did not enforce: those that do carry a nested oxlint config
  // (oxcConfig) turning them off; those that do not lint against the root config.
  .addArchetype(
    "oxc migrated internal libraries / templates with carve-outs",
    ["@osdk/cli.*", "@osdk/shared.test", "@osdk/shared.test.intellisense"],
    {
      ...INTERNAL_LIBRARY_RULES,
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  .addArchetype(
    "oxc migrated internal libraries",
    ["@osdk/client.test.ontology"],
    {
      ...INTERNAL_LIBRARY_RULES,
      oxc: true,
    },
  )
  .addArchetype(
    "oxc migrated templates",
    [
      // These are the create-app / create-widget template *packages* (their own
      // 1-file src). The shipped scaffolding under each package's templates/ dir is
      // ignored by oxlint + oxfmt and migrates separately. Their devDependencies
      // ship to new apps, so they carry the templates' TypeScript version.
      "@osdk/create-app.react.beta.common",
      "@osdk/create-app.template.react",
      "@osdk/create-app.template.react-public.beta",
      "@osdk/create-app.template.react.beta",
      "@osdk/create-app.template.tutorial-todo-aip-app",
      "@osdk/create-app.template.tutorial-todo-aip-app.beta",
      "@osdk/create-app.template.tutorial-todo-app",
      "@osdk/create-app.template.tutorial-todo-app.beta",
      "@osdk/create-app.template.typescript-library.beta",
      "@osdk/create-widget.template.*",
    ],
    {
      ...INTERNAL_LIBRARY_RULES,
      tsVersion: TEMPLATE_TYPESCRIPT_DEP,
      oxc: true,
    },
  )
  .addArchetype(
    "oxc migrated templates on typescript 6",
    [
      "@osdk/create-app.template.expo.v2",
      "@osdk/create-app.template.vue",
      "@osdk/create-app.template.vue.v2",
    ],
    {
      ...INTERNAL_LIBRARY_RULES,
      tsVersion: TEMPLATE_TYPESCRIPT_6_DEP,
      oxc: true,
    },
  )
  // Consumer CLIs migrated to the oxc toolchain (from consumerCliPackages; same
  // esm-bundle output + fixedDepsOnly options). Each surfaces error-level Ultracite
  // rules the prior ESLint config did not enforce, so each carries a nested config.
  .addArchetype(
    "oxc migrated consumer clis",
    ["@osdk/cli", "@osdk/create-app", "@osdk/create-widget"],
    {
      ...LIBRARY_RULES,
      output: {
        browser: undefined,
        cjs: undefined,
        esm: "bundle",
      },
      fixedDepsOnly: true,
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  // Internal CLIs migrated to the oxc toolchain (from internal clis; same
  // INTERNAL_LIBRARY_RULES + skipTypes options). Each surfaces error-level Ultracite
  // rules the prior ESLint config did not enforce, so each carries a nested config.
  .addArchetype(
    "oxc migrated internal clis",
    [
      "@osdk/create-app.template-packager",
      "@osdk/tool.*",
      "@osdk/version-updater",
    ],
    {
      ...INTERNAL_LIBRARY_RULES,
      skipTypes: true,
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  // Packages migrated to the oxc toolchain (oxlint + oxfmt). As more packages
  // are migrated, add them here (taking care not to capture generated
  // namespace-prefix children via monorepolint's archetype matching).
  //
  // TODO: these "oxc migrated ..." archetypes are transitional. Once every
  // package is on the oxc toolchain (the final flip in #3031), oxc becomes the
  // default and the "migrated" distinction disappears — collapse these back into
  // the base library archetypes and drop the `oxc: true` / `oxcConfig` plumbing.
  .addArchetype(
    "oxc migrated libraries",
    [
      "@osdk/language-models",
      "@osdk/react-sdk-docs",
      "@osdk/shared.client.impl",
      "@osdk/shared.net.errors",
      "@osdk/shared.net.fetch",
      "@osdk/shared.net",
      "@osdk/typescript-sdk-docs",
      "@osdk/widget.api",
      "@osdk/widget.client",
    ],
    {
      ...LIBRARY_RULES,
      oxc: true,
    },
  )
  // Same as "oxc migrated libraries" but with a nested oxlint config (oxcConfig)
  // holding behavior-preserving carve-outs. The maker family is hand-written and
  // first surfaces a set of error-level Ultracite rules the prior ESLint config
  // did not enforce; each package's oxlint.config.ts `extends` the root and turns
  // them off so the migration is a reformat, not a rewrite.
  .addArchetype(
    "oxc migrated libraries with carve-outs",
    [
      "@osdk/aliases",
      "@osdk/maker",
      "@osdk/maker-experimental",
      "@osdk/maker-import",
      "@osdk/aip-core",
      "@osdk/foundry-config-json",
      "@osdk/seed-compiler",
      "@osdk/seed-helpers",
      "@osdk/oauth",
      "@osdk/faux",
      "@osdk/osdk-docs-context",
      // vite-plugin-* packages (migrated from standardLibraries): plain
      // LIBRARY_RULES like the standard libraries, each surfacing error-level rules
      // the prior ESLint config did not enforce, so each carries a nested config.
      "@osdk/vite-plugin-oac",
      "@osdk/vite-plugin-superrepo",
      "@osdk/vite-plugin-status-reporter",
      "@osdk/vite-plugin-code-workspace-preview",
      "@osdk/vite-plugin-branch",
    ],
    {
      ...LIBRARY_RULES,
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  // Same as "oxc migrated libraries with carve-outs" but additionally carries
  // checkApi (API Extractor reports). These are the core published API-surface
  // packages (@osdk/api is the core SDK type surface) that previously lived in
  // the checkApiPackages archetype before being migrated to the oxc toolchain.
  // Each first surfaces error-level Ultracite rules the prior ESLint config did
  // not enforce, so each carries a nested oxlint config (oxcConfig) turning them
  // off to keep the migration a reformat, not a rewrite.
  .addArchetype(
    "oxc migrated libraries with check-api",
    [
      "@osdk/api",
      "@osdk/functions",
      "@osdk/agents",
      "@osdk/unit-testing",
      "@osdk/workshop-embed",
    ],
    {
      ...LIBRARY_RULES,
      oxc: true,
      checkApi: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  .addArchetype(
    "oxc migrated libraries with check-api and a postinstall script",
    ["@osdk/integration-testing"],
    {
      ...LIBRARY_RULES,
      oxc: true,
      checkApi: true,
      oxcConfig: "./oxlint.config.ts",
      extraPublishFiles: ["bin/postinstall.mjs"],
    },
  )
  // React packages migrated to the oxc toolchain. Same as "oxc migrated
  // libraries" but with `react: true` (happy-dom vitest env + react tsconfig).
  // @osdk/widget.client-react is the first React package on oxc, validating
  // the Ultracite React preset for the rest of the repo.
  .addArchetype("oxc migrated react libraries", ["@osdk/widget.client-react"], {
    ...LIBRARY_RULES,
    react: true,
    oxc: true,
  })
  // React packages with CSS exports migrated to the oxc toolchain. Same as
  // "oxc migrated react libraries" but additionally carries the cssExport,
  // extraPublishFiles, and setupFiles options. @osdk/cbac-components is the
  // first React package with CSS exports on oxc, validating the cssExport
  // archetype path ahead of @osdk/react-components.
  .addArchetype(
    "oxc migrated react libraries with css",
    ["@osdk/cbac-components"],
    {
      ...LIBRARY_RULES,
      react: true,
      oxc: true,
      cssExport: ["styles.css"],
      extraPublishFiles: ["AGENTS.md", "docs"],
      setupFiles: ["./src/test/setupPolyfills.ts"],
    },
  )
  // React package with bundled docs migrated to the oxc toolchain. Same as
  // "oxc migrated react libraries" but additionally carries the extraPublishFiles
  // and customTsconfigExcludes options. @osdk/react is the React family's core
  // hooks package.
  .addArchetype("oxc migrated react libraries with docs", ["@osdk/react"], {
    ...LIBRARY_RULES,
    react: true,
    oxc: true,
    extraPublishFiles: ["AGENTS.md", "docs", "experimental"],
    customTsconfigExcludes: ["./src/intellisense.test.helpers/**"],
  })
  // ESM-only React package with CSS exports migrated to the oxc toolchain. Same
  // as "oxc migrated react libraries with css" but ESM-only output and without
  // the extra publish/setup files. @osdk/react-devtools.
  .addArchetype(
    "oxc migrated esm react libraries with css",
    ["@osdk/react-devtools"],
    {
      ...LIBRARY_RULES,
      react: true,
      oxc: true,
      output: OUTPUT_ESM_ONLY,
      cssExport: ["styles.css"],
    },
  )
  // Private, minimal-change packages migrated to the oxc toolchain. Mirrors the
  // "minimal packages" archetype (minimalChangesOnly + private) but on oxc.
  // @osdk/react-components-storybook is the storybook for
  // @osdk/react-components; its lint scripts are not monorepolint-managed (see
  // minimalPackageRules), so they are set directly in its package.json.
  .addArchetype(
    "oxc migrated minimal packages",
    [
      "@osdk/react-components-storybook",
      // e2e.generated.1.1.x (migrated from "minimal packages"): a generated SDK
      // fixture; its one hand-written index surfaces no error-level rules, so it
      // lints against the root config (its scripts are hand-set, see below).
      "@osdk/e2e.generated.1.1.x",
    ],
    {
      ...LIBRARY_RULES,
      minimalChangesOnly: true,
      private: true,
      oxc: true,
    },
  )
  // Force-bundle libraries migrated to the oxc toolchain. Same as "oxc migrated
  // libraries" but carry OUTPUT_BUNDLE_ALL (bundled cjs/esm/browser), which is
  // what the former forceBundle archetype provided (now removed; both its members
  // live here). @osdk/client.unstable and @osdk/client.unstable.tpsa are both
  // almost entirely conjure-generated code under src/generated; this repo treats
  // that as first-class checked-in source (ESLint + dprint processed it before
  // the migration), so each carries a nested oxlint config (oxcConfig) that
  // re-includes the generated tree and turns off the few error-level rules it
  // surfaces, keeping the migration behavior-preserving. The generated tree is
  // also oxfmt-formatted via the root oxfmt.config.ts (which no longer ignores
  // `**/generated`).
  .addArchetype(
    "oxc migrated force-bundle libraries with carve-outs",
    ["@osdk/client.unstable", "@osdk/client.unstable.tpsa"],
    {
      ...LIBRARY_RULES,
      output: OUTPUT_BUNDLE_ALL,
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  .addArchetype(
    "internal libraries / templates with modern tooling ES2023",
    ["@osdk/typescript-sdk-docs-examples"],
    {
      ...INTERNAL_LIBRARY_RULES,
      extraTsConfigCompilerOptions: {
        lib: ["ES2023", "DOM", "ESNEXT.Array"],
      },
      // Migrated to the oxc toolchain (oxlint + oxfmt). Its `codegen` step
      // reformats freshly-generated documentation examples via `pnpm run format`
      // (now oxfmt), and oxfmt can't run on Node < 20.19/22.18. This is safe on
      // CI: the test-matrix leg is the only step that runs on the older Node
      // versions (every other job runs on Node 24), and on those legs codegen is
      // restored from the Node-24 build cache rather than re-executed (see #3783),
      // so its oxfmt format step never runs there.
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  .addArchetype("publishedSandboxes", ["@osdk/e2e.sandbox.catchall"], {
    ...INTERNAL_LIBRARY_RULES,
    skipTypes: true,
    private: false,
    extraFiles: ["src/"],
    skipBuildInFiles: true,
    // Migrated to the oxc toolchain; carries a nested oxlint config for the
    // error-level Ultracite rules its source first surfaces.
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  .addArchetype("publishedGeneratedSdks", ["@osdk/e2e.generated.catchall"], {
    ...LIBRARY_RULES,
    skipAttw: true,
    extraExports: {
      "./experimental/ontology-metadata": {
        import: {
          types:
            "./build/types/generatedNoCheck/experimental/ontology-metadata.d.mts",
          default:
            "./build/esm/generatedNoCheck/experimental/ontology-metadata.json",
        },
        require: {
          types:
            "./build/types/generatedNoCheck/experimental/ontology-metadata.d.cts",
          default:
            "./build/esm/generatedNoCheck/experimental/ontology-metadata.json",
        },
      },
    },
    // Migrated to the oxc toolchain; carries a nested oxlint config (its
    // src/index.ts barrel re-exports the generated ontology, tripping
    // oxc/no-barrel-file once the module graph is resolvable).
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  .addArchetype(
    "currentlyGeneratedSdks",
    ["@osdk/e2e.generated.api-namespace.*"],
    {
      ...LIBRARY_RULES,
      skipAttw: true,
      private: true,
      // Migrated to the oxc toolchain; carries a nested oxlint config (one member's
      // hand-written index surfaces an error-level rule the prior ESLint did not
      // enforce).
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  .addArchetype(
    "viteSandboxes",
    [
      "@osdk/e2e.sandbox.officeassignment",
      "@osdk/e2e.sandbox.officenetwork",
      "@osdk/e2e.sandbox.todowidget",
      "@osdk/e2e.sandbox.todoapp",
      "@osdk/e2e.sandbox.peopleapp",
      "@osdk/e2e.sandbox.oauth.public.react-router",
    ],
    {
      ...INTERNAL_LIBRARY_RULES,
      skipTypes: true,
      react: true,
      extraTsConfigCompilerOptions: {
        isolatedDeclarations: false,
      },
      // Migrated to the oxc toolchain; each carries a nested oxlint config for the
      // error-level Ultracite rules its source first surfaces (including the
      // license-header carve-out the prior ESLint config applied to e2e.sandbox.*).
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
    },
  )
  .addArchetype("viteReactAppsWithScss", ["@osdk/ontology-explorer-app"], {
    ...INTERNAL_LIBRARY_RULES,
    skipTypes: true,
    react: true,
    extraTsConfigCompilerOptions: {
      isolatedDeclarations: false,
      plugins: [{ name: "typescript-plugin-css-modules" }],
      rootDirs: ["./src", "./build/scss-types"],
      allowArbitraryExtensions: true,
    },
    // Migrated to the oxc toolchain; carries a nested oxlint config for the
    // error-level Ultracite rules its source first surfaces. Its .scss/.css are
    // left to their authors (oxfmt ignores them).
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  .addArchetype("nodeSandboxes", ["@osdk/e2e.sandbox.oauth"], {
    ...INTERNAL_LIBRARY_RULES,
    skipTypes: true,
    // Migrated to the oxc toolchain; surfaces no error-level rules, so it lints
    // against the root config.
    oxc: true,
  })
  .addArchetype("e2eTests", ["@osdk/e2e.test.foundry-sdk-generator"], {
    ...INTERNAL_LIBRARY_RULES,
    output: OUTPUT_NORMAL,
    skipTypes: true,
    // Migrated to the oxc toolchain; carries a nested oxlint config for the
    // error-level Ultracite rules its source first surfaces.
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  .addArchetype("siteVitePlugin", ["@osdk/vite-plugin-site"], {
    ...LIBRARY_RULES,
    output: OUTPUT_ESM_ONLY,
    oxc: true,
  })
  .addArchetype("vitePlugin", ["@osdk/widget.vite-plugin"], {
    ...LIBRARY_RULES,
    react: true,
    output: OUTPUT_ESM_ONLY,
    extraPublishFiles: ["build/site"],
    // Migrated to the oxc toolchain (deferred from the widget batch for churn);
    // carries a nested oxlint config for the error-level Ultracite rules its
    // source first surfaces.
    oxc: true,
    oxcConfig: "./oxlint.config.ts",
  })
  // The 221-tsx component-library giant migrated to the oxc toolchain. Same
  // options as the former "reactComponentsLibrary" archetype (react + cssExport
  // + extraPublishFiles + the full experimental/* attw exclude list + the test
  // setup/env/pool) plus `oxc: true`. Its package-specific carve-outs live in a
  // nested oxlint config (packages/react-components/oxlint.config.ts, which
  // `extends` the root), so `oxcConfig` points lint/fix-lint at that file rather
  // than the root config.
  .addArchetype(
    "oxc migrated react components library",
    ["@osdk/react-components"],
    {
      ...LIBRARY_RULES,
      react: true,
      oxc: true,
      oxcConfig: "./oxlint.config.ts",
      cssExport: ["styles.css"],
      extraPublishFiles: ["AGENTS.md", "docs"],
      attwExcludeEntrypoints: [
        "./experimental/action-form",
        "./experimental/aip-agent-chat",
        "./experimental/cbac-picker",
        "./experimental/document-viewer",
        "./experimental/email-viewer",
        "./experimental/filter-list",
        "./experimental/image-viewer",
        "./experimental/markdown-renderer",
        "./experimental/object-edit-history",
        "./experimental/object-table",
        "./experimental/pdf-viewer",
        "./experimental/spreadsheet-viewer",
        "./experimental/theme",
        "./experimental/tiff-renderer",
        "./experimental/video-viewer",
        "./experimental/workshop-module",
        "./experimental/xml-viewer",
      ],
      setupFiles: ["./src/test/setupPolyfills.ts"],
      vitestEnv: {
        TZ: "UTC",
        LANG: "en_US.UTF-8",
      },
      vitestPool: "threads",
    },
  )
  .addArchetype("docs", ["@osdk/docs"], {
    ...LIBRARY_RULES,
    minimalChangesOnly: true,
    private: true,
  });

/**
 * We don't want to allow `workspace:^` in our regular dependencies because our current release
 * branch strategy only allows for patch changes in the release branch and minors elsewhere.
 *
 * If we were to allow `workspace:^`, then the follow scenario causes issues:
 *   - Suppose we have a Foo and a Bar package and Bar depends on Foo.
 *   - at T0 we cut a release/1.1.x branch and ship Foo@1.1.0, Bar@1.1.0
 *   - at T1 we cut a release 1.2.x branch and ship Foo@1.2.0
 *
 * If we have `workspace:^` in our deps, a user that already has `Bar@1.1.0` in their package.json
 * could update their dependencies without updating Bar (say via pnpm update) and Bar's dependency
 * on Foo @ `^1.1.0` would be satisfied by the shipped `Foo@1.2.0`.
 *
 * Using `workspace:~` prevents this as `~` can only resolve patch changes.
 *
 * However, peerDependencies are the exception: they MUST use `workspace:^`. With `workspace:~`,
 * a minor bump in a peer dep (e.g. @osdk/api 2.8.0 -> 2.9.0) falls outside the tilde range
 * (`~2.8.0`), so changesets treats it as a breaking change and forces a major bump on the
 * consuming package. Using `workspace:^` keeps minor bumps in range (`^2.8.0` accepts `2.9.0`).
 * Additionally, this is how most of our public packages with peer dependencies are treated. They
 * should be compatible with any higher version of the dependency, and anything else would be a break
 * for users.
 * See: https://github.com/palantir/osdk-ts/pull/3020
 */
const disallowWorkspaceCaret = createRuleFactory({
  name: "disallowWorkspaceCaret",
  check: async (context) => {
    const packageJson = context.getPackageJson();
    const packageJsonPath = context.getPackageJsonPath();

    for (const d of ["dependencies", "devDependencies", "peerDependencies"]) {
      const deps = packageJson[d] ?? {};

      for (const [dep, version] of Object.entries(deps)) {
        if (dep === "@osdk/shared.client2") {
          const expected = "^1.0.0";
          if (version !== expected) {
            const message = `${dep} may only have '${expected}'`;
            context.addError({
              message,
              longMessage: message,
              file: context.getPackageJsonPath(),
              fixer: () => {
                // always refetch in fixer since another fixer may have already changed the file
                const packageJson = context.getPackageJson();
                if (packageJson[d]) {
                  packageJson[d] = {
                    ...packageJson[d],
                    [dep]: expected,
                  };

                  context.host.writeJson(
                    context.getPackageJsonPath(),
                    packageJson,
                  );
                }
              },
            });
          }
        } else if (d === "peerDependencies" && version === "workspace:~") {
          const message =
            `'workspace:~' not allowed in peerDependencies (${d}['${dep}']).`;
          context.addError({
            message,
            longMessage:
              `${message} Use 'workspace:^' for peerDependencies to avoid major bumps when peer deps receive minor version changes.`,
            file: context.getPackageJsonPath(),
            fixer: () => {
              const packageJson = context.getPackageJson();
              if (packageJson[d]?.[dep] === "workspace:~") {
                packageJson[d] = {
                  ...packageJson[d],
                  [dep]: "workspace:^",
                };

                context.host.writeJson(
                  context.getPackageJsonPath(),
                  packageJson,
                );
              }
            },
          });
        } else if (version === "workspace:^" && d !== "peerDependencies") {
          if (
            dep === "@osdk/shared.client2"
            // Since this package is only being used internally, it's fine to keep this relaxed to ^ so it can use newer client versions without bumping everything
            || (packageJson.name === "@osdk/functions"
              && dep === "@osdk/client")
          ) {
            continue;
          }
          const message = `'workspace:^' not allowed (${d}['${dep}']).`;
          context.addError({
            message,
            longMessage: `${message} Did you mean 'workspace:~'?`,
            file: context.getPackageJsonPath(),
            fixer: () => {
              // always refetch in fixer since another fixer may have already changed the file
              const packageJson = context.getPackageJson();
              if (packageJson[d]?.[dep] === "workspace:^") {
                packageJson[d] = {
                  ...packageJson[d],
                  [dep]: "workspace:~",
                };

                context.host.writeJson(
                  context.getPackageJsonPath(),
                  packageJson,
                );
              }
            },
          });
        }
      }
    }
  },
  validateOptions: () => {}, // no options right now
});

// We hit that fun fun bug where foundry-sdk-generator ended up getting packaged with a newer version
// of typescript which broke code formatting. This rule is to make sure we don't experience that again.
// (note devDeps are only happening at buildtime so they should be fine)
const fixedDepsOnly = createRuleFactory({
  name: "fixedDepsOnly",
  check: async (context) => {
    const packageJson = context.getPackageJson();

    for (const d of ["dependencies", "peerDependencies"]) {
      const deps = packageJson[d] ?? {};

      for (const [dep, version] of Object.entries(deps)) {
        if (version === "workspace:*") continue;
        if (version === "catalog:foundry-platform-typescript") continue;
        if (version[0] >= "0" && version[0] <= "9") continue;
        if (dep === "typescript" && version[0] === "~") continue;
        if (dep === "rollup" && version[0] === "^") continue; // we want rollup CVE fixes

        const message =
          `May only have fixed dependencies (found ${d}['${dep}'] == '${version}').`;
        context.addError({
          message,
          longMessage: message,
          file: context.getPackageJsonPath(),
        });
      }
    }
  },
  validateOptions: () => {}, // no options right now
});

/**
 * @type {import("@monorepolint/rules").RuleFactoryFn<{entries: string[]}>}
 */
const noPackageEntry = createRuleFactory({
  name: "noPackageEntry",
  check: async (context, options) => {
    const packageJson = context.getPackageJson();
    for (const entry of options.entries) {
      if (packageJson[entry]) {
        context.addError({
          message: `${entry} field is not allowed`,
          longMessage: `${entry} field is not allowed`,
          file: context.getPackageJsonPath(),
        });
      }
    }
  },
  validateOptions: (options) => {
    return (
      typeof options === "object"
      && "entries" in options
      && Array.isArray(options.entries)
    );
  },
});

/**
 * @param {string} dirPath
 */
async function dirExists(dirPath) {
  try {
    const stat = await fs.stat(dirPath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

/**
 * @type {import("@monorepolint/rules").RuleFactoryFn< {
 *   browser?: boolean,
 *   cjs?: boolean,
 *   cssExports?: string[],
 *   extraExports?: Record<string, unknown>
 * }>}
 */
const ourExportsConvention = createRuleFactory({
  name: "ourExportsConvention",

  check: async (context, options) => {
    context.getPackageJson();
    context.packageDir;

    // FIXME: use context.host once mrl learns to read dirs
    const publicPath = path.join(context.packageDir, "src", "public");

    const expectedExports = {
      exports: {
        ".": {
          browser: options.browser ? "./build/browser/index.js" : undefined,
          import: {
            // we generate the types for this in a separate task
            // than transpile so they end up in different places
            types: "./build/types/index.d.ts",
            default: "./build/esm/index.js",
          },

          // for cjs, we generate the types next to the transpiled code
          // so we don't need to separate anything out. TSC infers properly
          require: options.cjs ? "./build/cjs/index.cjs" : undefined,
          default: `./build/${options.browser ? "browser" : "esm"}/index.js`,
        },
      },
    };

    function makeExport(fileName) {
      return {
        ...(options.browser
          ? { browser: `./build/browser/public/${fileName}.js` }
          : {}),

        import: {
          types: `./build/types/public/${fileName}.d.ts`,
          default: `./build/esm/public/${fileName}.js`,
        },
        ...(options.cjs
          ? { require: `./build/cjs/public/${fileName}.cjs` }
          : {}),

        default: `./build/${
          options.browser ? "browser" : "esm"
        }/public/${fileName}.js`,
      };
    }

    if (await dirExists(publicPath)) {
      for (
        const q of await fs.readdir(publicPath, {
          withFileTypes: true,
          encoding: "utf-8",
          recursive: true,
        })
      ) {
        if (!q.isFile()) continue;
        if (!q.name.endsWith(".ts")) continue;

        const fullPath = path.join(q.parentPath, q.name);
        const rel = path.relative(publicPath, fullPath);
        const b = rel.replace(/\.ts$/, "");
        expectedExports.exports[`./${b}`] = makeExport(b);
      }
    }

    // add CSS exports if any (must come before the wildcard)
    const cssDir = options.browser ? "build/browser" : "build/esm";
    for (const cssFile of options.cssExports ?? []) {
      expectedExports.exports[`./${cssFile}`] = `./${cssDir}/${cssFile}`;
    }

    // escape hatch for subpaths this convention can't derive from src/public,
    // e.g. generated data assets. also must come before the wildcard.
    for (
      const [subpath, target] of Object.entries(
        options.extraExports ?? {},
      )
    ) {
      expectedExports.exports[subpath] = target;
    }

    // include the fallback for the * for now, as it will make development easier
    // must come last or it will override the others
    expectedExports.exports["./*"] = makeExport("*");

    await packageEntry({
      options: {
        entries: {
          exports: expectedExports.exports,
        },
      },
    }).check(context);
  },
  validateOptions: () => {},
});

const allLocalDepsMustNotBePrivate = createRuleFactory({
  name: "allLocalDepsMustNotBePrivate",
  check: async (context) => {
    const packageJson = context.getPackageJson();
    const deps = packageJson.dependencies ?? {};

    const nameToDir = await context.getWorkspaceContext().getPackageNameToDir();

    for (const [dep, version] of Object.entries(deps)) {
      if (nameToDir.has(dep)) {
        const packageDir = nameToDir.get(dep);
        /** @type any */
        const theirPackageJson = context.host.readJson(
          path.join(packageDir, "package.json"),
        );

        if (theirPackageJson.private) {
          const message =
            `${dep} is private and cannot be used as a regular dependency for this package`;
          context.addError({
            message,
            longMessage: message,
            file: context.getPackageJsonPath(),
          });
        }
      }
    }
  },
  validateOptions: () => {}, // no options right now
});

const setWorkspaceDepRangeForPrereleases = createRuleFactory({
  name: "setWorkspaceDepRangeForPrereleases",
  check: async (context) => {
    const packageJson = context.getPackageJson();
    const packageJsonPath = context.getPackageJsonPath();

    if (packageJson.name !== "@osdk/client") return;

    if (!packageJson.version) {
      context.addError({
        message: "package.json is missing a version field",
        file: packageJsonPath,
      });
      return;
    }
    const packageJsonVersion = String(packageJson.version) ?? "";

    const isPrerelease = !!semver.prerelease(packageJsonVersion);

    const depField = "dependencies";
    const depName = "@osdk/api";

    if (depName in packageJson.dependencies) {
      const current = packageJson.dependencies[depName];
      const expected = isPrerelease ? "workspace:*" : "workspace:~";
      if (current !== expected) {
        context.addError({
          message: `@osdk/client is ${
            isPrerelease ? "a prerelease" : "stable"
          }, so its dependency on @osdk/api should be '${expected}', found '${current}'`,
          longMessage:
            `Set dependencies['${depName}'] to '${expected}' in @osdk/client (currently version ${packageJson.version})`,
          file: packageJsonPath,
          fixer: () => {
            const updated = context.getPackageJson();
            if (updated[depField]?.[depName] === current) {
              updated[depField][depName] = expected;
              context.host.writeJson(packageJsonPath, updated);
            }
          },
        });
      }
    }
  },
  validateOptions: () => {},
});

const cache = new Map();

/**
 * @param {string} contents
 */
const formattedGeneratorHelper = (contents, ext) => async (context) => {
  if (cache.has(contents)) {
    return cache.get(contents);
  }
  const result = child_process.spawnSync(
    `pnpm exec dprint fmt --stdin foo.${ext}`,
    {
      input: contents,
      encoding: "utf-8",
      shell: true,
    },
  );

  if (result.error) {
    throw result.error;
  }

  cache.set(contents, result.stdout);

  return result.stdout;
};

/**
 * @param {string} baseTsconfigPath
 * @param {{
 *   customTsconfigExcludes?: string[]
 *   skipTsconfigReferences?: boolean
 *   outDir: string
 *   commonjs?: boolean
 *   singlePackageName?: string
 *   react?: boolean
 *   extraTsConfigCompilerOptions?: import("typescript").CompilerOptions
 * }} opts
 * @returns {Parameters<import("@monorepolint/rules")["standardTsconfig"]>[0]["options"]}
 */
function getTsconfigOptions(baseTsconfigPath, opts) {
  return {
    file: opts.commonjs ? "tsconfig.cjs.json" : "tsconfig.json",

    excludedReferences: ["**/*"],
    template: {
      extends: baseTsconfigPath,

      compilerOptions: {
        ...(opts.commonjs
          ? { module: "CommonJS", moduleResolution: "Node", target: "ES6" }
          : {}),
        rootDir: "src",
        outDir: opts.outDir,
        ...(opts.singlePackageName
          ? {
            paths: {
              [opts.singlePackageName]: ["./src"],
            },
          }
          : {}),
        ...opts.extraTsConfigCompilerOptions,
      },
      include: ["./src/**/*"],
      ...(opts.customTsconfigExcludes
        ? { exclude: opts.customTsconfigExcludes ?? [] }
        : {}),
    },
  };
}

/**
 * @typedef {Object} MinimalPackageOptions
 * @property { string } repositoryUrl
 * @property { boolean } private
 */

/**
 * @param {Omit<import("@monorepolint/config").RuleEntry<>,"options" | "id">} shared
 * @param {MinimalPackageOptions} options
 * @returns {import("@monorepolint/config").RuleModule[]}
 */
function minimalPackageRules(shared, options) {
  return [
    packageEntry({
      ...shared,
      options: {
        entries: {
          license: "Apache-2.0",
          repository: {
            type: "git",
            url: options.repositoryUrl,
          },
        },
        entriesExist: ["version"],
      },
    }),
    options.private
      ? packageEntry({
        ...shared,
        options: {
          entries: {
            private: true,
          },
        },
      })
      : noPackageEntry({
        ...shared,
        options: {
          entries: ["private"],
        },
      }),

    ...ifTrue(!options.private, [
      allLocalDepsMustNotBePrivate({
        ...shared,
      }),
    ]),
  ];
}

/**
 * @typedef {Object} OsdkPackageOptions
 * @property { string } repositoryUrl
 * @property { boolean } private
 * @property { string[] =} customTsconfigExcludes
 * @property { typeof LATEST_TYPESCRIPT_DEP | typeof TEMPLATE_TYPESCRIPT_DEP | typeof TEMPLATE_TYPESCRIPT_6_DEP | "^4.9.5"=} tsVersion
 * @property { boolean } [react]
 * @property { string[] } [extraPublishFiles]
 * * @property { boolean } [skipBuildInFiles]
 * @property { "happy-dom" } [vitestEnvironment]
 * @property { string[] } [setupFiles]
 * @property { Record<string, string> } [vitestEnv]
 * @property { "forks" | "threads" } [vitestPool]
 * @property { boolean } [skipTsconfigReferences]
 * @property { boolean } [aliasConsola]
 * @property { Record<"esm" | "cjs" | "browser", "bundle" | "normal" | undefined>} output
 * @property { boolean } [skipTypes]
 * @property { string[] } [extraFiles]
 * @property { boolean } [skipAttw]
 * @property { boolean } [fixedDepsOnly]
 * @property { boolean } [checkApi]
 * @property { boolean } [minimalChangesOnly]
 * @property { boolean } [oxc]
 * @property { string } [oxcConfig]
 * @property { "vite" | undefined } [framework]
 * @property { import("typescript").CompilerOptions} [extraTsConfigCompilerOptions]
 * @property { string[] } [cssExport]
 * @property { Record<string, unknown> } [extraExports]
 * @property { string[] } [attwExcludeEntrypoints]
 * @property { string } [typecheckProject]
 */

/**
 * @param {Omit<import("@monorepolint/config").RuleEntry<>,"options" | "id">} shared
 * @param {OsdkPackageOptions} options
 * @returns {import("@monorepolint/config").RuleModule[]}
 */
function standardPackageRules(shared, options) {
  /** @type {string[]} */
  const cssExports = options.cssExport ?? [];

  options = {
    ...options,
    vitestEnvironment: options.vitestEnvironment
      ?? (options.react ? "happy-dom" : undefined),
    skipAttw: options.skipAttw ?? options.skipTypes,
  };

  // CSS bundling runs from the leaf transpile step. For ESM-only packages it
  // hooks onto transpileEsm; for browser-targeted packages it hooks onto
  // transpileBrowser so the browser build sees the freshly-bundled CSS.
  const buildCssSuffix = cssExports.length > 0
    ? " && node scripts/build-css.mjs"
    : "";

  const getTranspileEsmScript = () => {
    if (!options.output.esm) {
      return DELETE_SCRIPT_ENTRY;
    }
    const base =
      `monorepo.tool.transpile -f esm -m ${options.output.esm} -t node`;
    return options.output.browser ? base : base + buildCssSuffix;
  };

  const getTranspileBrowserScript = () => {
    if (!options.output.browser) {
      return DELETE_SCRIPT_ENTRY;
    }
    return `monorepo.tool.transpile -f esm -m ${options.output.esm} -t browser${buildCssSuffix}`;
  };

  if (options.minimalChangesOnly) {
    return minimalPackageRules(shared, options);
  }

  return [
    disallowWorkspaceCaret({ ...shared }),

    ...minimalPackageRules(shared, options),

    setWorkspaceDepRangeForPrereleases({ ...shared }),

    ...ifTrue(options.framework === "vite", [
      packageScript({
        ...shared,
        options: {
          scripts: {
            build: "vite build",
            dev: "vite",
            preview: "vite preview",
          },
        },
      }),
    ]),

    ...ifTrue(options.fixedDepsOnly, [
      fixedDepsOnly({
        ...shared,
      }),
    ]),

    ...ifTrue(options.checkApi, checkApiRules(shared)),

    standardTsconfig({
      ...shared,

      options: getTsconfigOptions(`@osdk/monorepo.tsconfig/base.json`, {
        customTsconfigExcludes: options.customTsconfigExcludes,
        skipTsconfigReferences: options.skipTsconfigReferences,
        outDir: "build/esm",
        react: options.react || options.vitestEnvironment === "happy-dom",
        extraTsConfigCompilerOptions: options.extraTsConfigCompilerOptions,
      }),
    }),
    ...(options.tsVersion
      ? [
        requireDependency({
          ...shared,
          options: {
            devDependencies: { typescript: options.tsVersion },
          },
        }),
      ]
      : []),
    requireDependency({
      ...shared,
      options: {
        devDependencies: {
          "@osdk/monorepo.tsconfig": "workspace:~",
          "@osdk/monorepo.api-extractor": "workspace:~",
          ...(options.output.esm === "bundle"
            ? { "@osdk/monorepo.tool.check-bundle": "workspace:~" }
            : {}),
        },
      },
    }),
    packageScript({
      ...shared,
      options: {
        scripts: {
          clean: "rm -rf lib dist types build tsconfig.tsbuildinfo",
          "check-spelling": "cspell --quiet .",
          "check-attw": options.skipAttw
            ? DELETE_SCRIPT_ENTRY
            : `attw${options.output.cjs ? "" : " --profile esm-only"} --pack .${
              cssExports.length > 0 || options.attwExcludeEntrypoints?.length
                ? ` --exclude-entrypoints ${
                  [
                    ...cssExports.map((f) => `./${f}`),
                    ...(options.attwExcludeEntrypoints ?? []),
                  ].join(" ")
                }`
                : ""
            }`,
          "check-bundle": options.output.esm === "bundle"
            ? "monorepo.tool.check-bundle"
            : DELETE_SCRIPT_ENTRY,
          lint: options.oxc
            ? `oxlint -c ${
              options.oxcConfig ?? "../../oxlint.config.ts"
            } . && oxfmt -c ../../oxfmt.config.ts --check .`
            : "eslint . && dprint check",
          "fix-lint": options.oxc
            ? `oxlint -c ${
              options.oxcConfig ?? "../../oxlint.config.ts"
            } --fix . && oxfmt -c ../../oxfmt.config.ts .`
            : "eslint . --fix && dprint fmt",
          transpile: DELETE_SCRIPT_ENTRY,
          transpileEsm: getTranspileEsmScript(),
          transpileBrowser: getTranspileBrowserScript(),
          transpileCjs: options.output.cjs === "bundle"
            ? "monorepo.tool.transpile -f cjs -m bundle -t node"
            : DELETE_SCRIPT_ENTRY,
          transpileWatch: DELETE_SCRIPT_ENTRY,
          transpileTypes: options.skipTypes
            ? DELETE_SCRIPT_ENTRY
            : "monorepo.tool.transpile -f esm -m types -t node",
          typecheck: options.typecheckProject
            ? `tsc -p ${options.typecheckProject} --noEmit --emitDeclarationOnly false`
            : "tsc --noEmit --emitDeclarationOnly false",
        },
      },
    }),
    ourExportsConvention({
      ...shared,
      options: {
        cjs: !!options.output.cjs,
        browser: !!options.output.browser,
        cssExports,
        extraExports: options.extraExports,
      },
    }),
    packageEntry({
      ...shared,
      options: {
        entries: {
          publishConfig: {
            access: "public",
          },
          files: !options.private
            ? [
              ...(options.extraPublishFiles ?? []),
              ...(options.extraFiles ?? []),
              ...(options.output.cjs && !options.skipBuildInFiles
                ? ["build/cjs"]
                : []),
              ...(options.output.esm && !options.skipBuildInFiles
                ? ["build/esm"]
                : []),
              ...(options.output.browser && !options.skipBuildInFiles
                ? ["build/browser"]
                : []),
              ...(options.skipTypes || options.skipBuildInFiles
                ? []
                : ["build/types"]),
              "CHANGELOG.md",
              "package.json",
              "templates",

              // fallback entries for "submodule imports" in legacy projects
              "*.d.ts",
            ]
            : [],

          ...(options.output.esm ? { module: `./build/esm/index.js` } : {}),
          ...(options.output.cjs
            ? {
              main: "./build/cjs/index.cjs",

              // if you are using modern tooling for ESM then your tsc isn't relying
              // on this field (its getting types from exports or should be)
              // so we only need to include it if we are supporting cjs for this package
              types: "./build/cjs/index.d.cts",
            }
            : {}),

          type: "module",
        },
      },
    }),
    fileContents({
      ...shared,
      excludePackages: ["@osdk/maker"],
      options: {
        file: "vitest.config.mts",
        generator: formattedGeneratorHelper(
          `
          /*
           * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
           *
           * Licensed under the Apache License, Version 2.0 (the "License");
           * you may not use this file except in compliance with the License.
           * You may obtain a copy of the License at
           *
           *     http://www.apache.org/licenses/LICENSE-2.0
           *
           * Unless required by applicable law or agreed to in writing, software
           * distributed under the License is distributed on an "AS IS" BASIS,
           * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
           * See the License for the specific language governing permissions and
           * limitations under the License.
           */
          ${
            options.aliasConsola
              ? `
          import { dirname, join } from "path";
          import { fileURLToPath } from "url";`
              : ""
          }
          import { configDefaults, defineConfig } from "vitest/config";

          export default defineConfig({
            test: {
            ${
            options.aliasConsola
              ? `
              alias: {
                "consola": join(
                  dirname(fileURLToPath(import.meta.url)),
                  "./src/__e2e_tests__/consola.ts",
                ),
              },`
              : ""
          }
              pool: "${options.vitestPool ?? "forks"}",
              exclude: [...configDefaults.exclude, "**/build/**/*"],${
            options.vitestEnvironment
              ? `\n            environment: "${options.vitestEnvironment}",`
              : ""
          }${
            options.setupFiles && options.setupFiles.length > 0
              ? `\n            setupFiles: ${
                JSON.stringify(
                  options.setupFiles,
                )
              },`
              : ""
          }${
            options.vitestEnv
              ? `\n            env: {\n${
                Object.entries(options.vitestEnv)
                  .map(
                    ([k, v]) => `              ${k}: ${JSON.stringify(v)},`,
                  )
                  .join("\n")
              }\n            },`
              : ""
          }
              coverage: {
                include: ["src/**"],
                // Exclude tests, generated code, and index.ts barrels (no logic).
                exclude: [
                  "**/*.test.*",
                  "**/__tests__/**",
                  "**/__mocks__/**",
                  "**/generatedNoCheck/**",
                  "**/*.d.ts",
                  "**/index.ts",
                ],
              },
              // Classnames are package-prefixed: test paths repeat across packages.
              reporters: process.env.CI
                ? [
                  "default",
                  [
                    "junit",
                    {
                      classnameTemplate: (v) =>
                        v.filepath.split("/packages/").pop() ?? v.filepath,
                    },
                  ],
                ]
                : ["default"],
              outputFile: { junit: "reports/junit.xml" },
              fakeTimers: {
                toFake: ["setTimeout", "clearTimeout", "Date"],
              },
            },
          });

          `,
          "js",
        ),
      },
    }),
    fileContents({
      ...shared,
      options: {
        file: "tsup.config.js",
        template: undefined, // delete it
      },
    }),
  ];
}

/**
 * @type {import("@monorepolint/config").Config}
 */
export default {
  rules: [
    fileContents({
      includePackages: ["@osdk/create-app.template.*"],
      options: {
        file: "README.md",
        generator: (context) => {
          return `# ${context.getPackageJson().name}

This package contains templates for \`@osdk/create-app\`.

The dependencies will come from this package's \`package.json\` (excluding \`@osdk/create-app.template-packager\`) and the rest of template is filled out from the \`templates\` directory.

NOTE: DO NOT EDIT THIS README BY HAND. It is generated by monorepolint.
`;
        },
      },
    }),
    fileContents({
      includePackages: ["@osdk/create-widget.template.*"],
      options: {
        file: "README.md",
        generator: (context) => {
          return `# ${context.getPackageJson().name}

This package contains templates for \`@osdk/create-widget\`.

The dependencies will come from this package's \`package.json\` (excluding \`@osdk/create-app.template-packager\`) and the rest of template is filled out from the \`templates\` directory.

NOTE: DO NOT EDIT THIS README BY HAND. It is generated by monorepolint.
`;
        },
      },
    }),
    fileContents({
      includePackages: [
        "@osdk/create-app.template.*",
        "@osdk/create-widget.template.*",
      ],
      // Templates that use a `--shared` package are handled by the rule below.
      excludePackages: [
        "@osdk/create-app.template.react.beta",
        "@osdk/create-app.template.react-public.beta",
      ],
      options: {
        file: "turbo.json",
        template: `{
  // WARNING: GENERATED FILE. DO NOT EDIT DIRECTLY. See .monorepolint.config.mjs
  "extends": ["//"],
  "tasks": {
    "codegen": {
      "inputs": ["templates/**/*"],
      "outputs": ["src/generatedNoCheck/**/*"],
      "dependsOn": ["@osdk/create-app.template-packager#transpileEsm"]
    }
  }
}
`,
      },
    }),
    // Templates using a `--shared` package: add each here so codegen depends on the
    // shared package's transpileEsm (tracks its templates/ in turbo's cache).
    fileContents({
      includePackages: [
        "@osdk/create-app.template.react.beta",
        "@osdk/create-app.template.react-public.beta",
      ],
      options: {
        file: "turbo.json",
        template: `{
  // WARNING: GENERATED FILE. DO NOT EDIT DIRECTLY. See .monorepolint.config.mjs
  "extends": ["//"],
  "tasks": {
    "codegen": {
      "inputs": ["templates/**/*"],
      "outputs": ["src/generatedNoCheck/**/*"],
      "dependsOn": [
        "@osdk/create-app.template-packager#transpileEsm",
        "@osdk/create-app.react.beta.common#transpileEsm"
      ]
    }
  }
}
`,
      },
    }),

    ...archetypeRules.buildRules(),

    alphabeticalDependencies({ includeWorkspaceRoot: true }),
    alphabeticalScripts({ includeWorkspaceRoot: true }),

    packageOrder({
      options: {
        order: [
          "name",
          "private",
          "version",
          "description",
          "access",
          "author",
          "license",
          "repository",
          "exports",
          "file",
          "scripts",
          "dependencies",
          "peerDependencies",
          "peerDependenciesMeta",
          "devDependencies",
          "publishConfig",
          "imports",
          "keywords",
          "bin",
          "files",
          // since these are just for fallback support we can drop to bottom
          "main",
          "module",
          "types",
        ],
      },
    }),
  ],
};

/**
 * Rules for packages that do api checks / docs generation
 * @param {Omit<import("@monorepolint/config").RuleEntry<>,"options" | "id">} shared
 * @returns {import("@monorepolint/config").RuleModule<any>[]}
 */
function checkApiRules(shared) {
  return [
    packageScript({
      ...shared,
      options: {
        scripts: {
          "check-api": "api-extractor run --verbose --local",
        },
      },
    }),
    requireDependency({
      ...shared,
      options: {
        devDependencies: {
          "@osdk/monorepo.api-extractor": "workspace:~",
          "@microsoft/api-documenter":
            rootPackageJson.devDependencies["@microsoft/api-documenter"],
          "@microsoft/api-extractor":
            rootPackageJson.devDependencies["@microsoft/api-extractor"],
        },
      },
    }),
    fileContents({
      ...shared,
      options: {
        file: "api-extractor.json",
        template: `{
  "$schema": "https://developer.microsoft.com/json-schemas/api-extractor/v7/api-extractor.schema.json",
  "extends": "@osdk/monorepo.api-extractor/base.json",
  "mainEntryPointFilePath": "<projectFolder>/build/types/index.d.ts"
}
`,
      },
    }),
  ];
}
