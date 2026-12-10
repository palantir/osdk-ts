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

import * as fs from "fs";
import * as path from "path";

import { TYPESCRIPT_OSDK_SNIPPETS } from "@osdk/typescript-sdk-docs";
import { consola } from "consola";
import Mustache from "mustache";

import type { ActionType } from "../action/ActionType.js";
import type { OntologyDefinition } from "../common/OntologyDefinition.js";
import { OntologyEntityTypeEnum } from "../common/OntologyEntityTypeEnum.js";
import { extractNamespace, withoutNamespace } from "../defineOntology.js";
import { getFlattenedInterfaceProperties } from "../interface/getFlattenedInterfaceProperties.js";
import {
  getInterfacePropertyTypeType,
  isInterfacePropertyArray,
  type InterfacePropertyType,
} from "../interface/InterfacePropertyType.js";
import type { InterfaceType } from "../interface/InterfaceType.js";
import type { ObjectType } from "../object/ObjectType.js";
import {
  actionSnippets,
  interfaceSnippets,
  objectSnippets,
  snippetNameMapping,
} from "./snippetTypes.js";

const ORDERABLE_TYPES = new Set([
  "boolean",
  "byte",
  "date",
  "decimal",
  "double",
  "float",
  "integer",
  "long",
  "short",
  "string",
  "timestamp",
]);

export function createCodeSnippets(
  ontology: OntologyDefinition,
  packageName: string | undefined,
  outputDir: string | undefined,
): void {
  if (outputDir === undefined) {
    outputDir = "./code-snippets";
  }
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  if (packageName === undefined) {
    packageName = "";
  }
  consola.info("Generating code snippets to ", outputDir);
  for (const type of Object.values(OntologyEntityTypeEnum)) {
    for (const object of Object.values(ontology[type])) {
      let snippet = {};
      switch (type) {
        case OntologyEntityTypeEnum.OBJECT_TYPE:
          snippet = generateObjectSnippet(object, packageName);
          break;
        case OntologyEntityTypeEnum.ACTION_TYPE:
          snippet = generateActionSnippet(object, packageName);
          break;
        case OntologyEntityTypeEnum.INTERFACE_TYPE:
          snippet = generateInterfaceSnippet(object, packageName);
          break;
        default:
          continue;
      }
      fs.writeFileSync(
        path.join(outputDir, object.apiName),
        JSON.stringify(snippet),
      );
    }
  }
  consola.info("Finished Code Snippet Generation");
}

function generateInterfaceSnippet(
  interfaceType: InterfaceType,
  packageName: string,
) {
  const identifier = withoutNamespace(interfaceType.apiName);
  const properties = Object.entries(
    getFlattenedInterfaceProperties(interfaceType),
  ).map(([name, prop]) => ({
    name: sdkPropertyName(interfaceType.apiName, name),
    prop,
  }));
  const orderableStringProp = properties.find(
    ({ prop }) => isScalarString(prop) && isOrderable(prop),
  )?.name;
  const orderableProp =
    orderableStringProp ??
    properties.find(({ prop }) => isOrderable(prop))?.name;
  const stringProp =
    orderableStringProp ??
    properties.find(({ prop }) => isScalarString(prop))?.name;

  const interfaceContext = {
    interfaceApiName: identifier,
    packageName: packageName,
    objectOrInterfaceApiName: identifier,
    propertyNames: properties
      .map(({ name }) => JSON.stringify(name))
      .join(", "),
    interfaceName: interfaceType.displayMetadata.displayName,
  };

  return getSnippets(interfaceSnippets, interfaceContext, {
    loadOrderedInterfacesReference:
      orderableProp !== undefined ? { property: orderableProp } : false,
    searchInterfacesReference:
      stringProp !== undefined ? { property: stringProp } : false,
  });
}

function generateObjectSnippet(objectType: ObjectType, packageName: string) {
  const identifier = withoutNamespace(objectType.apiName);
  const objectContext = {
    objectType: identifier,
    packageName: packageName,
    objectOrInterfaceApiName: identifier,
    titleProperty: objectType.titlePropertyApiName,
    propertyNames: (objectType.properties ?? [])
      .map((prop) => JSON.stringify(prop.apiName))
      .join(", "),
  };
  return getSnippets(objectSnippets, objectContext);
}

function generateActionSnippet(actionType: ActionType, packageName: string) {
  const actionContext = {
    actionApiName: actionIdentifier(actionType.apiName),
    packageName: packageName,
    // Maker has no sample values to fill in, and an empty parameter object
    // doesn't compile when the action has required parameters.
    hasTypedParameters: true,
  };
  return getSnippets(actionSnippets, actionContext);
}

// Snippets must use the name the TypeScript SDK generator exports. It drops
// each hyphen and capitalizes the next character, but leaves the first letter
// and any underscores alone.
function actionIdentifier(apiName: string): string {
  return withoutNamespace(apiName).replace(/-./gu, (segment) =>
    segment.charAt(1).toUpperCase(),
  );
}

// OSDK shortens properties in the interface's own namespace to bare names,
// while properties from other or nested namespaces stay fully qualified.
function sdkPropertyName(
  interfaceApiName: string,
  propertyApiName: string,
): string {
  const interfaceNamespace = extractNamespace(interfaceApiName);
  return interfaceNamespace !== "" &&
    extractNamespace(propertyApiName) === interfaceNamespace
    ? withoutNamespace(propertyApiName)
    : propertyApiName;
}

function isScalarString(prop: InterfacePropertyType): boolean {
  if (isInterfacePropertyArray(prop)) {
    return false;
  }
  const type = getInterfacePropertyTypeType(prop);
  return (
    type === "string" || (typeof type === "object" && type.type === "string")
  );
}

function isOrderable(prop: InterfacePropertyType): boolean {
  if (isInterfacePropertyArray(prop)) {
    return false;
  }
  const type = getInterfacePropertyTypeType(prop);
  if (typeof type === "object" && type.type === "string") {
    // Sorting requires exact matching, while prefix filtering does not.
    return type.supportsExactMatching !== false;
  }
  return ORDERABLE_TYPES.has(typeof type === "string" ? type : type.type);
}

function getSnippets<
  T extends
    | typeof interfaceSnippets
    | typeof actionSnippets
    | typeof objectSnippets,
>(
  snippetType: T,
  context: Record<string, string | boolean>,
  perTemplate?: Partial<
    Record<Extract<keyof T, string>, Record<string, string> | false>
  >,
): Record<string, string> {
  const overrides: ReadonlyMap<
    string,
    Record<string, string> | false | undefined
  > = new Map(Object.entries(perTemplate ?? {}));
  const allSnippets: Record<string, string> = {};
  for (const templateName of Object.keys(snippetType).filter(
    (key) => isNaN(Number(key)) && overrides.get(key) !== false,
  )) {
    const extra = overrides.get(templateName);
    const snippetContext = extra ? { ...context, ...extra } : context;
    const versions = Object.values(TYPESCRIPT_OSDK_SNIPPETS.versions);
    const latestTemplate =
      versions
        .slice()
        .reverse()
        .find((v) => v.snippets[templateName])
        ?.snippets[templateName].at(-1)?.template ?? "";
    const renderedTemplate = Mustache.render(latestTemplate, snippetContext);
    const snippetName = snippetNameMapping.get(templateName);

    allSnippets[
      snippetName !== undefined
        ? Mustache.render(snippetName, snippetContext)
        : templateName
    ] = renderedTemplate;
  }
  return allSnippets;
}
