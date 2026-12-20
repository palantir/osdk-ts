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

type Keys<T> = T extends unknown ? keyof T : never;
type Field<T, K extends PropertyKey> = T extends unknown
  ? K extends keyof T
    ? T[K]
    : undefined
  : never;
type Same<T, U> =
  (<V>() => V extends T ? 1 : 2) extends <V>() => V extends U ? 1 : 2
    ? true
    : false;

type Ignore = { type: "ignore"; reason: string };
type NotHandled = { type: "notHandled"; reason: string };
type Compare = { type: "compare" };
type CompareWith<T, U> = {
  type: "compareWith";
  compare: (read: T, block: U) => boolean;
};
type Lazy<T, U> = { type: "lazy"; get: () => Coverage<T, U> };
type EnumCoverage<T extends string> = {
  type: "enum";
  values: { [K in T]: Compare | Ignore | NotHandled };
};
type ObjectCoverage<T, U> = {
  type: "object";
  fields: {
    [K in Keys<NonNullable<T>> | Keys<NonNullable<U>>]-?: Coverage<
      Field<NonNullable<T>, K>,
      Field<NonNullable<U>, K>
    >;
  };
};
type ArrayCoverage<T, U> = {
  type: "array";
  element: Coverage<T, U>;
};
type MapCoverage<T, U> = {
  type: "map";
  value: Coverage<T, U>;
};

type Shape<T, U> =
  Same<Extract<T, null | undefined>, Extract<U, null | undefined>> extends true
    ? ValueShape<T, U>
    : never;

type ValueShape<T, U> = [NonNullable<T> | NonNullable<U>] extends [never]
  ? Same<T, U> extends true
    ? Compare
    : never
  : [NonNullable<T>, NonNullable<U>] extends [
        readonly (infer A)[],
        readonly (infer B)[],
      ]
    ? ArrayCoverage<A, B>
    : [NonNullable<T>, NonNullable<U>] extends [object, object]
      ? string extends keyof NonNullable<T>
        ? string extends keyof NonNullable<U>
          ? MapCoverage<NonNullable<T>[string], NonNullable<U>[string]>
          : never
        : ObjectCoverage<T, U>
      : Same<T, U> extends true
        ? [NonNullable<T>] extends [string]
          ? string extends NonNullable<T>
            ? Compare
            : EnumCoverage<NonNullable<T>>
          : [NonNullable<T>] extends [number | boolean | null | undefined]
            ? Compare
            : never
        : never;

export type Coverage<T, U = T> =
  | Ignore
  | NotHandled
  | CompareWith<T, U>
  | Lazy<T, U>
  | Shape<T, U>;

export const Coverage = {
  compare: { type: "compare" } as Compare,

  ignore(reason: string): Ignore {
    return { type: "ignore", reason };
  },

  /** Reject any non-null value, including false, zero, and empty collections. */
  notHandled(reason: string): NotHandled {
    return { type: "notHandled", reason };
  },

  compareWith<T, U = T>(
    compare: (read: T, block: U) => boolean,
  ): CompareWith<T, U> {
    return { type: "compareWith", compare };
  },

  object<T extends object, U extends object = T>(
    fields: ObjectCoverage<T, U>["fields"],
  ): ObjectCoverage<T, U> {
    return { type: "object", fields };
  },

  enumValues<T extends string>(
    values: EnumCoverage<T>["values"],
  ): EnumCoverage<T> {
    return { type: "enum", values };
  },

  array<T, U = T>(element: Coverage<T, U>): ArrayCoverage<T, U> {
    return { type: "array", element };
  },

  mapValues<T, U = T>(value: Coverage<T, U>): MapCoverage<T, U> {
    return { type: "map", value };
  },

  lazy<T, U = T>(get: () => Coverage<T, U>): Lazy<T, U> {
    return { type: "lazy", get };
  },
};
