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

import { TimeDurationMapping } from "../mapping/DurationMapping.js";
import type { GeotimeSeriesReference } from "../object/GeotimeSeriesReference.js";

export type TimeSeriesQuery =
  | {
      $before: number;
      $unit: keyof typeof TimeseriesDurationMapping;
      $after?: never;
      $startTime?: never;
      $endTime?: never;
    }
  | {
      $after: number;
      $unit: keyof typeof TimeseriesDurationMapping;
      $before?: never;
      $startTime?: never;
      $endTime?: never;
    }
  | {
      $startTime: string;
      $endTime?: string;
      $before?: never;
      $after?: never;
      $unit?: never;
    }
  | {
      $startTime?: string;
      $endTime: string;
      $before?: never;
      $after?: never;
      $unit?: never;
    };

export type TimeseriesDurationUnits =
  | "YEARS"
  | "MONTHS"
  | "WEEKS"
  | "DAYS"
  | "HOURS"
  | "MINUTES"
  | "SECONDS"
  | "MILLISECONDS";

export const TimeseriesDurationMapping: {
  sec: "SECONDS";
  seconds: "SECONDS";
  min: "MINUTES";
  minute: "MINUTES";
  minutes: "MINUTES";
  hr: "HOURS";
  hrs: "HOURS";
  hour: "HOURS";
  hours: "HOURS";
  day: "DAYS";
  days: "DAYS";
  wk: "WEEKS";
  week: "WEEKS";
  weeks: "WEEKS";
  mos: "MONTHS";
  month: "MONTHS";
  months: "MONTHS";
  yr: "YEARS";
  year: "YEARS";
  years: "YEARS";
  ms: "MILLISECONDS";
  milliseconds: "MILLISECONDS";
} = {
  ms: "MILLISECONDS",
  milliseconds: "MILLISECONDS",
  ...TimeDurationMapping,
} satisfies Record<string, TimeseriesDurationUnits>;

export interface TimeSeriesPoint<T extends string | number | GeoJSON.Point> {
  time: string;
  value: T;
}

export interface TimeSeriesProperty<T extends number | string> {
  /**
   * Queries the first point of the Timeseries
   * @example
   * ```ts
   * const firstPoint = await employee.employeeStatus?.getFirstPoint();
   * ```
   * @returns the first point of the Timeseries
   */
  readonly getFirstPoint: () => Promise<TimeSeriesPoint<T>>;
  /**
   * Queries the last point of the Timeseries
   * @example
   * ```ts
   * const lastPoint = await employee.employeeStatus?.getLastPoint();
   * ```
   * @returns the last point of the Timeseries
   */
  readonly getLastPoint: () => Promise<TimeSeriesPoint<T>>;
  /**
   * Loads all points, within the given time range if that's provided
   * @param query - a query representing either an absolute or relative range of time
   * @example
   * ```ts
   * const points = await employee.employeeStatus?.getAllPoints({
   *   $after: 1,
   *   $unit: "month",
   * });
   * ```
   */
  readonly getAllPoints: (
    query?: TimeSeriesQuery,
  ) => Promise<Array<TimeSeriesPoint<T>>>;
  /**
   * Returns an async iterator to load all points
   * within the given time range if that's provided
   * @param query - a query representing either an absolute or relative range of time
   * @example
   * ```ts
   * const iterator = employee.employeeStatus?.asyncIter({
   *   $after: 1,
   *   $unit: "month",
   * });
   * for await (const point of iterator) {
   *   // Handle time series point
   * }
   * ```
   */
  readonly asyncIterPoints: (
    query?: TimeSeriesQuery,
  ) => AsyncGenerator<TimeSeriesPoint<T>>;
}

export interface GeotimeSeriesProperty<T extends GeoJSON.Point> {
  /**
   * Returns the underlying reference for use in an action parameter.
   * For properties received through a subscription, loads the reference from the
   * object on the first call.
   * @example
   * ```ts
   * const reference = await employee.travelHistory?.getGeotimeSeriesReference();
   * ```
   */
  readonly getGeotimeSeriesReference: () => Promise<GeotimeSeriesReference>;
  /**
   * Queries the last point of the Geotime series
   * @example
   * ```ts
   * const latestValue = await employee.travelHistory?.getLatestValue();
   * ```
   * @returns the last point of the Geotime series, or undefined if there are no points
   */
  readonly getLatestValue: () => Promise<TimeSeriesPoint<T> | undefined>;
  /**
   * Loads all points, within the given time range if that's provided
   * @param query - a query representing either an absolute or relative range of time
   * @example
   * ```ts
   * const points = await employee.employeeStatus?.getAllPoints({
   *   $after: 1,
   *   $unit: "month",
   * });
   * ```
   */
  readonly getAllValues: (
    query?: TimeSeriesQuery,
  ) => Promise<Array<TimeSeriesPoint<T>>>;
  /**
   * Returns an async iterator to load all points
   * within the given time range if that's provided
   * @param query - a query representing either an absolute or relative range of time
   * @example
   * ```ts
   * const iterator = employee.employeeStatus?.asyncIter({
   *   $after: 1,
   *   $unit: "month",
   * });
   * for await (const point of iterator) {
   *   // Handle time series point
   * }
   * ```
   */
  readonly asyncIterValues: (
    query?: TimeSeriesQuery,
  ) => AsyncGenerator<TimeSeriesPoint<T>>;

  /**
   * The most recently fetched value for the latest point in the GTSR.
   * This will not be loaded automatically upon object load, but will be refreshed every time
   * getLatestValue() is called
   */
  readonly lastFetchedValue: TimeSeriesPoint<T> | undefined;
}

/**
 * A reference to a time series, used as the value of a `timeSeriesReference`
 * Action parameter. The series is identified either by a series id (optionally
 * qualified by a sync rid) or by a time series catalog template.
 */
export type TimeSeriesReference =
  | {
      $seriesId: string;
      $syncRid?: string;
      $templateRid?: never;
      $templateVersion?: never;
    }
  | {
      $templateRid: string;
      $templateVersion?: string;
      $seriesId?: never;
      $syncRid?: never;
    };
