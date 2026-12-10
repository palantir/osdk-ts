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

import type {
  InterfaceMetadata,
  ObjectMetadata,
  PropertySecurity,
} from "@osdk/api";
import invariant from "tiny-invariant";

import { extractNamespace } from "../../internal/conversions/extractNamespace.js";
import type { FetchedObjectTypeDefinition } from "../../ontology/OntologyProvider.js";
import { get$linkForInterface } from "./getDollarLink.js";
import type { InterfaceHolder } from "./InterfaceHolder.js";
import {
  InterfaceDefRef,
  ObjectDefRef,
  UnderlyingOsdkObject,
} from "./InternalSymbols.js";
import type { ObjectHolder } from "./ObjectHolder.js";

type PropertySecuritiesMap = {
  [propName: string]: PropertySecurity[] | PropertySecurity[][];
};

function extractValueByImplementation(
  underlying: Record<string, unknown>,
  impl: ObjectMetadata.InterfacePropertyImplementation,
  multiplicity: boolean,
): unknown {
  switch (impl.type) {
    case "localProperty":
      return underlying[impl.propertyApiName];
    case "structField": {
      const struct = underlying[impl.propertyApiName];
      if (struct == null) return undefined;
      return getStructField(
        struct,
        impl.propertyApiName,
        impl.structFieldApiName,
      );
    }
    case "struct": {
      const fieldMappings = Object.entries(impl.mapping);
      if (!multiplicity) {
        return Object.fromEntries(
          fieldMappings.map(([fieldName, fieldMapping]) => [
            fieldName,
            extractStructFieldValue(
              underlying[fieldMapping.propertyApiName],
              fieldMapping,
            ),
          ]),
        );
      }

      const propertyApiName = fieldMappings[0]?.[1].propertyApiName;
      invariant(
        propertyApiName != null,
        "Expected struct implementation to map at least one field",
      );
      invariant(
        fieldMappings.every(
          ([, fieldMapping]) =>
            fieldMapping.propertyApiName === propertyApiName,
        ),
        "Expected array struct implementation fields to use the same backing property",
      );
      const property = underlying[propertyApiName];
      if (property == null) return undefined;
      invariant(
        Array.isArray(property),
        `Expected '${propertyApiName}' to be an array`,
      );
      return property.map((value) =>
        Object.fromEntries(
          fieldMappings.map(([fieldName, fieldMapping]) => [
            fieldName,
            extractStructFieldValue(value, fieldMapping),
          ]),
        ),
      );
    }
    case "reduced":
      return extractValueByImplementation(
        underlying,
        impl.implementation,
        false,
      );
  }
}

function extractStructFieldValue(
  value: unknown,
  fieldMapping: ObjectMetadata.InterfacePropertyStructImplementation["mapping"][string],
): unknown {
  return fieldMapping.type === "structFieldOfProperty"
    ? getStructField(
        value,
        fieldMapping.propertyApiName,
        fieldMapping.structFieldApiName,
      )
    : value;
}

function getStructField(
  value: unknown,
  propertyApiName: string,
  structFieldApiName: string,
): unknown {
  if (value == null) return undefined;
  invariant(isStruct(value), `Expected '${propertyApiName}' to be a struct`);
  return value[structFieldApiName];
}

function isStruct(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value != null && !Array.isArray(value);
}

/** @internal */
export function createOsdkInterface<Q extends FetchedObjectTypeDefinition>(
  underlying: ObjectHolder,
  interfaceDef: InterfaceMetadata,
): InterfaceHolder {
  const [objApiNamespace] = extractNamespace(interfaceDef.apiName);
  const objDef = underlying[ObjectDefRef];
  const underlyingProperties = underlying as unknown as Record<string, unknown>;

  return Object.freeze(
    Object.defineProperties(
      {},
      {
        // first to minimize hidden classes
        [UnderlyingOsdkObject]: { value: underlying },

        $apiName: { value: interfaceDef.apiName, enumerable: true },
        $as: {
          value: underlying.$as,
          enumerable: false,
        },
        $objectType: {
          value: underlying.$objectType,
          enumerable: "$objectType" in underlying,
        },
        $primaryKey: {
          value: underlying.$primaryKey,
          enumerable: "$primaryKey" in underlying,
        },
        $objectSpecifier: {
          value: underlying.$objectSpecifier,
          enumerable: "$objectSpecifier" in underlying,
        },
        $title: {
          value: underlying.$title,
          enumerable: "$title" in underlying,
        },
        $rid: {
          value: (underlying as any).$rid,
          enumerable: "$rid" in underlying,
        },
        $clone: {
          value: clone,
          enumerable: false,
        },
        $propertySecurities: {
          value: remapPropertySecuritiesForInterface(
            underlying.$propertySecurities as unknown as
              | PropertySecuritiesMap
              | undefined,
            underlying[ObjectDefRef],
            interfaceDef,
            objApiNamespace,
          ),
          enumerable: "$propertySecurities" in underlying,
        },
        $__EXPERIMENTAL__NOT_SUPPORTED_YET__metadata: {
          value: {
            ObjectMetadata: underlying[ObjectDefRef],
            InterfaceMetadata: interfaceDef,
          },
          enumerable: false,
        },
        $__EXPERIMENTAL__NOT_SUPPORTED_YET__getFormattedValue: {
          value:
            underlying.$__EXPERIMENTAL__NOT_SUPPORTED_YET__getFormattedValue,
          enumerable: false,
        },

        $link: {
          get(this: InterfaceHolder) {
            return get$linkForInterface(this);
          },
        },

        [InterfaceDefRef]: { value: interfaceDef },

        ...Object.fromEntries(
          Object.keys(interfaceDef.properties).map((p) => {
            const [apiNamespace, apiName] = extractNamespace(p);
            const exposedName = apiNamespace === objApiNamespace ? apiName : p;
            const impl =
              objDef.interfaceImplementations?.[interfaceDef.apiName]?.[p];

            if (impl != null) {
              const value = extractValueByImplementation(
                underlyingProperties,
                impl,
                interfaceDef.properties[p].multiplicity === true,
              );
              return [
                exposedName,
                {
                  enumerable: value !== undefined,
                  value,
                },
              ];
            }

            const targetPropName =
              objDef.interfaceMap![interfaceDef.apiName][p];

            return [
              exposedName,
              {
                enumerable: targetPropName in underlying,
                value: underlying[targetPropName as keyof typeof underlying],
              },
            ];
          }),
        ),
      },
    ) as InterfaceHolder,
  );
  function clone(update: Record<string, any> | undefined) {
    if (update == null) {
      return underlying.$clone().$as(interfaceDef);
    }

    for (const key of Object.keys(update)) {
      if (!(key in interfaceDef.properties)) {
        throw new Error(
          `Invalid property ${key} for interface ${interfaceDef.apiName}`,
        );
      }
    }

    const remappedProps = Object.fromEntries(
      Object.keys(update)
        .map((p) => mapProperty(p, update[p]))
        .filter((x) => x != null),
    );

    return underlying.$clone(remappedProps).$as(interfaceDef);
  }
  function mapProperty(propertyName: string, value: any) {
    const objDef = underlying[ObjectDefRef];
    const targetPropName =
      objDef.interfaceMap![interfaceDef.apiName][propertyName];
    // If the underlying object does not implement the SPT, throw errors
    if (targetPropName == null) {
      throw new Error(
        `Cannot clone interface with ${propertyName} as property is not implemented by the underlying object type ${objDef.apiName}`,
      );
    }
    return [targetPropName, value];
  }
}

function remapPropertySecuritiesForInterface(
  underlyingSecurities: PropertySecuritiesMap | undefined,
  objDef: FetchedObjectTypeDefinition,
  interfaceDef: InterfaceMetadata,
  objApiNamespace: string | undefined,
): PropertySecuritiesMap | undefined {
  if (underlyingSecurities == null) return undefined;

  const inverseMap = objDef.inverseInterfaceMap?.[interfaceDef.apiName] ?? {};
  const implementations =
    objDef.interfaceImplementations?.[interfaceDef.apiName];
  const remapped: PropertySecuritiesMap = {};

  for (const objPropName of Object.keys(underlyingSecurities)) {
    if (objPropName === "$primaryKey" || objPropName === "$title") {
      remapped[objPropName] = underlyingSecurities[objPropName];
      continue;
    }
    const interfacePropName = inverseMap[objPropName];
    if (
      interfacePropName == null ||
      implementations?.[interfacePropName] != null
    ) {
      continue;
    }

    const [apiNamespace, apiName] = extractNamespace(interfacePropName);
    const key = apiNamespace === objApiNamespace ? apiName : interfacePropName;
    remapped[key] = underlyingSecurities[objPropName];
  }

  // Complex implementations are absent from the inverse map, and one backing
  // property can supply security metadata for several interface properties.
  for (const interfacePropName of Object.keys(interfaceDef.properties)) {
    const impl = implementations?.[interfacePropName];
    if (impl == null) continue;

    const securities = extractSecuritiesByImplementation(
      underlyingSecurities,
      impl,
    );
    if (securities == null) continue;

    const [apiNamespace, apiName] = extractNamespace(interfacePropName);
    const key = apiNamespace === objApiNamespace ? apiName : interfacePropName;
    remapped[key] = securities;
  }
  return remapped;
}

function extractSecuritiesByImplementation(
  underlyingSecurities: PropertySecuritiesMap,
  impl: ObjectMetadata.InterfacePropertyImplementation,
): PropertySecurity[] | PropertySecurity[][] | undefined {
  switch (impl.type) {
    case "localProperty":
    case "structField":
      return underlyingSecurities[impl.propertyApiName];
    case "reduced":
      return extractSecuritiesByImplementation(
        underlyingSecurities,
        impl.implementation,
      );
    case "struct": {
      const fieldMappings = Object.values(impl.mapping);
      const propertyApiName = fieldMappings[0]?.propertyApiName;
      if (propertyApiName == null) return undefined;

      invariant(
        fieldMappings.every(
          (fieldMapping) => fieldMapping.propertyApiName === propertyApiName,
        ),
        "Expected struct implementation fields to use the same backing property",
      );
      return underlyingSecurities[propertyApiName];
    }
  }
}
