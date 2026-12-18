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
import {
  type DerivedPropertyAggregation,
  filterDatasourcesByType,
  getDatasourceConflictResolution,
  isBaseDatasource,
  type ObjectTypeDatasourceDefinition_derived,
} from "./object/ObjectTypeDatasourceDefinition.js";
import type { ObjectTypeDefinition } from "./object/ObjectTypeDefinition.js";
import type { ObjectTypeStatus } from "./object/ObjectTypeStatus.js";
import { resolveDerivedPropertyLinks } from "./object/resolveDerivedPropertyLinks.js";
import { validateMediaReferences } from "./object/validateMediaReferences.js";
import { applyDecimalDefaults } from "./properties/applyDecimalDefaults.js";
import { propertyTypesMatch } from "./properties/propertyTypesMatch.js";
import type { PropertyTypeType } from "./properties/PropertyTypeType.js";
import { isExotic, isStruct } from "./properties/PropertyTypeType.js";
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
  const properties = Object.fromEntries(
    Object.entries(objectDefInput.properties ?? {}).map(
      ([apiName, property]) => [
        apiName,
        {
          ...property,
          type:
            property.sharedPropertyType?.type ??
            applyDecimalDefaults(property.type),
        },
      ],
    ),
  );
  const objectDef = { ...cloneDefinition(objectDefInput), properties };
  validateMediaReferences(objectDef, collector);
  const apiName = namespace + objectDef.apiName;
  const propertyApiNames = Object.keys(properties);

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
  propertyApiNames.forEach((propertyApiName) => {
    collector.check(
      isValidApiName(propertyApiName),
      `Invalid API name ${propertyApiName} for property on object ${objectDef.apiName}. API names must match the regex ${API_NAME_PATTERN}.`,
    );
    collector.check(
      properties[propertyApiName].includeEmptyBackingMediaSet !== true ||
        properties[propertyApiName].type === "mediaReference",
      `Property ${propertyApiName} on object ${objectDef.apiName} can only use includeEmptyBackingMediaSet when its type is mediaReference`,
    );
    const sharedPropertyType = properties[propertyApiName].sharedPropertyType;
    collector.check(
      properties[propertyApiName].backingMediaSetMarkings === undefined ||
        (properties[propertyApiName].type === "mediaReference" &&
          properties[propertyApiName].includeEmptyBackingMediaSet === true),
      `Property ${propertyApiName} on object ${objectDef.apiName} can only use backingMediaSetMarkings with includeEmptyBackingMediaSet on a mediaReference`,
    );
    if (sharedPropertyType !== undefined) {
      const type = sharedPropertyType.type;
      if (
        type === "decimal" ||
        (typeof type === "object" && type.type === "decimal")
      ) {
        collector.check(
          typeof type === "object" &&
            type.precision != null &&
            type.scale != null,
          `Decimal shared property type "${sharedPropertyType.apiName}" backing property "${propertyApiName}" on object "${objectDef.apiName}" must specify both precision and scale. If this was imported, please regenerate the ontology import.`,
        );
      }
      const previousProperty = propertyBySharedPropertyType.get(
        sharedPropertyType.apiName,
      );
      collector.check(
        previousProperty === undefined,
        `Shared property type "${sharedPropertyType.apiName}" cannot back both "${previousProperty}" and "${propertyApiName}" on object "${objectDef.apiName}". A shared property type can only back one property per object.`,
      );
      propertyBySharedPropertyType.set(
        sharedPropertyType.apiName,
        propertyApiName,
      );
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
    !properties[objectDef.primaryKeyPropertyApiName]?.editOnly,
    `Primary key property ${objectDef.primaryKeyPropertyApiName} on object ${objectDef.apiName} cannot be edit-only`,
  );

  const editsEnabled = validateObjectDatasources(
    objectDef,
    apiName,
    properties,
    collector,
  );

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
    Object.entries(properties).forEach(([propertyApiName, property]) => {
      if (property.status !== undefined) {
        const propertyStatusType = getStatusType(property.status);
        if (propertyStatusType !== objectStatusType) {
          mismatchedProperties.push(propertyApiName);
        }
      }
    });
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
  const titleProp = properties[objectDef.titlePropertyApiName]?.type;
  collector.check(
    !isExotic(titleProp) ||
      (isStruct(titleProp) &&
        titleProp.mainValue &&
        !isExotic(titleProp.mainValue.type)),
    `Title property ${objectDef.titlePropertyApiName} must be a primitive type`,
  );
  collector.check(
    !isExotic(properties[objectDef.primaryKeyPropertyApiName]?.type),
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
      const interfacePropertyApiName = isInterfaceSharedPropertyType(
        interfaceProp[1],
      )
        ? interfaceProp[1].sharedPropertyType.apiName
        : interfaceProp[0];
      if (interfacePropertyApiName in interfaceToObjectProperties) {
        return validateInterfaceImplProperty(
          interfaceProp[1],
          interfacePropertyApiName,
          interfaceToObjectProperties[interfacePropertyApiName],
          objectDef,
        );
      }
      if (!isInterfacePropertyRequired(interfaceProp[1])) {
        return { type: "valid" };
      }
      return {
        type: "invalid",
        reason: `Interface spt ${interfacePropertyApiName} not implemented by ${objectDef.apiName} object definition`,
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
    properties,
  ).map(([propertyApiName, property]) =>
    convertUserObjectPropertyType(propertyApiName, property),
  );

  const normalizedObjectDef: ObjectTypeDefinition = {
    ...objectDef,
    editsEnabled,
  };

  const finalObject: ObjectType = {
    ...normalizedObjectDef,
    apiName,
    __type: OntologyEntityTypeEnum.OBJECT_TYPE,
    properties: flattenedProperties,
  };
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
  return { ...normalizedObjectDef, apiName };
}

function validateObjectDatasources(
  objectDef: ObjectTypeDefinition,
  apiName: string,
  properties: Record<string, ObjectPropertyTypeUserDefinition>,
  collector: MakerValidationIssueCollector,
): boolean | undefined {
  const datasources = objectDef.datasources ?? [];
  const baseDatasources = datasources.filter(isBaseDatasource);
  const derivedDatasources = filterDatasourcesByType(datasources, "derived");

  collector.check(
    baseDatasources.length <= 1,
    `Object ${objectDef.apiName} has more than one base datasource (got: [${baseDatasources
      .map((ds) => ds.type)
      .join(", ")}])`,
  );

  const hasEditsOnly = baseDatasources.some((ds) => ds.type === "editsOnly");
  if (hasEditsOnly) {
    collector.check(objectDef.permission === "publicProject", {
      code: "validation_error",
      message: `Object "${objectDef.apiName}" uses an editsOnly datasource and requires permission: "publicProject".`,
      path: ["permission"],
    });
    for (const [index, datasource] of datasources.entries()) {
      if (datasource.type !== "editsOnly") continue;
      collector.check(
        Object.keys(datasource.objectSecurityPolicy?.assumedMarkings ?? {})
          .length === 0,
        {
          code: "validation_error",
          message: `Object "${objectDef.apiName}" uses an editsOnly datasource and cannot set assumedMarkings on its object security policy.`,
          path: [
            "datasources",
            index,
            "objectSecurityPolicy",
            "assumedMarkings",
          ],
        },
      );
      datasource.propertySecurityGroups?.forEach((group, groupIndex) => {
        collector.check(Object.keys(group.assumedMarkings ?? {}).length === 0, {
          code: "validation_error",
          message: `Property security group "${group.name}" on editsOnly object "${objectDef.apiName}" cannot set assumedMarkings.`,
          path: [
            "datasources",
            index,
            "propertySecurityGroups",
            groupIndex,
            "assumedMarkings",
          ],
        });
      });
    }
    collector.check(objectDef.editsEnabled !== false, {
      code: "validation_error",
      message: `Object "${objectDef.apiName}" uses an editsOnly datasource and cannot set editsEnabled to false.`,
      path: ["editsEnabled"],
    });

    for (const [propApiName, prop] of Object.entries(properties)) {
      collector.check(prop.editOnly !== false, {
        code: "validation_error",
        message: `Property "${propApiName}" on editsOnly object "${objectDef.apiName}" cannot set editOnly to false.`,
        path: ["properties", propApiName, "editOnly"],
      });
    }
  }

  const hasMarkingProperty = (markingType: "CBAC" | "MANDATORY") =>
    Object.values(properties).some(
      (property) =>
        typeof property.type === "object" &&
        property.type.type === "marking" &&
        property.type.markingType === markingType,
    );
  for (const datasource of baseDatasources) {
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

  if (objectDef.includeEmptyBackingDatasource) {
    const nonDatasetDatasources = baseDatasources.filter(
      (ds) => ds.type !== "dataset",
    );
    collector.check(nonDatasetDatasources.length === 0, {
      code: "validation_error",
      message:
        `Object type "${objectDef.apiName}" has non-dataset datasources (${nonDatasetDatasources
          .map((ds) => ds.type)
          .join(", ")}) and cannot use includeEmptyBackingDatasource. ` +
        `Empty backing datasources are only supported for object types with dataset datasources.`,
      path: ["includeEmptyBackingDatasource"],
    });
  }

  const streamDatasources = filterDatasourcesByType(baseDatasources, "stream");
  for (const { retentionPeriod } of streamDatasources) {
    collector.check(
      retentionPeriod === undefined || ISO_8601_DURATION.test(retentionPeriod),
      `Retention period "${retentionPeriod}" on object "${objectDef.apiName}" is not a valid ISO 8601 duration string`,
    );
  }

  for (const [index, datasource] of datasources.entries()) {
    const conflictResolution = getDatasourceConflictResolution(datasource);
    if (conflictResolution?.type !== "mostRecentValue") {
      continue;
    }
    const { timestampPropertyApiName } = conflictResolution;
    const property = properties[timestampPropertyApiName];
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

  for (const ds of derivedDatasources) {
    validateDerivedDatasource(objectDef, apiName, ds, collector);
  }

  return hasEditsOnly ? true : objectDef.editsEnabled;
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
  if (!propertyTypesMatch(propertyType, objProp.type)) {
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
