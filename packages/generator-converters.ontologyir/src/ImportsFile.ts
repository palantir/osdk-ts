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

import type * as Ontologies from "@osdk/foundry.ontologies";

export interface ImportsFile {
  schemaVersion: 1;
  importedEntities?: ReadonlyArray<{
    source:
      | {
        type: "external";
        rid: string;
        version?: { type: "exact" | "range"; value: string };
      }
      | {
        type: "asCode";
        package: string;
        entityType: OntologyImportMetadata["type"];
        apiName: string;
      };
    // As-code metadata come from package exports
    metadata?: OntologyImportMetadata;
    alias?: string;
    verbs?: readonly string[];
  }>;
}

type WithOntology<T> = T & { ontologyRid: Ontologies.OntologyRid };

type OntologyImportMetadata =
  | {
    type: "objectType";
    objectType: WithOntology<Ontologies.ObjectTypeFullMetadata>;
  }
  | {
    type: "actionType";
    actionType: WithOntology<Ontologies.ActionTypeFullMetadata>;
  }
  | {
    type: "queryType";
    queryType: WithOntology<Ontologies.QueryTypeV2>;
    // Opaque Registry metadata used by Foundry CLI.
    functionSpec: unknown;
  }
  | {
    type: "interfaceType";
    interfaceType: WithOntology<Ontologies.InterfaceType>;
  }
  | {
    type: "sharedPropertyType";
    sharedPropertyType: WithOntology<Ontologies.SharedPropertyType>;
  };
