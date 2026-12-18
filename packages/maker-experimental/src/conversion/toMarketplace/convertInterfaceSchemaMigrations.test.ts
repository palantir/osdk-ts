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

import type {
  InterfaceTypeBlockDataV2,
  InterfaceTypeSchemaTransition,
  MarketplaceInterfacePropertyType,
  OntologyBlockDataV2,
} from "@osdk/client.unstable";
import type { OutputShape } from "@osdk/client.unstable/api";
import type {
  InterfaceSchemaMigrationInstruction,
  InterfaceSchemaMigrations,
  InterfaceSchemaTransition,
  InterfaceType,
} from "@osdk/maker";
import {
  defineInterface,
  defineInterfaceActionTypeConstraint,
  defineInterfaceLinkConstraint,
  defineOntology,
  defineSharedPropertyType,
  importOntologyEntity,
  OntologyEntityTypeEnum,
} from "@osdk/maker";
import invariant from "tiny-invariant";
import { beforeEach, describe, expect, it } from "vitest";

import { defineOntologyV2 } from "../../api/defineOntologyV2.js";
import { toBlockShapeId } from "../../cli/marketplaceSerialization/CodeBlockSpec.js";
import {
  type ReadableId,
  ReadableIdGenerator,
} from "../../util/generateRid.js";

const DEADLINE = "2026-01-31T12:34:56Z";

async function convertOntology(body: () => void) {
  const result = await defineOntologyV2("com.palantir.", body);
  return result.ontologyIr.ontology;
}

async function convertInterfaces(
  body: () => void,
): Promise<InterfaceTypeBlockDataV2> {
  const blocks = Object.values((await convertOntology(body)).interfaceTypes);
  invariant(
    blocks.length === 1,
    `expected one interface, got ${blocks.length}`,
  );
  return blocks[0];
}

function transitionsOf(
  block: InterfaceTypeBlockDataV2,
): Record<string, InterfaceTypeSchemaTransition> {
  const { schemaMigrations } = block;
  invariant(schemaMigrations != null, "expected schema migrations");
  return schemaMigrations.schemaTransitions;
}

/** Block data keys transitions by their generated rid, not their authored id. */
function transitionById(
  block: InterfaceTypeBlockDataV2,
  id: string,
): InterfaceTypeSchemaTransition {
  const found = Object.values(transitionsOf(block)).find((t) => t.id === id);
  invariant(found != null, `expected a transition with id ${id}`);
  return found;
}

function transition(
  overrides: Partial<InterfaceSchemaTransition> = {},
): InterfaceSchemaTransition {
  return {
    id: "t1",
    title: "Some transition",
    gracePeriod: { type: "afterInstall", days: 30 },
    instructions: [{ type: "addRequiredProperty", property: "optional" }],
    ...overrides,
  };
}

beforeEach(async () => {
  await defineOntology("com.palantir.", () => {}, undefined);
});

describe("interface type schema migrations", () => {
  it("omits the migration block when not opted in", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({ apiName: "Foo" });
    });

    expect(block.schemaMigrations).toBeUndefined();
    expect(block.interfaceType).not.toHaveProperty("schemaMigrationsEnabled");
  });

  it("sets schemaMigrationsEnabled when opted in with no transitions", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({
        apiName: "Foo",
        schemaMigrations: { transitions: [] },
      });
    });

    expect(block.interfaceType.schemaMigrationsEnabled).toBe(true);
    expect(block.schemaMigrations).toEqual({
      interfaceActionTypeConstraintRidsToApiNames: {},
      interfaceLinkTypeRidsToApiNames: {},
      interfaceParameterConstraintRidsToApiNames: {},
      interfacePropertyTypeRidsToApiNames: {},
      interfaceStructFieldRidsToApiNames: {},
      interfaceTypeRidsToApiNames: {},
      schemaTransitions: {},
    });
  });

  it("keys transitions by their generated rid", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({
        apiName: "Foo",
        properties: { optional: { required: false, type: "string" } },
        schemaMigrations: { transitions: [transition({ id: "add-owner" })] },
      });
    });

    const [[rid, only]] = Object.entries(transitionsOf(block));
    expect(rid).toMatch(
      /^ri\.ontology-metadata\.temp\.interface-schema-transition\./u,
    );
    expect(only.rid).toBe(rid);
    expect(only.id).toBe("add-owner");
  });

  it("records each transition in the block's known identifiers", async () => {
    const ontology = await convertOntology(() => {
      defineInterface({
        apiName: "Foo",
        properties: {
          optional: { required: false, type: "string" },
          other: { required: false, type: "string" },
        },
        schemaMigrations: {
          transitions: [
            transition({ id: "t1" }),
            transition({
              id: "t2",
              instructions: [
                { type: "addRequiredProperty", property: "other" },
              ],
            }),
          ],
        },
      });
    });

    const [interfaceRid] = Object.keys(ontology.interfaceTypes);
    const { interfaceTypeSchemaTransitions } = ontology.knownIdentifiers;
    const transitionRids = Object.keys(
      transitionsOf(ontology.interfaceTypes[interfaceRid]),
    );

    expect(transitionRids).toHaveLength(2);
    expect(Object.keys(interfaceTypeSchemaTransitions).sort()).toEqual(
      [...transitionRids].sort(),
    );
    // Each transition gets its own block internal id
    expect(new Set(Object.values(interfaceTypeSchemaTransitions))).toHaveLength(
      2,
    );
  });

  it("records no known identifiers for an interface without migrations", async () => {
    const ontology = await convertOntology(() => {
      defineInterface({ apiName: "Foo" });
    });

    expect(ontology.knownIdentifiers.interfaceTypeSchemaTransitions).toEqual(
      {},
    );
  });

  it("translates an afterInstall transition to daysAfterActivation", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({
        apiName: "Foo",
        properties: { optional: { required: false, type: "string" } },
        schemaMigrations: {
          transitions: [
            transition({
              id: "add-owner",
              title: "Require owner",
              description: "some description",
              gracePeriod: { type: "afterInstall", days: 30 },
            }),
          ],
        },
      });
    });

    expect(block.interfaceType.schemaMigrationsEnabled).toBe(true);
    expect(transitionById(block, "add-owner")).toEqual({
      rid: expect.any(String),
      id: "add-owner",
      title: "Require owner",
      description: "some description",
      gracePeriod: { type: "daysAfterActivation", daysAfterActivation: 30 },
      migrations: [
        {
          type: "addRequiredProperty",
          addRequiredProperty: { propertyTypeRid: expect.any(String) },
        },
      ],
    });
  });

  it("translates a deadline transition", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({
        apiName: "Foo",
        properties: { optional: { required: false, type: "string" } },
        schemaMigrations: {
          transitions: [
            transition({
              gracePeriod: { type: "deadline", deadline: DEADLINE },
            }),
          ],
        },
      });
    });

    expect(transitionById(block, "t1").gracePeriod).toEqual({
      type: "deadline",
      deadline: DEADLINE,
    });
  });

  it("strips zero milliseconds from a deadline", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({
        apiName: "Foo",
        properties: { optional: { required: false, type: "string" } },
        schemaMigrations: {
          transitions: [
            transition({
              gracePeriod: {
                type: "deadline",
                deadline: "2026-01-31T12:34:56.000Z",
              },
            }),
          ],
        },
      });
    });

    expect(transitionById(block, "t1").gracePeriod).toEqual({
      type: "deadline",
      deadline: "2026-01-31T12:34:56Z",
    });
  });

  it("targets an interface-defined property by its published rid", async () => {
    const block = await convertInterfaces(() => {
      defineInterface({
        apiName: "Foo",
        properties: { optional: { required: false, type: "string" } },
        schemaMigrations: { transitions: [transition()] },
      });
    });

    const [migration] = transitionById(block, "t1").migrations;
    invariant(migration.type === "addRequiredProperty");
    const { propertyTypeRid } = migration.addRequiredProperty;

    expect(block.interfaceType.propertiesV3[propertyTypeRid]).toMatchObject({
      type: "interfaceDefinedPropertyType",
      interfaceDefinedPropertyType: { apiName: "optional" },
    });
    expect(block.schemaMigrations?.interfacePropertyTypeRidsToApiNames).toEqual(
      { [propertyTypeRid]: "optional" },
    );
  });

  it("targets an SPT-backed property by its published rid", async () => {
    const block = await convertInterfaces(() => {
      const spt = defineSharedPropertyType({
        apiName: "ownerSpt",
        type: "string",
      });
      defineInterface({
        apiName: "Foo",
        properties: { ownerSpt: { sharedPropertyType: spt, required: false } },
        schemaMigrations: {
          transitions: [
            transition({
              instructions: [
                { type: "addRequiredProperty", property: "ownerSpt" },
              ],
            }),
          ],
        },
      });
    });

    const [migration] = transitionById(block, "t1").migrations;
    invariant(migration.type === "addRequiredProperty");
    const { propertyTypeRid } = migration.addRequiredProperty;

    expect(block.interfaceType.propertiesV3[propertyTypeRid]).toMatchObject({
      type: "sharedPropertyBasedPropertyType",
      sharedPropertyBasedPropertyType: {
        sharedPropertyType: { apiName: "com.palantir.ownerSpt" },
      },
    });
    expect(block.schemaMigrations?.interfacePropertyTypeRidsToApiNames).toEqual(
      { [propertyTypeRid]: "com.palantir.ownerSpt" },
    );
  });
});

describe("interface type schema migration output shapes", () => {
  async function convertWithShapes(body: () => void) {
    const { ontologyIr, shapes } = await defineOntologyV2(
      "com.palantir.",
      body,
    );
    const { ontology } = ontologyIr;
    const [[interfaceRid, block]] = Object.entries(ontology.interfaceTypes);
    const interfaceShape = shapes.outputShapes.get(
      ReadableIdGenerator.getForInterface(block.interfaceType.apiName),
    );
    invariant(interfaceShape?.type === "interfaceType");
    return {
      ontology,
      interfaceRid,
      block,
      outputShapes: shapes.outputShapes,
      interfaceShape: interfaceShape.interfaceType,
    };
  }

  function transitionShape(
    outputShapes: Map<ReadableId, OutputShape>,
    id: string,
  ) {
    const shape = outputShapes.get(
      ReadableIdGenerator.getForInterfaceSchemaTransition(
        "com.palantir.Foo",
        id,
      ),
    );
    invariant(
      shape?.type === "interfaceTypeSchemaTransition",
      `expected a transition output shape for ${id}`,
    );
    return shape.interfaceTypeSchemaTransition;
  }

  it("emits transition output shapes and links them from the interface", async () => {
    const { ontology, interfaceRid, block, outputShapes, interfaceShape } =
      await convertWithShapes(() => {
        defineInterface({
          apiName: "Foo",
          properties: {
            optional: { required: false, type: "string" },
            other: { required: false, type: "string" },
          },
          schemaMigrations: {
            transitions: [
              transition({
                id: "add-optional",
                title: "Add optional",
                description: "Requires optional",
              }),
              transition({
                id: "no-description",
                instructions: [
                  { type: "addRequiredProperty", property: "other" },
                ],
              }),
            ],
          },
        });
      });

    const { interfaceTypes, interfacePropertyTypes } =
      ontology.knownIdentifiers;
    const [migration] = transitionById(block, "add-optional").migrations;
    invariant(migration.type === "addRequiredProperty");
    const expectedMigrations = [
      {
        type: "addRequiredProperty",
        addRequiredProperty: {
          interfaceProperty:
            interfacePropertyTypes[
              migration.addRequiredProperty.propertyTypeRid
            ],
        },
      },
    ];

    expect(transitionShape(outputShapes, "add-optional")).toEqual({
      about: {
        fallbackTitle: "Add optional",
        fallbackDescription: "Requires optional",
        localizedTitle: {},
        localizedDescription: {},
      },
      transitionId: "add-optional",
      interfaceType: interfaceTypes[interfaceRid],
      migrations: expectedMigrations,
    });
    expect(transitionShape(outputShapes, "no-description")).toMatchObject({
      about: { fallbackTitle: "Some transition", fallbackDescription: "" },
      transitionId: "no-description",
    });
    expect([...interfaceShape.schemaTransitionMetadata].sort()).toEqual(
      Object.values(
        ontology.knownIdentifiers.interfaceTypeSchemaTransitions,
      ).sort(),
    );
  });

  it("emits no transition shapes for an interface without migrations", async () => {
    const { outputShapes, interfaceShape } = await convertWithShapes(() => {
      defineInterface({ apiName: "Foo" });
    });

    expect(interfaceShape.schemaTransitionMetadata).toEqual([]);
    expect(
      [...outputShapes.values()].filter(
        (shape) => shape.type === "interfaceTypeSchemaTransition",
      ),
    ).toEqual([]);
  });
});

/** Schema migrations declaring a single-instruction transition. */
function migrations(
  instruction: InterfaceSchemaMigrationInstruction,
): InterfaceSchemaMigrations {
  return { transitions: [transition({ instructions: [instruction] })] };
}

function defineActionTypeConstraint(
  interfaceType: InterfaceType,
  apiName: string,
  requireImplementation: boolean,
  parameterApiNames: string[] = [],
): void {
  defineInterfaceActionTypeConstraint({
    interfaceType,
    apiName,
    displayName: apiName,
    description: apiName,
    requireImplementation,
    parameters: parameterApiNames.map((parameterApiName) => ({
      apiName: parameterApiName,
      displayName: parameterApiName,
      type: { type: "string", string: {} },
      requireImplementation: true,
    })),
  });
}

/**
 * `Old` and its replacement `New`, which inherits `name` from `Base`. Both carry the `ownerSpt` SPT,
 * a link to `Target`, and an action type constraint, each named differently on either side.
 */
function defineReplacementPair(
  replacementOf: (newInterface: InterfaceType) => InterfaceType | string = (
    newInterface,
  ) => newInterface,
): void {
  const ownerSpt = defineSharedPropertyType({
    apiName: "ownerSpt",
    type: "string",
  });
  const target = defineInterface({ apiName: "Target" });
  const base = defineInterface({
    apiName: "Base",
    properties: { name: { type: "string" } },
  });
  const newInterface = defineInterface({
    apiName: "New",
    extends: base,
    properties: { ownerSpt: { sharedPropertyType: ownerSpt, required: true } },
  });
  const old = defineInterface({
    apiName: "Old",
    properties: {
      title: { type: "string" },
      ownerSpt: { sharedPropertyType: ownerSpt, required: true },
    },
    schemaMigrations: migrations({
      type: "replace",
      replacement: {
        interfaceType: replacementOf(newInterface),
        propertyMappings: { title: "name", ownerSpt: "ownerSpt" },
        linkTypeConstraintMappings: { oldTarget: "newTarget" },
        actionTypeConstraintMappings: {
          oldAction: {
            actionTypeConstraint: "newAction",
            parameterMappings: { subject: "target" },
          },
        },
      },
    }),
  });
  defineInterfaceLinkConstraint({
    apiName: "oldTarget",
    from: old,
    toOne: target,
  });
  defineInterfaceLinkConstraint({
    apiName: "newTarget",
    from: newInterface,
    toOne: target,
  });
  defineActionTypeConstraint(old, "oldAction", true, ["subject"]);
  defineActionTypeConstraint(newInterface, "newAction", true, ["target"]);
}

/** An interface type declared as an input to the project, with a property and a constraint. */
function importedInterface(): InterfaceType {
  return {
    apiName: "com.other.Imported",
    displayMetadata: { displayName: "Imported" },
    propertiesV2: {},
    propertiesV3: { fullName: { type: "string", required: true } },
    extendsInterfaces: [],
    links: [],
    actionTypeConstraints: [
      {
        metadata: {
          apiName: "com.other.importedAction",
          displayName: "importedAction",
          description: "importedAction",
        },
        parameters: {
          target: {
            displayMetadata: { apiName: "target", displayName: "target" },
            type: { type: "string", string: {} },
            requireImplementation: true,
          },
        },
        requireImplementation: true,
      },
    ],
    status: { type: "active", active: {} },
    __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  };
}

/** Replaces `Old` with the imported interface type, which is referenced by API name. */
function defineImportedReplacement(): void {
  importOntologyEntity(importedInterface());
  const old = defineInterface({
    apiName: "Old",
    properties: { title: { type: "string" } },
    schemaMigrations: migrations({
      type: "replace",
      replacement: {
        interfaceType: "com.other.Imported",
        propertyMappings: { title: "fullName" },
        actionTypeConstraintMappings: {
          oldAction: {
            actionTypeConstraint: "com.other.importedAction",
            parameterMappings: { subject: "target" },
          },
        },
      },
    }),
  });
  defineActionTypeConstraint(old, "oldAction", true, ["subject"]);
}

/**
 * Replaces `Old` with `New`, renaming and reordering the fields of `Old`'s interface-defined `address`
 * as those of `New`'s SPT-backed `location`.
 */
function defineStructReplacementPair(): void {
  const location = defineSharedPropertyType({
    apiName: "location",
    type: {
      type: "struct",
      structDefinition: { postcode: "string", line1: "string" },
    },
  });
  defineInterface({
    apiName: "New",
    properties: { location: { sharedPropertyType: location, required: true } },
  });
  defineInterface({
    apiName: "Old",
    properties: {
      address: {
        type: {
          type: "struct",
          structDefinition: { street: "string", zip: "string" },
        },
      },
    },
    schemaMigrations: migrations({
      type: "replace",
      replacement: {
        interfaceType: "New",
        propertyMappings: {
          address: {
            property: "location",
            structFieldMappings: { street: "line1", zip: "postcode" },
          },
        },
      },
    }),
  });
}

function blockOf(
  ontology: OntologyBlockDataV2,
  apiName: string,
): { rid: string; block: InterfaceTypeBlockDataV2 } {
  const found = Object.entries(ontology.interfaceTypes).find(
    ([, block]) => block.interfaceType.apiName === apiName,
  );
  invariant(found != null, `expected an interface ${apiName}`);
  return { rid: found[0], block: found[1] };
}

function wireStructFields(
  property: MarketplaceInterfacePropertyType,
): Array<{ structFieldRid: string; apiName: string }> {
  const type =
    property.type === "interfaceDefinedPropertyType"
      ? property.interfaceDefinedPropertyType.type
      : property.sharedPropertyBasedPropertyType.sharedPropertyType.type;
  invariant(type.type === "struct", "expected a struct property");
  return type.struct.structFields;
}

function wirePropertyApiName(property: MarketplaceInterfacePropertyType) {
  return property.type === "interfaceDefinedPropertyType"
    ? property.interfaceDefinedPropertyType.apiName
    : property.sharedPropertyBasedPropertyType.sharedPropertyType.apiName;
}

/** The rids an interface block publishes its own members under. */
function memberRids(ontology: OntologyBlockDataV2, apiName: string) {
  const { interfaceType } = blockOf(ontology, apiName).block;
  const find = (
    entries: Array<[string, string]>,
    kind: string,
    name: string,
  ): string => {
    const found = entries.find(([, candidate]) => candidate === name);
    invariant(found != null, `expected ${apiName} to declare ${kind} ${name}`);
    return found[0];
  };

  return {
    property: (name: string) =>
      find(
        Object.entries(interfaceType.propertiesV3).map(([rid, property]) => [
          rid,
          wirePropertyApiName(property),
        ]),
        "property",
        name,
      ),
    structField: (propertyName: string, name: string) =>
      find(
        Object.values(interfaceType.propertiesV3)
          .filter((property) => wirePropertyApiName(property) === propertyName)
          .flatMap(wireStructFields)
          .map(({ structFieldRid, apiName: fieldApiName }) => [
            structFieldRid,
            fieldApiName,
          ]),
        `struct field of ${propertyName}`,
        name,
      ),
    link: (name: string) =>
      find(
        interfaceType.links.map((link) => [link.rid, link.metadata.apiName]),
        "link",
        name,
      ),
    actionTypeConstraint: (name: string) =>
      find(
        interfaceType.actionTypeConstraints.map((constraint) => [
          constraint.rid,
          constraint.metadata.apiName,
        ]),
        "action type constraint",
        name,
      ),
    parameter: (constraintApiName: string, name: string) =>
      find(
        interfaceType.actionTypeConstraints
          .filter(
            (constraint) => constraint.metadata.apiName === constraintApiName,
          )
          .flatMap((constraint) =>
            Object.entries(constraint.parameters).map(
              ([rid, parameter]): [string, string] => [
                rid,
                parameter.displayMetadata.apiName!,
              ],
            ),
          ),
        `parameter of ${constraintApiName}`,
        name,
      ),
  };
}

function onlyMigration(block: InterfaceTypeBlockDataV2) {
  const convertedMigrations = transitionById(block, "t1").migrations;
  invariant(
    convertedMigrations.length === 1,
    `expected one migration, got ${convertedMigrations.length}`,
  );
  return convertedMigrations[0];
}

function migrationReferences(block: InterfaceTypeBlockDataV2) {
  const { schemaMigrations } = block;
  invariant(schemaMigrations != null, "expected schema migrations");
  const { schemaTransitions: _, ...references } = schemaMigrations;
  return references;
}

async function convertShapes(body: () => void) {
  return (await defineOntologyV2("com.palantir.", body)).shapes;
}

/** The output shape of the only migration in transition `t1`. */
function migrationShape(
  outputShapes: Map<ReadableId, OutputShape>,
  interfaceApiName: string,
) {
  const shape = outputShapes.get(
    ReadableIdGenerator.getForInterfaceSchemaTransition(interfaceApiName, "t1"),
  );
  invariant(shape?.type === "interfaceTypeSchemaTransition");
  const [migration] = shape.interfaceTypeSchemaTransition.migrations;
  return migration;
}

const blockId = (readableId: ReadableId) => toBlockShapeId(readableId);

describe("addRequiredActionTypeConstraint schema migrations", () => {
  it("targets an action type constraint by its published rid", async () => {
    const block = await convertInterfaces(() => {
      const foo = defineInterface({
        apiName: "Foo",
        schemaMigrations: migrations({
          type: "addRequiredActionTypeConstraint",
          actionTypeConstraint: "doThing",
        }),
      });
      defineActionTypeConstraint(foo, "doThing", false);
    });

    const [constraint] = block.interfaceType.actionTypeConstraints;
    expect(constraint.requireImplementation).toBe(false);
    expect(onlyMigration(block)).toEqual({
      type: "addRequiredActionTypeConstraint",
      addRequiredActionTypeConstraint: {
        actionTypeConstraintRid: constraint.rid,
      },
    });
    expect(migrationReferences(block)).toEqual({
      interfaceActionTypeConstraintRidsToApiNames: {
        [constraint.rid]: "com.palantir.doThing",
      },
      interfaceLinkTypeRidsToApiNames: {},
      interfaceParameterConstraintRidsToApiNames: {},
      interfacePropertyTypeRidsToApiNames: {},
      interfaceStructFieldRidsToApiNames: {},
      interfaceTypeRidsToApiNames: {},
    });
  });
});

describe("addRequiredLinkTypeConstraint schema migrations", () => {
  it.each(["manager", "com.palantir.manager"])(
    "targets a link type constraint authored as %s by its published rid",
    async (linkTypeConstraint) => {
      const block = await convertInterfaces(() => {
        const foo = defineInterface({
          apiName: "Foo",
          schemaMigrations: migrations({
            type: "addRequiredLinkTypeConstraint",
            linkTypeConstraint,
          }),
        });
        defineInterfaceLinkConstraint({
          apiName: "manager",
          from: foo,
          toOne: foo,
          required: false,
        });
      });

      const [link] = block.interfaceType.links;
      expect(link.required).toBe(false);
      expect(onlyMigration(block)).toEqual({
        type: "addRequiredLinkTypeConstraint",
        addRequiredLinkTypeConstraint: { linkTypeConstraintRid: link.rid },
      });
      expect(migrationReferences(block)).toEqual({
        interfaceActionTypeConstraintRidsToApiNames: {},
        interfaceLinkTypeRidsToApiNames: {
          [link.rid]: "com.palantir.manager",
        },
        interfaceParameterConstraintRidsToApiNames: {},
        interfacePropertyTypeRidsToApiNames: {},
        interfaceStructFieldRidsToApiNames: {},
        interfaceTypeRidsToApiNames: {},
      });
    },
  );
});

describe("replace schema migrations", () => {
  it("maps a locally defined replacement's members by their published rids", async () => {
    const ontology = await convertOntology(() => defineReplacementPair());
    const { block } = blockOf(ontology, "com.palantir.Old");
    const newRid = blockOf(ontology, "com.palantir.New").rid;
    const old = memberRids(ontology, "com.palantir.Old");
    const replacement = memberRids(ontology, "com.palantir.New");
    // `name` is inherited, so it's published by the interface that declares it
    const base = memberRids(ontology, "com.palantir.Base");

    expect(onlyMigration(block)).toEqual({
      type: "replace",
      replace: {
        replacement: {
          interfaceTypeRid: newRid,
          propertyMappings: {
            [old.property("title")]: {
              interfacePropertyTypeRid: base.property("name"),
              structFieldMappings: {},
            },
            // SPT-backed properties share a rid derived from the SPT's
            [old.property("com.palantir.ownerSpt")]: {
              interfacePropertyTypeRid: replacement.property(
                "com.palantir.ownerSpt",
              ),
              structFieldMappings: {},
            },
          },
          linkTypeConstraintMappings: {
            [old.link("com.palantir.oldTarget")]: replacement.link(
              "com.palantir.newTarget",
            ),
          },
          actionTypeConstraintMappings: {
            [old.actionTypeConstraint("com.palantir.oldAction")]: {
              actionTypeConstraintRid: replacement.actionTypeConstraint(
                "com.palantir.newAction",
              ),
              parameterMappings: {
                [old.parameter("com.palantir.oldAction", "subject")]:
                  replacement.parameter("com.palantir.newAction", "target"),
              },
            },
          },
        },
      },
    });
    expect(migrationReferences(block)).toEqual({
      interfaceActionTypeConstraintRidsToApiNames: {
        [old.actionTypeConstraint("com.palantir.oldAction")]:
          "com.palantir.oldAction",
        [replacement.actionTypeConstraint("com.palantir.newAction")]:
          "com.palantir.newAction",
      },
      interfaceLinkTypeRidsToApiNames: {
        [old.link("com.palantir.oldTarget")]: "com.palantir.oldTarget",
        [replacement.link("com.palantir.newTarget")]: "com.palantir.newTarget",
      },
      interfaceParameterConstraintRidsToApiNames: {
        [old.parameter("com.palantir.oldAction", "subject")]: "subject",
        [replacement.parameter("com.palantir.newAction", "target")]: "target",
      },
      interfacePropertyTypeRidsToApiNames: {
        [old.property("title")]: "title",
        [base.property("name")]: "name",
        [old.property("com.palantir.ownerSpt")]: "com.palantir.ownerSpt",
      },
      interfaceStructFieldRidsToApiNames: {},
      interfaceTypeRidsToApiNames: { [newRid]: "com.palantir.New" },
    });
  });

  it("resolves a replacement referenced by the API name of a local interface", async () => {
    const byObject = onlyMigration(
      blockOf(
        await convertOntology(() => defineReplacementPair()),
        "com.palantir.Old",
      ).block,
    );
    const byApiName = onlyMigration(
      blockOf(
        await convertOntology(() => defineReplacementPair(() => "New")),
        "com.palantir.Old",
      ).block,
    );

    expect(byApiName).toEqual(byObject);
  });

  it("maps an imported replacement onto the rids of its imported block data", async () => {
    const { ontologyIr } = await defineOntologyV2(
      "com.palantir.",
      defineImportedReplacement,
    );
    const { ontology, importedOntology } = ontologyIr;
    const { block } = blockOf(ontology, "com.palantir.Old");
    const importedRid = blockOf(importedOntology, "com.other.Imported").rid;
    const old = memberRids(ontology, "com.palantir.Old");
    const imported = memberRids(importedOntology, "com.other.Imported");

    expect(onlyMigration(block)).toEqual({
      type: "replace",
      replace: {
        replacement: {
          interfaceTypeRid: importedRid,
          propertyMappings: {
            [old.property("title")]: {
              interfacePropertyTypeRid: imported.property("fullName"),
              structFieldMappings: {},
            },
          },
          linkTypeConstraintMappings: {},
          actionTypeConstraintMappings: {
            [old.actionTypeConstraint("com.palantir.oldAction")]: {
              actionTypeConstraintRid: imported.actionTypeConstraint(
                "com.other.importedAction",
              ),
              parameterMappings: {
                [old.parameter("com.palantir.oldAction", "subject")]:
                  imported.parameter("com.other.importedAction", "target"),
              },
            },
          },
        },
      },
    });
    expect(block.schemaMigrations?.interfaceTypeRidsToApiNames).toEqual({
      [importedRid]: "com.other.Imported",
    });
  });

  it("maps struct fields by the rids their properties publish", async () => {
    const ontology = await convertOntology(defineStructReplacementPair);
    const { block } = blockOf(ontology, "com.palantir.Old");
    const old = memberRids(ontology, "com.palantir.Old");
    const replacement = memberRids(ontology, "com.palantir.New");
    const location = replacement.property("com.palantir.location");

    const migration = onlyMigration(block);
    invariant(migration.type === "replace");
    expect(migration.replace.replacement.propertyMappings).toEqual({
      [old.property("address")]: {
        interfacePropertyTypeRid: location,
        structFieldMappings: {
          [old.structField("address", "street")]: replacement.structField(
            "com.palantir.location",
            "line1",
          ),
          [old.structField("address", "zip")]: replacement.structField(
            "com.palantir.location",
            "postcode",
          ),
        },
      },
    });
    expect(block.schemaMigrations?.interfaceStructFieldRidsToApiNames).toEqual({
      [old.property("address")]: {
        [old.structField("address", "street")]: "street",
        [old.structField("address", "zip")]: "zip",
      },
      [location]: {
        [replacement.structField("com.palantir.location", "line1")]: "line1",
        [replacement.structField("com.palantir.location", "postcode")]:
          "postcode",
      },
    });
  });

  it("omits an imported interface's migrations, so its replacement need not be imported", async () => {
    const { importedOntology } = (
      await defineOntologyV2("com.palantir.", () => {
        importOntologyEntity({
          ...importedInterface(),
          schemaMigrations: migrations({
            type: "replace",
            replacement: {
              interfaceType: "com.other.Unknown",
              propertyMappings: { fullName: "fullName" },
            },
          }),
        });
      })
    ).ontologyIr;

    expect(
      blockOf(importedOntology, "com.other.Imported").block.schemaMigrations,
    ).toBeUndefined();
  });

  it("runs the cross-entity checks once the body has attached constraints", async () => {
    await expect(
      convertOntology(() => {
        const foo = defineInterface({
          apiName: "Foo",
          schemaMigrations: migrations({
            type: "addRequiredActionTypeConstraint",
            actionTypeConstraint: "doThing",
          }),
        });
        defineActionTypeConstraint(foo, "doThing", true);
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: Invariant failed: Schema migration transition "t1" on interface com.palantir.Foo declares addRequiredActionTypeConstraint("doThing"), but action type constraint "com.palantir.doThing" is \`requireImplementation: true\`. Only action type constraints declared \`requireImplementation: false\` may be targeted.]`,
    );
  });

  it("rejects mapping to an SPT-backed property of an imported replacement", async () => {
    await expect(
      convertOntology(() => {
        const ownerSpt = defineSharedPropertyType({
          apiName: "ownerSpt",
          type: "string",
        });
        importOntologyEntity(ownerSpt);
        importOntologyEntity({
          ...importedInterface(),
          actionTypeConstraints: [],
          propertiesV3: {
            ownerSpt: {
              sharedPropertyType: ownerSpt,
              required: true,
            },
          },
        });
        defineInterface({
          apiName: "Old",
          properties: { title: { type: "string" } },
          schemaMigrations: migrations({
            type: "replace",
            replacement: {
              interfaceType: "com.other.Imported",
              propertyMappings: { title: "ownerSpt" },
            },
          }),
        });
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: Interface com.palantir.Old is being replaced by com.other.Imported, mapping property "title" to the SPT-backed property "com.palantir.ownerSpt" of imported interface com.other.Imported. Mapping to imported SPT-backed properties is not supported yet, because they have no interface property type input shape to reference.]`,
    );
  });
});

describe("addRequiredActionTypeConstraint output shapes", () => {
  it("references the targeted action type constraint's output shape", async () => {
    const shapes = await convertShapes(() => {
      const foo = defineInterface({
        apiName: "Foo",
        schemaMigrations: migrations({
          type: "addRequiredActionTypeConstraint",
          actionTypeConstraint: "doThing",
        }),
      });
      defineActionTypeConstraint(foo, "doThing", false);
    });
    const constraintId =
      ReadableIdGenerator.getForInterfaceActionTypeConstraint(
        "com.palantir.Foo",
        "com.palantir.doThing",
      );

    expect(shapes.outputShapes.get(constraintId)?.type).toBe(
      "interfaceActionTypeConstraint",
    );
    expect(migrationShape(shapes.outputShapes, "com.palantir.Foo")).toEqual({
      type: "addRequiredActionTypeConstraint",
      addRequiredActionTypeConstraint: {
        actionTypeConstraint: blockId(constraintId),
      },
    });
  });
});

describe("addRequiredLinkTypeConstraint output shapes", () => {
  it("references the targeted link type constraint's output shape", async () => {
    const shapes = await convertShapes(() => {
      const foo = defineInterface({
        apiName: "Foo",
        schemaMigrations: migrations({
          type: "addRequiredLinkTypeConstraint",
          linkTypeConstraint: "manager",
        }),
      });
      defineInterfaceLinkConstraint({
        apiName: "manager",
        from: foo,
        toOne: foo,
        required: false,
      });
    });
    const linkId = ReadableIdGenerator.getForInterfaceLinkType(
      "com.palantir.Foo",
      "com.palantir.manager",
    );

    expect(shapes.outputShapes.get(linkId)?.type).toBe("interfaceLinkType");
    expect(migrationShape(shapes.outputShapes, "com.palantir.Foo")).toEqual({
      type: "addRequiredLinkTypeConstraint",
      addRequiredLinkTypeConstraint: { linkTypeConstraint: blockId(linkId) },
    });
  });
});

describe("replace output shapes", () => {
  it("references a locally defined replacement's output shapes", async () => {
    const shapes = await convertShapes(() => defineReplacementPair());
    const ids = {
      newInterface: ReadableIdGenerator.getForInterface("com.palantir.New"),
      title: ReadableIdGenerator.getForInterfaceProperty(
        "com.palantir.Old",
        "title",
      ),
      name: ReadableIdGenerator.getForInterfaceProperty(
        "com.palantir.Base",
        "name",
      ),
      // `ownerSpt` backs properties of more than one interface
      ownerSpt: ReadableIdGenerator.getForSptBackedInterfaceProperty(
        "com.palantir.ownerSpt",
      ),
      oldTarget: ReadableIdGenerator.getForInterfaceLinkType(
        "com.palantir.Old",
        "com.palantir.oldTarget",
      ),
      newTarget: ReadableIdGenerator.getForInterfaceLinkType(
        "com.palantir.New",
        "com.palantir.newTarget",
      ),
      oldAction: ReadableIdGenerator.getForInterfaceActionTypeConstraint(
        "com.palantir.Old",
        "com.palantir.oldAction",
      ),
      newAction: ReadableIdGenerator.getForInterfaceActionTypeConstraint(
        "com.palantir.New",
        "com.palantir.newAction",
      ),
      subject: ReadableIdGenerator.getForInterfaceParameterConstraint(
        "com.palantir.Old",
        "com.palantir.oldAction",
        "subject",
      ),
      target: ReadableIdGenerator.getForInterfaceParameterConstraint(
        "com.palantir.New",
        "com.palantir.newAction",
        "target",
      ),
    };

    for (const id of Object.values(ids)) {
      expect(shapes.outputShapes.has(id), id).toBe(true);
    }
    expect(migrationShape(shapes.outputShapes, "com.palantir.Old")).toEqual({
      type: "replace",
      replace: {
        replacement: {
          interfaceType: blockId(ids.newInterface),
          propertyMappings: {
            [blockId(ids.title)]: {
              interfaceProperty: blockId(ids.name),
              structFieldMappings: {},
            },
            [blockId(ids.ownerSpt)]: {
              interfaceProperty: blockId(ids.ownerSpt),
              structFieldMappings: {},
            },
          },
          linkTypeConstraintMappings: {
            [blockId(ids.oldTarget)]: blockId(ids.newTarget),
          },
          actionTypeConstraintMappings: {
            [blockId(ids.oldAction)]: {
              actionTypeConstraint: blockId(ids.newAction),
              parameterMappings: {
                [blockId(ids.subject)]: blockId(ids.target),
              },
            },
          },
        },
      },
    });
  });

  it("references an imported replacement's input shapes", async () => {
    const shapes = await convertShapes(defineImportedReplacement);
    const ids = {
      imported: ReadableIdGenerator.getForInterface("com.other.Imported"),
      fullName: ReadableIdGenerator.getForInterfaceProperty(
        "com.other.Imported",
        "fullName",
      ),
      importedAction: ReadableIdGenerator.getForInterfaceActionTypeConstraint(
        "com.other.Imported",
        "com.other.importedAction",
      ),
      target: ReadableIdGenerator.getForInterfaceParameterConstraint(
        "com.other.Imported",
        "com.other.importedAction",
        "target",
      ),
    };

    for (const id of Object.values(ids)) {
      expect(shapes.inputShapes.has(id), id).toBe(true);
      expect(shapes.outputShapes.has(id), id).toBe(false);
    }
    expect(migrationShape(shapes.outputShapes, "com.palantir.Old")).toEqual({
      type: "replace",
      replace: {
        replacement: {
          interfaceType: blockId(ids.imported),
          propertyMappings: {
            [blockId(
              ReadableIdGenerator.getForInterfaceProperty(
                "com.palantir.Old",
                "title",
              ),
            )]: {
              interfaceProperty: blockId(ids.fullName),
              structFieldMappings: {},
            },
          },
          linkTypeConstraintMappings: {},
          actionTypeConstraintMappings: {
            [blockId(
              ReadableIdGenerator.getForInterfaceActionTypeConstraint(
                "com.palantir.Old",
                "com.palantir.oldAction",
              ),
            )]: {
              actionTypeConstraint: blockId(ids.importedAction),
              parameterMappings: {
                [blockId(
                  ReadableIdGenerator.getForInterfaceParameterConstraint(
                    "com.palantir.Old",
                    "com.palantir.oldAction",
                    "subject",
                  ),
                )]: blockId(ids.target),
              },
            },
          },
        },
      },
    });
  });

  it("references struct fields by API name", async () => {
    const shapes = await convertShapes(defineStructReplacementPair);

    expect(migrationShape(shapes.outputShapes, "com.palantir.Old")).toEqual({
      type: "replace",
      replace: {
        replacement: {
          interfaceType: blockId(
            ReadableIdGenerator.getForInterface("com.palantir.New"),
          ),
          propertyMappings: {
            [blockId(
              ReadableIdGenerator.getForInterfaceProperty(
                "com.palantir.Old",
                "address",
              ),
            )]: {
              // `location` backs a property of only one interface
              interfaceProperty: blockId(
                ReadableIdGenerator.getForInterfaceProperty(
                  "com.palantir.New",
                  "com.palantir.location",
                ),
              ),
              structFieldMappings: { street: "line1", zip: "postcode" },
            },
          },
          linkTypeConstraintMappings: {},
          actionTypeConstraintMappings: {},
        },
      },
    });
  });
});
