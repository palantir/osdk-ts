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

import type { ActionTypeBlockDataV2 } from "@osdk/client.unstable";
import type { OntologyContext, OntologyDefinition } from "@osdk/maker";
import { collectInterfaceDefinitions, validateOntology } from "@osdk/maker";
import invariant from "tiny-invariant";

import type { FunctionsIr } from "../../api/defineOntologyV2.js";
import type { OntologyIrV2 } from "../../api/OntologyIrV2.js";
import { OntologyRidGeneratorImpl } from "../../util/generateRid.js";
import { collectInheritedInterfaces } from "./collectInheritedInterfaces.js";
import { validateInterfaceEditsValidationsPackageable } from "./convertInterfaceEditsValidation.js";
import { flattenInterface } from "./convertObject.js";
import { convertOntologyDefinitionToWireBlockData } from "./convertOntologyDefinitionToWireBlockData.js";
import { convertValueTypeToWireBlockData } from "./convertValueTypeToWireBlockData.js";

export function convertOntologyDefinition(
  context: OntologyContext,
  ridGenerator: OntologyRidGeneratorImpl,
  functionsIr?: FunctionsIr,
  randomnessKey?: string,
  packageForEdge = false,
): OntologyIrV2 {
  validateOntology(context);
  const { ontology, importedTypes } = context;

  const fullImportedInterfaces = collectInterfaceDefinitions(
    Object.values(importedTypes.INTERFACE_TYPE),
  );
  const inheritedTypes: OntologyDefinition = {
    INTERFACE_TYPE: collectInheritedInterfaces(context, fullImportedInterfaces),
    OBJECT_TYPE: {},
    ACTION_TYPE: {},
    LINK_TYPE: {},
    SHARED_PROPERTY_TYPE: {},
    VALUE_TYPE: {},
  };

  validateInterfaceEditsValidationsPackageable(ontology, [
    ontology,
    importedTypes,
  ]);
  const allOntologies = [ontology, importedTypes, inheritedTypes];
  const mainOntology = convertOntologyDefinitionToWireBlockData(
    ontology,
    ridGenerator,
    allOntologies,
    functionsIr,
    packageForEdge,
  );

  const inheritedOntology = convertOntologyDefinitionToWireBlockData(
    inheritedTypes,
    ridGenerator,
    allOntologies,
  );

  const importedOntology = convertOntologyDefinitionToWireBlockData(
    importedTypes,
    ridGenerator,
    allOntologies,
  );

  validateRequiredActionParameters(ontology, [
    ...Object.values(importedOntology.actionTypes),
    ...Object.values(mainOntology.actionTypes),
  ]);

  const importedInterfaceApiNames = new Set(
    Object.keys(importedTypes.INTERFACE_TYPE),
  );

  const transitiveInterfaces: OntologyDefinition["INTERFACE_TYPE"] = {};
  for (const [apiName, iface] of fullImportedInterfaces) {
    if (!importedInterfaceApiNames.has(apiName)) {
      transitiveInterfaces[apiName] = iface;
    }
  }
  const transitiveOntology: OntologyDefinition = {
    ...inheritedTypes,
    INTERFACE_TYPE: transitiveInterfaces,
  };

  const throwawayRidGenerator = new OntologyRidGeneratorImpl(
    context,
    randomnessKey,
  );
  const transitiveImportedOntology = convertOntologyDefinitionToWireBlockData(
    transitiveOntology,
    throwawayRidGenerator,
  );

  const valueTypes = convertValueTypeToWireBlockData(ontology, ridGenerator);
  const importedValueTypeBlocks = convertValueTypeToWireBlockData(
    importedTypes,
    ridGenerator,
  );

  return {
    ontology: mainOntology,
    importedOntology,
    inheritedOntology,
    transitiveImportedOntology,
    valueTypes,
    importedValueTypes: importedValueTypeBlocks.map(
      ({ blockData }) => blockData,
    ),
    randomnessKey,
  };
}

/**
 * Validates that every action parameter mapped to a parameter constraint requiring it is required.
 *
 * NOTE: This runs on converted actions, since function-backed actions only get their parameters
 * once function discovery runs during conversion.
 */
function validateRequiredActionParameters(
  ontology: OntologyDefinition,
  convertedActions: ActionTypeBlockDataV2[],
): void {
  const actionsByApiName = new Map(
    convertedActions.map(({ actionType }) => [
      actionType.metadata.apiName,
      actionType,
    ]),
  );
  const validationErrors: string[] = [];

  for (const objectType of Object.values(ontology.OBJECT_TYPE)) {
    for (const implementation of objectType.implementsInterfaces ?? []) {
      const constraints = flattenInterface(
        implementation.implements,
        new Set(),
      ).flatMap((interfaceType) => interfaceType.actionTypeConstraints ?? []);
      for (const [
        constraintApiName,
        { actionTypeApiName, parameterMapping },
      ] of Object.entries(implementation.actionTypeImplementations ?? {})) {
        const action = actionsByApiName.get(actionTypeApiName);
        // Wait until function discovery provides the Action's parameters before validating them.
        if (action === undefined) continue;
        const constraint = constraints.find(
          (candidate) => candidate.metadata.apiName === constraintApiName,
        );
        if (constraint === undefined) continue;
        const parameters = new Map(Object.entries(constraint.parameters));
        const parameterValidations = new Map(
          Object.entries(
            action.actionTypeLogic.validation.parameterValidations,
          ),
        );
        for (const [parameterConstraintApiName, parameterId] of Object.entries(
          parameterMapping ?? {},
        )) {
          if (
            parameters.get(parameterConstraintApiName)
              ?.isRequiredParameterOnConcreteAction !== true
          )
            continue;
          const required =
            parameterValidations.get(parameterId)?.defaultValidation.validation
              .required;
          const isRequired =
            required?.type === "required" ||
            (required?.type === "listLengthValidation" &&
              (required.listLengthValidation.minLength ?? 0) > 0);
          if (!isRequired) {
            validationErrors.push(
              `Action parameter "${parameterId}" on action "${actionTypeApiName}" mapped to parameter constraint "${parameterConstraintApiName}" of action type constraint "${constraintApiName}" on interface "${implementation.implements.apiName}" for object "${objectType.apiName}" must be required because isRequiredParameterOnConcreteAction is true`,
            );
          }
        }
      }
    }
  }

  invariant(
    validationErrors.length === 0,
    "\n" +
      validationErrors
        .map((error) => `Ontology Definition Error: ${error}\n`)
        .join("\n"),
  );
}
