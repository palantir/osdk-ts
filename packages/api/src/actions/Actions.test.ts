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

import { describe, expectTypeOf, it } from "vitest";

import type {
  ActionMetadata,
  GeotimeSeriesProperty,
  GeotimeSeriesReference,
  ObjectSet,
} from "../index.js";
import type { FooInterfaceApiTest } from "../test/FooInterfaceApiTest.js";
import type { ActionParam } from "./Actions.js";

describe("ActionParam", () => {
  it("accepts complete geotime series references", () => {
    expectTypeOf<
      ActionParam.PrimitiveType<"geotimeSeriesReference">
    >().toEqualTypeOf<GeotimeSeriesReference>();
    expectTypeOf<{
      geotimeSeriesId: string;
    }>().not.toMatchTypeOf<GeotimeSeriesReference>();
    expectTypeOf<
      GeotimeSeriesProperty<GeoJSON.Point>
    >().not.toMatchTypeOf<GeotimeSeriesReference>();
  });

  it("accepts interface object sets with the declared interface", () => {
    expectTypeOf<
      ActionParam.ObjectSetType<FooInterfaceApiTest>
    >().toEqualTypeOf<ObjectSet<FooInterfaceApiTest>>();
    expectTypeOf<
      ActionMetadata.DataType.InterfaceObjectSet<FooInterfaceApiTest>["objectSet"]
    >().toEqualTypeOf<"FooInterface">();
  });

  it("preserves required and nullable geohash fields in structs", () => {
    type Location = ActionParam.StructType<{
      requiredPoint: { type: "geohash"; nullable: false };
      optionalPoint: { type: "geohash"; nullable: true };
    }>;
    expectTypeOf<Location["requiredPoint"]>().toEqualTypeOf<GeoJSON.Point>();
    expectTypeOf<Location["optionalPoint"]>().toEqualTypeOf<
      GeoJSON.Point | null | undefined
    >();
  });
});
