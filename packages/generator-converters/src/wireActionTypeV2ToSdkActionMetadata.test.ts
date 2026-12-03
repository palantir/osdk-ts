/*
 * Copyright 2024 Palantir Technologies, Inc. All rights reserved.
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

import type { ActionParameterType } from "@osdk/foundry.ontologies";
import { describe, expect, it } from "vitest";
import { wireActionTypeV2ToSdkActionMetadata } from "./wireActionTypeV2ToSdkActionMetadata.js";

describe(wireActionTypeV2ToSdkActionMetadata, () => {
  function convert(dataType: ActionParameterType, required = true) {
    return wireActionTypeV2ToSdkActionMetadata({
      apiName: "actionWithNewParameters",
      rid: "ri.ontology.main.action-type.test",
      operations: [],
      status: "ACTIVE",
      parameters: {
        value: { dataType, required, displayName: "Value", typeClasses: [] },
      },
    }).parameters.value;
  }

  it.each([false, true])(
    "converts geotime references with multiplicity %s",
    (isArray) => {
      const reference = { type: "geotimeSeriesReference" } as const;
      expect(
        convert(
          isArray ? { type: "array", subType: reference } : reference,
          false,
        ),
      )
        .toMatchObject({
          type: "geotimeSeriesReference",
          multiplicity: isArray,
          nullable: true,
        });
    },
  );

  it.each([false, true])(
    "preserves interface object set targets with multiplicity %s",
    (isArray) => {
      const objectSet = {
        type: "interfaceObjectSet",
        interfaceTypeApiName: "com.example.SomeInterface",
      } as const;
      expect(
        convert(isArray ? { type: "array", subType: objectSet } : objectSet),
      )
        .toMatchObject({
          type: {
            type: "interfaceObjectSet",
            objectSet: "com.example.SomeInterface",
          },
          multiplicity: isArray,
          nullable: false,
        });
    },
  );

  it("preserves required and nullable geohash struct fields", () => {
    expect(convert({
      type: "struct",
      fields: [
        { name: "location", fieldType: { type: "geohash" }, required: true },
        {
          name: "destination",
          fieldType: { type: "geohash" },
          required: false,
        },
      ],
    })).toMatchObject({
      type: {
        type: "struct",
        struct: {
          location: { type: "geohash", nullable: false },
          destination: { type: "geohash", nullable: true },
        },
      },
    });
  });
});
