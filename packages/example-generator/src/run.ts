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

import type { SdkVersion, Template } from "@osdk/create-app";
import { run as runCreateApp, TEMPLATES } from "@osdk/create-app";
import type { Template as WidgetTemplate } from "@osdk/create-widget";
import {
  run as runCreateWidget,
  TEMPLATES as WIDGET_TEMPLATES,
} from "@osdk/create-widget";
import { consola } from "consola";
import { compareSync } from "dir-compare";
import { findUp } from "find-up";
import { globby } from "globby";
import * as jestDiff from "jest-diff";
import { exec, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import * as tmp from "tmp";
import { gitIgnoreFilter } from "./gitIgnoreFilter.js";

type ExampleTemplate =
  | CreateAppTemplate
  | CreateWidgetTemplate;

type CreateAppTemplate = { type: "create-app"; template: Template };
type CreateWidgetTemplate = { type: "create-widget"; template: WidgetTemplate };

const CREATE_APP_TEMPLATES: readonly CreateAppTemplate[] = TEMPLATES.map(
  template => ({ type: "create-app", template }),
);
const CREATE_WIDGET_TEMPLATES: readonly CreateWidgetTemplate[] =
  WIDGET_TEMPLATES.map(template => ({ type: "create-widget", template }));

interface RunArgs {
  outputDirectory: string;
  check: boolean;
}

export async function run({ outputDirectory, check }: RunArgs): Promise<void> {
  const resolvedOutput = path.resolve(outputDirectory);
  const tmpDir = createTmpDir();

  await generateCreateAppExamplesWithOsdk(tmpDir);
  await generateCreateAppExamplesWithoutOsdk(tmpDir);
  await generateCreateWidgetExamplesWithOsdk(tmpDir);
  await generateCreateWidgetExamplesWithoutOsdk(tmpDir);

  await fixMonorepolint(tmpDir);

  const templatesWithSdkVersionWithOsdk = templatesWithSdkVersions(
    [
      ...CREATE_APP_TEMPLATES,
      ...CREATE_WIDGET_TEMPLATES.filter(t => t.template.supportsOsdk),
    ],
    true,
  );
  const templatesWithSdkVersionWithoutOsdk = [
    ...templatesWithSdkVersions(CREATE_APP_TEMPLATES, false),
    ...templatesWithSdkVersions(CREATE_WIDGET_TEMPLATES, false),
  ];

  if (check) {
    checkExamples(
      resolvedOutput,
      tmpDir,
      templatesWithSdkVersionWithOsdk,
      true,
    );
    checkExamples(
      resolvedOutput,
      tmpDir,
      templatesWithSdkVersionWithoutOsdk,
      false,
    );
    checkExamplesFormatted(resolvedOutput, [
      ...templatesWithSdkVersionWithOsdk.map(([template, sdkVersion]) =>
        sdkVersionedTemplateExampleId(template, sdkVersion, true)
      ),
      ...templatesWithSdkVersionWithoutOsdk.map(([template, sdkVersion]) =>
        sdkVersionedTemplateExampleId(template, sdkVersion, false)
      ),
    ]);
  } else {
    copyExamples(
      resolvedOutput,
      tmpDir,
      templatesWithSdkVersionWithOsdk,
      true,
    );
    copyExamples(
      resolvedOutput,
      tmpDir,
      templatesWithSdkVersionWithoutOsdk,
      false,
    );
  }
}

function createTmpDir(): tmp.DirResult {
  const tmpDir = tmp.dirSync({ unsafeCleanup: true });
  tmp.setGracefulCleanup();
  return tmpDir;
}

function templatesWithSdkVersions<T extends ExampleTemplate>(
  templates: readonly T[],
  isUsingOsdk: boolean = true,
) {
  let templatesWithSdkVersions = templates.flatMap((template) =>
    Object.keys(template.template.files).map((sdkVersion) =>
      [template, sdkVersion as SdkVersion] as const
    )
  );

  // Bootstrapping without an OSDK is only supported for visible 2.x templates
  if (!isUsingOsdk) {
    templatesWithSdkVersions = templatesWithSdkVersions.filter((
      [template, sdkVersion],
    ) => !template.template.hidden && sdkVersion === "2.x");
  }

  return templatesWithSdkVersions;
}

async function generateCreateAppExamples(
  tmpDir: tmp.DirResult,
  exampleTemplate: CreateAppTemplate,
  sdkVersion: SdkVersion,
  osdkArgs?: {
    package: string;
    ontology: string;
    registryUrl: string;
  },
): Promise<void> {
  const { template } = exampleTemplate;
  process.chdir(tmpDir.name);
  const exampleId = sdkVersionedTemplateExampleId(
    exampleTemplate,
    sdkVersion,
    osdkArgs != null,
  );
  consola.info(
    `Generating example ${exampleId} ${
      osdkArgs?.package != null
        ? `using osdkPackage ${osdkArgs.package}`
        : "without OSDK"
    }`,
  );

  const authless = template.authless ?? false;

  await runCreateApp({
    project: exampleId,
    overwrite: true,
    template,
    sdkVersion,
    foundryUrl: "https://fake.palantirfoundry.com",
    applicationUrl: "https://example.com",
    application: "ri.third-party-applications.main.application.fake",
    clientId: authless ? undefined : "123",
    ontology: osdkArgs?.ontology,
    osdkPackage: osdkArgs?.package,
    osdkRegistryUrl: osdkArgs?.registryUrl,
    corsProxy: authless ? true : false,
    scopes: authless
      ? undefined
      : ["api:ontologies-read", "api:ontologies-write"],
  });

  await mutateFiles(
    tmpDir,
    exampleId,
    exampleTemplate,
    sdkVersion,
    osdkArgs != null,
  );
}

async function generateCreateAppExamplesWithOsdk(
  tmpDir: tmp.DirResult,
): Promise<void> {
  process.chdir(tmpDir.name);
  for (
    const [template, sdkVersion] of templatesWithSdkVersions(
      CREATE_APP_TEMPLATES,
      true,
    )
  ) {
    const osdkPackage = sdkVersion === "2.x"
      ? "@osdk/e2e.generated.catchall"
      : "@osdk/e2e.generated.1.1.x";
    await generateCreateAppExamples(tmpDir, template, sdkVersion, {
      ontology: "ri.ontology.main.ontology.fake",
      package: osdkPackage,
      registryUrl:
        "https://fake.palantirfoundry.com/artifacts/api/repositories/ri.artifacts.main.repository.fake/contents/release/npm",
    });
  }
}

async function generateCreateAppExamplesWithoutOsdk(
  tmpDir: tmp.DirResult,
): Promise<void> {
  for (
    const [template, sdkVersion] of templatesWithSdkVersions(
      CREATE_APP_TEMPLATES,
      false,
    )
  ) {
    await generateCreateAppExamples(tmpDir, template, sdkVersion);
  }
}

async function generateCreateWidgetExample(
  tmpDir: tmp.DirResult,
  exampleTemplate: CreateWidgetTemplate,
  sdkVersion: SdkVersion,
  osdkPackage?: string,
): Promise<void> {
  const { template } = exampleTemplate;
  process.chdir(tmpDir.name);
  const isUsingOsdk = osdkPackage != null;
  const exampleId = sdkVersionedTemplateExampleId(
    exampleTemplate,
    sdkVersion,
    isUsingOsdk,
  );
  consola.info(
    `Generating example ${exampleId} ${
      isUsingOsdk ? `using osdkPackage ${osdkPackage}` : "without OSDK"
    }`,
  );
  await runCreateWidget({
    project: exampleId,
    overwrite: true,
    template,
    sdkVersion,
    foundryUrl: "https://fake.palantirfoundry.com",
    widgetSet: "ri.widgetregistry..widget-set.fake",
    repository: undefined,
    osdkPackage,
    osdkRegistryUrl: isUsingOsdk
      ? "https://fake.palantirfoundry.com/artifacts/api/repositories/ri.artifacts.main.repository.fake/contents/release/npm"
      : undefined,
  });
  await mutateFiles(
    tmpDir,
    exampleId,
    exampleTemplate,
    sdkVersion,
    isUsingOsdk,
  );
}

async function generateCreateWidgetExamplesWithOsdk(
  tmpDir: tmp.DirResult,
): Promise<void> {
  for (
    const [template, sdkVersion] of templatesWithSdkVersions(
      CREATE_WIDGET_TEMPLATES.filter(t => t.template.supportsOsdk),
    )
  ) {
    const osdkPackage = sdkVersion === "2.x"
      ? "@osdk/e2e.generated.catchall"
      : "@osdk/e2e.generated.1.1.x";
    await generateCreateWidgetExample(
      tmpDir,
      template,
      sdkVersion,
      osdkPackage,
    );
  }
}

async function generateCreateWidgetExamplesWithoutOsdk(
  tmpDir: tmp.DirResult,
): Promise<void> {
  for (
    const [template, sdkVersion] of templatesWithSdkVersions(
      CREATE_WIDGET_TEMPLATES,
      false,
    )
  ) {
    await generateCreateWidgetExample(tmpDir, template, sdkVersion);
  }
}

async function mutateFiles(
  tmpDir: tmp.DirResult,
  exampleId: string,
  template: ExampleTemplate,
  sdkVersion: SdkVersion,
  isUsingOsdk: boolean = true,
) {
  for (const mutator of MUTATORS) {
    const matches = await globby(
      mutator.filePattern,
      { cwd: path.join(tmpDir.name, exampleId) },
    );
    for (const match of matches) {
      const filePath = path.join(tmpDir.name, exampleId, match);
      const result = mutator.mutate(
        template,
        fs.readFileSync(filePath, "utf-8"),
        sdkVersion,
        isUsingOsdk,
      );
      switch (result.type) {
        case "modify":
          fs.writeFileSync(filePath, result.newContent);
          break;
        case "delete":
          fs.rmSync(filePath);
          break;
        default:
          const unknown: never = result;
          throw new Error(`Unknown mutator type: ${unknown}`);
      }
    }
  }
}

async function fixMonorepolint(tmpDir: tmp.DirResult): Promise<void> {
  const mrlConfig = await findUp(
    ".monorepolint.config.mjs",
    { cwd: path.dirname(fileURLToPath(import.meta.url)) },
  );
  if (mrlConfig == null) {
    consola.error("Unable to find .monorepolint.config.mjs");
    process.exit(1);
  }
  process.chdir(path.dirname(mrlConfig));
  const mrlPathsWithOsdk = [
    ...templatesWithSdkVersions(CREATE_APP_TEMPLATES, true),
    ...templatesWithSdkVersions(
      CREATE_WIDGET_TEMPLATES.filter(t => t.template.supportsOsdk),
    ),
  ].map((
    [template, sdkVersion],
  ) =>
    path.join(
      tmpDir.name,
      sdkVersionedTemplateExampleId(template, sdkVersion, true),
      "package.json",
    )
  );
  const mrlPathsWithoutOsdk = [
    ...templatesWithSdkVersions(CREATE_APP_TEMPLATES, false),
    ...templatesWithSdkVersions(CREATE_WIDGET_TEMPLATES, false),
  ]
    .map((
      [template, sdkVersion],
    ) =>
      path.join(
        tmpDir.name,
        sdkVersionedTemplateExampleId(template, sdkVersion, false),
        "package.json",
      )
    );
  const mrlPaths = [...mrlPathsWithOsdk, ...mrlPathsWithoutOsdk];
  const { stdout: mrlStdout, stderr: mrlStderr } = await promisify(exec)(
    `pnpm exec monorepolint check --verbose --fix --paths ${
      mrlPaths.join(" ")
    }`,
  );
  consola.log(mrlStdout);
  consola.log(mrlStderr);
}

function checkExamples(
  resolvedOutput: string,
  tmpDir: tmp.DirResult,
  templatesWithSdkVersion: (readonly [ExampleTemplate, SdkVersion])[],
  isUsingOsdk: boolean,
): void {
  for (
    const [template, sdkVersion] of templatesWithSdkVersion
  ) {
    const exampleId = sdkVersionedTemplateExampleId(
      template,
      sdkVersion,
      isUsingOsdk,
    );
    consola.info(`Checking contents of ${exampleId}`);
    // realpath because globby in .gitignore filter requires symlinks in tmp directory to be resolved
    const pathLeft = fs.realpathSync(path.join(resolvedOutput, exampleId));
    const pathRight = fs.realpathSync(path.join(tmpDir.name, exampleId));
    const compareResult = compareSync(
      pathLeft,
      pathRight,
      {
        compareContent: true,
        filterHandler: gitIgnoreFilter(pathLeft, pathRight),
        excludeFilter: "/.turbo,turbo.json",
      },
    );
    if (!compareResult.same) {
      consola.error(
        `Found ${compareResult.differences} differences in ${exampleId} please generate examples again.`,
      );
      consola.error(compareResult.diffSet?.filter(d => d.state !== "equal"));

      for (const q of compareResult.diffSet ?? []) {
        if (q.state !== "equal") {
          const aPath = q.path1 && q.name1
            ? path.join(q.path1, q.name1)
            : null;
          const bPath = q.path2 && q.name2
            ? path.join(q.path2, q.name2)
            : null;

          const aContents = getContents(aPath);
          const bContents = getContents(bPath);

          if (aContents || bContents) {
            consola.error("Contents differ");
            consola.error(
              jestDiff.diff(aContents, bContents, {
                aAnnotation: aPath ?? undefined,
                bAnnotation: bPath ?? undefined,
                contextLines: 3,
              }),
            );
          }
        }
      }

      process.exit(1);
    }
    consola.success(`Contents equal`);
  }
}

// Templates can't be formatted directly (oxfmt corrupts .hbs), so check the
// rendered examples with the oxfmt config each template ships.
function checkExamplesFormatted(
  resolvedOutput: string,
  exampleIds: string[],
): void {
  let failed = false;
  for (const exampleId of exampleIds) {
    const exampleDir = path.join(resolvedOutput, exampleId);
    if (!fs.existsSync(path.join(exampleDir, ".oxfmtrc.json"))) {
      continue;
    }
    consola.info(`Checking formatting of ${exampleId}`);
    try {
      execFileSync(path.join("node_modules", ".bin", "oxfmt"), ["--check"], {
        cwd: exampleDir,
        stdio: "pipe",
      });
    } catch (e) {
      failed = true;
      const { stdout, stderr, message } = e as {
        stdout?: Buffer;
        stderr?: Buffer;
        message: string;
      };
      const output = `${stdout?.toString() ?? ""}${stderr?.toString() ?? ""}`;
      consola.error(
        `${exampleId} is not oxfmt-clean. Fix the template it comes from, then generate examples again.`,
      );
      // An empty output means oxfmt itself didn't run, e.g. the example isn't installed.
      consola.error(output || message);
    }
  }
  if (failed) {
    process.exit(1);
  }
  consola.success(`Examples are formatted`);
}

function getContents(aPath: string | null) {
  return aPath?.endsWith(".json")
    ? JSON.parse(
      fs.readFileSync(aPath, "utf-8"),
    )
    : aPath?.endsWith(".ts") || aPath?.endsWith(".tsx")
        || aPath?.endsWith(".js") || aPath?.endsWith(".jsx")
    ? fs.readFileSync(aPath, "utf-8")
    : null;
}

function copyExamples(
  resolvedOutput: string,
  tmpDir: tmp.DirResult,
  templatesWithSdkVersion: (readonly [ExampleTemplate, SdkVersion])[],
  isUsingOsdk: boolean,
): void {
  consola.info("Copying generated packages to output directory");
  for (
    const [template, sdkVersion] of templatesWithSdkVersion
  ) {
    const exampleId = sdkVersionedTemplateExampleId(
      template,
      sdkVersion,
      isUsingOsdk,
    );
    const exampleOutputPath = path.join(resolvedOutput, exampleId);
    const exampleTmpPath = path.join(tmpDir.name, exampleId);
    fs.rmSync(exampleOutputPath, { recursive: true, force: true });
    fs.mkdirSync(exampleOutputPath, { recursive: true });
    fs.cpSync(exampleTmpPath, exampleOutputPath, { recursive: true });
  }
  consola.success("Done");
}

interface Mutator {
  filePattern: string;
  mutate: (
    template: ExampleTemplate,
    existingContent: string,
    sdkVersion: SdkVersion,
    isUsingOsdk: boolean,
  ) => ModifyFile | DeleteFile;
}

interface ModifyFile {
  type: "modify";
  newContent: string;
}

interface DeleteFile {
  type: "delete";
}

const DELETE_NPM_RC: Mutator = {
  filePattern: ".npmrc",
  mutate: () => ({
    type: "delete",
  }),
};

const UPDATE_PACKAGE_JSON: Mutator = {
  filePattern: "package.json",
  mutate: (template, content, sdkVersion) => ({
    type: "modify",
    newContent: content
      .replace(
        // Use locally generated SDK in the monorepo
        "\"@osdk/e2e.generated.1.1.x\": \"latest\"",
        "\"@osdk/e2e.generated.1.1.x\": \"workspace:*\"",
      )
      .replace(
        // Use locally generated SDK in the monorepo
        "\"@osdk/e2e.generated.catchall\": \"latest\"",
        "\"@osdk/e2e.generated.catchall\": \"workspace:*\"",
      )
      .replace(
        // Use locally generated SDK in the monorepo
        /"@osdk\/client": "[\^~].*?"/,
        `"@osdk/client": "workspace:*"`,
      )
      .replace(
        // Use locally generated SDK in the monorepo
        /"@osdk\/react": "[\^~].*?"/,
        `"@osdk/react": "workspace:*"`,
      )
      .replace(
        /"@osdk\/aliases": "\^.*?"/,
        `"@osdk/aliases": "workspace:*"`,
      )
      .replace(
        // Use locally generated SDK in the monorepo
        /"@osdk\/oauth": "\^.*?"/,
        `"@osdk/oauth": "workspace:*"`,
      )
      .replace(
        // Use locally generated SDK in the monorepo
        /"@osdk\/widget.client-react": "\^.*?"/,
        `"@osdk/widget.client-react": "workspace:*"`,
      )
      .replace(
        // Use locally generated SDK in the monorepo
        /"@osdk\/widget.client": "\^.*?"/,
        `"@osdk/widget.client": "workspace:*"`,
      )
      .replace(
        // Use locally generated SDK in the monorepo
        /"@osdk\/widget.vite-plugin": "\^.*?"/,
        `"@osdk/widget.vite-plugin": "workspace:*"`,
      )
      .replace(
        // Follow monorepo package naming convention
        `"name": "${
          sdkVersionedTemplateExampleId(template, sdkVersion, true)
        }"`,
        `"name": "@osdk/examples.${
          sdkVersionedTemplateCanonicalId(template, sdkVersion)
        }"`,
      )
      .replace(
        // Follow monorepo package naming convention
        `"name": "${
          sdkVersionedTemplateExampleId(template, sdkVersion, false)
        }"`,
        `"name": "@osdk/examples.${
          sdkVersionedTemplateCanonicalId(template, sdkVersion)
        }-no-osdk"`,
      ),
  }),
};

const UPDATE_README: Mutator = {
  filePattern: "README.md",
  mutate: (template, _, sdkVersion, isUsingOsdk) => ({
    type: "modify",
    newContent: template.type === "create-app"
      ? appReadme(template, sdkVersion, isUsingOsdk)
      : widgetReadme(template, isUsingOsdk),
  }),
};

const MUTATORS: Mutator[] = [
  DELETE_NPM_RC,
  UPDATE_PACKAGE_JSON,
  UPDATE_README,
];

function templateCanonicalId(template: ExampleTemplate): string {
  return template.template.id.replace(/^template-/, "");
}

function sdkVersionedTemplateCanonicalId(
  template: ExampleTemplate,
  sdkVersion: SdkVersion,
): string {
  return `${templateCanonicalId(template)}-sdk-${sdkVersion}`;
}

function templateExampleId(template: ExampleTemplate): string {
  return `example-${templateCanonicalId(template)}`;
}

function sdkVersionedTemplateExampleId(
  template: ExampleTemplate,
  sdkVersion: SdkVersion,
  isUsingOsdk: boolean,
): string {
  return `${templateExampleId(template)}-sdk-${sdkVersion}${
    !isUsingOsdk ? "-no-osdk" : ""
  }`;
}

function appReadme(
  template: CreateAppTemplate,
  sdkVersion: SdkVersion,
  isUsingOsdk: boolean = true,
): string {
  return `# ${templateExampleId(template)}

This project was generated with [\`@osdk/create-app\`](https://www.npmjs.com/package/@osdk/create-app) from the \`${
    templateCanonicalId(template)
  }\` template. It is built against a locally generated SDK and a non-existent Foundry stack, so it is intended for reference purposes only.

To quickly create your own version of this template run the following command and answer the prompts based on your Developer Console application:

\`\`\`
npm create @osdk/app@latest -- --template ${templateCanonicalId(template)}${
    // Only surface --sdkVersion when the template offers more than one version;
    // for single-version templates create-app defaults to the only version.
    Object.keys(template.template.files).length > 1
      ? ` --sdkVersion ${sdkVersion}`
      : ""}${!isUsingOsdk ? " --skipOsdk" : ""}
\`\`\`

Alternatively check out the Developer Console docs for a full guide on creating and deploying frontend applications with the Ontology SDK.
`;
}

function widgetReadme(
  template: CreateWidgetTemplate,
  isUsingOsdk: boolean = true,
): string {
  return `# ${templateExampleId(template)}

This project was generated with [\`@osdk/create-widget\`](https://www.npmjs.com/package/@osdk/create-widget) from the \`${
    templateCanonicalId(template)
  }\` template. It is built against a locally generated SDK and a non-existent Foundry stack, so it is intended for reference purposes only.

To quickly create your own version of this template run the following command and answer the prompts based on your Custom Widgets widget set:

\`\`\`
npm create @osdk/widget@latest -- --template ${templateCanonicalId(template)}${
    !isUsingOsdk ? " --skipOsdk" : ""
  }
\`\`\`

Alternatively check out the Custom Widgets docs for a full guide on creating and deploying widgets.
`;
}
