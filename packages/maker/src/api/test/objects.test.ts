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

import { beforeEach, describe, expect, it } from "vitest";

import { MakerValidationError } from "../../validation.js";
import { OntologyEntityTypeEnum } from "../common/OntologyEntityTypeEnum.js";
import { defineCreateObjectAction } from "../defineCreateObjectAction.js";
import { defineDeleteObjectAction } from "../defineDeleteObjectAction.js";
import { defineInterface } from "../defineInterface.js";
import { defineLink } from "../defineLink.js";
import { defineObject } from "../defineObject.js";
import {
  defineOntology,
  dumpOntologyFullMetadata,
  getOntologyDefinition,
} from "../defineOntology.js";
import { defineSharedPropertyType } from "../defineSpt.js";
import { importOntologyEntity } from "../importOntologyEntity.js";
import type { InterfaceType } from "../interface/InterfaceType.js";
import type {
  DerivedPropertyAggregation,
  ObjectTypeDatasourceDefinition_editsOnly,
} from "../object/ObjectTypeDatasourceDefinition.js";
import type { ObjectTypeDefinition } from "../object/ObjectTypeDefinition.js";
import type { PropertyTypeTypeVector } from "../properties/PropertyTypeType.js";
import type { SharedPropertyType } from "../properties/SharedPropertyType.js";
import {
  createObjectDefinition,
  expectValidationIssues,
  getObjectBlock,
} from "./testUtils.js";

const VECTOR: PropertyTypeTypeVector = {
  type: "vector",
  dimension: 768,
  supportsSearchWith: "COSINE_SIMILARITY",
};

describe("Object Types", () => {
  beforeEach(async () => {
    await defineOntology("com.palantir.", () => {}, undefined);
  });

  it("collects independent issues without registering an invalid object", () => {
    const definition = {
      apiName: "Document",
      displayName: "Document",
      pluralDisplayName: "Documents",
      titlePropertyApiName: "missingTitle",
      primaryKeyPropertyApiName: "missingId",
      properties: {
        id: { type: "string" as const, includeEmptyBackingMediaSet: true },
      },
    };
    expect(() => defineObject(definition)).toThrowError(MakerValidationError);
    expect(() => defineObject(definition)).toThrowError(
      expect.objectContaining({
        issues: [
          {
            code: "validation_error",
            message:
              "Property id on object Document can only use includeEmptyBackingMediaSet when its type is mediaReference",
            path: [],
          },
          {
            code: "validation_error",
            message:
              "Title property missingTitle is not defined on object Document",
            path: [],
          },
          {
            code: "validation_error",
            message:
              "Primary key property missingId does not exist on object Document",
            path: [],
          },
        ],
      }),
    );
    expect(
      getOntologyDefinition()[OntologyEntityTypeEnum.OBJECT_TYPE][
        "com.palantir.Document"
      ],
    ).toBeUndefined();

    expect(() =>
      defineObject({
        ...definition,
        titlePropertyApiName: "id",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
      }),
    ).not.toThrow();
  });

  it("skips invalid datasource prerequisites while collecting other object issues", () => {
    const link = defineLink({
      apiName: "self",
      many: {
        object: "com.palantir.Document",
        metadata: { apiName: "sources" },
      },
      toMany: {
        object: "com.palantir.Document",
        metadata: { apiName: "targets" },
      },
    });
    expect(() =>
      defineObject({
        apiName: "Document",
        displayName: "Document",
        pluralDisplayName: "Documents",
        description: "x".repeat(10001),
        titlePropertyApiName: "missingTitle",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
        datasources: [
          {
            type: "derived",
            linkDefinition: [{ linkType: link }],
            propertyMapping: { missingTotal: { type: "sum", property: "id" } },
          },
          {
            type: "derived",
            linkDefinition: [{ linkType: link }],
            propertyMapping: { id: { type: "sum", property: "id" } },
          },
        ],
      }),
    ).toThrowError(
      expect.objectContaining({
        name: "MakerValidationError",
        issues: [
          expect.objectContaining({
            message:
              "Title property missingTitle is not defined on object Document",
          }),
          expect.objectContaining({
            message:
              "Property 'missingTotal' used in derived datasource for object 'Document' is not defined.",
          }),
          expect.objectContaining({
            message: "Property 'id' on object 'Document' is not numeric",
          }),
          expect.objectContaining({
            message: expect.stringContaining(
              "description must be at most 10000",
            ),
          }),
        ],
      }),
    );
    expect(getOntologyDefinition()[OntologyEntityTypeEnum.OBJECT_TYPE]).toEqual(
      {},
    );
  });

  it.each([
    { type: "mediaReference" as const },
    { type: "string" as const, includeEmptyBackingMediaSet: true },
  ])(
    "rejects backing media markings without a generated media reference: %j",
    (property) => {
      expect(() =>
        defineObject({
          apiName: "Document",
          displayName: "Document",
          pluralDisplayName: "Documents",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          properties: {
            id: { type: "string" },
            file: {
              ...property,
              backingMediaSetMarkings: { maxClassification: "CBAC" },
            },
          },
        }),
      ).toThrow(
        "can only use backingMediaSetMarkings with includeEmptyBackingMediaSet on a mediaReference",
      );
    },
  );

  it("allows an empty backing Media Set for a media reference property", () => {
    const object = defineObject({
      titlePropertyApiName: "id",
      displayName: "Document",
      pluralDisplayName: "Documents",
      apiName: "Document",
      primaryKeyPropertyApiName: "id",
      properties: {
        id: { type: "string" },
        file: {
          type: "mediaReference",
          includeEmptyBackingMediaSet: true,
        },
      },
    });

    expect(object.properties?.file.includeEmptyBackingMediaSet).toBe(true);
    expect(
      dumpOntologyFullMetadata().ontology.objectTypes["com.palantir.Document"]
        ?.datasources[0]?.datasource,
    ).toMatchObject({
      type: "mediaSetView",
      mediaSetView: {
        properties: ["file"],
        uploadProperties: ["file"],
      },
    });
  });

  it("rejects an empty backing Media Set for other property types", () => {
    expect(() =>
      defineObject({
        titlePropertyApiName: "id",
        displayName: "Document",
        pluralDisplayName: "Documents",
        apiName: "Document",
        primaryKeyPropertyApiName: "id",
        properties: {
          id: { type: "string" },
          fileName: {
            type: "string",
            includeEmptyBackingMediaSet: true,
          },
        },
      }),
    ).toThrowError(
      "Property fileName on object Document can only use includeEmptyBackingMediaSet when its type is mediaReference",
    );
  });

  it("Fails if the api name is invalid", () => {
    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo_with_underscores",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: $["apiName"] [invalid_api_name] Invalid API name foo_with_underscores. API names must match the regex /^(?=.{1,100}$)[a-zA-Z][a-zA-Z0-9]*(?:\\.[a-zA-Z0-9]+)*$/u.]`,
    );
  });
  it("Fails if any property reference does not exist", () => {
    const spt = defineSharedPropertyType({
      apiName: "foo",
      type: "string",
    });

    const sample = defineInterface({
      apiName: "interface",
      properties: { foo: spt },
    });

    expect(() => {
      defineObject({
        titlePropertyApiName: "fizz",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Title property fizz is not defined on object foo]`,
    );

    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "fizz",
        properties: { bar: { type: "string" } },
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Primary key property fizz does not exist on object foo]`,
    );

    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
        implementsInterfaces: [
          {
            implements: sample,
            propertyMapping: [
              {
                interfaceProperty: "com.palantir.foo",
                mapsTo: "fizz",
              },
            ],
          },
        ],
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] \nOntology Definition Error: Object property mapped to interface does not exist. Object Property Mapped: fizz\n]`,
    );

    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
        implementsInterfaces: [
          {
            implements: sample,
            propertyMapping: [
              {
                interfaceProperty: "com.palantir.fizz",
                mapsTo: "bar",
              },
              {
                interfaceProperty: "com.palantir.foo",
                mapsTo: "bar",
              },
            ],
          },
        ],
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] \nOntology Definition Error: Interface property com.palantir.fizz referenced in foo object does not exist\n]`,
    );
  });

  it("Validates decimal shorthand against resolved interface properties", () => {
    const interfaceType = defineInterface({
      apiName: "priceInterface",
      properties: { id: { type: "decimal" } },
    });
    const objectType = defineObject({
      apiName: "price",
      displayName: "Price",
      pluralDisplayName: "Prices",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: { id: { type: "decimal" } },
      implementsInterfaces: [
        {
          implements: interfaceType,
          propertyMapping: [{ interfaceProperty: "id", mapsTo: "id" }],
        },
      ],
    });
    expect(objectType.properties?.id.type).toEqual({
      type: "decimal",
      precision: 5,
      scale: 2,
    });
  });

  it("Uses the decimal SPT type for keys, titles, and interface properties despite conflicting authored bounds", () => {
    const amount = defineSharedPropertyType({
      apiName: "amount",
      type: { type: "decimal", precision: 12, scale: 0 },
    });
    const interfaceType = defineInterface({
      apiName: "priceInterface",
      properties: { amount },
    });
    const objectType = defineObject({
      apiName: "price",
      displayName: "Price",
      pluralDisplayName: "Prices",
      primaryKeyPropertyApiName: "amount",
      titlePropertyApiName: "amount",
      properties: {
        amount: {
          type: { type: "decimal", precision: 10, scale: 2 },
          sharedPropertyType: amount,
        },
      },
      implementsInterfaces: [
        {
          implements: interfaceType,
          propertyMapping: [
            { interfaceProperty: amount.apiName, mapsTo: "amount" },
          ],
        },
      ],
    });
    expect(objectType.properties?.amount.type).toEqual(amount.type);
  });

  it.each([
    "decimal",
    { type: "decimal" },
    { type: "decimal", precision: 12 },
    { type: "decimal", scale: 4 },
  ] as const)(
    "Rejects an imported decimal SPT with incomplete bounds: %j",
    (type) => {
      const amount: SharedPropertyType = {
        __type: OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
        apiName: "com.example.amount",
        nonNameSpacedApiName: "amount",
        type,
      };
      importOntologyEntity(amount);
      expect(() =>
        defineObject({
          apiName: "price",
          displayName: "Price",
          pluralDisplayName: "Prices",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          properties: {
            id: { type: "string" },
            amount: {
              type: { type: "decimal", precision: 12, scale: 4 },
              sharedPropertyType: amount,
            },
          },
        }),
      ).toThrow(
        'Decimal shared property type "com.example.amount" backing property "amount" on object "price" must specify both precision and scale. If this was imported, please regenerate the ontology import.',
      );
    },
  );

  it("Allows configured strings as primitive keys, titles, and interface properties", () => {
    const options = {
      isLongText: true,
      supportsExactMatching: false,
      supportsEfficientLeadingWildcard: true,
      supportsFullTextRegex: true,
      supportsPhonetic: true,
      enableAsciiFolding: true,
      analyzerOverride: {
        type: "standardAnalyzer" as const,
        standardAnalyzer: {},
      },
    };
    const type = { type: "string" as const, ...options };
    const label = defineSharedPropertyType({
      apiName: "label",
      type,
      typeClasses: [],
    });
    const named = defineInterface({ apiName: "named", properties: { label } });
    const objectType = defineObject({
      apiName: "namedObject",
      displayName: "Named object",
      pluralDisplayName: "Named objects",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "label",
      properties: {
        id: { type, typeClasses: [] },
        label: { type: "string", sharedPropertyType: label, typeClasses: [] },
      },
      implementsInterfaces: [
        {
          implements: named,
          propertyMapping: [
            { interfaceProperty: label.apiName, mapsTo: "label" },
          ],
        },
      ],
    });
    const properties =
      dumpOntologyFullMetadata().ontology.objectTypes[objectType.apiName]
        .objectType.propertyTypes;
    for (const property of ["id", "label"]) {
      expect(properties[property].type).toMatchObject({
        type: "string",
        string: options,
      });
    }
  });

  it("Checks only known decimal bounds when implementing imported properties", () => {
    const amount: SharedPropertyType = {
      __type: OntologyEntityTypeEnum.SHARED_PROPERTY_TYPE,
      apiName: "com.example.amount",
      nonNameSpacedApiName: "amount",
      type: { type: "decimal", precision: 12 },
    };
    importOntologyEntity(amount);
    const importedInterface: InterfaceType = {
      __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
      apiName: "com.example.Price",
      actionTypeConstraints: [],
      displayMetadata: {
        displayName: "Price",
        description: "",
        icon: { type: "blueprint", blueprint: { color: "", locator: "" } },
      },
      status: { type: "active", active: {} },
      searchable: false,
      links: [],
      extendsInterfaces: [],
      propertiesV2: {},
      propertiesV3: {
        bare: { type: "decimal" },
        reordered: { type: { type: "decimal", scale: 4, precision: 12 } },
        amount: { sharedPropertyType: amount, required: true },
      },
    };
    importOntologyEntity(importedInterface);
    const definition = {
      apiName: "price",
      displayName: "Price",
      pluralDisplayName: "Prices",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: {
        id: { type: "string" },
        bare: { type: "decimal" },
        reordered: { type: { type: "decimal", precision: 12, scale: 4 } },
        amount: { type: { type: "decimal", precision: 12, scale: 4 } },
      },
      implementsInterfaces: [
        {
          implements: importedInterface,
          propertyMapping: [
            { interfaceProperty: "bare", mapsTo: "bare" },
            { interfaceProperty: "reordered", mapsTo: "reordered" },
            { interfaceProperty: amount.apiName, mapsTo: "amount" },
          ],
        },
      ],
    } satisfies ObjectTypeDefinition;
    const objectType = defineObject(definition);
    expect(objectType.properties?.bare.type).toEqual({
      type: "decimal",
      precision: 5,
      scale: 2,
    });
    expect(importedInterface.propertiesV3.bare).toEqual({ type: "decimal" });
    expect(amount.type).toEqual({ type: "decimal", precision: 12 });
    for (const type of [
      { type: "decimal", precision: 13, scale: 4 },
      { type: "decimal", precision: 12, scale: 5 },
    ] as const) {
      expect(() =>
        defineObject({
          ...definition,
          apiName: "invalidPrice",
          properties: { ...definition.properties, reordered: { type } },
        }),
      ).toThrow(
        "Object property type does not match the interface property it is mapped to",
      );
    }
  });

  it.each(["id", "title"] as const)(
    "Rejects an exotic SPT-backed %s despite primitive authored syntax",
    (propertyApiName) => {
      const location = defineSharedPropertyType({
        apiName: "location",
        type: "geopoint",
      });
      expect(() =>
        defineObject({
          apiName: "place",
          displayName: "Place",
          pluralDisplayName: "Places",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "title",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            [propertyApiName]: { type: "string", sharedPropertyType: location },
          },
        }),
      ).toThrow(
        propertyApiName === "id"
          ? "Primary key property id can only be primitive types"
          : "Title property title must be a primitive type",
      );
    },
  );

  it("Allows inherited optional interface properties to be omitted", () => {
    const optionalProperty = defineSharedPropertyType({
      apiName: "optionalProperty",
      type: "string",
    });
    const parentInterface = defineInterface({
      apiName: "parentInterface",
      properties: {
        optionalProperty: {
          required: false,
          sharedPropertyType: optionalProperty,
        },
        optionalInterfaceProperty: {
          required: false,
          type: "string",
        },
      },
    });
    const childInterface = defineInterface({
      apiName: "childInterface",
      extends: parentInterface,
    });

    expect(() =>
      defineObject({
        titlePropertyApiName: "id",
        displayName: "Sample Object",
        pluralDisplayName: "Sample Objects",
        apiName: "sampleObject",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
        implementsInterfaces: [
          {
            implements: childInterface,
            propertyMapping: [],
          },
        ],
      }),
    ).not.toThrow();
  });

  it("Validates supplied mappings for inherited optional interface properties", () => {
    const optionalProperty = defineSharedPropertyType({
      apiName: "optionalProperty",
      type: "string",
    });
    const parentInterface = defineInterface({
      apiName: "parentInterface",
      properties: {
        optionalProperty: {
          required: false,
          sharedPropertyType: optionalProperty,
        },
        optionalInterfaceProperty: {
          required: false,
          type: "string",
        },
      },
    });
    const childInterface = defineInterface({
      apiName: "childInterface",
      extends: parentInterface,
    });

    expect(() =>
      defineObject({
        titlePropertyApiName: "id",
        displayName: "Sample Object",
        pluralDisplayName: "Sample Objects",
        apiName: "sampleObject",
        primaryKeyPropertyApiName: "id",
        properties: { id: { type: "string" } },
        implementsInterfaces: [
          {
            implements: childInterface,
            propertyMapping: [
              {
                interfaceProperty: "optionalProperty",
                mapsTo: "missingSpt",
              },
              {
                interfaceProperty: "com.palantir.optionalInterfaceProperty",
                mapsTo: "missingIdp",
              },
            ],
          },
        ],
      }),
    ).toThrowError(
      /Object Property Mapped: missingSpt[\s\S]*Object Property Mapped: missingIdp/u,
    );
  });

  it("Objects properly defined", () => {
    const spt = defineSharedPropertyType({
      apiName: "foo",
      type: "string",
    });

    const sample = defineInterface({
      apiName: "interface",
      properties: { foo: spt },
    });

    const object = defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: {
        bar: { type: "string", displayName: "Bar" },
        arrayProp: {
          type: "string",
          array: true,
          displayName: "Array Property Test",
        },
        geopoint: {
          type: {
            type: "struct",
            structDefinition: { lat: "double", lng: "double" },
          },
          displayName: "geopoint",
        },
      },
      aliases: ["alias1", "alias2"],
      implementsInterfaces: [
        {
          implements: sample,
          propertyMapping: [
            {
              interfaceProperty: spt.apiName,
              mapsTo: "bar",
            },
          ],
        },
      ],
    });

    expect(dumpOntologyFullMetadata().ontology).toMatchSnapshot();
  });

  it("Vector properties are properly defined", () => {
    defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: {
        bar: { type: "string" },
        embedding: {
          type: {
            type: "vector",
            dimension: 1536,
            supportsSearchWith: "COSINE_SIMILARITY",
            embeddingModel: {
              type: "text",
              text: { type: "lms", lms: "OPENAI_TEXT_EMBEDDING_ADA_002" },
            },
            quantization: "BYTE",
          },
        },
      },
    });

    const embedding =
      dumpOntologyFullMetadata().ontology.objectTypes["com.palantir.foo"]
        .objectType.propertyTypes["embedding"];
    expect(embedding.type).toMatchSnapshot();
    expect(embedding.indexedForSearch).toBe(true);
  });

  it("Fails on a vector property declared as an array", () => {
    defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: {
        bar: { type: "string" },
        embedding: { type: VECTOR, array: true },
      },
    });

    expect(() => dumpOntologyFullMetadata()).toThrowErrorMatchingInlineSnapshot(
      `[Error: Invariant failed: Vector property 'com.palantir.embedding' cannot be an array]`,
    );
  });

  it("Fails on a vector property with a non-positive dimension", () => {
    defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: {
        bar: { type: "string" },
        embedding: { type: { ...VECTOR, dimension: 0 } },
      },
    });

    expect(() => dumpOntologyFullMetadata()).toThrowErrorMatchingInlineSnapshot(
      `[Error: Invariant failed: Vector property 'com.palantir.embedding' must have an integer 'dimension' of at least 1, but got 0]`,
    );
  });

  it("Explicit datasource definitions are properly defined", () => {
    const datasetBackedObject = defineObject({
      titlePropertyApiName: "bar",
      displayName: "datasetBackedObject",
      pluralDisplayName: "datasetBackedObject",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: { bar: { type: "string" } },
      datasources: [{ type: "dataset" }],
    });

    const streamBackedObjectNoRetention = defineObject({
      titlePropertyApiName: "fizz",
      displayName: "streamBackedObjectNoRetention",
      pluralDisplayName: "streamBackedObjectNoRetention",
      apiName: "fizz",
      primaryKeyPropertyApiName: "fizz",
      properties: { fizz: { type: "string" }, bar: { type: "string" } },
      datasources: [{ type: "stream" }],
    });

    const streamBackedObjectWithRetention = defineObject({
      titlePropertyApiName: "buzz",
      displayName: "streamBackedObjectWithRetention",
      pluralDisplayName: "streamBackedObjectWithRetention",
      apiName: "buzz",
      primaryKeyPropertyApiName: "buzz",
      properties: { buzz: { type: "string" } },
      datasources: [{ type: "stream", retentionPeriod: "PT1H" }],
    });

    expect(dumpOntologyFullMetadata().ontology).toMatchSnapshot();
  });

  it("Restricted view datasources are properly defined", () => {
    const object = defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: {
        bar: { type: "string" },
      },
      datasources: [{ type: "restrictedView" }],
    });
    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });

  it("Edit only properties are properly defined", () => {
    const object = defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "fizz",
      properties: {
        bar: {
          type: "string",
          editOnly: true,
        },
        fizz: {
          type: "string",
        },
      },
    });
    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });

  it("Fails if markingConstraints.mandatory is set without a MANDATORY marking property", () => {
    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: {
          bar: { type: "string" },
          classification: {
            type: {
              type: "marking",
              markingType: "CBAC",
              markingInputGroupName: "classificationGroup",
            },
          },
        },
        datasources: [
          {
            type: "dataset",
            markingConstraints: { mandatory: { allowEmptyMarkings: true } },
          },
        ],
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Object "foo" sets datasource markingConstraints.mandatory but has no MANDATORY marking property. Add a MANDATORY marking property or remove markingConstraints.mandatory.]`,
    );
  });

  it("Fails if markingConstraints.cbac is set without a CBAC marking property", () => {
    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: {
          bar: { type: "string" },
          mandatory: {
            type: {
              type: "marking",
              markingType: "MANDATORY",
              markingInputGroupName: "mandatoryGroup",
            },
          },
        },
        datasources: [
          {
            type: "dataset",
            markingConstraints: { cbac: { allowEmptyMarkings: true } },
          },
        ],
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Object "foo" sets datasource markingConstraints.cbac but has no CBAC marking property. Add a CBAC marking property or remove markingConstraints.cbac.]`,
    );
  });

  it("Fails if edit only property is primary key", () => {
    expect(() => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string", editOnly: true } },
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Primary key property bar on object foo cannot be edit-only]`,
    );
  });

  it("Fail if stream retention period is not ISO 8601 compliant", () => {
    expect(() =>
      defineObject({
        titlePropertyApiName: "buzz",
        displayName: "streamBackedObjectWithRetention",
        pluralDisplayName: "streamBackedObjectWithRetention",
        apiName: "buzz",
        primaryKeyPropertyApiName: "buzz",
        properties: { buzz: { type: "string" } },
        datasources: [
          {
            type: "stream",
            retentionPeriod: "bad retention period string",
          },
        ],
      }),
    ).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Retention period "bad retention period string" on object "buzz" is not a valid ISO 8601 duration string]`,
    );
  });

  it("Property-level datasources are properly defined", () => {
    const exampleObject = defineObject({
      titlePropertyApiName: "bar",
      displayName: "exampleObject",
      pluralDisplayName: "exampleObject",
      apiName: "fizz",
      primaryKeyPropertyApiName: "bar",
      properties: {
        fizz: { type: "mediaReference" },
        bar: { type: "string" },
      },
      datasources: [{ type: "stream" }],
    });

    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });
  it.each(["mediaReference", "geotimeSeries"] as const)(
    "gives a %s property datasource a distinct name when the property shares the object's apiName",
    async (type) => {
      await defineOntology("", () => {}, undefined);
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Fizz",
        pluralDisplayName: "Fizzes",
        apiName: "fizz",
        primaryKeyPropertyApiName: "bar",
        properties: {
          fizz: { type },
          buzz: { type },
          bar: { type: "string" },
        },
      });

      expect(
        dumpOntologyFullMetadata().ontology.objectTypes.fizz.datasources.map(
          (ds) => ds.datasourceName,
        ),
      ).toEqual(["fizz.fizz", "buzz", "fizz"]);
    },
  );

  it("Fails if a derived datasource added after defineObject maps a property not on the object", () => {
    const passenger = defineObject({
      displayName: "Passenger",
      pluralDisplayName: "Passengers",
      apiName: "passenger",
      primaryKeyPropertyApiName: "name",
      titlePropertyApiName: "name",
      editsEnabled: true,
      properties: {
        name: { type: "string", displayName: "Name" },
        flight_id: { type: "string", displayName: "Flight ID" },
      },
    });
    const flightToPassengers = defineLink({
      apiName: "flightToPassengersLink",
      one: {
        object: "com.palantir.flight",
        metadata: { apiName: "flightFromPassengers" },
      },
      toMany: {
        object: passenger.apiName,
        metadata: { apiName: "passengersFromFlight" },
      },
      manyForeignKeyProperty: "flight_id",
    });
    const flight = defineObject({
      displayName: "Flight",
      pluralDisplayName: "Flights",
      apiName: "flight",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      editsEnabled: true,
      properties: {
        id: { type: "string", displayName: "ID" },
        passengersList: {
          type: "string",
          array: true,
          displayName: "Passengers",
        },
      },
      datasources: [{ type: "dataset" }],
    });
    // Mirror the real-world factory pattern: the derived datasource is pushed
    // onto the object AFTER defineObject() returns, so defineObject's own
    // validation never sees it. 'ghostProperty' is not a property on flight.
    flight.datasources!.push({
      type: "derived",
      linkDefinition: [{ linkType: flightToPassengers }],
      propertyMapping: {
        ghostProperty: { type: "collectList", property: "name", limit: 100 },
      },
    });
    expect(() => dumpOntologyFullMetadata()).toThrow(
      /Property 'ghostProperty' used in derived datasource .* is not (defined|a property)/u,
    );
  });
  it("Derived datasources are properly defined", () => {
    const passenger = defineObject({
      displayName: "Passenger",
      pluralDisplayName: "Passengers",
      apiName: "passenger",
      primaryKeyPropertyApiName: "name",
      titlePropertyApiName: "name",
      editsEnabled: true,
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
    expect(() => {
      defineObject({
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
          numPassengers: {
            type: "string",
            displayName: "Passengers",
          },
        },
        datasources: [
          { type: "dataset" },
          {
            type: "derived",
            linkDefinition: [
              {
                linkType: flightToPassengers,
              },
            ],
            propertyMapping: {
              numPassengers: {
                type: "collectList",
                property: "name",
                limit: 100,
              },
            },
          },
        ],
      });
    }).toThrowErrorMatchingInlineSnapshot(
      `[MakerValidationError: [validation_error] Property 'numPassengers' on object 'flight' is not collectible]`,
    );
    const flight = defineObject({
      displayName: "Flight",
      pluralDisplayName: "Flights",
      apiName: "flight",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      editsEnabled: true,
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
        { type: "dataset" },
        {
          type: "derived",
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
    defineCreateObjectAction({
      displayName: "Create flight",
      objectType: flight,
    });
    defineDeleteObjectAction({
      displayName: "Delete flight",
      objectType: flight,
    });
    defineCreateObjectAction({
      displayName: "Create passenger",
      objectType: passenger,
    });
    defineDeleteObjectAction({
      displayName: "Delete passenger",
      objectType: passenger,
    });
    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });
  it("Self-referential links on derived datasources work", () => {
    const link_person_to_parent = defineLink({
      apiName: "person-to-parent",
      manyForeignKeyProperty: "parentFk",
      one: {
        object: "com.palantir.person",
        metadata: {
          apiName: "parent",
          displayName: "Parent",
          pluralDisplayName: "Parents",
          visibility: "NORMAL",
        },
      },
      toMany: {
        object: "com.palantir.person",
        metadata: {
          apiName: "child",
          displayName: "Child",
          pluralDisplayName: "Children",
          visibility: "NORMAL",
        },
      },
    });

    const obj_person = defineObject({
      displayName: "Person",
      pluralDisplayName: "Persons",
      description: "person",
      apiName: "person",
      titlePropertyApiName: "pk",
      primaryKeyPropertyApiName: "pk",
      properties: {
        pk: { displayName: "pk", type: "string", status: "experimental" },
        parentFk: {
          displayName: "Parent FK",
          type: "string",
          status: "experimental",
        },
        siblingIds: {
          displayName: "Sibling IDs",
          type: "string",
          array: true,
          status: "experimental",
        },
      },
      datasources: [
        { type: "dataset" },
        {
          type: "derived",
          linkDefinition: [
            {
              linkType: link_person_to_parent,
              side: "TARGET",
            },
            {
              linkType: link_person_to_parent,
              side: "SOURCE",
            },
          ],
          propertyMapping: {
            siblingIds: {
              type: "collectList",
              property: "pk",
              limit: 100,
            },
          },
        },
      ],
    });

    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });

  it.each<DerivedPropertyAggregation>([
    { type: "count" },
    { type: "avg", property: "fare" },
    { type: "sum", property: "fare" },
    { type: "min", property: "fare" },
    { type: "max", property: "fare" },
    { type: "approximateCardinality", property: "fare" },
    { type: "exactCardinality", property: "fare" },
    { type: "collectList", property: "fare", limit: 20 },
    { type: "collectSet", property: "fare", limit: 30 },
  ])("Derived $type aggregations are defined correctly", (aggregation) => {
    const passenger = defineObject({
      displayName: "Passenger",
      pluralDisplayName: "Passengers",
      apiName: "passenger",
      primaryKeyPropertyApiName: "name",
      titlePropertyApiName: "name",
      properties: {
        name: { type: "string" },
        flight_id: { type: "string" },
        fare: { type: "double" },
      },
    });
    const flightToPassengers = defineLink({
      apiName: "flightToPassengersLink",
      one: {
        object: "com.palantir.flight",
        metadata: { apiName: "flightFromPassengers" },
      },
      toMany: {
        object: passenger.apiName,
        metadata: { apiName: "passengersFromFlight" },
      },
      manyForeignKeyProperty: "flight_id",
    });
    defineObject({
      displayName: "Flight",
      pluralDisplayName: "Flights",
      apiName: "flight",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: {
        id: { type: "string" },
        result: { type: "double", array: "limit" in aggregation },
      },
      datasources: [
        { type: "dataset" },
        {
          type: "derived",
          linkDefinition: [{ linkType: flightToPassengers }],
          propertyMapping: { result: aggregation },
        },
      ],
    });

    const [derived] = dumpOntologyFullMetadata().ontology.objectTypes[
      "com.palantir.flight"
    ].datasources.flatMap(({ datasource }) =>
      datasource.type === "derived" ? [datasource.derived.definition] : [],
    );
    const fare = { type: "propertyType", propertyType: "fare" };
    const metric =
      aggregation.type === "count"
        ? {}
        : "limit" in aggregation
          ? { linkedProperty: fare, limit: aggregation.limit }
          : fare;
    expect(derived).toEqual({
      type: "aggregatedProperties",
      aggregatedProperties: {
        linkDefinition: expect.anything(),
        propertyTypeMapping: {
          result: { type: aggregation.type, [aggregation.type]: metric },
        },
      },
    });
  });

  it("Default PSGs configurations are defined correctly", () => {
    const obj = defineObject({
      displayName: "Person",
      pluralDisplayName: "Persons",
      description: "person",
      apiName: "person",
      titlePropertyApiName: "pk",
      primaryKeyPropertyApiName: "pk",
      properties: {
        pk: { displayName: "pk", type: "string" },
        normalProperty: { displayName: "Normal Property", type: "string" },
        SSN: {
          displayName: "SSN",
          type: "string",
        },
      },
      datasources: [
        {
          type: "dataset",
          propertySecurityGroups: [
            {
              name: "invalidProperty",
              properties: ["SSN"],
            },
          ],
        },
      ],
    });
    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });

  it("Complex PSGs configurations are defined correctly", () => {
    const obj = defineObject({
      displayName: "Person",
      pluralDisplayName: "Persons",
      description: "person",
      apiName: "person",
      titlePropertyApiName: "pk",
      primaryKeyPropertyApiName: "pk",
      properties: {
        pk: { displayName: "pk", type: "string" },
        group: { displayName: "Group Property", type: "string" },
        mandatory: {
          type: {
            type: "marking",
            markingType: "MANDATORY",
            markingInputGroupName: "myMarking",
          },
          displayName: "mandatory",
        },
        SSN: {
          displayName: "SSN",
          type: "string",
        },
      },
      datasources: [
        {
          type: "dataset",
          objectSecurityPolicy: {
            name: "customObjectLevelPolicy",
            granularPolicy: {
              type: "group",
              name: "objectLevelGroup",
            },
            appliedMarkings: {
              objectLevelMarking: "CBAC",
            },
          },
          propertySecurityGroups: [
            {
              name: "customPsg",
              properties: ["SSN"],
              granularPolicy: {
                type: "and",
                conditions: [
                  {
                    type: "groupProperty",
                    property: "group",
                  },
                  {
                    type: "markingProperty",
                    property: "mandatory",
                  },
                ],
              },
              appliedMarkings: {
                propertyLevelMarking: "MANDATORY",
              },
              assumedMarkings: {
                propertyLevelAssumedMarking: "MANDATORY",
              },
            },
          ],
        },
      ],
    });
    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });

  it("Reducers and struct main properties are defined correctly", () => {
    const spt = defineSharedPropertyType({
      apiName: "spt",
      displayName: "Struct Array SPT",
      type: {
        type: "struct",
        structDefinition: {
          prop1: "string",
          prop2: "string",
        },
        mainValue: {
          fields: "prop1",
          type: "string",
        },
      },
      array: true,
      reducers: [
        {
          direction: "descending",
          structField: "prop1",
        },
        {
          direction: "ascending",
          structField: "prop2",
        },
      ],
    });
    const object = defineObject({
      titlePropertyApiName: "bar",
      displayName: "Foo",
      pluralDisplayName: "Foo",
      apiName: "foo",
      primaryKeyPropertyApiName: "bar",
      properties: {
        bar: {
          type: "string",
        },
        spt: {
          sharedPropertyType: spt,
          type: {
            type: "struct",
            structDefinition: {
              prop1: "string",
              prop2: "string",
            },
          },
          array: true,
        },
        prop: {
          type: {
            type: "struct",
            structDefinition: {
              field1: "string",
              field2: "string",
            },
            mainValue: {
              fields: ["field1", "field2"],
              type: {
                type: "struct",
                structDefinition: {
                  field1: "string",
                  field2: "string",
                },
              },
            },
          },
          array: true,
          reducers: [
            {
              direction: "descending",
              structField: "field1",
            },
            {
              direction: "ascending",
              structField: "field2",
            },
          ],
        },
      },
    });
    expect(dumpOntologyFullMetadata()).toMatchSnapshot();
  });

  it("serializes ontologyPackage permission on object type", async () => {
    await defineOntology(
      "com.palantir.",
      () => {
        defineObject({
          apiName: "foo",
          displayName: "Foo",
          pluralDisplayName: "Foos",
          primaryKeyPropertyApiName: "id",
          titlePropertyApiName: "id",
          properties: { id: { type: "string" } },
          permission: {
            type: "ontologyPackage",
            ontologyPackageRid:
              "ri.ontology-package.main.ontology-package.abc-123",
          },
        });

        const bpi =
          dumpOntologyFullMetadata().ontology.blockPermissionInformation!;
        const otPerms = Object.values(bpi.objectTypes);
        expect(otPerms).toHaveLength(1);
        expect(otPerms[0].restrictionStatus).toEqual({
          restrictedByDatasources: false,
          editRestrictedByDatasources: false,
          publicProject: false,
          ontologyPackageRid:
            "ri.ontology-package.main.ontology-package.abc-123",
        });
      },
      undefined,
    );
  });

  describe("EditsHistoryConfig", () => {
    it("editsHistory is undefined when no config is provided", () => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
      });

      const objectData =
        dumpOntologyFullMetadata().ontology.objectTypes["com.palantir.foo"];
      expect(objectData.entityMetadata?.editsHistory).toBeUndefined();
    });

    it("editsHistory is set to config when enabled", () => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
        editsHistoryConfig: { enabled: true },
      });

      const objectData =
        dumpOntologyFullMetadata().ontology.objectTypes["com.palantir.foo"];
      expect(objectData.entityMetadata?.editsHistory).toEqual({
        type: "config",
        config: {
          store: "com.palantir.foo",
          storeAllPreviousProperties: undefined,
        },
      });
    });

    it("editsHistory is set to none when disabled", () => {
      defineObject({
        titlePropertyApiName: "bar",
        displayName: "Foo",
        pluralDisplayName: "Foo",
        apiName: "foo",
        primaryKeyPropertyApiName: "bar",
        properties: { bar: { type: "string" } },
        editsHistoryConfig: { enabled: false },
      });

      const objectData =
        dumpOntologyFullMetadata().ontology.objectTypes["com.palantir.foo"];
      expect(objectData.entityMetadata?.editsHistory).toEqual({
        type: "none",
        none: {},
      });
    });
  });

  describe("editsOnly datasources", () => {
    function editsOnlyTaskDefinition(
      overrides: Partial<ObjectTypeDefinition> = {},
    ): ObjectTypeDefinition {
      return createObjectDefinition({
        permission: "publicProject",
        datasources: [{ type: "editsOnly" }],
        ...overrides,
      });
    }

    it("emits editsOnly metadata with default primary-key PSG and defaults editsEnabled to true", () => {
      const defined = defineObject(editsOnlyTaskDefinition());

      expect(defined.editsEnabled).toBe(true);
      expect(defined.datasources).toEqual([{ type: "editsOnly" }]);

      const objectBlock = getObjectBlock("com.palantir.task");
      expect(objectBlock.entityMetadata?.arePatchesEnabled).toBe(true);
      expect(objectBlock.datasources).toMatchSnapshot();
    });

    it("serializes objectSecurityPolicy and propertySecurityGroups on editsOnly", () => {
      defineObject(
        editsOnlyTaskDefinition({
          editsEnabled: true,
          datasources: [
            {
              type: "editsOnly",
              objectSecurityPolicy: {
                name: "taskReaders",
                granularPolicy: { type: "group", name: "taskReaders" },
                appliedMarkings: { readerMarking: "MANDATORY" },
              },
              propertySecurityGroups: [
                {
                  name: "privateNotes",
                  properties: ["privateNotes"],
                  granularPolicy: {
                    type: "group",
                    name: "taskPrivilegedReaders",
                  },
                  appliedMarkings: { privateMarking: "CBAC" },
                },
              ],
            },
          ],
        }),
      );

      const objectBlock = getObjectBlock("com.palantir.task");
      expect(objectBlock.datasources).toMatchSnapshot();
    });

    it("keeps derived properties separate from the editsOnly datasource", () => {
      const project = defineObject(
        createObjectDefinition({
          apiName: "project",
          displayName: "Project",
          pluralDisplayName: "Projects",
          titlePropertyApiName: "name",
          properties: { id: { type: "string" }, name: { type: "string" } },
        }),
      );
      const projectTasks = defineLink({
        apiName: "projectTasks",
        one: { object: project, metadata: { apiName: "project" } },
        toMany: { object: "com.palantir.task", metadata: { apiName: "tasks" } },
        manyForeignKeyProperty: "projectId",
      });

      defineObject(
        editsOnlyTaskDefinition({
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            projectId: { type: "string" },
            projectName: { type: "string" },
          },
          datasources: [
            { type: "editsOnly" },
            {
              type: "derived",
              linkDefinition: [{ linkType: projectTasks }],
              propertyMapping: { projectName: "name" },
            },
          ],
        }),
      );

      const objectBlock = getObjectBlock("com.palantir.task");
      expect(objectBlock.datasources).toHaveLength(2);
      const editsOnlyDs = objectBlock.datasources.find(
        (ds) => ds.datasource.type === "editsOnly",
      );
      const derivedDs = objectBlock.datasources.find(
        (ds) => ds.datasource.type === "derived",
      );
      expect(editsOnlyDs?.datasource).toMatchObject({
        type: "editsOnly",
        editsOnly: {
          properties: ["id", "title", "projectId"],
          propertySecurityGroups: {
            groups: [{ properties: ["id", "title", "projectId"] }],
          },
        },
      });
      expect(derivedDs?.datasource).toEqual({
        type: "derived",
        derived: {
          definition: {
            type: "linkedProperties",
            linkedProperties: {
              linkDefinition: {
                type: "multiHopLink",
                multiHopLink: {
                  steps: [
                    {
                      type: "searchAround",
                      searchAround: {
                        linkTypeIdentifier: {
                          type: "linkType",
                          linkType: "project-tasks",
                        },
                        linkTypeSide: "TARGET",
                      },
                    },
                  ],
                },
              },
              propertyTypeMapping: {
                projectName: {
                  type: "propertyType",
                  propertyType: "name",
                },
              },
            },
          },
        },
      });
    });

    it("rejects assumed markings on an editsOnly object security policy", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              datasources: [
                {
                  type: "editsOnly",
                  objectSecurityPolicy: {
                    name: "taskReaders",
                    assumedMarkings: { marking: "MANDATORY" },
                  },
                },
              ],
            }),
          ),
        [
          {
            path: ["datasources", 0, "objectSecurityPolicy", "assumedMarkings"],
            message: expect.stringContaining("cannot set assumedMarkings"),
          },
        ],
      );
    });

    it("rejects assumed markings on an editsOnly property security group", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              datasources: [
                {
                  type: "editsOnly",
                  propertySecurityGroups: [
                    {
                      name: "privateNotes",
                      properties: ["privateNotes"],
                      assumedMarkings: { marking: "CBAC" },
                    },
                  ],
                },
              ],
            }),
          ),
        [
          {
            path: [
              "datasources",
              0,
              "propertySecurityGroups",
              0,
              "assumedMarkings",
            ],
            message: expect.stringContaining("cannot set assumedMarkings"),
          },
        ],
      );
    });

    it("allows empty assumed marking maps on editsOnly", () => {
      defineObject(
        editsOnlyTaskDefinition({
          datasources: [
            {
              type: "editsOnly",
              objectSecurityPolicy: {
                name: "taskReaders",
                assumedMarkings: {},
              },
              propertySecurityGroups: [
                {
                  name: "privateNotes",
                  properties: ["privateNotes"],
                  assumedMarkings: {},
                },
              ],
            },
          ],
        }),
      );
      expect(
        getObjectBlock("com.palantir.task").datasources[0].datasource.type,
      ).toBe("editsOnly");
    });

    it("requires explicit project permissions on editsOnly", () => {
      expectValidationIssues(
        () => defineObject(editsOnlyTaskDefinition({ permission: undefined })),
        [
          {
            path: ["permission"],
            message: expect.stringContaining(
              'requires permission: "publicProject"',
            ),
          },
        ],
      );
    });

    it("rejects role permissions on editsOnly", () => {
      expectValidationIssues(
        () => defineObject(editsOnlyTaskDefinition({ permission: "roles" })),
        [
          {
            path: ["permission"],
            message: expect.stringContaining(
              'requires permission: "publicProject"',
            ),
          },
        ],
      );
    });

    it("rejects ontology package permissions on editsOnly", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              permission: {
                type: "ontologyPackage",
                ontologyPackageRid: "ri.ontology..package.test",
              },
            }),
          ),
        [
          {
            path: ["permission"],
            message: expect.stringContaining(
              'requires permission: "publicProject"',
            ),
          },
        ],
      );
    });

    it("rejects explicit editsEnabled: false on editsOnly", () => {
      expectValidationIssues(
        () => defineObject(editsOnlyTaskDefinition({ editsEnabled: false })),
        [
          {
            path: ["editsEnabled"],
            message: expect.stringContaining(
              "uses an editsOnly datasource and cannot set editsEnabled to false",
            ),
          },
        ],
      );
    });

    it("rejects includeEmptyBackingDatasource: true on editsOnly", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({ includeEmptyBackingDatasource: true }),
          ),
        [
          {
            path: ["includeEmptyBackingDatasource"],
            message: expect.stringContaining(
              "cannot use includeEmptyBackingDatasource",
            ),
          },
        ],
      );
    });

    it("rejects combining editsOnly with dataset", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              datasources: [{ type: "editsOnly" }, { type: "dataset" }],
            }),
          ),
        ["more than one base datasource (got: [editsOnly, dataset])"],
      );
    });

    it("rejects combining editsOnly with direct", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              datasources: [{ type: "direct" }, { type: "editsOnly" }],
            }),
          ),
        ["more than one base datasource (got: [direct, editsOnly])"],
      );
    });

    it("rejects duplicate editsOnly datasources", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              datasources: [{ type: "editsOnly" }, { type: "editsOnly" }],
            }),
          ),
        ["more than one base datasource (got: [editsOnly, editsOnly])"],
      );
    });

    it("still rejects editOnly: true on primary key property", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              properties: {
                id: { type: "string", editOnly: true },
                title: { type: "string" },
              },
            }),
          ),
        ["Primary key property id on object task cannot be edit-only"],
      );
    });

    it("rejects explicit editOnly: false on an editsOnly property", () => {
      expectValidationIssues(
        () =>
          defineObject(
            editsOnlyTaskDefinition({
              properties: {
                id: { type: "string" },
                title: { type: "string", editOnly: false },
              },
            }),
          ),
        [
          {
            path: ["properties", "title", "editOnly"],
            message: expect.stringContaining("cannot set editOnly to false"),
          },
        ],
      );
    });

    it("rejects assigning the primary key to a property security group", () => {
      defineObject(
        editsOnlyTaskDefinition({
          datasources: [
            {
              type: "editsOnly",
              propertySecurityGroups: [
                { name: "badGroup", properties: ["id"] },
              ],
            },
          ],
        }),
      );

      expect(() => dumpOntologyFullMetadata()).toThrow(
        /Property "id" in property security group badGroup cannot be the primary key/u,
      );
    });

    it("rejects assigning a property to multiple property security groups", () => {
      defineObject(
        editsOnlyTaskDefinition({
          datasources: [
            {
              type: "editsOnly",
              propertySecurityGroups: [
                { name: "groupA", properties: ["privateNotes"] },
                { name: "groupB", properties: ["privateNotes"] },
              ],
            },
          ],
        }),
      );

      expect(() => dumpOntologyFullMetadata()).toThrow(
        /Property "privateNotes" is used in multiple property security groups/u,
      );
    });

    it("rejects referencing an unknown property in a property security group", () => {
      defineObject(
        editsOnlyTaskDefinition({
          datasources: [
            {
              type: "editsOnly",
              propertySecurityGroups: [
                { name: "badGroup", properties: ["nonExistent"] },
              ],
            },
          ],
        }),
      );

      expect(() => dumpOntologyFullMetadata()).toThrow(
        /Property "nonExistent" in property security group badGroup does not exist/u,
      );
    });

    it("preserves implicit dataset backing when datasources is omitted", () => {
      const defined = defineObject(createObjectDefinition());
      expect(defined.datasources).toBeUndefined();

      const objectBlock = getObjectBlock("com.palantir.task");
      expect(objectBlock.entityMetadata?.arePatchesEnabled).toBe(false);
      expect(objectBlock.datasources[0].datasource.type).toBe("datasetV2");
    });

    it("preserves implicit dataset backing when datasources is empty", () => {
      const defined = defineObject(createObjectDefinition({ datasources: [] }));
      expect(defined.datasources).toEqual([]);
      expect(
        getObjectBlock("com.palantir.task").datasources[0].datasource.type,
      ).toBe("datasetV2");
    });

    it("uses a base datasource appended after defining an empty datasource list", () => {
      const defined = defineObject(createObjectDefinition({ datasources: [] }));
      defined.datasources?.push({ type: "direct" });

      expect(
        getObjectBlock("com.palantir.task").datasources[0].datasource,
      ).toMatchObject({
        type: "direct",
        direct: { directSourceRid: "com.palantir.task" },
      });
    });

    it("preserves explicit dataset backing", () => {
      defineObject(
        createObjectDefinition({ datasources: [{ type: "dataset" }] }),
      );
      expect(
        getObjectBlock("com.palantir.task").datasources[0].datasource.type,
      ).toBe("datasetV2");
    });

    it("preserves implicit dataset backing when only derived datasources are provided", () => {
      const project = defineObject(
        createObjectDefinition({
          apiName: "project",
          displayName: "Project",
          pluralDisplayName: "Projects",
          titlePropertyApiName: "name",
          properties: { id: { type: "string" }, name: { type: "string" } },
        }),
      );
      const projectTasks = defineLink({
        apiName: "projectTasks",
        one: { object: project, metadata: { apiName: "project" } },
        toMany: { object: "com.palantir.task", metadata: { apiName: "tasks" } },
        manyForeignKeyProperty: "projectId",
      });

      const defined = defineObject(
        createObjectDefinition({
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            projectId: { type: "string" },
            projectName: { type: "string" },
          },
          datasources: [
            {
              type: "derived",
              linkDefinition: [{ linkType: projectTasks }],
              propertyMapping: { projectName: "name" },
            },
          ],
        }),
      );

      expect(defined.datasources?.map((ds) => ds.type)).toEqual(["derived"]);
      expect(
        getObjectBlock("com.palantir.task").datasources.map(
          (ds) => ds.datasource.type,
        ),
      ).toEqual(["derived", "datasetV2"]);
    });

    it("disallows dataset conflictResolution and stream retentionPeriod on editsOnly at the type level", () => {
      const invalidConflictResolution: ObjectTypeDatasourceDefinition_editsOnly =
        {
          type: "editsOnly",
          // @ts-expect-error editsOnly does not support conflictResolution
          conflictResolution: { type: "userEdits" },
        };
      const invalidRetentionPeriod: ObjectTypeDatasourceDefinition_editsOnly = {
        type: "editsOnly",
        // @ts-expect-error editsOnly does not support retentionPeriod
        retentionPeriod: "P7D",
      };
      expect(invalidConflictResolution.type).toBe("editsOnly");
      expect(invalidRetentionPeriod.type).toBe("editsOnly");
    });
  });
});
