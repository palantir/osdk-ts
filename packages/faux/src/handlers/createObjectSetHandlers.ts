/*
 * Copyright 2023 Palantir Technologies, Inc. All rights reserved.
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

import { randomUUID } from "node:crypto";

import type {
  LinkedObjectLocator,
  LinksFromObject,
} from "@osdk/foundry.ontologies";
import type { RequestHandler } from "msw";

import { aggregateObjects } from "../FauxFoundry/aggregateObjects.js";
import type { FauxFoundry } from "../FauxFoundry/FauxFoundry.js";
import { getObjectsFromSet } from "../FauxFoundry/getObjectsFromSet.js";
import { OntologiesV2 } from "../mock/index.js";

export const createObjectSetHandlers = (
  baseUrl: string,
  fauxFoundry: FauxFoundry,
): Array<RequestHandler> => [
  /**
   * Creates a temporary object set.
   */
  OntologiesV2.OntologyObjectSets.createTemporary(
    baseUrl,
    async ({ request, params }) => {
      const { objectSet } = await request.json();
      const ds = fauxFoundry.getDataStore(params.ontologyApiName);
      const objectSetRid = `ri.object-set.main.object-set.${randomUUID()}`;
      ds.registerObjectSet(objectSetRid, objectSet);
      return { objectSetRid };
    },
  ),

  /**
   * Load ObjectSet Objects
   */
  OntologiesV2.OntologyObjectSets.load(baseUrl, async ({ request, params }) => {
    const a = fauxFoundry
      .getDataStore(params.ontologyApiName)
      .getObjectsFromObjectSet(await request.json());
    return a;
  }),

  /**
   * Aggregate Objects in ObjectSet
   */
  OntologiesV2.OntologyObjectSets.aggregate(
    baseUrl,
    async ({ request, params }) => {
      const body = await request.json();
      const ds = fauxFoundry.getDataStore(params.ontologyApiName);
      const objects = getObjectsFromSet(ds, body.objectSet, undefined);

      return aggregateObjects(objects, body.aggregation, body.groupBy);
    },
  ),

  /**
   * Load interface objectset Objects
   */
  OntologiesV2.OntologyObjectSets.loadMultipleObjectTypes(
    baseUrl,
    async ({ params, request }) => {
      const pagedResponse = fauxFoundry
        .getDataStore(params.ontologyApiName)
        .getObjectsFromObjectSet(await request.json());

      const objectApiNames = new Set(
        pagedResponse.data.map((o) => o.__apiName),
      );

      return {
        interfaceToObjectTypeMappings: fauxFoundry
          .getOntology(params.ontologyApiName)
          .getInterfaceToObjectTypeMappings(objectApiNames),
        interfaceToObjectTypeMappingsV2: {},
        ...pagedResponse,
        propertySecurities: [],
      };
    },
  ),

  /**
   * Load links for an ObjectSet
   */
  OntologiesV2.OntologyObjectSets.loadLinks(
    baseUrl,
    async ({ params, request }) => {
      const body = await request.json();
      const ds = fauxFoundry.getDataStore(params.ontologyApiName);
      const ontology = fauxFoundry.getOntology(params.ontologyApiName);
      const objects = getObjectsFromSet(ds, body.objectSet, undefined);
      const data: LinksFromObject[] = [];

      for (const obj of objects) {
        const objMeta = ontology.getObjectTypeFullMetadataOrThrow(
          obj.__apiName,
        );
        const directLinks = new Set(objMeta.linkTypes.map((l) => l.apiName));
        const linkedObjects: LinkedObjectLocator[] = [];

        for (const requestedLink of body.links) {
          let linkNamesToRead: readonly string[];
          if (directLinks.has(requestedLink)) {
            linkNamesToRead = [requestedLink];
          } else {
            const mapped: string[] = [];
            for (const impl of Object.values(objMeta.implementsInterfaces2)) {
              for (const [ifaceLink, implLinks] of Object.entries(
                impl.links ?? {},
              )) {
                if (ifaceLink === requestedLink) {
                  mapped.push(...implLinks);
                }
              }
            }
            linkNamesToRead = mapped.length > 0 ? mapped : [requestedLink];
          }

          for (const linkName of linkNamesToRead) {
            const targets = ds.getLinksOrThrow(
              obj.__apiName,
              obj.__primaryKey,
              linkName,
            );
            for (const target of targets) {
              linkedObjects.push({
                targetObject: {
                  __apiName: target.__apiName,
                  __primaryKey: target.__primaryKey,
                },
                linkType: linkName,
              });
            }
          }
        }

        if (linkedObjects.length > 0) {
          data.push({
            sourceObject: {
              __apiName: obj.__apiName,
              __primaryKey: obj.__primaryKey,
            },
            linkedObjects,
          });
        }
      }

      return { data };
    },
  ),
];
