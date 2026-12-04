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

import type { ActionLogValue } from "@osdk/client.unstable";
import type { ActionType, ObjectTypeDefinition } from "@osdk/maker";
import { getOntologyDefinition, OntologyEntityTypeEnum } from "@osdk/maker";
import invariant from "tiny-invariant";

export type ActionLogDefinition = {
  actionType: ActionType;
  /** API name of the log object type in this ontology. */
  logObjectTypeApiName: string;
  /** Maps log property API names to submission values. An editedObjects value is the edited type's API name. */
  propertyValues: Record<
    string,
    Extract<
      ActionLogValue,
      {
        type:
          | "actionRid"
          | "actionTypeRid"
          | "actionTypeVersion"
          | "actionTimestamp"
          | "actionUser"
          | "isReverted"
          | "revertUser"
          | "revertTimestamp"
          | "scenarioRid"
          | "summary"
          | "parameterValue"
          | "editedObjects";
      }
    >
  >;
  reasonCodes?: string[];
  /** Maps edited object type API names to link type API names. */
  editedObjectRelations?: Record<string, string>;
};

export type ActionLogRequirementDefinition = {
  objectType: ObjectTypeDefinition;
  /**
   * Whether actions editing this object type require a native action log.
   * Without a requirement, upgrades preserve the installed setting.
   */
  required: boolean;
};

const actionLogs = new Map<string, ActionLogDefinition>();
const actionLogRequirements = new Map<string, boolean>();

export function defineActionLog(def: ActionLogDefinition): void {
  const { apiName } = def.actionType;
  invariant(
    getOntologyDefinition()[OntologyEntityTypeEnum.ACTION_TYPE][apiName] !==
      undefined,
    `Action ${apiName} must be defined before its action log`,
  );
  invariant(
    !actionLogs.has(apiName),
    `Action "${apiName}" already has an action log`,
  );
  actionLogs.set(apiName, def);
}

export function defineActionLogRequirement(
  def: ActionLogRequirementDefinition,
): void {
  const { apiName } = def.objectType;
  invariant(
    getOntologyDefinition()[OntologyEntityTypeEnum.OBJECT_TYPE][apiName] !==
      undefined,
    `Object ${apiName} must be defined before its action log requirement`,
  );
  invariant(
    !actionLogRequirements.has(apiName),
    `Object "${apiName}" already has an action log requirement`,
  );
  actionLogRequirements.set(apiName, def.required);
}

export function getActionLogs(): ReadonlyMap<string, ActionLogDefinition> {
  return actionLogs;
}

export function getActionLogRequirements(): ReadonlyMap<string, boolean> {
  return actionLogRequirements;
}

export function resetActionLogs(): void {
  actionLogs.clear();
  actionLogRequirements.clear();
}
