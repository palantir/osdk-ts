#!/usr/bin/env node
/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

/* eslint-disable no-console */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import postcss from "postcss";
import postcssImport from "postcss-import";
import postcssModules from "postcss-modules";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const buildDir = path.join(__dirname, "..", "build", "browser");
const srcDir = path.join(__dirname, "..", "src");

async function findCssModules(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    // TODO(oxc type-aware): the type-aware typescript/require-await rule does not flag this (it returns a Promise); remove this disable once type-aware linting is enabled.
    // oxlint-disable-next-line require-await -- intentionally async: returns a Promise to satisfy its declared/contract type; no await needed
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return findCssModules(fullPath);
      } else if (entry.name.endsWith(".module.css")) {
        return fullPath;
      }
      return null;
    }),
  );
  return files.flat().filter(Boolean);
}

async function findJsFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    // TODO(oxc type-aware): the type-aware typescript/require-await rule does not flag this (it returns a Promise); remove this disable once type-aware linting is enabled.
    // oxlint-disable-next-line require-await -- intentionally async: returns a Promise to satisfy its declared/contract type; no await needed
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return findJsFiles(fullPath);
      } else if (
        entry.name.endsWith(".js") &&
        !entry.name.endsWith(".test.js") &&
        !entry.name.endsWith(".module.css.js")
      ) {
        return fullPath;
      }
      return null;
    }),
  );
  return files.flat().filter(Boolean);
}

async function rewriteCssImports() {
  const jsFiles = await findJsFiles(buildDir);

  for (const jsFile of jsFiles) {
    const content = await fs.readFile(jsFile, "utf-8");

    // Replace CSS module imports to point to .js files
    const updatedContent = content.replaceAll(
      /from\s+["']([^"']+\.module\.css)["']/gu,
      'from "$1.js"',
    );

    if (content !== updatedContent) {
      await fs.writeFile(jsFile, updatedContent, "utf-8");
    }
  }
}

async function buildTokenCss() {
  const tokensEntry = path.join(srcDir, "tokens.css");
  const content = await fs.readFile(tokensEntry, "utf-8");
  const result = await postcss([postcssImport()]).process(content, {
    from: tokensEntry,
  });
  return result.css;
}

async function buildBlueprintCss() {
  const cssFiles = [
    ["core", "blueprint.css"],
    ["select", "blueprint-select.css"],
    ["table", "table.css"],
  ];
  const contents = await Promise.all(
    cssFiles.map(([packageName, fileName]) => {
      const cssPath = path.join(
        __dirname,
        "..",
        "node_modules",
        "@blueprintjs",
        packageName,
        "lib",
        "css",
        fileName,
      );
      return fs.readFile(cssPath, "utf-8");
    }),
  );
  return contents
    .map((content) => content.replace(/^@charset "UTF-8";\s*/u, ""))
    .join("\n");
}

async function processCssModules() {
  const [tokenCss, blueprintCss] = await Promise.all([
    buildTokenCss(),
    buildBlueprintCss(),
  ]);

  // Process component CSS modules
  const cssFiles = await findCssModules(buildDir);
  let componentCss = "/* @osdk/react-components - Component styles */\n\n";

  for (const cssFile of cssFiles) {
    const content = await fs.readFile(cssFile, "utf-8");
    const relativePath = path.relative(buildDir, cssFile);

    let exportedClasses = {};
    const result = await postcss([
      postcssModules({
        generateScopedName: "[name]__[local]___[hash:base64:8]",
        getJSON(cssFileName, json) {
          exportedClasses = json;
        },
      }),
    ]).process(content, { from: cssFile });

    // Write JS proxy file
    const jsContent = `// CSS Module proxy for ${path.basename(cssFile)}
const styles = ${JSON.stringify(exportedClasses, null, 2)};

export default styles;
`;
    await fs.writeFile(`${cssFile}.js`, jsContent, "utf-8");

    // Add to combined CSS
    componentCss += `/* ${relativePath} */\n${result.css}\n\n`;
  }

  // Write combined styles.css with CSS layers
  const combinedCss = `/* @osdk/react-components - Combined styles with design tokens */

@layer osdk.blueprint, osdk.tokens, osdk.components;

@layer osdk.blueprint {
${blueprintCss}
}

@layer osdk.tokens {
${tokenCss}
}

@layer osdk.components {
${componentCss}
}
`;

  await fs.writeFile(path.join(buildDir, "styles.css"), combinedCss, "utf-8");

  // Rewrite imports in JS files
  await rewriteCssImports();

  console.log("✨ CSS build complete");
}

processCssModules().catch(console.error);
