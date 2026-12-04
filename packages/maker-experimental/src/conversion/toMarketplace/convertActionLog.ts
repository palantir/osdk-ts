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
  ActionLogValue,
  ActionTypeBlockDataV2,
  LogicRule,
  OntologyBlockDataV2,
  Parameter,
} from "@osdk/client.unstable";
import type { ActionLogConfig, OntologyDefinition } from "@osdk/maker";
import {
  cleanAndValidateLinkTypeId,
  createValidationIssueCollector,
} from "@osdk/maker";

import type { OntologyRidGenerator } from "../../util/generateRid.js";

export function configureActionLogs(
  ontology: OntologyDefinition,
  local: OntologyBlockDataV2,
  imported: OntologyDefinition,
  ridGenerator: OntologyRidGenerator,
): void {
  const objectsRequiringLogs = new Map<string, string>();
  for (const object of Object.values({
    ...imported.OBJECT_TYPE,
    ...ontology.OBJECT_TYPE,
  })) {
    if (object.actionLogRequired) {
      objectsRequiringLogs.set(
        ridGenerator.generateObjectTypeId(object.apiName),
        object.apiName,
      );
    }
  }
  const collector = createValidationIssueCollector();
  for (const { actionType } of Object.values(local.actionTypes)) {
    const { metadata } = actionType;
    const config = ontology.ACTION_TYPE[metadata.apiName].actionLog;
    if (config !== undefined) {
      applyActionLog(actionType, config, local, ridGenerator);
      continue;
    }
    if (objectsRequiringLogs.size === 0) continue;
    const affectedObjects = new Set(metadata.entities?.affectedObjectTypes);
    // Low-level defineAction callers can supply concrete edit rules without affected-entity metadata.
    for (const rule of actionType.actionTypeLogic.logic.rules) {
      const objectId = getEditedObjectTypeId(rule, metadata.parameters);
      if (objectId !== undefined) affectedObjects.add(objectId);
    }
    for (const id of affectedObjects) {
      const objectApiName = objectsRequiringLogs.get(id);
      if (objectApiName !== undefined) {
        collector.check(
          false,
          `Action "${metadata.apiName}" edits object type "${objectApiName}", which requires a native action log. Configure actionLog on the action.`,
        );
      }
    }
  }
  collector.throwIfAnyIssues();
}

function getEditedObjectTypeId(
  rule: LogicRule,
  parameters: Record<string, Parameter>,
): string | undefined {
  function objectTypeOfParameter(id: string): string | undefined {
    const type = parameters[id]?.type;
    switch (type?.type) {
      case "objectReference":
        return type.objectReference.objectTypeId;
      case "objectReferenceList":
        return type.objectReferenceList.objectTypeId;
      case "objectSetRid":
        return type.objectSetRid.objectTypeId;
      default:
        return undefined;
    }
  }
  switch (rule.type) {
    case "addObjectRule":
      return rule.addObjectRule.objectTypeId;
    case "addOrModifyObjectRule":
      return rule.addOrModifyObjectRule.objectTypeId;
    case "addOrModifyObjectRuleV2":
      return objectTypeOfParameter(rule.addOrModifyObjectRuleV2.objectToModify);
    case "modifyObjectRule":
      return objectTypeOfParameter(rule.modifyObjectRule.objectToModify);
    case "deleteObjectRule":
      return objectTypeOfParameter(rule.deleteObjectRule.objectToDelete);
    default:
      return undefined;
  }
}

function applyActionLog(
  action: ActionTypeBlockDataV2["actionType"],
  config: ActionLogConfig,
  local: OntologyBlockDataV2,
  ridGenerator: OntologyRidGenerator,
): void {
  const logObject =
    local.objectTypes[
      ridGenerator.generateRidForObjectType(config.objectTypeApiName)
    ]?.objectType;
  if (logObject === undefined) {
    throw new Error(
      `Action '${action.metadata.apiName}' requires log object type '${config.objectTypeApiName}' to be defined in the same ontology block`,
    );
  }
  const context = `Action "${action.metadata.apiName}", log object "${logObject.apiName}"`;
  function editedObjectId(apiName: string): string {
    const id = ridGenerator.generateObjectTypeId(apiName);
    if (!Object.hasOwn(local.knownIdentifiers.objectTypeIds, id)) {
      throw new Error(`${context}: unknown edited object type "${apiName}"`);
    }
    return id;
  }
  function propertyId(apiName: string): string {
    const property =
      logObject.propertyTypes[
        ridGenerator.generatePropertyRid(apiName, config.objectTypeApiName)
      ];
    if (property === undefined) {
      throw new Error(`${context}: unknown log property "${apiName}"`);
    }
    return property.id;
  }

  const propertyValues = new Map<string, ActionLogValue>();
  for (const [name, value] of Object.entries(config.propertyValues)) {
    if (
      value.type === "parameterValue" &&
      !Object.hasOwn(action.metadata.parameters, value.parameterValue)
    ) {
      throw new Error(
        `${context}: log property "${name}" references unknown action parameter "${value.parameterValue}"`,
      );
    }
    propertyValues.set(
      propertyId(name),
      value.type === "editedObjects"
        ? {
            type: "editedObjects",
            editedObjects: editedObjectId(value.editedObjects),
          }
        : value,
    );
  }
  action.actionTypeLogic.logic.actionLogRule = {
    actionLogObjectTypeId: logObject.id,
    enabled: true,
    propertyValues: Object.fromEntries(propertyValues),
    structFieldValues: {},
    reasonCodes: (config.reasonCodes ?? []).map(propertyId),
    editedObjectRelations: Object.fromEntries(
      Object.entries(config.editedObjectRelations ?? {}).map(
        ([objectApiName, linkApiName]) => {
          const linkId = cleanAndValidateLinkTypeId(linkApiName);
          if (!Object.hasOwn(local.knownIdentifiers.linkTypeIds, linkId)) {
            throw new Error(`${context}: unknown link type "${linkApiName}"`);
          }
          return [editedObjectId(objectApiName), linkId];
        },
      ),
    ),
  };
  const metadata = (logObject.traits.actionLogMetadata ??= {
    actionTypeRids: [],
  });
  metadata.actionTypeRids.push(action.metadata.rid);
}
