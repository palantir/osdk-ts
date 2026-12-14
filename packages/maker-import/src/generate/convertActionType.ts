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

import type * as Ontologies from "@osdk/foundry.ontologies";
import type { ActionParameter, ActionType } from "@osdk/maker";
import {
  asEntityStableId,
  extractAllowedValuesFromActionParameterType,
  OntologyEntityTypeEnum,
} from "@osdk/maker";

import { mapActionParameterType } from "./mapActionParameterType.js";

export function convertActionType(action: Ontologies.ActionTypeV2): ActionType {
  const parameters: Array<ActionParameter> = [];

  for (const [paramId, paramV2] of Object.entries(action.parameters)) {
    const mappedType = mapActionParameterType(paramV2.dataType);

    parameters.push({
      id: paramId,
      displayName: paramV2.displayName ?? paramId,
      description: paramV2.description,
      type: mappedType,
      validation: {
        allowedValues: extractAllowedValuesFromActionParameterType(mappedType),
        required: paramV2.required,
      },
    });
  }

  return {
    __type: OntologyEntityTypeEnum.ACTION_TYPE,
    apiName: action.apiName,
    // Public API v2 does not expose OMS id; apiName keeps imported RIDs and shapes unique.
    id: asEntityStableId(action.apiName),
    displayName: action.displayName ?? action.apiName,
    description: action.description,
    status: mapActionStatus(action.status),
    rules: [],
    parameters,
  };
}

function mapActionStatus(
  status: string,
): "active" | "experimental" | "example" {
  switch (status) {
    case "ACTIVE":
      return "active";
    case "EXPERIMENTAL":
      return "experimental";
    default:
      return "active";
  }
}
