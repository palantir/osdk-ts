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

import type {
  InterfaceMetadata,
  NullabilityAdherence,
  ObjectMetadata,
} from "@osdk/api";
import type {
  InterfacePropertyLocalPropertyImplementation,
  InterfaceToObjectTypeMappings,
  InterfaceToObjectTypeMappingsV2,
  InterfaceTypeApiName,
  OntologyObjectV2,
  PropertySecurities,
} from "@osdk/foundry.ontologies";
import invariant from "tiny-invariant";

import type { DerivedPropertyRuntimeMetadata } from "../derivedProperties/derivedPropertyRuntimeMetadata.js";
import { extractNamespace } from "../internal/conversions/extractNamespace.js";
import type { MinimalClient } from "../MinimalClientContext.js";
import { type FetchedObjectTypeDefinition } from "../ontology/OntologyProvider.js";
import {
  createOsdkObject,
  NO_UNCASTABLE_PROPERTIES,
} from "./convertWireToOsdkObjects/createOsdkObject.js";
import type { InterfaceHolder } from "./convertWireToOsdkObjects/InterfaceHolder.js";
import type { ObjectHolder } from "./convertWireToOsdkObjects/ObjectHolder.js";
import type { SimpleOsdkProperties } from "./SimpleOsdkProperties.js";

/**
 * If interfaceApiName is not undefined, converts the instances of the
 * interface into their respective
 * underlying concrete types and then returns the $as() representation
 * for the consumers.
 *
 * Otherwise just does the conversion
 *
 * May mutate in place for performance reasons. If you need a clean copy,
 * keep it first.
 *
 * However, you must use the returned value, which will be whatever is correct.
 *
 * @internal
 * @param interfaceApiName - if undefined
 */
export async function convertWireToOsdkObjects(
  client: MinimalClient,
  objects: OntologyObjectV2[],
  interfaceApiName: string,
  derivedPropertyTypeByName: DerivedPropertyRuntimeMetadata,
  propertySecurities: PropertySecurities[] | undefined,
  forceRemoveRid?: boolean,
  selectedProps?: ReadonlyArray<string>,
  strictNonNull?: NullabilityAdherence,
  interfaceToObjectTypeMappings?: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappings
  >,
  interfaceToObjectTypeMappingsV2?: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappingsV2
  >,
  objectDefsByApiName?: Record<string, ObjectMetadata>,
  includeAllBaseObjectProperties?: boolean,
  uncastablePropertiesOverride?: readonly string[],
): Promise<Array<InterfaceHolder>>;
export async function convertWireToOsdkObjects(
  client: MinimalClient,
  objects: OntologyObjectV2[],
  interfaceApiName: undefined,
  derivedPropertyTypeByName: DerivedPropertyRuntimeMetadata,
  propertySecurities: PropertySecurities[] | undefined,
  forceRemoveRid?: boolean,
  selectedProps?: ReadonlyArray<string>,
  strictNonNull?: NullabilityAdherence,
  interfaceToObjectTypeMappings?: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappings
  >,
  interfaceToObjectTypeMappingsV2?: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappingsV2
  >,
  objectDefsByApiName?: Record<string, ObjectMetadata>,
  includeAllBaseObjectProperties?: boolean,
  uncastablePropertiesOverride?: readonly string[],
): Promise<Array<ObjectHolder>>;
export async function convertWireToOsdkObjects(
  client: MinimalClient,
  objects: OntologyObjectV2[],
  interfaceApiName: string | undefined,
  derivedPropertyTypeByName: DerivedPropertyRuntimeMetadata,
  propertySecurities: PropertySecurities[] | undefined,
  forceRemoveRid?: boolean,
  selectedProps?: ReadonlyArray<string>,
  strictNonNull?: NullabilityAdherence,
  interfaceToObjectTypeMappings?: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappings
  >,
  interfaceToObjectTypeMappingsV2?: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappingsV2
  >,
  objectDefsByApiName?: Record<string, ObjectMetadata>,
  includeAllBaseObjectProperties?: boolean,
  uncastablePropertiesOverride?: readonly string[],
): Promise<Array<ObjectHolder | InterfaceHolder>>;
/**
 * @internal
 */
export async function convertWireToOsdkObjects(
  client: MinimalClient,
  objects: OntologyObjectV2[],
  interfaceApiName: string | undefined,
  derivedPropertyTypeByName: DerivedPropertyRuntimeMetadata,
  propertySecurities: PropertySecurities[] | undefined,
  forceRemoveRid: boolean = false,
  selectedProps?: ReadonlyArray<string>,
  strictNonNull: NullabilityAdherence = false,
  interfaceToObjectTypeMappings: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappings
  > = {},
  interfaceToObjectTypeMappingsV2: Record<
    InterfaceTypeApiName,
    InterfaceToObjectTypeMappingsV2
  > = {},
  objectDefsByApiName?: Record<string, ObjectMetadata>,
  includeAllBaseObjectProperties: boolean = false,
  uncastablePropertiesOverride?: readonly string[],
): Promise<Array<ObjectHolder | InterfaceHolder>> {
  fixObjectPropertiesInPlace(objects, forceRemoveRid);

  // prefer V2 mappings if non-empty, otherwise fall back to V1
  const effectiveMappings =
    Object.keys(interfaceToObjectTypeMappingsV2).length > 0
      ? convertInterfaceToObjectTypeMappingsV2ToV1(
          interfaceToObjectTypeMappingsV2,
        )
      : interfaceToObjectTypeMappings;

  const isInterfaceScoped = Object.keys(effectiveMappings).length > 0;
  const objectDefs = await getObjectDefinitions(
    client,
    objects,
    objectDefsByApiName,
  );
  const ret = [];
  for (const rawObj of objects) {
    const objectDef = objectDefs.get(rawObj.$apiName);
    invariant(objectDef, `Missing definition for '${rawObj.$apiName}'`);

    const interfaceToObjMapping =
      interfaceApiName && isInterfaceScoped
        ? effectiveMappings[interfaceApiName as InterfaceTypeApiName][
            rawObj.$apiName
          ]
        : undefined;

    const ifaceSelected =
      interfaceApiName && interfaceToObjMapping
        ? selectedProps
          ? Object.keys(interfaceToObjMapping).filter((val) => {
              selectedProps?.includes(interfaceToObjMapping[val]);
            })
          : [
              ...Object.values(interfaceToObjMapping),
              objectDef.primaryKeyApiName,
            ]
        : undefined;

    // default value for when we are checking an object
    let objProps;

    let conforming = true;
    if (interfaceApiName && ifaceSelected) {
      invariantInterfacesAsViews(objectDef, interfaceApiName, client);

      objProps = ifaceSelected;
    } else {
      objProps = selectedProps ?? Object.keys(objectDef.properties);
    }

    conforming &&= isConforming(client, objectDef, rawObj, objProps);

    if (strictNonNull === "throw" && !conforming) {
      throw new Error(
        "Unable to safely convert objects as some non nullable properties are null",
      );
    } else if (strictNonNull === "drop" && !conforming) {
      continue;
    }

    const uncastableProperties =
      uncastablePropertiesOverride != null
        ? uncastablePropertiesOverride.length > 0
          ? Object.freeze([...uncastablePropertiesOverride])
          : NO_UNCASTABLE_PROPERTIES
        : interfaceApiName && isInterfaceScoped
          ? getUncastableProperties(
              objectDef,
              interfaceApiName,
              selectedProps,
              includeAllBaseObjectProperties,
            )
          : NO_UNCASTABLE_PROPERTIES;

    let osdkObject: ObjectHolder | InterfaceHolder = createOsdkObject(
      client,
      objectDef,
      rawObj,
      derivedPropertyTypeByName,
      propertySecurities,
      uncastableProperties,
    );
    if (interfaceApiName && isInterfaceScoped)
      osdkObject = osdkObject.$as(interfaceApiName);

    ret.push(osdkObject);
  }

  return ret;
}

/**
 * Resolves each distinct object type once, concurrently, so a page spanning
 * many object types doesn't pay one serial metadata round trip per type.
 */
async function getObjectDefinitions(
  client: MinimalClient,
  objects: SimpleOsdkProperties[],
  objectDefsByApiName: Record<string, ObjectMetadata> | undefined,
): Promise<Map<string, FetchedObjectTypeDefinition | undefined>> {
  const apiNames = [...new Set(objects.map((obj) => obj.$apiName))];

  // If caller supplied object definitions, use them exclusively instead of
  // hitting the ontology provider - a missing entry is an error rather than a
  // fallback. Only when no map is provided do we defer to the provider, so
  // existing behavior is preserved.
  if (objectDefsByApiName != null) {
    return new Map(
      apiNames.map((apiName) => [
        apiName,
        objectDefsByApiName[apiName] as FetchedObjectTypeDefinition | undefined,
      ]),
    );
  }

  const objectDefs = await Promise.all(
    apiNames.map((apiName) =>
      client.ontologyProvider.getObjectDefinition(apiName),
    ),
  );
  return new Map(
    apiNames.map((apiName, index) => [apiName, objectDefs[index]]),
  );
}

function getUncastableProperties(
  objectDef: ObjectMetadata,
  interfaceApiName: string,
  selectedProps: ReadonlyArray<string> | undefined,
  includeAllBaseObjectProperties: boolean,
): readonly string[] {
  const implementations =
    objectDef.interfaceImplementations?.[interfaceApiName];
  if (implementations == null) return NO_UNCASTABLE_PROPERTIES;

  const [interfaceNamespace] = extractNamespace(interfaceApiName);
  const hasSelection = selectedProps != null && selectedProps.length > 0;
  const uncastableProperties = new Set<string>();
  for (const [interfacePropertyApiName, implementation] of Object.entries(
    implementations,
  )) {
    if (implementation.type === "localProperty") continue;
    if (
      implementation.type !== "reduced" &&
      includeAllBaseObjectProperties &&
      !hasSelection
    ) {
      continue;
    }
    if (hasSelection) {
      const [namespace, shortName] = extractNamespace(interfacePropertyApiName);
      const selected =
        selectedProps.includes(interfacePropertyApiName) ||
        (namespace === interfaceNamespace && selectedProps.includes(shortName));
      if (!selected) continue;
    }
    for (const backingProperty of getBackingProperties(implementation)) {
      uncastableProperties.add(backingProperty);
    }
  }
  return uncastableProperties.size > 0
    ? [...uncastableProperties]
    : NO_UNCASTABLE_PROPERTIES;
}

function getBackingProperties(
  implementation: ObjectMetadata.InterfacePropertyImplementation,
): string[] {
  switch (implementation.type) {
    case "localProperty":
    case "structField":
      return [implementation.propertyApiName];
    case "struct":
      return Object.values(implementation.mapping).map(
        (field) => field.propertyApiName,
      );
    case "reduced":
      return getBackingProperties(implementation.implementation);
  }
}

function isConforming(
  client: MinimalClient,
  def: InterfaceMetadata | ObjectMetadata,
  obj: OntologyObjectV2,
  propsToCheck: readonly string[],
) {
  for (const propName of propsToCheck) {
    if (
      propName in def.properties &&
      def.properties[propName].nullable === false &&
      obj[propName] == null
    ) {
      if (process.env.NODE_ENV !== "production") {
        client.logger?.debug(
          {
            obj: {
              $apiName: obj.$apiName,
              $objectType: obj.$objectType,
              $primaryKey: obj.$primaryKey,
            },
          },
          `Found object that does not conform to its definition. Expected ${def.apiName}'s ${propName} to not be null.`,
        );
      }
      return false;
    }
  }
  return true;
}

function invariantInterfacesAsViews(
  objectDef: FetchedObjectTypeDefinition,
  interfaceApiName: string,
  client: MinimalClient,
): asserts objectDef is typeof objectDef & { interfaceMap: {} } {
  if (objectDef.interfaceMap?.[interfaceApiName] == null) {
    const warning =
      "Interfaces are only supported 'as views' but your metadata object is missing the correct information. This suggests your interfaces have not been migrated to the newer version yet and you cannot use this version of the SDK.";
    if (client.logger) {
      client.logger.warn(warning);
    } else {
      // eslint-disable-next-line no-console
      console.error(`WARNING! ${warning}`);
    }
    throw new Error(warning);
  }
}

function fixObjectPropertiesInPlace(
  objs: OntologyObjectV2[],
  forceRemoveRid: boolean,
): asserts objs is SimpleOsdkProperties[] {
  for (const obj of objs) {
    if (forceRemoveRid) {
      delete obj.__rid;
    }

    if (obj.__rid) {
      obj.$rid = obj.__rid;
      delete obj.__rid;
    }

    if (obj.__score) {
      obj.$score = obj.__score;
      delete obj.__score;
    }

    // Backend returns as __apiName but we want to stick to $ structure
    obj.$apiName ??= obj.__apiName;

    // for now these are the same but when we start doing interface projections the $objectType will always be underlying and
    // the $apiName will be for the current view (in current designs)
    obj.$objectType = obj.$apiName;

    // copying over for now as its always returned. In the future, this should just be inferred from underlying
    obj.$primaryKey ??= obj.__primaryKey;
    obj.$title ??= obj.__title;

    // we don't want people to use these
    delete obj.__apiName;
    delete obj.__primaryKey;
    delete obj.__title;
  }
}

/**
 * Converts interfaceToObjectTypeMappingsV2 format to the V1 format.
 * V2 format: { interfaceProp: { type: "localPropertyImplementation", propertyApiName: "objectProp" } }
 * V1 format: { interfaceProp: "objectProp" }
 */
function convertInterfaceToObjectTypeMappingsV2ToV1(
  mappingsV2: Record<InterfaceTypeApiName, InterfaceToObjectTypeMappingsV2>,
): Record<InterfaceTypeApiName, InterfaceToObjectTypeMappings> {
  return Object.fromEntries(
    Object.entries(mappingsV2).map(
      ([interfaceApiName, objectTypeMappingsV2]) => [
        interfaceApiName,
        Object.fromEntries(
          Object.entries(objectTypeMappingsV2).map(
            ([objectTypeName, propertyMappings]) => [
              objectTypeName,
              Object.fromEntries(
                Object.entries(propertyMappings)
                  .filter(
                    ([, impl]) => impl.type === "localPropertyImplementation",
                  )
                  .map(([interfaceProp, impl]) => [
                    interfaceProp,
                    (impl as InterfacePropertyLocalPropertyImplementation)
                      .propertyApiName,
                  ]),
              ),
            ],
          ),
        ),
      ],
    ),
  );
}
