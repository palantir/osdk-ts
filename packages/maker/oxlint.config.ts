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

import { defineConfig } from "oxlint";

import root from "../../oxlint.config.ts";

// Package-local severity overrides and exceptions to the shared ruleset.
// Disabled rules retain existing code patterns; individual comments explain why.
// `extends` does not inherit `ignorePatterns`, so reapply them explicitly.
export default defineConfig({
  extends: [root],
  ignorePatterns: root.ignorePatterns,

  rules: {
    // Enforce these rules locally even while the shared config keeps them at warn.
    "no-unused-vars": "error",
    "no-shadow": "error",
    "typescript/no-explicit-any": "error",
    "guard-for-in": "error",
    "no-bitwise": "error",
    "typescript/unified-signatures": "error",
    "typescript/no-extraneous-class": "error",

    // --- typescript ---
    // Non-null assertions (`x!`); rewriting changes type-narrowing and risks
    // runtime behavior.
    "typescript/no-non-null-assertion": "off",
    // `x!.y?.z`; the assertion-on-optional-chain is intentional here.
    "typescript/no-non-null-asserted-optional-chain": "off",
    // `import type` whose specifier is kept for a side effect; the autofix would
    // drop the side-effecting import.
    "typescript/no-import-type-side-effects": "off",
    // `const x: Foo<T> = new Foo()` vs `new Foo<T>()`; the autofix moves the type
    // args. Stylistic churn.
    "typescript/consistent-generic-constructors": "off",
    // `delete obj[computed]`; the pattern is intentional.
    "typescript/no-dynamic-delete": "off",
    // Enum members without explicit initializers; assigning values is a source
    // rewrite and changes the public enum surface.
    "typescript/prefer-enum-initializers": "off",

    // --- unicorn ---
    // Autofix rewrites `.concat()` / `Array.from()` / `.apply()` into spread;
    // structural churn that can change runtime shape.
    "unicorn/prefer-spread": "off",
    // `require("fs")` / `"fs"` -> `"node:fs"`; the autofix rewrites specifiers.
    "unicorn/prefer-node-protocol": "off",
    // `.replace(/g)` -> `.replaceAll`; a source rewrite (and a newer API).
    "unicorn/prefer-string-replace-all": "off",
    // Rewrites the global `isNaN`/`isFinite` to `Number.*`; differ in coercion,
    // not a safe no-op.
    "unicorn/prefer-number-properties": "off",
    // Casing of encoding strings like `"utf-8"`; a source rewrite.
    "unicorn/text-encoding-identifier-case": "off",
    // Throwing a plain Error where the rule wants TypeError; an API/behavior
    // change, not a reformat.
    "unicorn/prefer-type-error": "off",
    // `.includes()` over `.indexOf() !== -1` on a Set; a source rewrite.
    "unicorn/prefer-set-has": "off",
    // `.some()` over `.find() !== undefined`; a source rewrite.
    "unicorn/prefer-array-some": "off",
    // Spread the rule deems redundant; rewriting changes construction.
    "unicorn/no-useless-spread": "off",
    // `__dirname` / CommonJS globals flagged in favor of ESM; the affected code
    // is intentional.
    "unicorn/prefer-module": "off",
    // `import.meta` property suggestions; a source rewrite to a newer API.
    "unicorn/prefer-import-meta-properties": "off",

    // --- eslint core ---
    // `case` blocks that declare without braces; the switches are intentional.
    "no-case-declarations": "off",
    // Autofix rewrites string concatenation into template literals; churn.
    "prefer-template": "off",
    // Deliberate case-stacks (guarded switches that fall through on purpose).
    "no-fallthrough": "off",
    // `{ foo: foo }` -> `{ foo }`; stylistic churn.
    "object-shorthand": "off",
    // Escapes the rule deems unnecessary; rewriting risks regex/string meaning.
    "no-useless-escape": "off",
    // `a?.b + c` style; the optional chaining is intentional.
    "no-unsafe-optional-chaining": "off",
    // Standalone block statements used for scoping; intentional.
    "no-lone-blocks": "off",
    // `new Array(...)` constructor; rewriting changes construction style.
    "no-array-constructor": "off",

    // --- import ---
    // Import cycles within the package; pre-existing, not introduced by this
    // migration.
    "import/no-cycle": "off",
    // Inserts a blank line after import groups; oxfmt owns import spacing here.
    "import/newline-after-import": "off",
    // A `let` export the rule deems mutable; the reassignment is intentional.
    "import/no-mutable-exports": "off",
  },
});
