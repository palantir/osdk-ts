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
import type { ImportsFile } from "./ImportsFile.js";

/**
 * Adapts typed product imports or legacy metadata for the ontology converters.
 * A schemaVersion field identifies product imports; only version 1 is supported.
 * As-code settings and configuration for other integrations do not register
 * ontology definitions.
 *
 * Legacy metadata is returned unchanged, including its additional preset fields.
 * Product imports retain ontologyRid on their cached entity payloads and use a
 * synthetic aggregate ontology, which must not be used for resolved presets.
 * Their object types keep only links to other imported object types.
 */
export function normalizeOntologyImports(
  input: ImportsFile | Ontologies.OntologyFullMetadata,
): {
  format: "legacy" | "imports";
  metadata: Ontologies.OntologyFullMetadata;
} {
  if (!("schemaVersion" in input)) {
    return { format: "legacy", metadata: input };
  }
  if (input.schemaVersion !== 1) {
    throw new Error(
      `Unsupported imports schema version ${input.schemaVersion}; supported version is 1`,
    );
  }

  const fullActions: Record<string, Ontologies.ActionTypeFullMetadata> = {};
  const metadata: Ontologies.OntologyFullMetadata = {
    ontology: {
      rid: "ri.ontology.main.ontology.0000",
      defaultBranchOntologyVersion: "00000000-0000-0000-0000-000000000001",
      apiName: "",
      displayName: "",
      description: "",
    },
    objectTypes: {},
    actionTypes: {},
    actionTypesFullMetadata: fullActions,
    interfaceTypes: {},
    sharedPropertyTypes: {},
    queryTypes: {},
    valueTypes: {},
  };
  // Prevent different RIDs from overwriting the same API name within each kind.
  const identities = new Map<string, string>();

  function register(
    kind: string,
    sourceRid: string,
    entity: { apiName: string; rid: string },
  ): string {
    if (entity.rid !== sourceRid) {
      throw new Error(
        `Cached ${kind} RID ${entity.rid} does not match external import ${sourceRid}`,
      );
    }
    const key = `${kind}:${entity.apiName}`;
    const previousRid = identities.get(key);
    if (previousRid !== undefined && previousRid !== sourceRid) {
      throw new Error(
        `Ambiguous imported ${kind} API name ${entity.apiName}: ${previousRid} and ${sourceRid}`,
      );
    }
    identities.set(key, sourceRid);
    return entity.apiName;
  }

  for (const { source, metadata: cached } of input.importedEntities ?? []) {
    if (source.type !== "external") {
      continue;
    }
    if (cached == null) {
      const [, service, , resourceType] = source.rid.split(".");
      if (
        (service === "ontology"
          && ["object-type", "interface", "shared-property"].includes(
            resourceType,
          ))
        || (service === "actions" && resourceType === "action-type")
        || (service === "function-registry" && resourceType === "function")
      ) {
        throw new Error(
          `External ontology import ${source.rid} has no cached metadata. Refresh the import before generating ontology sources or an SDK.`,
        );
      }
      continue;
    }
    switch (cached.type) {
      case "objectType":
        metadata.objectTypes[
          register(cached.type, source.rid, cached.objectType.objectType)
        ] = cached.objectType;
        break;
      case "actionType": {
        const action = cached.actionType;
        const apiName = register(cached.type, source.rid, action.actionType);
        metadata.actionTypes[apiName] = action.actionType;
        fullActions[apiName] = action;
        break;
      }
      case "queryType":
        metadata.queryTypes[
          register(cached.type, source.rid, cached.queryType)
        ] = cached.queryType;
        break;
      case "interfaceType":
        metadata.interfaceTypes[
          register(cached.type, source.rid, cached.interfaceType)
        ] = cached.interfaceType;
        break;
      case "sharedPropertyType":
        metadata.sharedPropertyTypes[
          register(cached.type, source.rid, cached.sharedPropertyType)
        ] = cached.sharedPropertyType;
        break;
      default:
        cached satisfies never;
    }
  }

  // Cached object types keep every link Gateway returned, but generators need
  // both ends of a link, so keep only links between imported object types.
  const importedObjectTypes = new Set(Object.keys(metadata.objectTypes));
  for (const [apiName, objectType] of Object.entries(metadata.objectTypes)) {
    metadata.objectTypes[apiName] = {
      ...objectType,
      linkTypes: objectType.linkTypes.filter((link) =>
        importedObjectTypes.has(link.objectTypeApiName)
      ),
    };
  }

  return { format: "imports", metadata };
}

/**
 * Normalize and combine import files. The first entry for each entity kind and
 * API name wins. Reject different real RIDs for the same entity; Maker's
 * temporary RIDs are allowed because conversion can regenerate them.
 */
export function mergeOntologyImports(
  inputs: readonly (ImportsFile | Ontologies.OntologyFullMetadata)[],
): Ontologies.OntologyFullMetadata | undefined {
  type Entity =
    | { rid: string }
    | { objectType: { rid: string } }
    | { actionType: { rid: string } };
  const identities = new Map<string, string>();
  let merged: Ontologies.OntologyFullMetadata | undefined;
  for (const input of inputs) {
    const next = normalizeOntologyImports(input).metadata;
    for (
      const [kind, entities] of [
        ["objectType", next.objectTypes],
        ["interfaceType", next.interfaceTypes],
        ["sharedPropertyType", next.sharedPropertyTypes],
        ["actionType", next.actionTypes],
        ["actionType", next.actionTypesFullMetadata],
        ["queryType", next.queryTypes],
        ["valueType", next.valueTypes],
      ] as const
    ) {
      for (const [apiName, entity] of Object.entries<Entity>(entities ?? {})) {
        const { rid } = "objectType" in entity
          ? entity.objectType
          : "actionType" in entity
          ? entity.actionType
          : entity;
        // Maker can regenerate a temporary RID for the same external import.
        // Ignore these RIDs for conflict detection; their metadata is still merged.
        if (rid.startsWith("ri.ontology-metadata.temp.")) {
          continue;
        }
        const key = `${kind}:${apiName}`;
        const previousRid = identities.get(key);
        if (previousRid !== undefined && previousRid !== rid) {
          throw new Error(
            `Ambiguous imported ${kind} API name ${apiName}: ${previousRid} and ${rid}`,
          );
        }
        identities.set(key, rid);
      }
    }
    merged = merged === undefined ? next : {
      ...next,
      ...merged,
      objectTypes: { ...next.objectTypes, ...merged.objectTypes },
      interfaceTypes: { ...next.interfaceTypes, ...merged.interfaceTypes },
      sharedPropertyTypes: {
        ...next.sharedPropertyTypes,
        ...merged.sharedPropertyTypes,
      },
      actionTypes: { ...next.actionTypes, ...merged.actionTypes },
      actionTypesFullMetadata: {
        ...next.actionTypesFullMetadata,
        ...merged.actionTypesFullMetadata,
      },
      queryTypes: { ...next.queryTypes, ...merged.queryTypes },
      valueTypes: { ...next.valueTypes, ...merged.valueTypes },
    };
  }
  return merged;
}
