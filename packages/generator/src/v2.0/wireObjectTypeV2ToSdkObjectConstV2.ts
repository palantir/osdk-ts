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

import type { ObjectMetadata } from "@osdk/api";
import type {
  ObjectTypeFullMetadata,
  OntologyValueType,
  PropertyApiName,
  SharedPropertyTypeApiName,
  ValueTypeApiName,
  ValueTypeConstraint,
} from "@osdk/foundry.ontologies";
import { wireObjectTypeFullMetadataToSdkObjectMetadata } from "@osdk/generator-converters";
import consola from "consola";
import { EnhancedInterfaceType } from "../GenerateContext/EnhancedInterfaceType.js";
import { EnhancedObjectType } from "../GenerateContext/EnhancedObjectType.js";
import type { EnhancedOntologyDefinition } from "../GenerateContext/EnhancedOntologyDefinition.js";
import { ForeignType } from "../GenerateContext/ForeignType.js";
import type { GenerateContext } from "../GenerateContext/GenerateContext.js";
import { getObjectImports } from "../shared/getObjectImports.js";
import { propertyJsdoc } from "../shared/propertyJsdoc.js";
import { stringify } from "../util/stringify.js";
import { stringUnionFrom } from "../util/stringUnionFrom.js";

type PropertyApiNameUnion = PropertyApiName | SharedPropertyTypeApiName;

export function getRequiredProps(
  objectType: ObjectTypeFullMetadata["objectType"],
  properties: ObjectMetadata["properties"],
): string[] {
  const requiredKeys = new Set([objectType.primaryKey]);
  for (
    const [propertyName, property] of Object.entries(objectType.properties)
  ) {
    if (
      property.dataConstraints?.nullability === "NOT_NULLABLE"
      && properties[propertyName]?.type !== "externalTabular"
    ) {
      requiredKeys.add(propertyName);
    }
  }

  return [...requiredKeys].sort();
}

/** @internal */
export function wireObjectTypeV2ToSdkObjectConstV2(
  wireObject: ObjectTypeFullMetadata,
  { ontology, forInternalUse }: Pick<
    GenerateContext,
    "ontology" | "forInternalUse"
  >,
  currentFilePath: string,
) {
  const object = ontology.requireObjectType(
    wireObject.objectType.apiName,
    true,
  );
  if (object instanceof ForeignType) {
    throw new Error("Should not be generating types for an external type");
  }
  const uniqueLinkTargetTypes = new Set(
    wireObject.linkTypes.map(a =>
      ontology.requireObjectType(a.objectTypeApiName, false)
    ),
  );

  const definition = wireObjectTypeFullMetadataToSdkObjectMetadata(
    object.raw,
    true,
    consola,
  );

  const objectDefIdentifier = object.getDefinitionIdentifier(true);

  const objectSetIdentifier = `${object.shortApiName}.ObjectSet`;
  const propertyKeysIdentifier = `${object.shortApiName}.PropertyKeys`;
  // const osdkObjectPropsIdentifier = `OsdkObjectProps$${objectDefIdentifier}`;
  const osdkObjectPropsIdentifier = `${object.shortApiName}.Props`;
  const osdkObjectStrictPropsIdentifier = `${object.shortApiName}.StrictProps`;
  const osdkObjectLinksIdentifier = `${object.shortApiName}.Links`;
  const osdkObjectIdentifier = `${object.shortApiName}.OsdkObject`;

  const identifiers: Identifiers = {
    objectDefIdentifier: object.shortApiName,
    osdkObjectLinksIdentifier,
    osdkObjectPropsIdentifier,
    osdkObjectStrictPropsIdentifier,
    objectSetIdentifier,
    osdkObjectIdentifier,
    propertyKeysIdentifier,
  };

  function getV2Types(
    object: EnhancedObjectType,
    forInternalUse: boolean = false,
  ) {
    const hasExternalTabular = Object.values(definition.properties)
      .some(property => property.type === "externalTabular");

    return `import type {
      PropertyKeys as $PropertyKeys,  
      ObjectTypeDefinition as $ObjectTypeDefinition,
      ObjectMetadata as $ObjectMetadata,
      ${hasExternalTabular ? "ExternalTabular as $ExternalTabular," : ""}
    } from "${forInternalUse ? "@osdk/api" : "@osdk/client"}";
     import type {
      ObjectSet as $ObjectSet, 
      Osdk as $Osdk,
      OsdkObject as $OsdkObject,
      PropertyValueWireToClient as $PropType,
      SingleLinkAccessor  as $SingleLinkAccessor,
    } from "${forInternalUse ? "@osdk/api" : "@osdk/client"}";


    export namespace ${object.shortApiName} {

      ${createPropertyKeys(object)}


      ${createLinks(ontology, object, "Links")}

      ${createProps(object, "Props", false, ontology.raw.valueTypes)}
      ${createProps(object, "StrictProps", true, ontology.raw.valueTypes)}

      ${createObjectSet(object, identifiers)}
      
      ${createOsdkObject(object, "OsdkInstance", identifiers)}
    }    



    ${createDefinition(object, ontology, object.shortApiName, identifiers)}
    `;
  }

  const imports = getObjectImports(
    uniqueLinkTargetTypes,
    definition.apiName,
    currentFilePath,
    true,
  );

  return `${imports}${getV2Types(object, forInternalUse)}

    export const ${object.shortApiName}
    = {
      type: "${object instanceof EnhancedObjectType ? "object" : "interface"}",
      apiName: "${object.fullApiName}",
      osdkMetadata: $osdkMetadata,
      primaryKeyApiName: "${definition.primaryKeyApiName}",
      primaryKeyType: "${definition.primaryKeyType}",
      internalDoNotUseMetadata: {
        rid: "${definition.rid}",
      },
    } satisfies ${objectDefIdentifier} & { internalDoNotUseMetadata: { rid: string } } as ${objectDefIdentifier};`;
}

export interface Identifiers extends
  Record<
    | "osdkObjectIdentifier"
    | "propertyKeysIdentifier"
    | "osdkObjectPropsIdentifier"
    | "objectDefIdentifier"
    | "osdkObjectLinksIdentifier"
    | "osdkObjectStrictPropsIdentifier"
    | "objectSetIdentifier",
    string
  >
{}

export function createOsdkObject(
  object: EnhancedObjectType | EnhancedInterfaceType,
  identifier: string,
  {
    osdkObjectPropsIdentifier,
    objectDefIdentifier,
    osdkObjectStrictPropsIdentifier,
    osdkObjectLinksIdentifier,
  }: Identifiers,
) {
  const definition = object.getCleanedUpDefinition(true);
  return `
    export type ${identifier}<
      OPTIONS extends never | "$rid" = never,
      K extends keyof ${osdkObjectPropsIdentifier}= keyof ${osdkObjectPropsIdentifier},
    > 
    = $Osdk.Instance<
        ${objectDefIdentifier}, 
        OPTIONS,
        K
      >;
   

    /** @deprecated use ${identifier} */
    export type OsdkObject<
      OPTIONS extends never | "$rid" = never,
      K extends keyof ${osdkObjectPropsIdentifier}= keyof ${osdkObjectPropsIdentifier},
    > = ${identifier}<OPTIONS, K>;
  ;
    `;
}

export function createObjectSet(
  object: EnhancedObjectType | EnhancedInterfaceType,
  {
    objectDefIdentifier,
    objectSetIdentifier,
    propertyKeysIdentifier,
    osdkObjectIdentifier,
  }: Identifiers,
) {
  return `
export interface ObjectSet extends 
$ObjectSet<${objectDefIdentifier},

${objectSetIdentifier}
>
{

}
`;
}

function maybeStripNamespace(
  type: EnhancedInterfaceType | EnhancedObjectType,
  q: string,
) {
  if (
    type.apiNamespace && q.startsWith(`${type.apiNamespace}.`)
  ) {
    return q.slice(type.apiNamespace.length + 1);
  } else {
    return q;
  }
}

export function createProps(
  type: EnhancedInterfaceType | EnhancedObjectType,
  identifier: string,
  strict: boolean,
  valueTypeMetadata: Record<ValueTypeApiName, OntologyValueType>,
): string {
  if (identifier === "StrictProps") {
    return `export type StrictProps = Props`;
  }
  const definition = type.getCleanedUpDefinition(true);
  const propertyMetadata = type instanceof EnhancedObjectType
    ? type.raw.objectType.properties
    : type instanceof EnhancedInterfaceType
    ? type.raw.properties
    : undefined;
  return `export interface ${identifier} {
${
    stringify(definition.properties, {
      "*": (propertyDefinition, _, apiName) => {
        const metadata = propertyMetadata
          ? (propertyMetadata as Record<PropertyApiNameUnion, any>)[apiName]
          : undefined;
        return [
          `${
            propertyJsdoc(propertyDefinition, metadata, {
              apiName,
            })
          }readonly "${maybeStripNamespace(type, apiName)}"`,
          (typeof propertyDefinition.type === "object"
            ? remapStructType(propertyDefinition.type)
            : getPropTypeOrValueTypeEnum(
              propertyDefinition,
              valueTypeMetadata,
            ))
          + `${propertyDefinition.multiplicity ? "[]" : ""}${
            propertyDefinition.nullable
              || (!strict
                && !(definition.type === "object"
                  && definition.primaryKeyApiName === apiName))
              ? `| undefined`
              : ""
          }`,
        ] as [string, string];
      },
    })
  }
    }`;
}

export function createDefinition(
  object: EnhancedObjectType | EnhancedInterfaceType,
  ontology: EnhancedOntologyDefinition,
  identifier: string,
  {
    objectDefIdentifier,
    objectSetIdentifier,
    osdkObjectPropsIdentifier,
    osdkObjectStrictPropsIdentifier,
    osdkObjectLinksIdentifier,
  }: Identifiers,
) {
  const definition = object.getCleanedUpDefinition(true);
  const requiredProps = object instanceof EnhancedObjectType
    ? getRequiredProps(object.raw.objectType, definition.properties)
    : [];
  const propertyMetadata = object instanceof EnhancedObjectType
    ? object.raw.objectType.properties
    : object instanceof EnhancedInterfaceType
    ? object.raw.properties
    : undefined;
  return `
    export interface ${identifier} extends ${
    object instanceof EnhancedObjectType
      ? `$ObjectTypeDefinition`
      : `$InterfaceDefinition`
  } {
      osdkMetadata: typeof $osdkMetadata;
      type: "${object instanceof EnhancedObjectType ? "object" : "interface"}";
      apiName: "${object.fullApiName}";${
    object instanceof EnhancedObjectType && definition.type === "object"
      ? `
      primaryKeyApiName: "${definition.primaryKeyApiName}";
      primaryKeyType: "${definition.primaryKeyType}";`
      : ""
  }
      __DefinitionMetadata?: {
      objectSet: ${objectSetIdentifier};
      props: ${osdkObjectPropsIdentifier};
      linksType: ${osdkObjectLinksIdentifier};
      strictProps: ${osdkObjectStrictPropsIdentifier};
      ${
    object instanceof EnhancedObjectType
      ? `requiredProps: ${stringUnionFrom(requiredProps)};\n      `
      : ""
  }${
    stringify(definition, {
      links: (_value) =>
        `{
        ${
          definition.type === "interface"
            ? stringify(definition.links, {
              "*": (linkDefinition) =>
                `$InterfaceMetadata.Link<${
                  linkDefinition.targetType === "interface"
                    ? ontology.requireInterfaceType(
                      linkDefinition.targetTypeApiName,
                    )
                      .getImportedDefinitionIdentifier(true)
                    : ontology.requireObjectType(
                      linkDefinition.targetTypeApiName,
                    ).getImportedDefinitionIdentifier(true)
                }, ${linkDefinition.multiplicity}>`,
            })
            : stringify(definition.links, {
              "*": (linkDefinition) =>
                `$ObjectMetadata.Link<${
                  ontology.requireObjectType(linkDefinition.targetType)
                    .getImportedDefinitionIdentifier(true)
                }, ${linkDefinition.multiplicity}>`,
            })
        }
        
      }`,
      properties: (_value) => (`{
        ${
        stringify(definition.properties, {
          "*": (propertyDefinition, _, apiName) => {
            const hasMainValue = propertyDefinition.mainValue?.fields != null;
            const hasReducers = propertyDefinition.hasReducers === true;

            let extraParams = "";
            if (hasMainValue || hasReducers) {
              const mainValueParam = hasMainValue
                ? JSON.stringify(propertyDefinition.mainValue!.fields)
                : "undefined";
              const hasReducersParam = hasReducers ? "true" : "false";
              extraParams = `, ${mainValueParam}, ${hasReducersParam}`;
            }

            return [
              `${
                propertyJsdoc(
                  propertyDefinition,
                  (propertyMetadata as Record<PropertyApiNameUnion, any>)[
                    apiName
                  ],
                  {
                    apiName,
                  },
                )
              }"${maybeStripNamespace(object, apiName)}"`,
              `$PropertyDef<${JSON.stringify(propertyDefinition.type)}, "${
                propertyDefinition.nullable ? "nullable" : "non-nullable"
              }", "${
                propertyDefinition.multiplicity ? "array" : "single"
              }"${extraParams}>`,
            ] as [string, string];
          },
        })
      }
      }`),
    })
  }
  } 
}
  `;
}

export function createLinks(
  ontology: EnhancedOntologyDefinition,
  object: EnhancedObjectType | EnhancedInterfaceType,
  identifier: string,
) {
  const definition = object.getCleanedUpDefinition(true);

  return `
    ${
    Object.keys(definition.links).length === 0
      ? `export type ${identifier} = {};`
      : `
        export interface ${identifier}  {
${
        stringify(definition.links, {
          "*": (definition, _, key) => {
            const linkTarget = ontology.requireObjectType(
              definition.targetType,
            )
              .getImportedDefinitionIdentifier(true);

            return [
              `readonly ${key}`,
              `${
                definition.multiplicity
                  ? `${linkTarget}.ObjectSet`
                  : `$SingleLinkAccessor<${linkTarget}>`
              }
          `,
            ];
          },
        })
      }
    }
    `
  }`;
}

export function createPropertyKeys(
  type: EnhancedObjectType | EnhancedInterfaceType,
) {
  const properties = Object.keys(type.getCleanedUpDefinition(true).properties)
    .sort((a, b) => a.localeCompare(b));
  return `export type PropertyKeys = ${
    stringUnionFrom(
      properties.map((a) => maybeStripNamespace(type, a)),
    )
  };`;
}

function remapStructType(structType: Record<string, any>): string {
  let output = `{`;
  Object.entries(structType).sort(([a], [b]) => a.localeCompare(b)).map((
    [key, value],
  ) => output += `${key}:$PropType[${JSON.stringify(value)}]|undefined;`);
  output += "}";
  return output;
}

function getPropTypeOrValueTypeEnum(
  propertyDefinition: ObjectMetadata.Property,
  valueTypeMetadata: Record<ValueTypeApiName, OntologyValueType>,
): string {
  if (propertyDefinition.typeMetadata?.type === "externalTabular") {
    return `$ExternalTabular<${
      JSON.stringify(propertyDefinition.typeMetadata.columns)
    }>`;
  }

  const defaultPropString = `$PropType[${
    JSON.stringify(propertyDefinition.type)
  }]`;
  if (
    !(propertyDefinition.type === "string"
      || propertyDefinition.type === "boolean")
    || !propertyDefinition.valueTypeApiName
  ) {
    return defaultPropString;
  }
  const valueType = valueTypeMetadata[propertyDefinition.valueTypeApiName];
  if (valueType == null) {
    return defaultPropString;
  }

  let enumValues: string[] | undefined;
  let shouldWrapWithParentheses = false;
  for (const constraint of valueType.constraints) {
    const isArrayConstraint = constraint.type === "array";
    const enumConstraint = isArrayConstraint
      ? constraint.valueConstraint
      : constraint;
    if (!enumConstraint) continue;

    const values = maybeGetEnumValues(propertyDefinition.type, enumConstraint);
    if (values === undefined) continue;
    shouldWrapWithParentheses ||= isArrayConstraint;

    // Keep values allowed by every enum constraint.
    if (enumValues === undefined) {
      enumValues = values;
    } else {
      const allowedValues = new Set(values);
      enumValues = enumValues.filter(value => allowedValues.has(value));
    }
  }

  if (enumValues === undefined) return defaultPropString;
  const enumString = propertyDefinition.type === "string"
    ? stringUnionFrom(enumValues)
    : enumValues.join(" | ") || "never";
  return shouldWrapWithParentheses ? `(${enumString})` : enumString;
}

function maybeGetEnumValues(
  propertyType: "string" | "boolean",
  constraint: ValueTypeConstraint,
): string[] | undefined {
  if (constraint.type !== "enum") return undefined;
  if (propertyType === "string") {
    return constraint.options.map(value => String(value));
  }
  return constraint.options.flatMap(value => {
    if (typeof value === "boolean") return [String(value)];
    // Nullability comes from the property definition.
    if (value != null) {
      consola.warn(`Unexpected boolean value in enum: ${value}. Ignoring.`);
    }
    return [];
  });
}
