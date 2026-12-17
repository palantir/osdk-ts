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

import type {
  GeotimeSeriesProperty,
  GeotimeSeriesReference,
  TimeSeriesPoint,
  TimeSeriesQuery,
} from "@osdk/api";
import * as OntologyObjects from "@osdk/foundry.ontologies/OntologyObjectV2";
import * as TimeSeriesValueBankProperties from "@osdk/foundry.ontologies/TimeSeriesValueBankProperty";
import invariant from "tiny-invariant";

import type { MinimalClient } from "./MinimalClientContext.js";
import { asyncIterPointsHelper, getTimeRange } from "./util/timeseriesUtils.js";

export class GeotimeSeriesPropertyImpl<
  T extends GeoJSON.Point,
> implements GeotimeSeriesProperty<T> {
  #triplet: [string, any, string];
  #client: MinimalClient;
  #reference: GeotimeSeriesReference | undefined;
  lastFetchedValue: TimeSeriesPoint<T> | undefined;

  constructor(
    client: MinimalClient,
    objectApiName: string,
    primaryKey: any,
    propertyName: string,
    reference: GeotimeSeriesReference | undefined,
    initialValue?: TimeSeriesPoint<T>,
  ) {
    this.#client = client;
    this.#triplet = [objectApiName, primaryKey, propertyName];
    this.#reference = reference;
    if (initialValue != null) {
      this.lastFetchedValue = initialValue;
    }
  }

  public async getGeotimeSeriesReference(): Promise<GeotimeSeriesReference> {
    if (this.#reference != null) {
      return this.#reference;
    }

    await this.#client.flushEdits?.();
    const [objectType, primaryKey, propertyName] = this.#triplet;
    const object = await OntologyObjects.get(
      this.#client,
      await this.#client.ontologyRid,
      objectType,
      String(primaryKey),
      {
        select: [propertyName],
        branch: this.#client.branch,
        scenarioRid: this.#client.scenarioRid,
        transactionId: this.#client.transactionId,
      },
    );
    const reference: GeotimeSeriesReference | undefined = object[propertyName];
    invariant(
      reference != null &&
        typeof reference.geotimeSeriesId === "string" &&
        typeof reference.geotimeSeriesIntegrationRid === "string",
      `No geotime series reference found for ${objectType}.${propertyName}`,
    );
    this.#reference = reference;
    return reference;
  }

  public async getLatestValue(): Promise<TimeSeriesPoint<T> | undefined> {
    const latestPointPromise = TimeSeriesValueBankProperties.getLatestValue(
      this.#client,
      await this.#client.ontologyRid,
      ...this.#triplet,
      { branch: this.#client.branch },
    );
    latestPointPromise.then(
      (latestPoint) => (this.lastFetchedValue = latestPoint),
      // eslint-disable-next-line no-console
      (err) => void console.error(err),
    );
    return latestPointPromise;
  }

  public async getAllValues(
    query?: TimeSeriesQuery,
  ): Promise<TimeSeriesPoint<T>[]> {
    const allPoints: Array<TimeSeriesPoint<T>> = [];

    for await (const point of this.asyncIterValues(query)) {
      allPoints.push(point);
    }
    return allPoints;
  }

  public async *asyncIterValues(query?: TimeSeriesQuery): AsyncGenerator<
    {
      time: any;
      value: T;
    },
    void,
    unknown
  > {
    const streamPointsIterator =
      await TimeSeriesValueBankProperties.streamValues(
        this.#client,
        await this.#client.ontologyRid,
        ...this.#triplet,
        query ? { range: getTimeRange(query) } : {},
        { branch: this.#client.branch },
      );

    for await (const timeseriesPoint of asyncIterPointsHelper<T>(
      streamPointsIterator,
    )) {
      yield timeseriesPoint;
    }
  }
}
