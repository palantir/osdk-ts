/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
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

import type { TypeClass } from "../../api/common/TypeClass.js";
import { defineInterface } from "../../api/defineInterface.js";
import { defineInterfaceActionTypeConstraint } from "../../api/defineInterfaceActionTypeConstraint.js";
import { defineInterfaceLinkConstraint } from "../../api/defineInterfaceLinkConstraint.js";
import {
  defineOntology,
  getImportedTypes,
  getOntologyDefinition,
  initializeOntologyState,
} from "../../api/defineOntology.js";
import { defineSharedPropertyType } from "../../api/defineSpt.js";
import { defineValueType } from "../../api/defineValueType.js";
import type { InterfaceSchemaTransition } from "../../api/interface/InterfaceSchemaMigrations.js";
import type { InterfaceType } from "../../api/interface/InterfaceType.js";
import { defaultTypeClasses } from "../../api/propertyConversionUtils.js";
import type { OntologyContext } from "../../api/validateOntology.js";
import {
  censusOfSource,
  generateOntologySchemaLockfile,
} from "../generateOntologySchemaLockfile.js";
import type {
  LockedInterfaceSchema,
  LockedProperty,
  OntologySchemaLockfile,
} from "../OntologySchemaLockfile.js";

async function lockAddressStruct(
  displayName: string,
): Promise<OntologySchemaLockfile> {
  await defineOntology("com.palantir.", () => {}, undefined);
  defineInterface({
    apiName: "Person",
    properties: {
      address: {
        type: {
          type: "struct",
          structDefinition: {
            zip: { fieldType: "string", displayMetadata: { displayName } },
          },
        },
      },
    },
    schemaMigrations: { transitions: [] },
  });
  return generateOntologySchemaLockfile(definedContext());
}

async function lockNameProperty(
  displayName: string,
): Promise<OntologySchemaLockfile> {
  await defineOntology("com.palantir.", () => {}, undefined);
  defineInterface({
    apiName: "Person",
    properties: {
      name: {
        type: "string",
        displayName,
        description: `The ${displayName} of the person`,
      },
    },
    schemaMigrations: { transitions: [] },
  });
  return generateOntologySchemaLockfile(definedContext());
}

/** How the lockfile records `apiName` on the `Person` the test just defined. */
function lockedProperty(apiName: string): LockedProperty {
  return lockedSchema().properties[apiName];
}

function lockedSchema(): LockedInterfaceSchema {
  return generateOntologySchemaLockfile(definedContext()).interfaces[
    "com.palantir.Person"
  ].schema;
}

/** What the DSL has registered since the last `defineOntology`. */
function definedContext(): OntologyContext {
  return {
    ontology: getOntologyDefinition(),
    importedTypes: getImportedTypes(),
  };
}

beforeEach(async () => {
  await defineOntology("com.palantir.", () => {}, undefined);
});

describe("generateOntologySchemaLockfile", () => {
  it("records a struct type without its field display metadata", async () => {
    expect(await lockAddressStruct("ZIP")).toEqual(
      await lockAddressStruct("Postal code"),
    );
  });

  it("records a property without its own display metadata", async () => {
    expect(await lockNameProperty("Name")).toEqual(
      await lockNameProperty("Full name"),
    );
  });

  it("records resolved decimal defaults and explicit bounds", () => {
    const hourlyRate = defineSharedPropertyType({
      apiName: "hourlyRate",
      type: "decimal",
    });
    defineInterface({
      apiName: "Person",
      properties: {
        salary: { type: "decimal" },
        hourlyRate,
        bonus: { type: { type: "decimal", precision: 12, scale: 0 } },
      },
      schemaMigrations: { transitions: [] },
    });

    const defaultDecimal = { type: "decimal", precision: 5, scale: 2 };
    expect(lockedProperty("salary").type).toEqual(defaultDecimal);
    expect(lockedProperty(hourlyRate.apiName).type).toEqual(defaultDecimal);
    expect(lockedProperty("bonus").type).toEqual({
      type: "decimal",
      precision: 12,
      scale: 0,
    });
  });

  // Every optional attribute is left out when the source leaves it at its default, so that
  // spelling the default out later is not recorded as a change. The blocks below each pin the
  // one case where their attribute departs from this.
  it("records nothing but the type of a bare property, and that it is required", () => {
    defineInterface({
      apiName: "Person",
      properties: { name: { type: "string" } },
      schemaMigrations: { transitions: [] },
    });

    expect(Object.keys(lockedProperty("name"))).toEqual(["type", "required"]);
  });

  describe("arrayedness", () => {
    it("records an arrayed interface-defined property as an array type", () => {
      defineInterface({
        apiName: "Person",
        properties: { nicknames: { type: "string", array: true } },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("nicknames")).toEqual({
        type: { type: "array", subtype: "string" },
        required: true,
      });
    });

    it("records an arrayed shared property type as an array type", () => {
      const nicknames = defineSharedPropertyType({
        apiName: "nicknames",
        type: "string",
        array: true,
      });
      defineInterface({
        apiName: "Person",
        properties: {
          nicknames: { sharedPropertyType: nicknames, required: false },
        },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("com.palantir.nicknames")).toEqual({
        type: { type: "array", subtype: "string" },
        required: false,
        typeClasses: defaultTypeClasses,
        declaredBy: "sharedPropertyType",
      });
    });

    it("records a property that is not arrayed as its bare type", () => {
      defineInterface({
        apiName: "Person",
        properties: { nickname: { type: "string", array: false } },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("nickname")).toEqual({
        type: "string",
        required: true,
      });
    });
  });

  describe("where a property is declared", () => {
    it("records that a shared property type backs the property", () => {
      const email = defineSharedPropertyType({
        apiName: "email",
        type: "string",
        typeClasses: [],
      });
      defineInterface({
        apiName: "Person",
        properties: { email: { sharedPropertyType: email, required: false } },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("com.palantir.email")).toEqual({
        type: "string",
        required: false,
        declaredBy: "sharedPropertyType",
      });
    });
  });

  describe("primary key constraints", () => {
    it.each(["MUST_BE_PK", "CANNOT_BE_PK"] as const)(
      "records a %s constraint",
      (primaryKeyConstraint) => {
        defineInterface({
          apiName: "Person",
          properties: { id: { type: "string", primaryKeyConstraint } },
          schemaMigrations: { transitions: [] },
        });

        expect(lockedProperty("id")).toEqual({
          type: "string",
          required: true,
          primaryKeyConstraint,
        });
      },
    );

    it("locks an omitted constraint and an explicit NO_RESTRICTION the same", async () => {
      defineInterface({
        apiName: "Person",
        properties: { id: { type: "string" } },
        schemaMigrations: { transitions: [] },
      });
      const omitted = lockedProperty("id");

      await defineOntology("com.palantir.", () => {}, undefined);
      defineInterface({
        apiName: "Person",
        properties: {
          id: { type: "string", primaryKeyConstraint: "NO_RESTRICTION" },
        },
        schemaMigrations: { transitions: [] },
      });

      expect(omitted).toEqual(lockedProperty("id"));
      expect(Object.keys(omitted)).toEqual(["type", "required"]);
    });
  });

  describe("value types", () => {
    it.each([
      { mavenCoordinate: "com.example:product" },
      { packageName: "marketplace-product" },
      {
        packageName: "marketplace-product",
        mavenCoordinate: "com.example:product",
      },
    ])(
      "does not change the lockfile when product identity changes: %j",
      (identity) => {
        function lockWithIdentity(product: {
          packageName?: string;
          mavenCoordinate?: string;
        }): OntologySchemaLockfile {
          initializeOntologyState("com.palantir.", product);
          const text = defineValueType({
            apiName: "Text",
            displayName: "Text",
            type: { type: "string" },
            version: "1.0.0",
          });
          defineInterface({
            apiName: "Person",
            properties: { name: { type: "string", valueType: text } },
            schemaMigrations: { transitions: [] },
          });
          return generateOntologySchemaLockfile(definedContext());
        }

        const baseline = lockWithIdentity({});
        expect(lockWithIdentity(identity)).toEqual(baseline);
      },
    );

    it("records what identifies the value type, without its display metadata", () => {
      defineInterface({
        apiName: "Person",
        properties: {
          ssn: {
            type: "string",
            valueType: {
              packageNamespace: "com.example",
              apiName: "Ssn",
              version: "1.2.0",
              displayMetadata: { displayName: "Social security number" },
            },
          },
        },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("ssn").valueType).toEqual({
        packageNamespace: "com.example",
        apiName: "Ssn",
      });
    });

    it("locks the same whatever the version says", async () => {
      // A bump's direction is only readable from the constraints, which maker does not have
      // for imported value types, so we make no determination in these cases.
      function lockWithVersion(version: string): LockedProperty {
        defineInterface({
          apiName: "Person",
          properties: {
            ssn: {
              type: "string",
              valueType: {
                packageNamespace: "com.example",
                apiName: "Ssn",
                version,
                displayMetadata: {},
              },
            },
          },
          schemaMigrations: { transitions: [] },
        });
        return lockedProperty("ssn");
      }

      const first = lockWithVersion("1.2.0");
      await defineOntology("com.palantir.", () => {}, undefined);
      expect(first).toEqual(lockWithVersion("2.0.0"));
    });

    it("locks the same whatever the display metadata says", async () => {
      function lockWithDisplayName(displayName: string): LockedProperty {
        defineInterface({
          apiName: "Person",
          properties: {
            ssn: {
              type: "string",
              valueType: {
                packageNamespace: "com.example",
                apiName: "Ssn",
                version: "1.2.0",
                displayMetadata: { displayName },
              },
            },
          },
          schemaMigrations: { transitions: [] },
        });
        return lockedProperty("ssn");
      }

      const first = lockWithDisplayName("Social security number");
      await defineOntology("com.palantir.", () => {}, undefined);
      expect(first).toEqual(lockWithDisplayName("SSN"));
    });
  });

  describe("nullability", () => {
    it("records what a property forbids", () => {
      defineInterface({
        apiName: "Person",
        properties: {
          name: {
            type: "string",
            nullability: { noNulls: true, noEmptyCollections: false },
          },
        },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("name")).toEqual({
        type: "string",
        required: true,
        nullability: { noNulls: true, noEmptyCollections: false },
      });
    });

    it("omits a nullability that forbids nothing", () => {
      defineInterface({
        apiName: "Person",
        properties: {
          name: {
            type: "string",
            nullability: { noNulls: false, noEmptyCollections: false },
          },
        },
        schemaMigrations: { transitions: [] },
      });

      expect(Object.keys(lockedProperty("name"))).toEqual(["type", "required"]);
    });

    it("records the implicit non-nullability of a marking property", () => {
      defineInterface({
        apiName: "Person",
        properties: {
          clearance: {
            type: {
              type: "marking",
              markingType: "MANDATORY",
              markingInputGroupName: "clearance",
            },
          },
        },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("clearance").nullability).toEqual({
        noNulls: true,
        noEmptyCollections: true,
      });
    });
  });

  describe("type classes", () => {
    const SORTABLE: TypeClass = { kind: "render_hint", name: "SORTABLE" };
    const SELECTABLE: TypeClass = { kind: "render_hint", name: "SELECTABLE" };
    const GEO: TypeClass = { kind: "geo", name: "geojson" };

    it("records the type classes of an interface-defined property", () => {
      defineInterface({
        apiName: "Person",
        properties: { name: { type: "string", typeClasses: [SORTABLE] } },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("name")).toEqual({
        type: "string",
        required: true,
        typeClasses: [SORTABLE],
      });
    });

    it("records the type classes of a shared property type", () => {
      const name = defineSharedPropertyType({
        apiName: "name",
        type: "string",
        typeClasses: [SORTABLE],
      });
      defineInterface({
        apiName: "Person",
        properties: { name: { sharedPropertyType: name, required: false } },
        schemaMigrations: { transitions: [] },
      });

      expect(lockedProperty("com.palantir.name")).toEqual({
        type: "string",
        required: false,
        typeClasses: [SORTABLE],
        declaredBy: "sharedPropertyType",
      });
    });

    it("omits the key for a property that declares an empty list", () => {
      defineInterface({
        apiName: "Person",
        properties: { name: { type: "string", typeClasses: [] } },
        schemaMigrations: { transitions: [] },
      });

      expect(Object.keys(lockedProperty("name"))).toEqual(["type", "required"]);
    });

    it("sorts type classes, so reordering them in source is not a change", async () => {
      function lockOrder(typeClasses: TypeClass[]): LockedProperty {
        defineInterface({
          apiName: "Person",
          properties: { name: { type: "string", typeClasses } },
          schemaMigrations: { transitions: [] },
        });
        return lockedProperty("name");
      }

      const ascending = lockOrder([GEO, SELECTABLE, SORTABLE]);
      await defineOntology("com.palantir.", () => {}, undefined);
      const shuffled = lockOrder([SORTABLE, SELECTABLE, GEO]);

      expect(ascending).toEqual(shuffled);
      expect(ascending.typeClasses).toEqual([GEO, SELECTABLE, SORTABLE]);
    });
  });

  describe("extended interfaces", () => {
    function optedInInterface(apiName: string): InterfaceType {
      return defineInterface({
        apiName,
        schemaMigrations: { transitions: [] },
      });
    }

    it("records the api names of the interfaces extended", () => {
      const named = optedInInterface("Named");
      const located = optedInInterface("Located");
      defineInterface({
        apiName: "Person",
        extends: [named, located],
        schemaMigrations: { transitions: [] },
      });

      expect(lockedSchema().extendsInterfaces).toEqual([
        "com.palantir.Located",
        "com.palantir.Named",
      ]);
    });

    it("records only the direct parents, not the whole ancestry", () => {
      const grandparent = optedInInterface("Grandparent");
      const parent = defineInterface({
        apiName: "Parent",
        extends: grandparent,
        schemaMigrations: { transitions: [] },
      });
      defineInterface({
        apiName: "Person",
        extends: parent,
        schemaMigrations: { transitions: [] },
      });

      expect(lockedSchema().extendsInterfaces).toEqual(["com.palantir.Parent"]);
    });

    it("does not record the properties an extended interface contributes", () => {
      const named = defineInterface({
        apiName: "Named",
        properties: { name: { type: "string" } },
        schemaMigrations: { transitions: [] },
      });
      defineInterface({
        apiName: "Person",
        extends: named,
        properties: { age: { type: "integer" } },
        schemaMigrations: { transitions: [] },
      });

      expect(Object.keys(lockedSchema().properties)).toEqual(["age"]);
    });

    it("sorts the parents, so reordering them in source is not a change", async () => {
      function lockOrder(order: "ascending" | "descending"): string[] {
        const named = optedInInterface("Named");
        const located = optedInInterface("Located");
        defineInterface({
          apiName: "Person",
          extends: order === "ascending" ? [located, named] : [named, located],
          schemaMigrations: { transitions: [] },
        });
        return lockedSchema().extendsInterfaces!;
      }

      const ascending = lockOrder("ascending");
      await defineOntology("com.palantir.", () => {}, undefined);

      expect(ascending).toEqual(lockOrder("descending"));
      expect(ascending).toEqual(["com.palantir.Located", "com.palantir.Named"]);
    });

    it("records a parent named twice once", () => {
      const named = optedInInterface("Named");
      defineInterface({
        apiName: "Person",
        extends: [named, named],
        schemaMigrations: { transitions: [] },
      });

      expect(lockedSchema().extendsInterfaces).toEqual(["com.palantir.Named"]);
    });

    it("omits the key for an interface that extends nothing", () => {
      defineInterface({
        apiName: "Person",
        properties: { name: { type: "string" } },
        schemaMigrations: { transitions: [] },
      });

      expect(Object.keys(lockedSchema())).toEqual(["properties"]);
    });
  });
});

describe("action type constraints", () => {
  function constrain(
    interfaceType: InterfaceType,
    apiName: string,
    requireImplementation: boolean,
  ): void {
    defineInterfaceActionTypeConstraint({
      interfaceType,
      apiName,
      displayName: apiName,
      description: apiName,
      requireImplementation,
      parameters: [],
    });
  }

  it("records each directly-declared constraint by api name", () => {
    const person = defineInterface({
      apiName: "Person",
      schemaMigrations: { transitions: [] },
    });
    constrain(person, "sendEmail", false);
    constrain(person, "archive", true);

    expect(lockedSchema().actionTypeConstraints).toEqual({
      "com.palantir.archive": { requireImplementation: true },
      "com.palantir.sendEmail": { requireImplementation: false },
    });
    // NB: should be sorted for lockfile stability
    expect(
      Object.keys(lockedSchema().actionTypeConstraints ?? {}),
    ).toStrictEqual(["com.palantir.archive", "com.palantir.sendEmail"]);
  });

  it("does not record the constraints an extended interface declares", () => {
    const named = defineInterface({
      apiName: "Named",
      schemaMigrations: { transitions: [] },
    });
    constrain(named, "rename", true);
    defineInterface({
      apiName: "Person",
      extends: [named],
      schemaMigrations: { transitions: [] },
    });

    expect(Object.keys(lockedSchema())).toEqual([
      "properties",
      "extendsInterfaces",
    ]);
  });

  it("records whether each parameter is required, and on the concrete action only when set", () => {
    const person = defineInterface({
      apiName: "Person",
      schemaMigrations: { transitions: [] },
    });
    defineInterfaceActionTypeConstraint({
      interfaceType: person,
      apiName: "sendEmail",
      displayName: "Send email",
      description: "Sends the person an email",
      requireImplementation: false,
      parameters: [
        {
          apiName: "subject",
          displayName: "Subject",
          type: { type: "string", string: {} },
          requireImplementation: true,
          isRequiredParameterOnConcreteAction: true,
        },
        {
          apiName: "body",
          displayName: "Body",
          type: { type: "string", string: {} },
          requireImplementation: false,
          isRequiredParameterOnConcreteAction: false,
        },
        {
          apiName: "cc",
          displayName: "CC",
          type: { type: "string", string: {} },
          requireImplementation: false,
        },
      ],
    });

    const parameters =
      lockedSchema().actionTypeConstraints?.["com.palantir.sendEmail"]
        ?.parameters ?? {};
    expect(parameters).toEqual({
      body: { requireImplementation: false },
      cc: { requireImplementation: false },
      subject: {
        requireImplementation: true,
        isRequiredParameterOnConcreteAction: true,
      },
    });
    // NB: should be sorted for lockfile stability, and `false` recorded the same as absent
    expect(Object.keys(parameters)).toStrictEqual(["body", "cc", "subject"]);
    expect(Object.keys(parameters.body)).toStrictEqual([
      "requireImplementation",
    ]);
  });

  it("omits parameters for a constraint that declares none", () => {
    const person = defineInterface({
      apiName: "Person",
      schemaMigrations: { transitions: [] },
    });
    constrain(person, "archive", true);

    expect(
      Object.keys(
        lockedSchema().actionTypeConstraints?.["com.palantir.archive"] ?? {},
      ),
    ).toStrictEqual(["requireImplementation"]);
  });

  it("records an addRequiredActionTypeConstraint instruction by fully-qualified api name", () => {
    const person = defineInterface({
      apiName: "Person",
      schemaMigrations: {
        transitions: [
          {
            id: "requireSendEmail",
            title: "Require send email",
            gracePeriod: { type: "afterInstall", days: 30 },
            instructions: [
              {
                type: "addRequiredActionTypeConstraint",
                actionTypeConstraint: "sendEmail",
              },
            ],
          },
        ],
      },
    });
    constrain(person, "sendEmail", false);

    expect(
      generateOntologySchemaLockfile(definedContext()).interfaces[
        "com.palantir.Person"
      ].transitions,
    ).toEqual([
      {
        id: "requireSendEmail",
        gracePeriod: { type: "afterInstall", days: 30 },
        instructions: [
          {
            type: "addRequiredActionTypeConstraint",
            actionTypeConstraint: "com.palantir.sendEmail",
          },
        ],
      },
    ]);
  });
});

describe("link type constraints", () => {
  function link(
    from: InterfaceType,
    apiName: string,
    required: boolean | undefined,
  ): void {
    defineInterfaceLinkConstraint({ apiName, from, toOne: from, required });
  }

  it("records whether each directly-declared constraint is required, by api name", () => {
    const person = defineInterface({
      apiName: "Person",
      schemaMigrations: { transitions: [] },
    });
    link(person, "manager", false);
    link(person, "employer", true);
    link(person, "buddy", undefined);

    const { linkTypeConstraints } = lockedSchema();
    expect(linkTypeConstraints).toEqual({
      // `required` defaults to true
      "com.palantir.buddy": { required: true },
      "com.palantir.employer": { required: true },
      "com.palantir.manager": { required: false },
    });
    // NB: should be sorted for lockfile stability
    expect(Object.keys(linkTypeConstraints ?? {})).toStrictEqual([
      "com.palantir.buddy",
      "com.palantir.employer",
      "com.palantir.manager",
    ]);
  });

  it("does not record the constraints an extended interface declares", () => {
    const named = defineInterface({
      apiName: "Named",
      schemaMigrations: { transitions: [] },
    });
    link(named, "alias", true);
    defineInterface({
      apiName: "Person",
      extends: [named],
      schemaMigrations: { transitions: [] },
    });

    expect(Object.keys(lockedSchema())).toEqual([
      "properties",
      "extendsInterfaces",
    ]);
  });

  it("records an addRequiredLinkTypeConstraint instruction by fully-qualified api name", () => {
    const person = defineInterface({
      apiName: "Person",
      schemaMigrations: {
        transitions: [
          {
            id: "requireManager",
            title: "Require manager",
            gracePeriod: { type: "afterInstall", days: 30 },
            instructions: [
              {
                type: "addRequiredLinkTypeConstraint",
                linkTypeConstraint: "manager",
              },
            ],
          },
        ],
      },
    });
    link(person, "manager", false);

    expect(
      generateOntologySchemaLockfile(definedContext()).interfaces[
        "com.palantir.Person"
      ].transitions,
    ).toEqual([
      {
        id: "requireManager",
        gracePeriod: { type: "afterInstall", days: 30 },
        instructions: [
          {
            type: "addRequiredLinkTypeConstraint",
            linkTypeConstraint: "com.palantir.manager",
          },
        ],
      },
    ]);
  });
});

describe("replacement", () => {
  function replaceWith(replacement: InterfaceType): InterfaceSchemaTransition {
    return {
      id: "replace",
      title: "Replace",
      gracePeriod: { type: "afterInstall", days: 30 },
      instructions: [
        {
          type: "replace",
          replacement: {
            interfaceType: replacement,
            propertyMappings: { name: "fullName" },
          },
        },
      ],
    };
  }

  function defineActionTypeConstraint(
    interfaceType: InterfaceType,
    apiName: string,
    parameters: string[],
  ): void {
    defineInterfaceActionTypeConstraint({
      interfaceType,
      apiName,
      displayName: apiName,
      description: apiName,
      requireImplementation: false,
      parameters: parameters.map((parameter) => ({
        apiName: parameter,
        displayName: parameter,
        type: { type: "string", string: {} },
        requireImplementation: false,
      })),
    });
  }

  function definePersonV2(): InterfaceType {
    return defineInterface({
      apiName: "PersonV2",
      properties: { fullName: { type: "string" } },
    });
  }

  it("records the replacement by api name, omitting empty mappings", () => {
    const personV2 = definePersonV2();
    defineInterface({
      apiName: "Person",
      properties: { name: { type: "string" } },
      schemaMigrations: { transitions: [replaceWith(personV2)] },
    });

    expect(
      generateOntologySchemaLockfile(definedContext()).interfaces[
        "com.palantir.Person"
      ].transitions[0].instructions,
    ).toStrictEqual([
      {
        type: "replace",
        replacement: {
          interfaceType: "com.palantir.PersonV2",
          propertyMappings: { name: "fullName" },
        },
      },
    ]);
  });

  it("records action type constraint mappings with sorted parameter mappings, omitting empty ones", () => {
    const personV2 = definePersonV2();
    defineActionTypeConstraint(personV2, "notify", ["title", "message"]);
    defineActionTypeConstraint(personV2, "retire", []);
    const person = defineInterface({
      apiName: "Person",
      properties: { name: { type: "string" } },
      schemaMigrations: {
        transitions: [
          {
            ...replaceWith(personV2),
            instructions: [
              {
                type: "replace",
                replacement: {
                  interfaceType: personV2,
                  propertyMappings: { name: "fullName" },
                  actionTypeConstraintMappings: {
                    sendEmail: {
                      actionTypeConstraint: "notify",
                      parameterMappings: { subject: "title", body: "message" },
                    },
                    archive: { actionTypeConstraint: "retire" },
                  },
                },
              },
            ],
          },
        ],
      },
    });

    defineActionTypeConstraint(person, "sendEmail", ["subject", "body"]);
    defineActionTypeConstraint(person, "archive", []);

    const instructions =
      generateOntologySchemaLockfile(definedContext()).interfaces[
        "com.palantir.Person"
      ].transitions[0].instructions;
    // Compared as JSON so that key order, which the lockfile sorts to avoid churn, is checked too
    expect(JSON.stringify(instructions)).toBe(
      JSON.stringify([
        {
          type: "replace",
          replacement: {
            interfaceType: "com.palantir.PersonV2",
            propertyMappings: { name: "fullName" },
            actionTypeConstraintMappings: {
              "com.palantir.archive": {
                actionTypeConstraint: "com.palantir.retire",
              },
              "com.palantir.sendEmail": {
                actionTypeConstraint: "com.palantir.notify",
                parameterMappings: { body: "message", subject: "title" },
              },
            },
          },
        },
      ]),
    );
  });
});

describe("replacement of an interface with struct properties", () => {
  it("records struct field mappings sorted, leaving other property mappings as api names", () => {
    const personV2 = defineInterface({
      apiName: "PersonV2",
      properties: {
        fullName: { type: "string" },
        location: {
          type: {
            type: "struct",
            structDefinition: { postcode: "string", line1: "string" },
          },
        },
      },
    });
    defineInterface({
      apiName: "Person",
      properties: {
        name: { type: "string" },
        address: {
          type: {
            type: "struct",
            structDefinition: { street: "string", zip: "string" },
          },
        },
      },
      schemaMigrations: {
        transitions: [
          {
            id: "replace",
            title: "Replace",
            gracePeriod: { type: "afterInstall", days: 30 },
            instructions: [
              {
                type: "replace",
                replacement: {
                  interfaceType: personV2,
                  propertyMappings: {
                    name: "fullName",
                    address: {
                      property: "location",
                      structFieldMappings: { zip: "postcode", street: "line1" },
                    },
                  },
                },
              },
            ],
          },
        ],
      },
    });

    const instructions =
      generateOntologySchemaLockfile(definedContext()).interfaces[
        "com.palantir.Person"
      ].transitions[0].instructions;
    // Compared as JSON so that key order, which the lockfile sorts to avoid churn, is checked too
    expect(JSON.stringify(instructions)).toBe(
      JSON.stringify([
        {
          type: "replace",
          replacement: {
            interfaceType: "com.palantir.PersonV2",
            propertyMappings: {
              address: {
                property: "location",
                structFieldMappings: { street: "line1", zip: "postcode" },
              },
              name: "fullName",
            },
          },
        },
      ]),
    );
  });
});

describe("replacement of an interface with inherited properties", () => {
  it("records a mapping from an inherited property under its published api name", () => {
    const email = defineSharedPropertyType({
      apiName: "email",
      type: "string",
    });
    const contactable = defineInterface({
      apiName: "Contactable",
      properties: { email: { sharedPropertyType: email, required: true } },
      schemaMigrations: { transitions: [] },
    });
    const personV2 = defineInterface({
      apiName: "PersonV2",
      properties: { emailAddress: { type: "string" } },
    });
    defineInterface({
      apiName: "Person",
      extends: [contactable],
      schemaMigrations: {
        transitions: [
          {
            id: "replace",
            title: "Replace",
            gracePeriod: { type: "afterInstall", days: 30 },
            instructions: [
              {
                type: "replace",
                replacement: {
                  interfaceType: personV2,
                  propertyMappings: { email: "emailAddress" },
                },
              },
            ],
          },
        ],
      },
    });

    expect(
      generateOntologySchemaLockfile(definedContext()).interfaces[
        "com.palantir.Person"
      ].transitions[0].instructions,
    ).toStrictEqual([
      {
        type: "replace",
        replacement: {
          interfaceType: "com.palantir.PersonV2",
          propertyMappings: { "com.palantir.email": "emailAddress" },
        },
      },
    ]);
  });
});

describe("censusOfSource", () => {
  it("counts an interface that never opted in", () => {
    defineInterface({ apiName: "Unenrolled" });
    defineInterface({
      apiName: "Enrolled",
      schemaMigrations: { transitions: [] },
    });

    const ontology = getOntologyDefinition();
    expect([...censusOfSource(ontology).interfaces.keys()].sort()).toEqual([
      "com.palantir.Enrolled",
      "com.palantir.Unenrolled",
    ]);
    expect(
      Object.keys(generateOntologySchemaLockfile(definedContext()).interfaces),
    ).toEqual(["com.palantir.Enrolled"]);
  });

  it("includes the schema of an interface that isn't opted in", () => {
    defineInterface({
      apiName: "Unenrolled",
      properties: { lastName: { type: "string", required: false } },
    });

    expect(
      censusOfSource(getOntologyDefinition()).interfaces.get(
        "com.palantir.Unenrolled",
      ),
    ).toEqual({
      properties: { lastName: { type: "string", required: false } },
    });
  });
});
