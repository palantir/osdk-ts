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

import { getObject } from "../conversion/toMarketplace/convertLink.js";
import {
  API_NAME_PATTERN,
  isValidApiName,
  isValidObjectApiName,
  OBJECT_API_NAME_PATTERN,
} from "../util/ApiNameValidator.js";
import {
  createValidationIssueCollector,
  type MakerValidationIssueCollector,
} from "../validation.js";
import { cloneDefinition } from "./cloneDefinition.js";
import { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import {
  addNamespaceIfNone,
  importedTypes,
  namespace,
  ontologyDefinition,
  updateOntology,
  withoutNamespace,
} from "./defineOntology.js";
import { getFlattenedInterfaceProperties } from "./interface/getFlattenedInterfaceProperties.js";
import {
  getInterfacePropertyTypeType,
  type InterfacePropertyType,
  isInterfacePropertyRequired,
  isInterfaceSharedPropertyType,
} from "./interface/InterfacePropertyType.js";
import type { ObjectPropertyType } from "./object/ObjectPropertyType.js";
import type { ObjectPropertyTypeUserDefinition } from "./object/ObjectPropertyTypeUserDefinition.js";
import type { ObjectType } from "./object/ObjectType.js";
import type {
  DerivedPropertyAggregation,
  ObjectTypeDatasourceDefinition_derived,
  ObjectTypeDatasourceDefinition_stream,
} from "./object/ObjectTypeDatasourceDefinition.js";
import type { ObjectTypeDefinition } from "./object/ObjectTypeDefinition.js";
import type { ObjectTypeStatus } from "./object/ObjectTypeStatus.js";
import { resolveDerivedPropertyLinks } from "./object/resolveDerivedPropertyLinks.js";
import { validateMediaReferences } from "./object/validateMediaReferences.js";
import type { PropertyTypeType } from "./properties/PropertyTypeType.js";
import { isExotic, isStruct } from "./properties/PropertyTypeType.js";
import { getResourceLocator } from "./ResourceLocator.js";
import { validateStreamBindings } from "./stream/defineStream.js";
import {
  OBJECT_PROPERTY_DISPLAY_NAME_LIMIT,
  validateDisplayMetadataLengths,
  validateStructFieldMetadata,
} from "./validateMetadataLengths.js";
// From https://stackoverflow.com/a/79288714
const ISO_8601_DURATION =
  /^P(?!$)(?:(?:((?:\d+Y)|(?:\d+(?:\.|,)\d+Y$))?((?:\d+M)|(?:\d+(?:\.|,)\d+M$))?((?:\d+D)|(?:\d+(?:\.|,)\d+D$))?(T((?:\d+H)|(?:\d+(?:\.|,)\d+H$))?((?:\d+M)|(?:\d+(?:\.|,)\d+M$))?((?:\d+S)|(?:\d+(?:\.|,)\d+S$))?)?)|(?:\d+(?:(?:\.|,)\d+)?W))$/u;

// ISO 8601 date and time format (YYYY-MM-DDThh:mm:ss.sssZ)
const ISO_8601_DATETIME =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/u;

export function defineObject(
  objectDefInput: ObjectTypeDefinition,
): ObjectTypeDefinition {
  const collector = createValidationIssueCollector();
  const objectDef = cloneDefinition(objectDefInput);
  validateMediaReferences(objectDef, collector);
  const apiName = namespace + objectDef.apiName;
  const propertyApiNames = objectDef.properties
    ? Object.keys(objectDef.properties)
    : [];

  collector.check(
    ontologyDefinition[OntologyEntityTypeEnum.OBJECT_TYPE][apiName] ===
      undefined,
    {
      code: "duplicate_definition",
      message: `Object type with apiName ${objectDef.apiName} is already defined`,
      path: ["apiName"],
    },
  );

  collector.check(isValidObjectApiName(objectDef.apiName), {
    code: "invalid_api_name",
    message: `Invalid API name ${objectDef.apiName}. API names must match the regex ${OBJECT_API_NAME_PATTERN}.`,
    path: ["apiName"],
  });
  const propertyBySharedPropertyType = new Map<string, string>();
  propertyApiNames.forEach((apiName) => {
    collector.check(
      isValidApiName(apiName),
      `Invalid API name ${apiName} for property on object ${objectDef.apiName}. API names must match the regex ${API_NAME_PATTERN}.`,
    );
    collector.check(
      objectDef.properties?.[apiName]?.includeEmptyBackingMediaSet !== true ||
        objectDef.properties[apiName].type === "mediaReference",
      `Property ${apiName} on object ${objectDef.apiName} can only use includeEmptyBackingMediaSet when its type is mediaReference`,
    );
    const sharedPropertyType =
      objectDef.properties?.[apiName]?.sharedPropertyType;
    collector.check(
      objectDef.properties?.[apiName]?.backingMediaSetMarkings === undefined ||
        (objectDef.properties[apiName].type === "mediaReference" &&
          objectDef.properties[apiName].includeEmptyBackingMediaSet === true),
      `Property ${apiName} on object ${objectDef.apiName} can only use backingMediaSetMarkings with includeEmptyBackingMediaSet on a mediaReference`,
    );
    if (sharedPropertyType !== undefined) {
      const previousProperty = propertyBySharedPropertyType.get(
        sharedPropertyType.apiName,
      );
      collector.check(
        previousProperty === undefined,
        `Shared property type "${sharedPropertyType.apiName}" cannot back both "${previousProperty}" and "${apiName}" on object "${objectDef.apiName}". A shared property type can only back one property per object.`,
      );
      propertyBySharedPropertyType.set(sharedPropertyType.apiName, apiName);
    }
  });
  collector.check(
    propertyApiNames.includes(objectDef.titlePropertyApiName),
    `Title property ${objectDef.titlePropertyApiName} is not defined on object ${objectDef.apiName}`,
  );
  collector.check(
    propertyApiNames.includes(objectDef.primaryKeyPropertyApiName),
    `Primary key property ${objectDef.primaryKeyPropertyApiName} does not exist on object ${objectDef.apiName}`,
  );

  collector.check(
    !objectDef.properties?.[objectDef.primaryKeyPropertyApiName]?.editOnly,
    `Primary key property ${objectDef.primaryKeyPropertyApiName} on object ${objectDef.apiName} cannot be edit-only`,
  );

  const hasMarkingProperty = (markingType: "CBAC" | "MANDATORY") =>
    Object.values(objectDef.properties ?? {}).some(
      (property) =>
        typeof property.type === "object" &&
        property.type.type === "marking" &&
        property.type.markingType === markingType,
    );
  for (const datasource of objectDef.datasources ?? []) {
    if (datasource.type === "derived") continue;
    const { markingConstraints } = datasource;
    collector.check(
      markingConstraints?.mandatory === undefined ||
        hasMarkingProperty("MANDATORY"),
      `Object "${objectDef.apiName}" sets datasource markingConstraints.mandatory but has no MANDATORY marking property. Add a MANDATORY marking property or remove markingConstraints.mandatory.`,
    );
    collector.check(
      markingConstraints?.cbac === undefined || hasMarkingProperty("CBAC"),
      `Object "${objectDef.apiName}" sets datasource markingConstraints.cbac but has no CBAC marking property. Add a CBAC marking property or remove markingConstraints.cbac.`,
    );
  }

  if (objectDef.includeEmptyBackingDatasource && objectDef.datasources) {
    const unsupportedDatasources = objectDef.datasources.filter(
      (ds) => !["dataset", "derived"].includes(ds.type),
    );
    collector.check(
      unsupportedDatasources.length === 0,
      `Object type "${objectDef.apiName}" has unsupported datasources (${unsupportedDatasources
        .map((ds) => ds.type)
        .join(", ")}) and cannot use includeEmptyBackingDatasource. ` +
        `Empty backing datasources are only supported for object types with dataset datasources.`,
    );
  }

  for (const [index, datasource] of (objectDef.datasources ?? []).entries()) {
    if (datasource.type !== "stream" || datasource.stream === undefined) {
      continue;
    }

    const locator = getResourceLocator(datasource.stream);
    collector.check(locator.type === "id", {
      code: "invalid_stream_locator",
      message: "Expected a stream id locator",
      path: ["datasources", index, "stream"],
    });
    if (locator.type === "id") {
      collector.check(locator.id.length > 0, {
        code: "invalid_stream_locator",
        message: `Stream locator on object "${objectDef.apiName}" must not be empty`,
        path: ["datasources", index, "stream"],
      });
    }
  }

  const retentionPeriods = (
    (objectDef.datasources ?? []).filter(
      (ds) => ds.type === "stream",
    ) as ObjectTypeDatasourceDefinition_stream[]
  ).map((ds) => ds.retentionPeriod);
  retentionPeriods.forEach((retentionPeriod) => {
    collector.check(
      retentionPeriod === undefined || ISO_8601_DURATION.test(retentionPeriod),
      `Retention period "${retentionPeriod}" on object "${objectDef.apiName}" is not a valid ISO 8601 duration string`,
    );
  });

  const baseDatasources = (objectDef.datasources ?? []).filter((ds) =>
    ["dataset", "stream", "restrictedView", "direct"].includes(ds.type),
  );
  collector.check(
    baseDatasources.length <= 1,
    `Object ${objectDef.apiName} has more than one base datasource (got: [${baseDatasources
      .map((ds) => ds.type)
      .join(", ")}])`,
  );
  const derivedDatasources = (objectDef.datasources ?? []).filter(
    (ds) => ds.type === "derived",
  );
  for (const [index, datasource] of (objectDef.datasources ?? []).entries()) {
    if (
      datasource.type === "derived" ||
      datasource.type === "stream" ||
      datasource.conflictResolution?.type !== "mostRecentValue"
    )
      continue;
    const { timestampPropertyApiName } = datasource.conflictResolution;
    const property = objectDef.properties?.[timestampPropertyApiName];
    collector.check(
      property?.type === "timestamp" &&
        !property.array &&
        !property.editOnly &&
        !derivedDatasources.some((derived) =>
          Object.hasOwn(derived.propertyMapping, timestampPropertyApiName),
        ),
      {
        code: "validation_error",
        message: `Object "${objectDef.apiName}" conflictResolution property "${timestampPropertyApiName}" must be a scalar timestamp backed by this datasource.`,
        path: [
          "datasources",
          index,
          "conflictResolution",
          "timestampPropertyApiName",
        ],
      },
    );
  }
  if (derivedDatasources.length > 0) {
    derivedDatasources.forEach((ds) =>
      validateDerivedDatasource(objectDef, apiName, ds, collector),
    );
  }

  // Validate property statuses match the object status.
  // An experimental object can only have experimental properties.
  // A deprecated object can only have deprecated properties.
  // An example object can only have example properties.
  // There is no restriction on property statuses of an active object.
  const objectStatusType = getStatusType(objectDef.status);
  if (
    objectStatusType === "experimental" ||
    objectStatusType === "deprecated" ||
    objectStatusType === "example"
  ) {
    const mismatchedProperties: string[] = [];
    Object.entries(objectDef.properties ?? {}).forEach(
      ([apiName, property]) => {
        if (property.status !== undefined) {
          const propertyStatusType = getStatusType(property.status);
          if (propertyStatusType !== objectStatusType) {
            mismatchedProperties.push(apiName);
          }
        }
      },
    );
    collector.check(
      mismatchedProperties.length === 0,
      `Object "${objectDef.apiName}" has "${objectStatusType}" status, but the following properties have a different status: ${mismatchedProperties.join(
        ", ",
      )}`,
    );
  }

  // Validate deprecated status deadline is in ISO 8601 format
  if (
    objectDef.status &&
    typeof objectDef.status === "object" &&
    objectDef.status.type === "deprecated"
  ) {
    const deadline = objectDef.status.deadline;
    collector.check(
      deadline !== undefined && ISO_8601_DATETIME.test(deadline),
      `Deprecated status deadline "${deadline}" on object "${objectDef.apiName}" is not a valid ISO 8601 datetime string`,
    );
  }
  const titleProp =
    objectDef.properties?.[objectDef.titlePropertyApiName]?.type;
  collector.check(
    !isExotic(titleProp) ||
      (isStruct(titleProp) &&
        titleProp.mainValue &&
        !isExotic(titleProp.mainValue.type)),
    `Title property ${objectDef.titlePropertyApiName} must be a primitive type`,
  );
  collector.check(
    !isExotic(
      objectDef.properties?.[objectDef.primaryKeyPropertyApiName]?.type,
    ),
    `Primary key property ${objectDef.primaryKeyPropertyApiName} can only be primitive types`,
  );

  objectDef.implementsInterfaces?.forEach((interfaceImpl) => {
    const allInterfaceProperties = getFlattenedInterfaceProperties(
      interfaceImpl.implements,
    );
    const nonExistentInterfaceProperties: ValidationResult[] =
      interfaceImpl.propertyMapping
        .map((val) => val.interfaceProperty)
        .filter(
          (interfaceProperty) =>
            allInterfaceProperties[addNamespaceIfNone(interfaceProperty)] ===
              undefined &&
            allInterfaceProperties[withoutNamespace(interfaceProperty)] ===
              undefined,
        )
        .map((interfaceProp) => ({
          type: "invalid",
          reason: `Interface property ${interfaceProp} referenced in ${objectDef.apiName} object does not exist`,
        }));

    const interfaceToObjectProperties = Object.fromEntries(
      interfaceImpl.propertyMapping.map((mapping) => {
        const namespacedInterfaceProperty = addNamespaceIfNone(
          mapping.interfaceProperty,
        );
        const interfaceProperty =
          allInterfaceProperties[namespacedInterfaceProperty] !== undefined
            ? namespacedInterfaceProperty
            : withoutNamespace(mapping.interfaceProperty);
        return [interfaceProperty, mapping.mapsTo];
      }),
    );
    const validateProperty = (
      interfaceProp: [string, InterfacePropertyType],
    ): ValidationResult => {
      const apiName = isInterfaceSharedPropertyType(interfaceProp[1])
        ? interfaceProp[1].sharedPropertyType.apiName
        : interfaceProp[0];
      if (apiName in interfaceToObjectProperties) {
        return validateInterfaceImplProperty(
          interfaceProp[1],
          apiName,
          interfaceToObjectProperties[apiName],
          objectDef,
        );
      }
      if (!isInterfacePropertyRequired(interfaceProp[1])) {
        return { type: "valid" };
      }
      return {
        type: "invalid",
        reason: `Interface spt ${apiName} not implemented by ${objectDef.apiName} object definition`,
      };
    };
    const validations = Object.entries(
      getFlattenedInterfaceProperties(interfaceImpl.implements),
    ).map(validateProperty);
    const allFailedValidations = validations
      .concat(nonExistentInterfaceProperties)
      .filter((val) => val.type === "invalid");
    collector.check(
      allFailedValidations.length === 0,
      "\n" + allFailedValidations.map(formatValidationErrors).join("\n"),
    );
  });

  const flattenedProperties: Array<ObjectPropertyType> = Object.entries(
    objectDef.properties ?? {},
  ).map(([apiName, property]) =>
    convertUserObjectPropertyType(apiName, property),
  );

  const finalObject: ObjectType = {
    ...objectDef,
    apiName,
    __type: OntologyEntityTypeEnum.OBJECT_TYPE,
    properties: flattenedProperties,
  };
  validateStreamBindings(finalObject, collector);
  const context = `Object type "${apiName}"`;
  validateDisplayMetadataLengths(finalObject, context, collector);
  for (const property of flattenedProperties) {
    const propertyContext = `${context}, property "${property.apiName}"`;
    validateDisplayMetadataLengths(
      property,
      propertyContext,
      collector,
      OBJECT_PROPERTY_DISPLAY_NAME_LIMIT,
    );
    validateStructFieldMetadata(property.type, propertyContext, collector);
  }
  collector.throwIfAnyIssues();
  updateOntology(finalObject);
  objectDef.apiName = apiName;
  return objectDef;
}

type ValidationResult = { type: "valid" } | { type: "invalid"; reason: string };

function formatValidationErrors(error: {
  type: "invalid";
  reason: string;
}): string {
  return `Ontology Definition Error: ${error.reason}\n`;
}

// Validate that the object and the interface property match up
function validateInterfaceImplProperty(
  type: InterfacePropertyType,
  apiName: string,
  mappedObjectProp: string,
  object: ObjectTypeDefinition,
): ValidationResult {
  const objProp = object.properties?.[mappedObjectProp];
  if (objProp === undefined) {
    return {
      type: "invalid",
      reason: `Object property mapped to interface does not exist. Object Property Mapped: ${mappedObjectProp}`,
    };
  }
  const propertyType = getInterfacePropertyTypeType(type);
  if (JSON.stringify(propertyType) !== JSON.stringify(objProp?.type)) {
    return {
      type: "invalid",
      reason: `Object property type does not match the interface property it is mapped to. Interface Property: ${apiName}, objectProperty: ${mappedObjectProp}`,
    };
  }

  return { type: "valid" };
}

export function uppercaseFirstLetter(s: string | undefined | null): string {
  return s === undefined || s == null
    ? ""
    : s.charAt(0).toUpperCase() + s.slice(1);
}

// TODO: edge cases
export function convertToPluralDisplayName(
  s: string | undefined | null,
): string {
  return s === undefined || s == null
    ? ""
    : s.endsWith("s")
      ? uppercaseFirstLetter(s)
      : uppercaseFirstLetter(s) + "s";
}

function convertUserObjectPropertyType(
  apiName: string,
  property: ObjectPropertyTypeUserDefinition,
): ObjectPropertyType {
  // fill in missing fields to be used by actions
  property.displayName = property.displayName ?? uppercaseFirstLetter(apiName);
  return {
    ...property,
    apiName,
    displayName: property.displayName ?? uppercaseFirstLetter(apiName),
    type: property.type,
  };
}
function validateDerivedDatasource(
  objectDef: ObjectTypeDefinition,
  objectTypeApiName: string,
  datasource: ObjectTypeDatasourceDefinition_derived,
  collector: MakerValidationIssueCollector,
) {
  // there should be at least one link
  collector.check(
    datasource.linkDefinition.length > 0,
    `Derived datasource for object '${objectDef.apiName}' must have at least one link.`,
  );

  const missingLinks = datasource.linkDefinition.filter(
    ({ linkType }) =>
      ontologyDefinition[OntologyEntityTypeEnum.LINK_TYPE][linkType.apiName] ===
        undefined &&
      importedTypes[OntologyEntityTypeEnum.LINK_TYPE][linkType.apiName] ===
        undefined,
  );
  missingLinks.forEach(({ linkType }) => {
    collector.check(
      false,
      `Link type '${linkType.apiName}' used in derived datasource for object '${objectDef.apiName}' is not defined.`,
    );
  });

  const missingProperties = Object.keys(datasource.propertyMapping).filter(
    (prop) => objectDef.properties?.[prop] === undefined,
  );
  missingProperties.forEach((prop) => {
    collector.check(
      false,
      `Property '${prop}' used in derived datasource for object '${objectDef.apiName}' is not defined.`,
    );
  });

  // Skip dependent checks, but let the caller validate the other datasources.
  if (
    datasource.linkDefinition.length === 0 ||
    missingLinks.length > 0 ||
    missingProperties.length > 0
  )
    return;
  const isLinkedProperties =
    typeof Object.values(datasource.propertyMapping)[0] === "string";
  const { targetObjectApiName } = resolveDerivedPropertyLinks(
    objectTypeApiName,
    datasource.linkDefinition,
  );
  if (isLinkedProperties) {
    validateLinkedProperties(
      datasource,
      objectDef,
      objectTypeApiName,
      targetObjectApiName,
      collector,
    );
  } else {
    validateAggregations(
      datasource,
      objectDef,
      objectTypeApiName,
      targetObjectApiName,
      collector,
    );
  }
}

/**
 * Gets properties for validation, handling self-referential links where
 * the target object is the same as the object being defined (not yet in registry).
 */
function getPropertiesForValidation(
  linkObject: string | ObjectTypeDefinition | ObjectType,
  objectDef: ObjectTypeDefinition,
  objectTypeApiName: string,
): { apiName: string; hasProperty: (propName: string) => boolean } {
  const targetApiName =
    typeof linkObject === "string" ? linkObject : linkObject.apiName;

  // Self-referential: use objectDef directly (not yet in registry)
  if (targetApiName === objectTypeApiName) {
    return {
      apiName: objectTypeApiName,
      hasProperty: (propName: string) =>
        objectDef.properties?.[propName] !== undefined,
    };
  }

  // Non-self-referential: look up from registry
  const { apiName, object } = getObject(linkObject);
  return {
    apiName,
    hasProperty: (propName: string) =>
      object.properties?.find((p) => p.apiName === propName) !== undefined,
  };
}

function validateLinkedProperties(
  datasource: ObjectTypeDatasourceDefinition_derived,
  objectDef: ObjectTypeDefinition,
  objectTypeApiName: string,
  targetObjectApiName: string,
  collector: MakerValidationIssueCollector,
) {
  const foreignProperties = Object.values(
    datasource.propertyMapping,
  ) as string[];
  // the foreign property must exist in the final object in the link chain
  const { apiName, hasProperty } = getPropertiesForValidation(
    targetObjectApiName,
    objectDef,
    objectTypeApiName,
  );
  foreignProperties.forEach((prop) => {
    collector.check(
      hasProperty(prop),
      `Property '${prop}' on object '${apiName}' is not defined`,
    );
  });
}

function validateAggregations(
  datasource: ObjectTypeDatasourceDefinition_derived,
  objectDef: ObjectTypeDefinition,
  objectTypeApiName: string,
  targetObjectApiName: string,
  collector: MakerValidationIssueCollector,
) {
  const props = datasource.propertyMapping as Record<
    string,
    DerivedPropertyAggregation
  >;

  Object.entries(props).forEach(([propName, agg]) => {
    // TODO(dpaquin): check that the property type matches the foreign property type,
    // for collectList/collectSet and maybe min/max too?
    const property = objectDef.properties![propName];
    switch (agg.type) {
      case "collectList":
      case "collectSet":
        // property's type is collectible
        collector.check(
          isCollectible(property),
          `Property '${propName}' on object '${objectDef.apiName}' is not collectible`,
        );
        // limit <= 100
        collector.check(
          agg.limit <= 100,
          `[Error] Limit for collection '${propName}' on object '${objectDef.apiName}' is greater than 100`,
        );
        break;
      case "avg":
      case "sum":
        // property's type is numeric
        collector.check(
          isNumeric(property.type),
          `Property '${propName}' on object '${objectDef.apiName}' is not numeric`,
        );
        break;
      case "min":
      case "max":
      case "approximateCardinality":
      case "exactCardinality":
        // property's type is primitive
        collector.check(
          isPrimitive(property.type),
          `Property '${propName}' on object '${objectDef.apiName}' is not primitive`,
        );
        break;
      case "count":
        break;
      default: {
        const unhandled: never = agg;
        throw new Error(
          `Unknown derived property aggregation: ${JSON.stringify(unhandled)}`,
        );
      }
    }

    // if a foreign property is referenced, it must exist in the final object
    if (agg.type !== "count") {
      const foreignProperty = agg.property;
      const { apiName, hasProperty } = getPropertiesForValidation(
        targetObjectApiName,
        objectDef,
        objectTypeApiName,
      );
      collector.check(
        hasProperty(foreignProperty),
        `Property '${foreignProperty}' on object '${apiName}' is not defined`,
      );
    }
  });
}

function isCollectible(property: ObjectPropertyTypeUserDefinition): boolean {
  if (!(property.array ?? false)) {
    return false;
  }
  const typeType =
    typeof property.type === "string" ? property.type : property.type.type;
  return [
    "boolean",
    "byte",
    "date",
    "double",
    "float",
    "geohash",
    "geoshape",
    "integer",
    "long",
    "mediaReference",
    "short",
    "string",
    "struct",
    "timestamp",
  ].includes(typeType);
}

function isNumeric(type: PropertyTypeType): boolean {
  const typeType = typeof type === "string" ? type : type.type;
  return ["byte", "double", "float", "integer", "long", "short"].includes(
    typeType,
  );
}

function isPrimitive(type: PropertyTypeType): boolean {
  const typeType = typeof type === "string" ? type : type.type;
  return [
    "boolean",
    "byte",
    "date",
    "double",
    "float",
    "integer",
    "long",
    "short",
    "string",
    "timestamp",
  ].includes(typeType);
}

function getStatusType(status: ObjectTypeStatus | undefined): string {
  if (status === undefined) {
    return "active";
  }
  if (typeof status === "string") {
    return status;
  }
  return status.type;
}
