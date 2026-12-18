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
  ActiveObjectTypeStatus,
  BlueprintIcon,
  ExperimentalObjectTypeStatus,
  Icon,
  ObjectType,
  ObjectTypeDisplayMetadata,
  ObjectTypeStatus,
  ObjectTypeTraits,
  Visibility,
} from "@osdk/client.unstable";

import { Coverage } from "../Coverage.js";

export const ObjectTypeCoverage: Coverage<ObjectType> =
  Coverage.object<ObjectType>({
    rid: Coverage.compare,
    id: Coverage.compare,
    apiName: Coverage.compare,
    displayMetadata: Coverage.object<ObjectTypeDisplayMetadata>({
      description: Coverage.compare,
      displayName: Coverage.compare,
      groupDisplayName: Coverage.compare,
      icon: Coverage.object<Icon>({
        type: Coverage.enumValues<Icon["type"]>({
          blueprint: Coverage.compare,
        }),
        blueprint: Coverage.object<BlueprintIcon>({
          color: Coverage.compare,
          locator: Coverage.compare,
        }),
      }),
      pluralDisplayName: Coverage.compare,
      visibility: Coverage.enumValues<Visibility>({
        NORMAL: Coverage.compare,
        PROMINENT: Coverage.compare,
        HIDDEN: Coverage.compare,
      }),
    }),
    primaryKeys: Coverage.array<string>(Coverage.compare),
    titlePropertyTypeRid: Coverage.compare,
    status: Coverage.object<ObjectTypeStatus>({
      type: Coverage.enumValues<ObjectTypeStatus["type"]>({
        active: Coverage.compare,
        experimental: Coverage.compare,
        deprecated: Coverage.notHandled(
          "Deprecated object status is not supported",
        ),
        example: Coverage.notHandled("Example object status is not supported"),
        endorsed: Coverage.notHandled(
          "Endorsed object status is not supported",
        ),
      }),
      active: Coverage.object<ActiveObjectTypeStatus>({}),
      experimental: Coverage.object<ExperimentalObjectTypeStatus>({}),
      deprecated: Coverage.notHandled(
        "Deprecated object status is not supported",
      ),
      example: Coverage.notHandled("Example object status is not supported"),
      endorsed: Coverage.notHandled("Endorsed object status is not supported"),
    }),
    propertyTypes: Coverage.mapValues(
      Coverage.notHandled("Property conversion is not supported"),
    ),
    implementsInterfaces2: Coverage.array(
      Coverage.notHandled(
        "Interface implementation conversion is not supported",
      ),
    ),
    traits: Coverage.object<ObjectTypeTraits>({
      actionLogMetadata: Coverage.notHandled(
        "Action log metadata is not supported",
      ),
      eventMetadata: Coverage.notHandled("Event metadata is not supported"),
      peeringMetadata: Coverage.notHandled("Peering metadata is not supported"),
      sensorTrait: Coverage.notHandled("Sensor traits are not supported"),
      timeSeriesMetadata: Coverage.notHandled(
        "Time series metadata is not supported",
      ),
      workflowObjectTypeTraits: Coverage.mapValues(
        Coverage.notHandled("Workflow traits are not supported"),
      ),
    }),
    typeGroups: Coverage.array(
      Coverage.notHandled("Type groups are not supported"),
    ),
    editPolicies: Coverage.notHandled("Edit policies are not supported"),
    redacted: Coverage.ignore("Read-only OMS flag"),
    implementsInterfaces: Coverage.ignore(
      "Deprecated; superseded by implementsInterfaces2",
    ),
    allImplementsInterfaces: Coverage.ignore(
      "Computed from interface inheritance",
    ),
  });
