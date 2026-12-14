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
  InterfacePropertyTypeReplacement as WireInterfacePropertyTypeReplacement,
  InterfaceTypeReplacement as WireInterfaceTypeReplacement,
  InterfaceTypeSchemaMigrationBlockData,
  InterfaceTypeSchemaMigrationInstruction,
  InterfaceTypeSchemaTransition,
} from "@osdk/client.unstable";
import type {
  InterfaceSchemaMigrationInstruction,
  InterfaceType,
  InterfaceTypeReplacement,
  OntologyContext,
  ResolvedInterfaceMember,
  ResolvedInterfaceProperty,
  ResolvedInterfacePropertyMapping,
  ResolvedInterfaceTypeReplacement,
} from "@osdk/maker";
import {
  addNamespaceIfNone,
  convertInterfaceSchemaGracePeriod,
  getImportedTypes,
  getOntologyDefinition,
  isInterfaceSharedPropertyType,
  OntologyEntityTypeEnum,
  resolveInterfaceProperty,
  resolveInterfaceTypeReplacement,
} from "@osdk/maker";
import invariant from "tiny-invariant";

import type { OntologyRidGenerator } from "../../util/generateRid.js";
import {
  interfacePropertyWireRid,
  interfaceStructFieldWireRid,
} from "./convertInterfacePropertyType.js";

export function convertInterfaceSchemaMigrations(
  interfaceType: InterfaceType,
  ridGenerator: OntologyRidGenerator,
): InterfaceTypeSchemaMigrationBlockData | undefined {
  const { schemaMigrations } = interfaceType;
  const context: OntologyContext = {
    ontology: getOntologyDefinition(),
    importedTypes: getImportedTypes(),
  };
  // Imported interface types' migrations belong to the block that defines them
  if (
    schemaMigrations === undefined ||
    !isLocal(context, interfaceType.apiName)
  ) {
    return undefined;
  }

  const references = new WireReferences(ridGenerator);
  const schemaTransitions = Object.fromEntries(
    schemaMigrations.transitions.map(
      (transition): [string, InterfaceTypeSchemaTransition] => {
        const rid = ridGenerator.generateRidForInterfaceSchemaTransition(
          transition.id,
          interfaceType.id,
        );
        return [
          rid,
          {
            rid,
            id: transition.id,
            title: transition.title,
            description: transition.description,
            gracePeriod: convertInterfaceSchemaGracePeriod(
              transition.gracePeriod,
            ),
            migrations: transition.instructions.map((instruction) =>
              convertInstruction(
                instruction,
                interfaceType,
                context,
                references,
              ),
            ),
          },
        ];
      },
    ),
  );

  return { ...references.ridsToApiNames, schemaTransitions };
}

type RidsToApiNames = Omit<
  InterfaceTypeSchemaMigrationBlockData,
  "schemaTransitions"
>;

/**
 * Generates the rids the migrations reference, recording each one's API name for the block data.
 */
class WireReferences {
  readonly ridsToApiNames: RidsToApiNames = {
    interfaceActionTypeConstraintRidsToApiNames: {},
    interfaceLinkTypeRidsToApiNames: {},
    interfaceParameterConstraintRidsToApiNames: {},
    interfacePropertyTypeRidsToApiNames: {},
    interfaceStructFieldRidsToApiNames: {},
    interfaceTypeRidsToApiNames: {},
  };

  constructor(private readonly ridGenerator: OntologyRidGenerator) {}

  property({
    apiName,
    interfaceTypeApiName,
    property,
  }: ResolvedInterfaceProperty): string {
    const interfaceId =
      this.ridGenerator.resolveInterfaceId(interfaceTypeApiName);
    const rid = interfacePropertyWireRid(
      property,
      interfaceId,
      this.ridGenerator,
    );
    this.ridsToApiNames.interfacePropertyTypeRidsToApiNames[rid] = apiName;
    return rid;
  }

  /** Struct field API names are scoped to `property`, whose rid keys their rids. */
  structField(
    property: ResolvedInterfaceProperty,
    propertyRid: string,
    apiName: string,
  ): string {
    const rid = interfaceStructFieldWireRid(
      property.property,
      apiName,
      this.ridGenerator,
    );
    (this.ridsToApiNames.interfaceStructFieldRidsToApiNames[propertyRid] ??=
      {})[rid] = apiName;
    return rid;
  }

  actionTypeConstraint({
    apiName,
    interfaceTypeApiName,
  }: ResolvedInterfaceMember): string {
    const interfaceId =
      this.ridGenerator.resolveInterfaceId?.(interfaceTypeApiName) ??
      interfaceTypeApiName;
    const rid = this.ridGenerator.generateRidForInterfaceActionTypeConstraint(
      apiName,
      interfaceId,
    );
    this.ridsToApiNames.interfaceActionTypeConstraintRidsToApiNames[rid] =
      apiName;
    return rid;
  }

  /** Parameter API names are scoped to `actionTypeConstraint`, which keys their rids. */
  parameterConstraint(
    { apiName, interfaceTypeApiName }: ResolvedInterfaceMember,
    parameterApiName: string,
  ): string {
    const interfaceId =
      this.ridGenerator.resolveInterfaceId?.(interfaceTypeApiName) ??
      interfaceTypeApiName;
    const rid = this.ridGenerator.generateRidForInterfaceParameterConstraint(
      apiName,
      interfaceId,
      parameterApiName,
    );
    this.ridsToApiNames.interfaceParameterConstraintRidsToApiNames[rid] =
      parameterApiName;
    return rid;
  }

  linkType({ apiName, interfaceTypeApiName }: ResolvedInterfaceMember): string {
    const interfaceId =
      this.ridGenerator.resolveInterfaceId?.(interfaceTypeApiName) ??
      interfaceTypeApiName;
    const rid = this.ridGenerator.generateRidForInterfaceLinkType(
      apiName,
      interfaceId,
    );
    this.ridsToApiNames.interfaceLinkTypeRidsToApiNames[rid] = apiName;
    return rid;
  }

  interfaceType(apiName: string): string {
    const interfaceId =
      this.ridGenerator.resolveInterfaceId?.(apiName) ?? apiName;
    const rid = this.ridGenerator.generateRidForInterface(interfaceId);
    this.ridsToApiNames.interfaceTypeRidsToApiNames[rid] = apiName;
    return rid;
  }
}

function convertInstruction(
  instruction: InterfaceSchemaMigrationInstruction,
  interfaceType: InterfaceType,
  context: OntologyContext,
  references: WireReferences,
): InterfaceTypeSchemaMigrationInstruction {
  switch (instruction.type) {
    case "addRequiredProperty": {
      const property = resolveInterfaceProperty(
        interfaceType,
        instruction.property,
      );
      invariant(
        property !== undefined,
        `Interface ${interfaceType.apiName} declares addRequiredProperty("${instruction.property}"), but does not declare that property.`,
      );
      return {
        type: "addRequiredProperty",
        addRequiredProperty: {
          propertyTypeRid: references.property(property),
        },
      };
    }
    case "addRequiredActionTypeConstraint":
      return {
        type: "addRequiredActionTypeConstraint",
        addRequiredActionTypeConstraint: {
          actionTypeConstraintRid: references.actionTypeConstraint({
            apiName: addNamespaceIfNone(instruction.actionTypeConstraint),
            interfaceTypeApiName: interfaceType.apiName,
          }),
        },
      };
    case "addRequiredLinkTypeConstraint":
      throw new Error(
        `${instruction.type} schema migrations are not yet supported.`,
      );
    case "replace":
      return {
        type: "replace",
        replace: {
          replacement: convertReplacement(
            context,
            interfaceType,
            instruction.replacement,
            references,
          ),
        },
      };
    default: {
      const unhandled: never = instruction;
      throw new Error(
        `Unknown schema migration instruction type: ${
          (unhandled as InterfaceSchemaMigrationInstruction).type
        }`,
      );
    }
  }
}

function convertReplacement(
  context: OntologyContext,
  interfaceType: InterfaceType,
  replacement: InterfaceTypeReplacement,
  references: WireReferences,
): WireInterfaceTypeReplacement {
  const resolved = resolveInterfaceTypeReplacement(
    context,
    interfaceType,
    replacement,
  );
  assertReplacementHasBlockShapes(context, interfaceType, resolved);
  return {
    interfaceTypeRid: references.interfaceType(resolved.interfaceType.apiName),
    propertyMappings: Object.fromEntries(
      resolved.propertyMappings.map((mapping) =>
        convertPropertyReplacement(mapping, references),
      ),
    ),
    linkTypeConstraintMappings: Object.fromEntries(
      resolved.linkTypeConstraintMappings.map(({ from, to }) => [
        references.linkType(from),
        references.linkType(to),
      ]),
    ),
    actionTypeConstraintMappings: Object.fromEntries(
      resolved.actionTypeConstraintMappings.map(
        ({ from, to, parameterMappings }) => [
          references.actionTypeConstraint(from),
          {
            actionTypeConstraintRid: references.actionTypeConstraint(to),
            parameterMappings: Object.fromEntries(
              Object.entries(parameterMappings).map(
                ([fromParameter, toParameter]) => [
                  references.parameterConstraint(from, fromParameter),
                  references.parameterConstraint(to, toParameter),
                ],
              ),
            ),
          },
        ],
      ),
    ),
  };
}

function convertPropertyReplacement(
  { from, to, structFieldMappings }: ResolvedInterfacePropertyMapping,
  references: WireReferences,
): [fromRid: string, WireInterfacePropertyTypeReplacement] {
  const fromRid = references.property(from);
  const toRid = references.property(to);
  return [
    fromRid,
    {
      interfacePropertyTypeRid: toRid,
      structFieldMappings: Object.fromEntries(
        Object.entries(structFieldMappings).map(([fromField, toField]) => [
          references.structField(from, fromRid, fromField),
          references.structField(to, toRid, toField),
        ]),
      ),
    },
  ];
}

function assertReplacementHasBlockShapes(
  context: OntologyContext,
  interfaceType: InterfaceType,
  resolved: ResolvedInterfaceTypeReplacement,
): void {
  // Imported SPT-backed properties are represented only by their shared property type's input shape
  const importedSptBacked = resolved.propertyMappings.find(
    ({ to }) =>
      isInterfaceSharedPropertyType(to.property) &&
      !isLocal(context, to.interfaceTypeApiName),
  );
  if (importedSptBacked !== undefined) {
    throw new Error(
      `Interface ${interfaceType.apiName} is being replaced by ${resolved.interfaceType.apiName}, mapping property "${importedSptBacked.from.apiName}" to the SPT-backed property "${importedSptBacked.to.apiName}" of imported interface ${importedSptBacked.to.interfaceTypeApiName}. Mapping to imported SPT-backed properties is not supported yet, because they have no interface property type input shape to reference.`,
    );
  }
}

function isLocal(
  { ontology }: OntologyContext,
  interfaceTypeApiName: string,
): boolean {
  return Object.hasOwn(
    ontology[OntologyEntityTypeEnum.INTERFACE_TYPE],
    interfaceTypeApiName,
  );
}
