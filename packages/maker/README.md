# OSDK Maker Package

The Maker package provides a type-safe, programmatic way to define ontologies, which are the foundation for structured data in Palantir Foundry. This document provides examples of how to use the maker API to define various ontology entities.

## Table of Contents

- [Getting Started](#getting-started)
- [Folder Placement](#folder-placement)
- [Key Concepts](#key-concepts)
- [Defining an Ontology](#defining-an-ontology)
- [Defining Shared Property Types](#defining-shared-property-types)
- [Defining Value Types](#defining-value-types)
- [Defining Interfaces](#defining-interfaces)
- [Defining Objects](#defining-objects)
- [Defining Links](#defining-links)
- [Interface Link Constraints](#interface-link-constraints)
- [Defining Actions](#defining-actions)
- [Advanced](#advanced)

## Getting Started

To get started with the maker package, install it as a dependency in your project:

```bash
npm install @osdk/maker
```

## Folder Placement

Use `defineFolder({ id: "objects", folder: "/objects", resources: ["FutureObject", MyObject] })` with API-name strings or object, interface, action, link, and shared-property definitions. Resources must have `permission: "publicProject"` and can belong to only one folder.

Paths are relative to the installation root; maker-experimental creates nested folders automatically. Keep `id` stable across renames and moves. Use `resources: []` for empty folders or explicit parents. Unassigned resources use the root.

## Defining Shared Property Types

Shared Property Types (SPTs) are reusable property definitions that can be used across different object types and interfaces.

### Basic SPT

```typescript
import { defineSharedPropertyType } from "@osdk/maker";

// Define a simple string SPT
const nameProperty = defineSharedPropertyType({
  apiName: "name",
  type: "string",
  displayName: "Name",
  description: "The name of an entity",
});

// Define a numeric SPT
const ageProperty = defineSharedPropertyType({
  apiName: "age",
  type: "integer",
  displayName: "Age",
  description: "The age in years",
});

// Define a boolean SPT
const activeProperty = defineSharedPropertyType({
  apiName: "active",
  type: "boolean",
  displayName: "Active",
  description: "Whether the entity is active",
});

// Define a date SPT
const birthdateProperty = defineSharedPropertyType({
  apiName: "birthdate",
  type: "date",
  displayName: "Birth Date",
  description: "Date of birth",
});

// Define a timestamp SPT
const updatedAtProperty = defineSharedPropertyType({
  apiName: "updatedAt",
  type: "timestamp",
  displayName: "Last Updated",
  description: "When the entity was last updated",
});
```

### Array SPT

```typescript
const tagsProperty = defineSharedPropertyType({
  apiName: "tags",
  type: "string",
  array: true,
  displayName: "Tags",
  description: "List of tags",
  // optionally add a reducer
  reducers: [
    {
      direction: "descending",
    },
  ],
});
```

### Struct SPT

```typescript
const addressProperty = defineSharedPropertyType({
  apiName: "address",
  type: {
    type: "struct",
    structDefinition: {
      street: "string",
      city: "string",
      state: "string",
      zipCode: {
        fieldType: "string",
        displayMetadata: {
          displayName: "ZIP Code",
          description: "The postal code",
        },
      },
      country: "string",
    },
    // optionally add a main value
    mainValue: {
      fields: "street",
      type: "string",
    },
  },
  displayName: "Address",
  description: "Physical address information",
});
```

### Specialized String SPT

```typescript
const descriptionProperty = defineSharedPropertyType({
  apiName: "description",
  type: {
    type: "string",
    isLongText: true,
    supportsEfficientLeadingWildcard: true,
    supportsExactMatching: false,
    supportsPhonetic: true,
  },
  displayName: "Description",
  description: "Detailed description text",
});
```

### Marking Property

```typescript
const securityMarkingProperty = defineSharedPropertyType({
  apiName: "securityMarking",
  type: {
    type: "marking",
    markingType: "CBAC",
  },
  displayName: "Security Marking",
  description: "Security classification",
});
```

### Media Reference

```typescript
const imageProperty = defineSharedPropertyType({
  apiName: "image",
  type: "mediaReference",
  displayName: "Image",
  description: "Reference to an image file",
});
```

### Markings on generated media sets

Use marking input group names to apply markings to a generated backing media set and assume them on its ontology datasource:

```typescript
file: {
  type: "mediaReference",
  includeEmptyBackingMediaSet: true,
  backingMediaSetMarkings: {
    maxClassification: "CBAC",
    mandatoryMarkings: "MANDATORY",
  },
}
```

At installation, supply the combined classification and non-organization mandatory marking IDs to both inputs. Organization markings are inherited from the project and can also be included in the ontology assumed-markings input. Apollo can supply `maximumClassificationMarkingIds` and `mandatoryMarkingAllowlist`; filter organization markings out of the resource input. Installation requires permission to apply and declassify the selected markings.

Direct media-set reads require clearance for the applied markings. Object-based reads can use item tokens without inheriting the backing set's markings. Users who satisfy the file markings and have resource read permission can still read the media directly.

### Media sources and uploads

Configure content backing on an object independently of the datasource supplying its property values. Declare each media set once in `referenceSources`, then select the readable sets and optional upload destination for each media property:

```typescript
import { defineObject, type ResourceLocator } from "@osdk/maker";

const archive = {
  type: "apiName",
  apiName: "archive",
} as const;

// OR use satisfies ResourceLocator
const uploads = {
  type: "apiName",
  apiName: "uploads",
} satisfies ResourceLocator;

defineObject({
  apiName: "Document",
  displayName: "Document",
  pluralDisplayName: "Documents",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  referenceSources: [
    { type: "media", mediaSet: archive },
    { type: "media", mediaSet: uploads },
  ],
  properties: {
    id: { type: "string" },
    file: {
      type: "mediaReference",
      reference: {
        type: "media",
        sources: [archive, uploads],
        uploadDestination: uploads,
      },
    },
  },
});
```

### Geographic Data

```typescript
const locationProperty = defineSharedPropertyType({
  apiName: "location",
  type: "geopoint",
  displayName: "Location",
  description: "Geographic coordinates",
});

const areaProperty = defineSharedPropertyType({
  apiName: "area",
  type: "geoshape",
  displayName: "Area",
  description: "Geographic area or region",
});
```

## Defining Value Types

Value types allow you to define custom data types with specific constraints and validation rules.

```typescript
import { defineValueType } from "@osdk/maker";

// Define a string value type with constraints
defineValueType({
  apiName: "emailAddress",
  displayName: "Email Address",
  type: {
    type: "string",
    constraints: [
      {
        constraint: {
          regex: "^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$",
        },
        failureMessage: "Must be a valid email address",
      },
    ],
  },
  version: "1.0.0",
});

// Define a boolean value type with allowed values
defineValueType({
  apiName: "trueFalseValue",
  displayName: "True/False Value",
  type: {
    type: "boolean",
    constraints: [
      {
        constraint: {
          allowedValues: ["TRUE_VALUE"],
        },
      },
    ],
  },
  version: "0.1.0",
});
```

## Defining Interfaces

Interfaces define a contract that objects can implement, specifying a set of properties that must be present.

### Basic Interface

```typescript
import { defineInterface } from "@osdk/maker";

// Define an interface with inline properties
const personInterface = defineInterface({
  apiName: "Person",
  displayName: "Person",
  description: "Represents a person",
  properties: {
    firstName: { type: "string" }, // creates an interface defined property
    lastName: { type: "string" },
    email: { type: "string" },
    age: { type: "integer" },
  },
});

// Define an interface with existing property types
const employeeInterface = defineInterface({
  apiName: "Employee",
  displayName: "Employee",
  description: "Represents an employee",
  properties: {
    firstName: nameProperty, // Using previously defined SPT
    lastName: nameProperty, // Using previously defined SPT
    employeeId: { type: "string" },
    department: { type: "string" },
    hireDate: { type: "date" },
    isActive: { type: "boolean" },
  },
});
```

### Interface with Optional Properties

```typescript
const customerInterface = defineInterface({
  apiName: "Customer",
  displayName: "Customer",
  properties: {
    // Define an optional interface defined property
    name: {
      type: "string",
      required: false,
    },
    email: { type: "string" },
    // Define an optional interface SPT
    phoneNumber: {
      required: false,
      sharedPropertyType: phoneNumber, // Using previously defined SPT
    },
  },
});
```

### Interface Extension

```typescript
// Define an interface that extends another interface
const managerInterface = defineInterface({
  apiName: "Manager",
  displayName: "Manager",
  properties: {
    managementLevel: { type: "string" },
    directReports: { type: "integer" },
  },
  extends: [employeeInterface], // Extends the Employee interface
});

// Alternative approach using apiNames
const executiveInterface = defineInterface({
  apiName: "Executive",
  displayName: "Executive",
  properties: {
    stockOptions: { type: "boolean" },
  },
  extends: ["Manager"], // Extends using apiName
});
```

### Interface with Icon

```typescript
const productInterface = defineInterface({
  apiName: "Product",
  displayName: "Product",
  icon: {
    locator: "cube",
    color: "#007bff",
  },
  properties: {
    name: { type: "string" },
    sku: { type: "string" },
    price: { type: "decimal" },
  },
});
```

### Interface with Status

```typescript
const legacyInterface = defineInterface({
  apiName: "LegacySystem",
  displayName: "Legacy System",
  properties: {
    systemName: { type: "string" },
    version: { type: "string" },
  },
  status: {
    type: "deprecated",
    message: "This interface is being phased out",
    deadline: "2026-01-01T00:00:00.000Z",
  },
});

const experimentalInterface = defineInterface({
  apiName: "ExperimentalFeature",
  displayName: "Experimental Feature",
  properties: {
    featureName: { type: "string" },
    enabled: { type: "boolean" },
  },
  status: {
    type: "experimental",
  },
});
```

## Defining Objects

Objects represent the core data entities in your ontology.

### Basic Object

```typescript
import { defineObject } from "@osdk/maker";

// Define an object type
const personObject = defineObject({
  apiName: "person",
  displayName: "Person",
  pluralDisplayName: "People",
  titlePropertyApiName: "name", // Property to use as the title
  primaryKeyPropertyApiName: "id", // Property to use as the primary key
  properties: {
    id: { type: "string", displayName: "ID" },
    name: { type: "string" },
    email: { type: "string" },
    age: { type: "integer" },
  },
});
```

### Object Implementing Interface

```typescript
// Define an object that implements an interface
const employeeObject = defineObject({
  apiName: "employee",
  displayName: "Employee",
  pluralDisplayName: "Employees",
  titlePropertyApiName: "name",
  primaryKeyPropertyApiName: "id",
  properties: {
    id: { type: "string", displayName: "ID" },
    name: { type: "string" },
    email: { type: "string" },
    department: { type: "string" },
    hireDate: { type: "date", displayName: "Hire Date" },
    isActive: { type: "boolean" },
  },
  implementsInterfaces: [
    {
      implements: employeeInterface,
      propertyMapping: [
        { interfaceProperty: "firstName", mapsTo: "name" },
        { interfaceProperty: "lastName", mapsTo: "name" },
        { interfaceProperty: "employeeId", mapsTo: "id" },
        { interfaceProperty: "department", mapsTo: "department" },
        { interfaceProperty: "hireDate", mapsTo: "hireDate" },
        { interfaceProperty: "isActive", mapsTo: "isActive" },
      ],
    },
  ],
});
```

### Object with Struct Property

```typescript
const customerObject = defineObject({
  apiName: "customer",
  displayName: "Customer",
  pluralDisplayName: "Customers",
  titlePropertyApiName: "name",
  primaryKeyPropertyApiName: "id",
  properties: {
    id: { type: "string", displayName: "ID" },
    name: { type: "string" },
    address: {
      type: {
        type: "struct",
        structDefinition: {
          street: "string",
          city: "string",
          state: "string",
          zipCode: "string",
          country: "string",
        },
        // optionally add a main value
        mainValue: {
          fields: "street",
          type: "string",
        },
      },
      displayName: "Address",
    },
  },
});
```

### Object with Custom Datasources

```typescript
// Stream-backed object with retention period
const eventObject = defineObject({
  apiName: "event",
  displayName: "Event",
  pluralDisplayName: "Events",
  titlePropertyApiName: "eventName",
  primaryKeyPropertyApiName: "eventId",
  properties: {
    eventId: { type: "string", displayName: "Event ID" },
    eventName: { type: "string", displayName: "Event Name" },
    timestamp: { type: "timestamp" },
  },
  datasources: [
    {
      type: "stream",
      retentionPeriod: "P90D", // 90 days retention (ISO 8601 duration format)
    },
  ],
});
```

### Datasource Marking Constraints

Configure empty allowed marking sets on the datasource that backs the marking properties:

```typescript
const document = defineObject({
  apiName: "document",
  displayName: "Document",
  pluralDisplayName: "Documents",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: { type: "string" },
    classification: {
      type: {
        type: "marking",
        markingType: "CBAC",
        markingInputGroupName: "documentClassification",
      },
    },
  },
  datasources: [
    {
      type: "dataset",
      markingConstraints: {
        // Permit an empty maximum-classification
        cbac: { allowEmptyMarkings: true },
      },
    },
  ],
});
```

`mandatory.allowEmptyMarkings` configures the shared allowed set of ordinary mandatory and organization markings; `cbac.allowEmptyMarkings` configures the maximum-classification set. Each requires a marking property of the corresponding category. Both default to false.

Allowed markings, organizations, and maximum classification are supplied through Marketplace marking inputs. If an allowed set is empty, corresponding marking properties may contain only empty arrays. These options do not bypass access controls or configure read policies.

### Foundry streams

Declare a stream with `defineStream` and use it as a backing datasource for an Object Type.

```typescript
import { defineObject, defineStream } from "@osdk/maker";

const updates = defineStream({
  // The stable stream ID, do not change.
  id: "event-updates",
  streamType: "HIGH_THROUGHPUT",
  partitionsCount: 4,
  compressed: true,
  schema: {
    // Omit fields to auto-derive columns from the object type
    // fields: [...]
    keyFieldNames: ["id"],
    changeDataCapture: {
      type: "fullRow",
      deletionFieldName: "deleted",
      orderingFieldName: "updatedAt",
    },
  },
});

defineObject({
  apiName: "Event",
  displayName: "Event",
  pluralDisplayName: "Events",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  datasources: [{ type: "stream", stream: updates }],
  properties: {
    id: {
      type: "string",
      nullability: { noNulls: true, noEmptyCollections: false },
    },
    updatedAt: { type: "timestamp" },
    deleted: { type: "boolean" },
  },
});
```

Managed stream input and output shapes use the stable `id`. The optional `apiName` defaults to `id` and must be unique among declared streams, but changing it does not change resource identity, readable IDs, or input mappings. Implicit installation inputs remain named after their object type.

Stream and column readable IDs must not collide. For example, stream `column-orders-id` conflicts with column `id` of stream `orders`. Maker rejects these collisions before packaging; choose a different stable stream ID.

Passing a locally defined snapshot carries the stream declaration. Use `stream: { type: "id", id: "event-updates" }` to reference a stream declared in the same package by its stable ID. Managed streams cannot be combined with `includeEmptyBackingDatasource`; that flag is for dataset backings.

Generated packages include resolved stream exports under `codegen/streams` and re-export them from `index.ts`, with names such as `streamEventUpdates` for ID `event-updates`. Importing and using these exports downstream registers a product dependency instead of provisioning another stream. Published snapshots include resolved schema fields and therefore require explicit property mappings. See [sharing types between projects](../../docs/content/%28docs%29/ontology-as-code/import.mdx#share-types-between-ontology-as-code-projects).

Omitting `schema` (or `schema.fields`) derives the schema from that object's properties backed by the stream. In this mode, omit `propertyMapping` too: columns use property API names, and `nullability.noNulls` determines stream column nullability. Schema key and CDC settings may still be supplied without fields.

If desired, you can define a custom schema on your stream. Decimal fields in an explicit schema must specify both precision and scale. Inferred decimal fields use Maker's ontology defaults.

```typescript
const stream = defineStream({
  id: "external-events",
  schema: {
    fields: [
      {
        name: "id",
        schema: { dataType: { type: "string" }, nullable: false },
      },
      {
        name: "amount",
        schema: {
          dataType: { type: "decimal", precision: 18, scale: 2 },
          nullable: true,
          customMetadata: { description: "Event amount" },
        },
      },
    ],
  },
});
```

Use the stream datasource's `propertyMapping` to bind properties to columns. Its values use the public `@osdk/foundry.ontologies` mapping type. When the stream supplies explicit schema fields, `propertyMapping` is required for every non-derived, non-edit-only property, even for same-name columns. To rename columns, supply both schema fields and mappings:

```typescript
defineObject({
  apiName: "Event",
  displayName: "Event",
  pluralDisplayName: "Events",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: { type: "string" },
    eventAmount: { type: { type: "decimal", precision: 18, scale: 2 } },
    note: { type: "string", editOnly: true },
  },
  datasources: [
    {
      type: "stream",
      stream,
      propertyMapping: {
        id: { type: "column", column: "id" },
        eventAmount: { type: "column", column: "amount" },
      },
    },
  ],
});
```

Struct mappings use `{ type: "struct", column, fields }`, where `fields` maps backing field names to `{ apiName: objectStructFieldName }`. Custom mappings require explicit schema fields. A `{ type: "editOnly" }` mapping associates a property with the datasource for permissions without creating a column; properties marked `editOnly: true` receive this mapping automatically.

Stream key and CDC field names refer to backing column names, not property API names. Keys must be supported by stream partition hashing and, when CDC is enabled, by the primary-key validator as well. Partition hashing does not support date or decimal keys.

### Object with Property Security Groups

```typescript
const object = defineObject({
  apiName: "person",
  displayName: "Person",
  pluralDisplayName: "Persons",
  titlePropertyApiName: "name",
  primaryKeyPropertyApiName: "name",
  properties: {
    name: { type: "string", displayName: "Name" },
    protectedProperty: { type: "string", displayName: "Event Name" },
    markingProperty: {
      type: {
        type: "marking",
        markingType: "MANDATORY",
        markingInputGroupName: "myMarking",
      },
    },
  },
  datasources: [
    {
      type: "dataset",
      // you can optionally define an objectSecurityPolicy here as well
      propertySecurityGroups: [
        {
          name: "myPsg",
          properties: ["protectedProperty"],
          granularPolicy: {
            type: "and",
            conditions: [
              {
                type: "markingProperty",
                property: "markingProperty",
              },
              {
                type: "group",
                name: "myInputGroup",
              },
            ],
          },
          appliedMarkings: {
            myCbacMarking: "CBAC",
          },
          assumedMarkings: {
            myMandatoryMarking: "MANDATORY",
          },
        },
      ],
    },
  ],
});
```

## Defining Links

Links define relationships between objects.

### One-to-Many Link

```typescript
import { defineLink } from "@osdk/maker";

// Define a one-to-many link between departments and employees
const departmentToEmployeesLink = defineLink({
  apiName: "departmentToEmployees",
  one: {
    object: departmentObject, // The "one" side of the relationship
    metadata: {
      apiName: "employees",
      displayName: "Employee",
      pluralDisplayName: "Employees",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: employeeObject, // The "many" side of the relationship
    metadata: {
      apiName: "department",
      displayName: "Department",
      pluralDisplayName: "Departments",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "departmentId", // Property on employeeObject that refers to departmentObject
});
```

### Many-to-Many Link

```typescript
// Define a many-to-many link between products and categories
const productToCategoriesLink = defineLink({
  apiName: "productToCategories",
  many: {
    object: productObject, // One side of the many-to-many relationship
    metadata: {
      apiName: "categories",
      displayName: "Category",
      pluralDisplayName: "Categories",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: categoryObject, // Other side of the many-to-many relationship
    metadata: {
      apiName: "products",
      displayName: "Product",
      pluralDisplayName: "Products",
      visibility: "NORMAL",
    },
  },
});
```

### Intermediary Link

```typescript
// Define an object-backed link type between aircraft and flights using a manifest
const manifest = defineObject(...); // define an intermediary object
const aircraftToManifestLink = defineLink(...); // define a one-to-many link between aircraft and intermediary object
const flightsToManifestLink = defineLink(...); // define a one-to-many link between flights and intermediary object

const aircraftToFlightsLink = defineLink({
  apiName: "aircraftToFlights",
  many: {
    object: aircraft,
    metadata: {
      displayName: "Flight",
      pluralDisplayName: "Flights",
      apiName: "flights",
    },
    linkToIntermediary: aircraftToManifestLink,
  },
  toMany: {
    object: flight,
    metadata: {
      displayName: "Aircraft",
      pluralDisplayName: "Aircraft",
      apiName: "aircraft",
    },
    linkToIntermediary: flightsToManifestLink,
  },
  intermediaryObjectType: manifest,
});
```

## Interface Link Constraints

Interface Link Constraints define relationships between interfaces.

```typescript
import { defineInterfaceLinkConstraint } from "@osdk/maker";

// Define a single link constraint between Manager and Employee interfaces
const managerToEmployeesLink = defineInterfaceLinkConstraint({
  apiName: "managerToEmployees",
  from: managerInterface,
  toMany: employeeInterface,
});

// Define a one-to-one link constraint
const personToAddressLink = defineInterfaceLinkConstraint({
  apiName: "personToAddress",
  from: personInterface,
  toOne: addressInterface,
});
```

## Defining Actions

Actions define operations that can be performed on objects and interfaces.

### Create Object Action

```typescript
import { defineCreateObjectAction } from "@osdk/maker";

// Define an action to create an employee
const createEmployeeAction = defineCreateObjectAction({
  objectType: employeeObject,
});
```

### Modify Object Action

```typescript
import { defineModifyObjectAction } from "@osdk/maker";

// Define an action to modify an employee
const modifyEmployeeAction = defineModifyObjectAction({
  objectType: employeeObject,
});
```

### Struct Field Defaults

When generating a Marketplace ontology with `@osdk/maker-experimental`,
`defineModifyObjectAction` and `defineCreateOrModifyObjectAction` automatically
prefill each struct or struct-array field from the existing object's matching
property field. Create actions do not infer these defaults.

Use `structFieldValidations` to override individual field defaults. For example,
for an object with `addresses` and `previousAddresses` struct-array properties:

```typescript
import { defineModifyObjectAction, MODIFY_OBJECT_PARAMETER } from "@osdk/maker";

const modifyEmployee = defineModifyObjectAction({
  objectType: employeeObject,
  parameterConfiguration: {
    addresses: {
      structFieldValidations: {
        city: {
          defaultValue: {
            type: "objectParameterStructListFieldValue",
            objectParameterStructListFieldValue: {
              parameterId: MODIFY_OBJECT_PARAMETER,
              propertyTypeId: "previousAddresses",
              structFieldApiName: "city",
            },
          },
        },
        postcode: {
          defaultValue: {
            type: "objectParameterStructListFieldValue",
            objectParameterStructListFieldValue: {
              parameterId: MODIFY_OBJECT_PARAMETER,
              propertyTypeId: "previousAddresses",
              structFieldApiName: "postcode",
            },
          },
        },
      },
    },
  },
});
```

Use `objectParameterStructFieldValue` for a single struct. Source parameters must
be single object references ordered before the struct parameter, with matching
field types and struct cardinality. Maker resolves field API names to field RIDs
when generating the Marketplace metadata.

All field defaults for one parameter, including conditional overrides, must
reference the same source object parameter and property. When switching to another
source property, override every field that would otherwise receive an automatic
default from the current property.

A field's `defaultValue: null` suppresses its automatic default. Field
`conditionalOverrides` also accept `type: "defaultValue"` with a struct field
default. A top-level `defaultValue` on a struct parameter is unsupported.
These defaults configure action-form prefills.

### Delete Object Action

```typescript
import { defineDeleteObjectAction } from "@osdk/maker";

// Define an action to delete an employee
const deleteEmployeeAction = defineDeleteObjectAction({
  objectType: employeeObject,
});
```

### Interface Actions

```typescript
import {
  defineCreateInterfaceObjectAction,
  defineModifyInterfaceObjectAction,
} from "@osdk/maker";

// Define an action to create objects implementing an interface
const createPersonAction = defineCreateInterfaceObjectAction({
  interfaceType: personInterface,
});

// Define an action for a specific object type that implements an interface
const createEmployeePersonAction = defineCreateInterfaceObjectAction(
  personInterface,
  employeeObject,
);

// Define an action to modify objects implementing an interface
const modifyPersonAction = defineModifyInterfaceObjectAction({
  interfaceType: personInterface,
});

// Define a more complex interface action
const modifyPersonAction = defineModifyInterfaceObjectAction({
  interfaceType: personInterface,
  excludedProperties: ["primaryKey"],
});
```

## Advanced

### Custom Actions

More customization such as security/submission criteria, constraints on parameter values, parameter overrides, etc.
can be added to actions.

```typescript
import {
  ActionParameterConditionalOverride,
  ConditionDefinition,
  defineModifyObjectAction,
  defineObject,
} from "@osdk/maker";

const employeeObject = defineObject({
  apiName: "employee",
  displayName: "Employee",
  pluralDisplayName: "Employees",
  titlePropertyApiName: "id",
  primaryKeyPropertyApiName: "id",
  properties: {
    id: { type: "string", displayName: "ID" },
    team: { type: "string" },
    numDeals: { type: "integer" },
    experience: { type: "integer" },
  },
});

const mustBeManagerCondition: ConditionDefinition = {
  type: "group",
  name: "managerGroup", // Actual group assigned during installation
};

const mustBeInTeamCondition: ConditionDefinition = {
  type: "group",
  name: "teamGroup",
};

const teamEqualsSalesParameterCondition: ConditionDefinition = {
  type: "parameter",
  parameterId: "team",
  matches: {
    type: "staticValue",
    staticValue: {
      type: "string",
      string: "sales",
    },
  },
};

const makeDealsVisible: ActionParameterConditionalOverride = {
  type: "visibility",
  condition: {
    type: "and",
    conditions: [mustBeInTeamCondition, teamEqualsSalesParameterCondition],
  },
};

const modifyObjectActionType = defineModifyObjectAction({
  objectType: employeeObject,
  actionLevelValidation: {
    condition: mustBeManagerCondition,
  },
  parameterConfiguration: {
    numDeals: {
      defaultVisibility: "hidden",
      conditionalOverrides: [makeDealsVisible],
    },
  },
  excludedProperties: ["experience"],
});
```

### Derived Properties

Objects can have derived properties, which are computed at runtime from other linked objects. Properties can be mapped directly, or an aggregation function (e.g. `collectList`, `avg`, `max`, etc.) can be used.

```typescript
const passenger = defineObject({
  displayName: "Passenger",
  pluralDisplayName: "Passengers",
  apiName: "passenger",
  primaryKeyPropertyApiName: "name",
  titlePropertyApiName: "name",
  properties: {
    name: {
      type: "string",
      displayName: "Name",
    },
    flight_id: {
      type: "string",
      displayName: "Flight ID",
    },
  },
});
const flightToPassengers = defineLink({
  apiName: "flightToPassengersLink",
  one: {
    // because the object has not been created yet,
    // reference it by its fully qualified API name manually
    object: "com.palantir.flight",
    metadata: {
      apiName: "flightFromPassengers",
    },
  },
  toMany: {
    object: passenger.apiName,
    metadata: {
      apiName: "passengersFromFlight",
    },
  },
  manyForeignKeyProperty: "flight_id",
});
const flight = defineObject({
  displayName: "Flight",
  pluralDisplayName: "Flights",
  apiName: "flight",
  primaryKeyPropertyApiName: "id",
  titlePropertyApiName: "id",
  properties: {
    id: {
      type: "string",
      displayName: "ID",
    },
    passengersList: {
      type: "string",
      array: true,
      displayName: "Passengers",
    },
  },
  datasources: [
    // the dataset will back all of the properties not specified in other datasources
    { type: "dataset" },
    {
      type: "derived",
      // multi-hop link traversals are also supported, just extend this list!
      linkDefinition: [
        {
          linkType: flightToPassengers,
        },
      ],
      propertyMapping: {
        passengersList: {
          type: "collectList",
          property: "name",
          limit: 100,
        },
      },
    },
  ],
});
```

### Interface Schema Migrations (Beta)

> [!NOTE]
> Interface schema migrations are in the [beta](https://www.palantir.com/docs/foundry/platform-overview/development-life-cycle) phase of development and may not be available on your enrollment. Functionality may change during active development.
>
> Interface schema migrations are only supported when the ontology is defined with SuperRepo.

Every object type that implements an interface must satisfy its contract. Changing a published
interface can therefore break existing object types and cause installation to fail.

Interface schema migrations stage these contract changes over a grace period. A staged change is announced
but not yet enforced: the interface keeps its current shape, so object types that do not satisfy the new
contract still install. Object type owners use the grace period to update their types. Finalizing the
transition adopts the new interface shape, and object types that have not complied fail from that
release onward. Declaring `schemaMigrations` also enables build-time compatibility checks, catching
incompatible changes before installation.

#### Opting in

Add `schemaMigrations` to the interface. An empty `transitions` array enables compatibility checks
without starting a migration:

```typescript
const personInterface = defineInterface({
  apiName: "Person",
  displayName: "Person",
  properties: {
    firstName: { type: "string" },
    lastName: { type: "string", required: false },
  },
  // Compatibility checks enabled, with no active migrations.
  schemaMigrations: { transitions: [] },
});
```

Run `maker --write-locks` to create the initial `ontology-schema-lock.json` file tracking enrolled interfaces,
and commit the file. This lockfile is used during future builds to detect breaking changes and provide
guidance for finalizing and deleting transitions.

#### Defining a Transition

A transition groups one or more related schema migrations under shared metadata and a shared grace period.
The migrations in a transition are finalized or deleted together. Use separate transitions for changes that
should proceed independently.

Each transition has the following fields:

| Field          | Description                                                                   |
| -------------- | ----------------------------------------------------------------------------- |
| `id`           | Stable identifier, 1–150 characters, unique among the interface's transitions |
| `title`        | Summary of the changes                                                        |
| `description`  | Optional details                                                              |
| `gracePeriod`  | Compliance window for implementing object types                               |
| `instructions` | Individual schema migrations grouped into the transition                      |

A grace period can begin at installation or end at a fixed deadline:

```typescript
// Preferred for Marketplace-distributed ontologies. Valid range: 7–180 days.
gracePeriod: { type: "afterInstall", days: 45 }

// A fixed ISO-8601 UTC datetime. Installation fails after this deadline.
gracePeriod: { type: "deadline", deadline: "2026-01-31T00:00:00Z" }
```

#### Finalizing or Deleting a Transition

While a transition is listed in `schemaMigrations.transitions`, it is **active**: its migrations have
been announced, but implementing object types are not yet required to comply with them. There are two
ways to end an active transition:

- **Finalization** completes the transition by adopting its target schema. All migrations in the
  transition are enforced from that release onward.
- **Deletion** cancels the transition and retains the current interface schema, so the migrations are
  never enforced.

To finalize or delete a transition, remove it from `schemaMigrations.transitions`, update the interface
schema to the corresponding finalized or non-finalized state, and run `maker --write-locks`. Maker compares
the schema with the previously persisted lockfile and asks you to confirm `FINALIZE` or `DELETE` for the
entire transition.

Maker rejects the change if the schema matches neither outcome. Declining the confirmation leaves
both `ontology-schema-lock.json` and `ontology.json` unchanged.

#### Supported Migration Instructions

##### `addRequiredProperty`

Makes a new or currently-optional property required after the grace period.

**Declare it.** Set the property to `required: false` while the migration is active. For a new
property, add the property and transition in the same release.

```typescript
// Release N: `shippedAt` is optional, and a migration announces it becoming required.
defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
    shippedAt: { type: "timestamp", required: false },
  },
  schemaMigrations: {
    transitions: [
      {
        id: "requireShippedAt",
        title: "Require shipped at",
        description: "Every order must record when it shipped.",
        gracePeriod: { type: "afterInstall", days: 45 },
        instructions: [{ type: "addRequiredProperty", property: "shippedAt" }],
      },
    ],
  },
});
```

**Finalize it.** After the grace period, remove the transition and set the property to
`required: true` in the same release:

```typescript
// Release N+1: the migration is finalized, and `shippedAt` is now enforced.
defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
    // Finalizing the transition moves the property to `required: true`.
    shippedAt: { type: "timestamp", required: true },
  },
  // Still opted in, with nothing in flight.
  schemaMigrations: { transitions: [] },
});
```

Run `maker --write-locks` to confirm `FINALIZE requireShippedAt`. To abandon the transition, remove
the transition but leave the property optional (maker will flag this as `DELETE requireShippedAt` for
confirmation).

##### `addRequiredActionTypeConstraint`

Makes a new or currently-optional interface action type constraint required after the grace period.

**Declare it.** Define the constraint on the interface with `defineInterfaceActionTypeConstraint` and
`requireImplementation: false` while the migration is active. The constraint must be declared on the
interface that owns the transition; constraints inherited from an extended interface must be migrated
by a transition on the interface that declares them.

```typescript
import {
  defineInterface,
  defineInterfaceActionTypeConstraint,
} from "@osdk/maker";

// Release N: `cancelOrder` is optional, and a migration announces it becoming required.
const orderInterface = defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
  },
  schemaMigrations: {
    transitions: [
      {
        id: "requireCancelOrder",
        title: "Require cancel order",
        description: "Every order must be cancellable.",
        gracePeriod: { type: "afterInstall", days: 45 },
        instructions: [
          {
            type: "addRequiredActionTypeConstraint",
            actionTypeConstraint: "cancelOrder",
          },
        ],
      },
    ],
  },
});

defineInterfaceActionTypeConstraint({
  interfaceType: orderInterface,
  apiName: "cancelOrder",
  displayName: "Cancel order",
  description: "Cancels an order.",
  requireImplementation: false,
  parameters: [
    {
      apiName: "reason",
      displayName: "Reason",
      type: { type: "string", string: {} },
      requireImplementation: true,
    },
  ],
});
```

**Finalize it.** After the grace period, remove the transition and set the constraint to
`requireImplementation: true` in the same release:

```typescript
// Release N+1: the migration is finalized, and `cancelOrder` is now enforced.
const orderInterface = defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
  },
  // Still opted in, with nothing in flight.
  schemaMigrations: { transitions: [] },
});

defineInterfaceActionTypeConstraint({
  interfaceType: orderInterface,
  apiName: "cancelOrder",
  displayName: "Cancel order",
  description: "Cancels an order.",
  // Finalizing the transition moves the constraint to `requireImplementation: true`.
  requireImplementation: true,
  parameters: [
    {
      apiName: "reason",
      displayName: "Reason",
      type: { type: "string", string: {} },
      requireImplementation: true,
    },
  ],
});
```

Run `maker --write-locks` to confirm `FINALIZE requireCancelOrder`. To abandon the transition, remove
the transition but leave the constraint at `requireImplementation: false` (maker will flag this as
`DELETE requireCancelOrder` for confirmation).

##### `addRequiredLinkTypeConstraint`

Makes a new or currently-optional interface link type constraint required after the grace period.

**Declare it.** Define the link constraint on the interface with `defineInterfaceLinkConstraint` and
`required: false` while the migration is active. The link constraint must be declared on the interface that
owns the transition; link constraints inherited from an extended interface must be migrated by a
transition on the interface that declares them.

```typescript
import { defineInterface, defineInterfaceLinkConstraint } from "@osdk/maker";

// Release N: `orderToCustomer` is optional, and a migration announces it becoming required.
const orderInterface = defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
  },
  schemaMigrations: {
    transitions: [
      {
        id: "requireOrderToCustomer",
        title: "Require order to customer",
        description: "Every order must link to its customer.",
        gracePeriod: { type: "afterInstall", days: 45 },
        instructions: [
          {
            type: "addRequiredLinkTypeConstraint",
            linkTypeConstraint: "orderToCustomer",
          },
        ],
      },
    ],
  },
});

defineInterfaceLinkConstraint({
  apiName: "orderToCustomer",
  from: orderInterface,
  toOne: customerInterface,
  required: false,
});
```

**Finalize it.** After the grace period, remove the transition and set the link constraint to
`required: true` in the same release:

```typescript
// Release N+1: the migration is finalized, and `orderToCustomer` is now enforced.
const orderInterface = defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
  },
  // Still opted in, with nothing in flight.
  schemaMigrations: { transitions: [] },
});

defineInterfaceLinkConstraint({
  apiName: "orderToCustomer",
  from: orderInterface,
  toOne: customerInterface,
  // Finalizing the transition moves the link constraint to `required: true` (the default).
  required: true,
});
```

Run `maker --write-locks` to confirm `FINALIZE requireOrderToCustomer`. To abandon the transition,
remove the transition but leave the link constraint at `required: false` (maker will flag this as
`DELETE requireOrderToCustomer` for confirmation).

##### `replace`

Moves every object type implementing this interface onto a replacement interface. During the grace
period, object type owners switch their implementations to the replacement themselves; once it elapses,
any object type still implementing this interface is switched automatically using the mappings below.
Use it when an interface is redefined under new API names, for example after moving it to another
project. Object types switch over one at a time, so consumers must support both interfaces during the
grace period.

**Declare it.** Name the replacement interface and map this interface's schema onto it. Pass the object
returned by `defineInterface`, or the API name of an interface declared as an input to this project.
Every property, link type constraint, and action type constraint that the replacement requires must be
the target of a mapping, and each mapped pair must be compatible.

```typescript
// Release N: `Order` announces that `PurchaseOrder` replaces it.
const purchaseOrderInterface = defineInterface({
  apiName: "PurchaseOrder",
  displayName: "Purchase Order",
  properties: {
    purchaseOrderId: { type: "string" },
    shippedAt: { type: "timestamp", required: false },
  },
});

defineInterface({
  apiName: "Order",
  displayName: "Order",
  properties: {
    orderId: { type: "string" },
    shippedAt: { type: "timestamp", required: false },
  },
  schemaMigrations: {
    transitions: [
      {
        id: "replaceWithPurchaseOrder",
        title: "Replace with purchase order",
        description: "Order is superseded by PurchaseOrder.",
        gracePeriod: { type: "afterInstall", days: 90 },
        instructions: [
          {
            type: "replace",
            replacement: {
              interfaceType: purchaseOrderInterface,
              propertyMappings: {
                orderId: "purchaseOrderId",
                shippedAt: "shippedAt",
              },
            },
          },
        ],
      },
    ],
  },
});
```

The replacement accepts the following mappings:

| Field                          | Description                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `propertyMappings`             | Maps property API names. A struct property maps to `{ property, structFieldMappings }`  |
| `linkTypeConstraintMappings`   | Maps link type constraint API names                                                     |
| `actionTypeConstraintMappings` | Maps action type constraint API names to `{ actionTypeConstraint, parameterMappings? }` |

Struct fields and action type constraint parameters follow the same rule: every field or parameter the
replacement requires must be a target. Each target may be mapped from at most one source.

```typescript
propertyMappings: {
  shippingAddress: {
    property: "deliveryAddress",
    structFieldMappings: { street: "line1", city: "city" },
  },
},
actionTypeConstraintMappings: {
  cancelOrder: {
    actionTypeConstraint: "cancelPurchaseOrder",
    parameterMappings: { reason: "cancellationReason" },
  },
},
```

A `replace` has the following restrictions:

- It must be the only instruction of the only transition on the interface.
- No other interface may extend the replaced interface.
- The replacement must be a different interface, and neither interface may extend the other.

**Keep it declared.** A replacement changes nothing about this interface's own schema and is never
finalized. Keep the transition declared as a tombstone until you remove the interface itself. Removing
the transition while keeping the interface cancels the replacement, and maker will flag this as
`DELETE replaceWithPurchaseOrder` for confirmation.
