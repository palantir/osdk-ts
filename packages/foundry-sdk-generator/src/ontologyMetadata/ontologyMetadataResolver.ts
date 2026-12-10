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

import { PalantirApiError } from "@osdk/client";
import type { Sdk, SdkPackage } from "@osdk/client.unstable.tpsa";
import { getSdk, getSdkPackage } from "@osdk/client.unstable.tpsa";
import * as AgentDefinitionVersions from "@osdk/foundry.agents/AgentDefinitionVersion";
import type {
  ActionParameterType,
  ActionTypeV2,
  InterfaceType,
  ObjectTypeFullMetadata,
  Ontology,
  OntologyFullMetadata,
  OntologyIdentifier,
  QueryDataType,
  QueryTypeV2,
} from "@osdk/foundry.ontologies";
import type { WireOntologyDefinition } from "@osdk/generator";
import {
  GeneratorError,
  wireActionReturnTypeToActionDataTypeDefinition,
} from "@osdk/generator-converters";
import { createSharedClientContext } from "@osdk/shared.client.impl";
import { randomBytes } from "node:crypto";
import { Result } from "./Result.js";

/**
 * Parses a link type string in the format "ObjectTypeApiName.linkTypeApiName".
 * Handles object type API names that contain dots (e.g., "com.foo.ObjectName.myLink").
 *
 * @param linkType - The link type string to parse
 * @returns A tuple of [objectTypeApiName, linkTypeApiName]
 * @throws Error if the link type string doesn't contain a dot
 */
export function parseLinkType(
  linkType: string,
): [objectTypeApiName: string, linkTypeApiName: string] {
  const lastDotIndex = linkType.lastIndexOf(".");
  if (lastDotIndex === -1) {
    throw new GeneratorError(
      "Invalid link type format. Expected format: \"ObjectTypeApiName.linkTypeApiName\"",
      { linkType },
    );
  }
  return [
    linkType.slice(0, lastDotIndex),
    linkType.slice(lastDotIndex + 1),
  ];
}

type PackageInfo = Map<string, {
  sdkPackage: SdkPackage;
  sdk: Sdk;
  packageVersion: string;
}>;

export interface OntologyInfo {
  requestedMetadata: WireOntologyDefinition;
  externalInterfaces: Map<string, string>;
  externalObjects: Map<string, string>;
  queryVersionReferences: ReadonlyMap<string, string>;
  agentVersionReferences: ReadonlyMap<string, string>;
}

export class OntologyMetadataResolver {
  #authToken: string;
  constructor(authToken: string, private stackName: string) {
    this.#authToken = authToken;
  }

  private getClientContext() {
    const traceId = process.env.TRACE_ID;
    const traceHeaders = traceId
      ? {
        "X-B3-TraceId": traceId,
        "X-B3-SpanId": randomBytes(8).toString("hex"),
      }
      : undefined;
    return createSharedClientContext(
      this.stackName.match(/^https?:\/\//)
        ? this.stackName
        : `https://${this.stackName}`,
      () => Promise.resolve(this.#authToken),
      `foundry-typescript-osdk-generator/${process.env.npm_package_version!}`,
      undefined,
      traceHeaders,
    );
  }

  private filterMetadataByApiName(
    ontologyFullMetadata: OntologyFullMetadata,
    expectedEntities: {
      linkTypes: Map<string, Set<string>>;
      objectTypes: Set<string>;
      queryTypes: Set<string>;
      actionTypes: Set<string>;
      interfaceTypes: Set<string>;
    },
    pkgInfo: PackageInfo,
  ): OntologyFullMetadata {
    const filteredObjectTypes = Object.fromEntries(
      Object.entries(ontologyFullMetadata.objectTypes).filter(
        ([, { objectType }]) => {
          for (const { sdk: { inputs: { dataScope } } } of pkgInfo.values()) {
            for (const objectTypeRid of dataScope.ontologyV2.objectTypes) {
              if (objectTypeRid === objectType.rid) {
                return true;
              }
            }
          }
          return expectedEntities.objectTypes.has(objectType.apiName);
        },
      ),
    );

    const filteredInterfaceTypes = Object.fromEntries(
      Object.entries(ontologyFullMetadata.interfaceTypes).filter((
        [interfaceApiName],
      ) => expectedEntities.interfaceTypes.has(interfaceApiName)),
    );

    Object.values(filteredObjectTypes).forEach(objectType => {
      const linkTypesToKeep = expectedEntities.linkTypes.get(
        objectType.objectType.apiName,
      );
      if (!linkTypesToKeep) {
        objectType.linkTypes = [];
        return;
      }

      objectType.linkTypes = objectType.linkTypes.filter(linkType =>
        linkTypesToKeep.has(linkType.apiName)
      );
    });

    const filteredActionTypes = Object.fromEntries(
      Object.entries(ontologyFullMetadata.actionTypes).filter(
        ([actionApiName]) => {
          if (
            expectedEntities.actionTypes.has(actionApiName)
          ) {
            return true;
          }
          return false;
        },
      ),
    );

    const filteredActionTypesFullMetadata = Object.fromEntries(
      Object.entries(ontologyFullMetadata.actionTypesFullMetadata).filter(
        ([actionApiName]) => expectedEntities.actionTypes.has(actionApiName),
      ),
    );

    const filteredQueryTypes = Object.fromEntries(
      Object.entries(ontologyFullMetadata.queryTypes).filter(([queryApiName]) =>
        expectedEntities.queryTypes.has(queryApiName)
      ),
    );

    return {
      ontology: ontologyFullMetadata.ontology,
      objectTypes: filteredObjectTypes,
      actionTypes: filteredActionTypes,
      actionTypesFullMetadata: filteredActionTypesFullMetadata,
      queryTypes: filteredQueryTypes,
      interfaceTypes: filteredInterfaceTypes,
      sharedPropertyTypes: {},
      valueTypes: {},
    };
  }

  public async getInfoForPackages(
    pkgs: Map<string, string>,
  ): Promise<PackageInfo> {
    const conjureCtx = {
      baseUrl: `https://${this.stackName}`,
      servicePath: "/third-party-application-service/api",
      tokenProvider: () => Promise.resolve(this.#authToken),
    };

    const ret: PackageInfo = new Map();

    for (const [packageRid, packageVersion] of pkgs) {
      const sdkPackage = await getSdkPackage(
        conjureCtx,
        packageRid,
      );

      const sdk = await getSdk(
        conjureCtx,
        sdkPackage.repositoryRid,
        sdkPackage.packageName,
        packageVersion,
      );

      ret.set(packageRid, { sdkPackage, sdk, packageVersion });
    }

    return ret;
  }

  public async getWireOntologyDefinition(
    ontologyRid: string,
    entities: {
      actionTypesApiNamesToLoad?: string[];
      objectTypesApiNamesToLoad?: string[];
      queryTypesApiNamesToLoad?: string[];
      agentApiNamesToLoad?: string[];
      interfaceTypesApiNamesToLoad?: string[];
      linkTypesApiNamesToLoad?: string[];
      includeActionTypeFullMetadata?: boolean;
    },
    extPackageInfo: PackageInfo = new Map(),
    branch: string | undefined = undefined,
  ): Promise<
    Result<OntologyInfo, GeneratorError[]>
  > {
    let ontology: Ontology;

    const { OntologiesV2 } = await import("@osdk/foundry.ontologies");

    try {
      ontology = await OntologiesV2.get(
        this.getClientContext(),
        ontologyRid,
      );
    } catch (e) {
      return Result.err([
        new GeneratorError(
          "Unable to load the specified Ontology with network error",
          { error: JSON.stringify(e) },
        ),
      ]);
    }

    const agents: WireOntologyDefinition["agents"] = {};
    const agentVersionReferences = new Map<string, string>();

    for (const agent of entities.agentApiNamesToLoad ?? []) {
      const lastColonIndex = agent.lastIndexOf(":");
      if (lastColonIndex <= 0 || lastColonIndex === agent.length - 1) {
        return Result.err([
          new GeneratorError(
            "Agents require an API name and version in apiName:version format",
            { agent },
          ),
        ]);
      }

      const agentApiName = agent.substring(0, lastColonIndex);
      if (agentVersionReferences.has(agentApiName)) {
        return Result.err([
          new GeneratorError("Agent was specified multiple times", {
            agentApiName,
          }),
        ]);
      }

      agentVersionReferences.set(
        agentApiName,
        agent.substring(lastColonIndex + 1),
      );
    }

    for (const [apiName, version] of agentVersionReferences) {
      try {
        // TODO(mhogberg): This will be slow for large SDKs. Bulk load instead of loading
        //  one-by-one.
        const agentDefinitionVersion = await AgentDefinitionVersions.get(
          this.getClientContext(),
          apiName,
          version,
          { ontology: ontologyRid as OntologyIdentifier, preview: true },
        );

        agents[apiName] = { ...agentDefinitionVersion, apiName };
      } catch (error) {
        return Result.err([
          new GeneratorError("Unable to load agent metadata", {
            apiName,
            version,
            error: String(error),
          }),
        ]);
      }
    }

    // If we're passing in an external SDK package, we need to load the full metadata. As a result, we cannot use query
    // version pinning. This codepath should be merged with the `loadMetadata` codepath when we have the ability to load
    // objects and interfaces by RID.
    if (extPackageInfo.size > 0) {
      const ontologyFullMetadata = await OntologiesV2.getFullMetadata(
        this.getClientContext(),
        ontology.rid as OntologyIdentifier,
        {
          branch,
          includeActionTypeFullMetadata: entities.includeActionTypeFullMetadata,
        },
      );

      if ((ontologyFullMetadata as any).errorName != null) {
        return Result.err([
          new GeneratorError("Unable to load the specified Ontology metadata", {
            error: JSON.stringify(ontologyFullMetadata, null, 2),
          }),
        ]);
      }

      const externalObjects = new Map();
      const externalInterfaces = new Map();

      for (const { sdk } of extPackageInfo.values()) {
        if (sdk.npm?.npmPackageName == null) {
          throw new GeneratorError(
            "External package is not generated as an npm package",
          );
        }

        const dataScope = sdk.inputs.dataScope.ontologyV2;

        for (const rid of dataScope.objectTypes) {
          const ot = Object.values(ontologyFullMetadata.objectTypes).find(
            (ot) => ot.objectType.rid === rid,
          );

          if (!ot) {
            throw new GeneratorError(
              "Could not find external object type with rid",
              { objectTypeRid: rid },
            );
          }

          externalObjects.set(ot.objectType.apiName, sdk.npm.npmPackageName);
        }

        for (const rid of dataScope.interfaceTypes) {
          const it = Object.values(ontologyFullMetadata.interfaceTypes).find(
            (it) => it.rid === rid,
          );

          if (!it) {
            throw new GeneratorError(
              "Could not find external interface type with rid",
              { interfaceTypeRid: rid },
            );
          }
          externalInterfaces.set(it.apiName, sdk.npm.npmPackageName);
        }
      }

      const linkTypes = new Map<string, Set<string>>();
      const objectTypes = new Set(entities.objectTypesApiNamesToLoad);
      const queryTypes = new Set(entities.queryTypesApiNamesToLoad);
      for (const queryType of entities.queryTypesApiNamesToLoad ?? []) {
        if (queryType.includes(":")) {
          throw new GeneratorError(
            "Query types with fixed versions are not supported with external packages",
            { queryType },
          );
        }
      }
      const actionTypes = new Set(
        entities.actionTypesApiNamesToLoad,
      );

      const interfaceTypes = new Set(entities.interfaceTypesApiNamesToLoad);

      for (const linkType of entities.linkTypesApiNamesToLoad ?? []) {
        const [objectTypeApiName, linkTypeApiName] = parseLinkType(linkType);
        if (!linkTypes.has(objectTypeApiName)) {
          linkTypes.set(objectTypeApiName, new Set());
        }
        linkTypes.get(objectTypeApiName)?.add(linkTypeApiName);
      }

      const filteredFullMetadata = this.filterMetadataByApiName(
        ontologyFullMetadata,
        {
          objectTypes,
          linkTypes,
          actionTypes,
          queryTypes,
          interfaceTypes,
        },
        extPackageInfo,
      );

      const validData: Result<{}, GeneratorError[]> = this
        .validateLoadedOntologyMetadata(
          filteredFullMetadata,
          {
            objectTypes,
            linkTypes,
            actionTypes,
            queryTypes,
            interfaceTypes,
          },
          extPackageInfo,
          ontologyFullMetadata,
        );

      if (validData.isErr()) {
        return Result.err(validData.error);
      }
      return Result.ok({
        requestedMetadata: { ...filteredFullMetadata, agents },
        agentVersionReferences,
        externalInterfaces,
        externalObjects,
        queryVersionReferences: new Map(),
      });
    } else {
      const objectTypes = new Set(entities.objectTypesApiNamesToLoad);
      const interfaceTypes = new Set(entities.interfaceTypesApiNamesToLoad);
      const actionTypes = new Set(
        entities.actionTypesApiNamesToLoad,
      );

      const linkTypes = new Map<string, Set<string>>();

      for (const linkType of entities.linkTypesApiNamesToLoad ?? []) {
        const [objectTypeApiName, linkTypeApiName] = parseLinkType(linkType);
        if (!linkTypes.has(objectTypeApiName)) {
          linkTypes.set(objectTypeApiName, new Set());
        }
        linkTypes.get(objectTypeApiName)?.add(linkTypeApiName);
      }

      const queryTypes = new Set<string>();
      const queryTypeApiNames = new Set<string>();
      const queryVersionReferences = new Map<string, string>();

      for (const queryType of entities.queryTypesApiNamesToLoad ?? []) {
        const lastColonIndex = queryType.lastIndexOf(":");
        const queryTypeApiName = lastColonIndex === -1
          ? queryType
          : queryType.substring(0, lastColonIndex);

        if (queryTypeApiNames.has(queryTypeApiName)) {
          return Result.err([
            new GeneratorError("Query type was specified multiple times", {
              queryTypeApiName,
            }),
          ]);
        }
        queryTypeApiNames.add(queryTypeApiName);

        if (lastColonIndex !== -1) {
          queryVersionReferences.set(
            queryTypeApiName,
            queryType.substring(lastColonIndex + 1),
          );
        }
        queryTypes.add(queryType);
      }

      let requestedMetadata: OntologyFullMetadata;
      try {
        requestedMetadata = await OntologiesV2.loadMetadata(
          this.getClientContext(),
          ontology.rid as OntologyIdentifier,
          {
            actionTypes: [...actionTypes],
            objectTypes: [...objectTypes],
            queryTypes: [...queryTypes],
            interfaceTypes: [...interfaceTypes],
            linkTypes: Array.from(linkTypes.entries()).flatMap(
              ([_, linkTypeApiNames]) => [...linkTypeApiNames],
            ),
            includeActionTypeFullMetadata:
              entities.includeActionTypeFullMetadata,
          },
          {
            preview: true,
            branch,
          },
        );
      } catch (e) {
        if (interfaceTypes.size > 0 && isPermissionOrNotFoundError(e)) {
          return Result.err([
            createLoadMetadataPermissionError(e, [...interfaceTypes]),
          ]);
        }
        throw e;
      }

      const validData: Result<{}, GeneratorError[]> = this
        .validateLoadedOntologyMetadata(
          requestedMetadata,
          {
            objectTypes,
            linkTypes,
            actionTypes,
            queryTypes,
            interfaceTypes,
          },
          extPackageInfo,
        );

      if (validData.isErr()) {
        return Result.err(validData.error);
      }
      return Result.ok({
        requestedMetadata: { ...requestedMetadata, agents },
        agentVersionReferences,
        externalInterfaces: new Map(),
        externalObjects: new Map(),
        queryVersionReferences,
      });
    }
  }

  private validateLoadedOntologyMetadata(
    filteredFullMetadata: OntologyFullMetadata,
    expectedEntities: {
      linkTypes: Map<string, Set<string>>;
      objectTypes: Set<string>;
      queryTypes: Set<string>;
      actionTypes: Set<string>;
      interfaceTypes: Set<string>;
    },
    packageInfo: PackageInfo,
    fullMetadata?: OntologyFullMetadata,
  ): Result<{}, GeneratorError[]> {
    const errors: GeneratorError[] = [];
    const loadedObjectTypes = Object.fromEntries(
      Object.values(filteredFullMetadata.objectTypes).map(object => [
        object.objectType.apiName,
        object,
      ]),
    );

    const loadedLinkTypes = Object.fromEntries(
      Object.values(filteredFullMetadata.objectTypes).map(object => [
        object.objectType.apiName,
        Object.fromEntries(
          object.linkTypes.map(link => [link.apiName, link]),
        ),
      ]),
    );

    const loadedInterfaceTypes = Object.fromEntries(
      Object.values(filteredFullMetadata.interfaceTypes).map(
        interfaceType => [interfaceType.apiName, interfaceType],
      ),
    );

    const missingObjectTypes: string[] = [];
    for (const object of expectedEntities.objectTypes) {
      // Expected an object that wasn't loaded
      if (!loadedObjectTypes[object]) {
        missingObjectTypes.push(object);
        continue;
      }

      // Expected a link that wasn't received
      for (const expectedLink of expectedEntities.linkTypes.get(object) ?? []) {
        if (!loadedLinkTypes[object][expectedLink]) {
          errors.push(
            new GeneratorError("Unable to find link type for object type", {
              linkTypeApiName: expectedLink,
              objectTypeApiName: object,
            }),
          );
        }
      }

      for (const [, link] of Object.entries(loadedLinkTypes[object])) {
        // Loaded a link where target was not loaded
        if (
          !expectedEntities.objectTypes.has(
            link.objectTypeApiName,
          )
        ) {
          // is it in a package?
          const fromFull = fullMetadata?.objectTypes[link.objectTypeApiName];
          if (fromFull && hasObjectType(packageInfo, fromFull)) {
            continue;
          }

          errors.push(
            new GeneratorError(
              "Unable to load link type for object type because the target object type is not loaded. Please specify the target Object type with --objectTypes <targetObjectTypeApiName>",
              {
                linkTypeApiName: link.apiName,
                objectTypeApiName: loadedObjectTypes[object].objectType.apiName,
                targetObjectTypeApiName: link.objectTypeApiName,
              },
            ),
          );
        }
      }
    }

    if (missingObjectTypes.length > 0) {
      errors.push(
        new GeneratorError("Unable to find the following object types", {
          objectTypeApiNames: missingObjectTypes,
        }),
      );
    }

    for (const [objectApiName, linkNames] of expectedEntities.linkTypes) {
      if (!expectedEntities.objectTypes.has(objectApiName)) {
        errors.push(
          new GeneratorError(
            "Link types were specified for object type, but it was not included in --objectTypes. Please add --objectTypes <objectTypeApiName>",
            {
              objectTypeApiName: objectApiName,
              linkTypeApiNames: [...linkNames],
            },
          ),
        );
      }
    }

    const missingInterfaceTypes: string[] = [];
    for (const expectedInterface of expectedEntities.interfaceTypes) {
      if (!loadedInterfaceTypes[expectedInterface]) {
        missingInterfaceTypes.push(expectedInterface);
        continue;
      }
    }

    for (const loadedInterface of Object.values(loadedInterfaceTypes)) {
      const extendedInterfaces = new Set([
        ...(loadedInterface.extendsInterfaces ?? []),
        ...(loadedInterface.allExtendsInterfaces ?? []),
      ]);

      for (const parentInterfaceApiName of extendedInterfaces) {
        if (!expectedEntities.interfaceTypes.has(parentInterfaceApiName)) {
          const fromFull = fullMetadata?.interfaceTypes[parentInterfaceApiName];
          if (fromFull && hasInterfaceType(packageInfo, fromFull)) {
            continue;
          }

          errors.push(
            new GeneratorError(
              "Unable to load interface type because an extended parent interface is not loaded. Please specify the parent interface type with --interfaceTypes <parentInterfaceApiName>",
              {
                interfaceTypeApiName: loadedInterface.apiName,
                parentInterfaceApiName,
              },
            ),
          );
        }
      }
    }

    if (missingInterfaceTypes.length > 0) {
      errors.push(
        new GeneratorError("Unable to find the following interface types", {
          interfaceTypeApiNames: missingInterfaceTypes,
        }),
      );
    }

    const loadedQueryTypes = Object.fromEntries(
      Object.entries(filteredFullMetadata.queryTypes).map((
        [queryApiName, query],
      ) => [
        queryApiName,
        query,
      ]),
    );

    // Validate expected queries were loaded
    const missingQueryTypes: string[] = [];
    for (const queryApiName of expectedEntities.queryTypes) {
      if (!loadedQueryTypes[queryApiName]) {
        missingQueryTypes.push(queryApiName);
      }
    }

    // Validate parameters and output for Queries
    for (const query of Object.values(loadedQueryTypes)) {
      const result = this.validateQueryParametersAndOutput(
        query,
        expectedEntities.objectTypes,
        expectedEntities.interfaceTypes,
      );
      if (result.isErr()) {
        errors.push(...result.error);
      }
    }

    if (missingQueryTypes.length > 0) {
      errors.push(
        new GeneratorError("Unable to find requested query types", {
          queryTypeApiNames: missingQueryTypes,
        }),
      );
    }

    const missingActionTypes: string[] = [];
    for (const actionApiName of expectedEntities.actionTypes) {
      if (!filteredFullMetadata.actionTypes[actionApiName]) {
        missingActionTypes.push(actionApiName);
      }
    }

    // Validate parameters for Actions
    for (const action of Object.values(filteredFullMetadata.actionTypes)) {
      const result = this.validateActionParameters(
        action,
        expectedEntities.objectTypes,
        expectedEntities.interfaceTypes,
      );
      if (result.isErr()) {
        errors.push(...result.error);
      }
      const returnTypeResult = validateActionReturnType(action);
      if (returnTypeResult.isErr()) {
        errors.push(...returnTypeResult.error);
      }
    }

    if (missingActionTypes.length > 0) {
      errors.push(
        new GeneratorError("Unable to find the following action types", {
          actionTypeApiNames: missingActionTypes,
        }),
      );
    }

    if (errors.length > 0) {
      return Result.err(errors);
    }
    return Result.ok({});
  }

  private validateQueryParametersAndOutput(
    query: QueryTypeV2,
    loadedObjectApiNames: Set<string>,
    loadedInterfaceApiNames: Set<string>,
  ): Result<{}, GeneratorError[]> {
    const parameterValidation: Array<Result<{}, GeneratorError[]>> = Object
      .entries(
        query.parameters,
      ).map(
        ([paramName, paramData]) =>
          this.visitSupportedQueryTypes(
            query.apiName,
            paramName,
            paramData.dataType,
            loadedObjectApiNames,
            loadedInterfaceApiNames,
          ),
      );

    parameterValidation.push(
      this.visitSupportedQueryTypes(
        query.apiName,
        "output",
        query.output,
        loadedObjectApiNames,
        loadedInterfaceApiNames,
      ),
    );

    const results = Result.coalesce<{}, GeneratorError>(parameterValidation);

    return results;
  }

  private validateActionParameters(
    actionType: ActionTypeV2,
    loadedObjectApiNames: Set<string>,
    loadedInterfaceApiNames: Set<string>,
  ): Result<{}, GeneratorError[]> {
    const parameterValidation: Array<Result<{}, GeneratorError[]>> = Object
      .entries(
        actionType.parameters,
      ).map(
        ([_paramName, paramData]) =>
          this.isSupportedActionTypeParameter(
            actionType.apiName,
            paramData.dataType,
            loadedObjectApiNames,
            loadedInterfaceApiNames,
          ),
      );

    return Result.coalesce<{}, GeneratorError>(parameterValidation);
  }

  private visitSupportedQueryTypes(
    queryApiName: string,
    propertyName: string,
    baseType: QueryDataType,
    loadedObjectApiNames: Set<string>,
    loadedInterfaceApiNames: Set<string>,
  ): Result<{}, GeneratorError[]> {
    switch (baseType.type) {
      case "array":
      case "set":
        return this.visitSupportedQueryTypes(
          queryApiName,
          propertyName,
          baseType.subType,
          loadedObjectApiNames,
          loadedInterfaceApiNames,
        );
      case "objectSet":
      case "object":
        if (loadedObjectApiNames.has(baseType.objectTypeApiName!)) {
          return Result.ok({});
        }
        return Result.err([
          new GeneratorError(
            "Unable to load query because it takes an unloaded object type as a parameter. Make sure to specify it as an argument with --objectTypes <objectTypeApiName>.",
            {
              queryApiName,
              propertyName,
              objectTypeApiName: baseType.objectTypeApiName,
            },
          ),
        ]);
      case "interfaceObject":
      case "interfaceObjectSet":
        if (loadedInterfaceApiNames.has(baseType.interfaceTypeApiName!)) {
          return Result.ok({});
        }
        return Result.err([
          new GeneratorError(
            "Unable to load query because it takes an unloaded interface type as a parameter. Make sure to specify it as an argument with --interfaceTypes <interfaceTypeApiName>.",
            {
              queryApiName,
              propertyName,
              interfaceTypeApiName: baseType.interfaceTypeApiName,
            },
          ),
        ]);
      case "struct":
        const results = baseType.fields?.map(field => {
          return this.visitSupportedQueryTypes(
            queryApiName,
            propertyName,
            field.fieldType,
            loadedObjectApiNames,
            loadedInterfaceApiNames,
          );
        });

        if (!results) {
          return Result.ok({});
        }

        return Result.coalesce(results);
      case "union":
        if (
          baseType.unionTypes.find(unionTypes => unionTypes.type === "null")
        ) {
          return Result.ok({});
        }
        return Result.err([
          new GeneratorError(
            "Unable to load query because it takes an unsupported parameter type",
            {
              queryApiName,
              propertyName,
              queryDataType: JSON.stringify(baseType),
            },
          ),
        ]);
      case "entrySet":
        return Result.coalesce([
          this.visitSupportedQueryTypes(
            queryApiName,
            propertyName,
            baseType.keyType,
            loadedObjectApiNames,
            loadedInterfaceApiNames,
          ),
          this.visitSupportedQueryTypes(
            queryApiName,
            propertyName,
            baseType.valueType,
            loadedObjectApiNames,
            loadedInterfaceApiNames,
          ),
        ]);
      case "string":
      case "boolean":
      case "attachment":
      case "date":
      case "double":
      case "float":
      case "geoshape":
      case "integer":
      case "long":
      case "mediaReference":
      case "threeDimensionalAggregation":
      case "timestamp":
      case "twoDimensionalAggregation":
      case "typeReference":
      case "null":
      case "void":
        return Result.ok({});
      case "unsupported":
      case "binary":
      case "marking":
      case "user":
      case "group":
      case "principal":
      case "vector":
      case "range":
        return Result.err([
          new GeneratorError(
            "Unable to load query because it takes an unsupported parameter type",
            {
              queryApiName,
              propertyName,
              queryDataType: JSON.stringify(baseType),
            },
          ),
        ]);
      default:
        const _: never = baseType;
        return Result.err([
          new GeneratorError(
            "Unable to load query because it takes an unsupported parameter type",
            {
              queryApiName,
              propertyName,
              queryDataType: JSON.stringify(baseType),
            },
          ),
        ]);
    }
  }

  private isSupportedActionTypeParameter(
    actionApiName: string,
    actionTypeParameter: ActionParameterType,
    loadedObjectApiNames: Set<string>,
    loadedInterfaceApiNames: Set<string>,
  ): Result<{}, GeneratorError[]> {
    switch (actionTypeParameter.type) {
      case "array":
        if (
          actionTypeParameter.subType.type === "array"
        ) {
          return Result.err([
            new GeneratorError(
              "Unable to load action because it takes a nested array as a parameter",
              { actionApiName },
            ),
          ]);
        }
        return this.isSupportedActionTypeParameter(
          actionApiName,
          actionTypeParameter.subType,
          loadedObjectApiNames,
          loadedInterfaceApiNames,
        );
      case "object":
        if (loadedObjectApiNames.has(actionTypeParameter.objectTypeApiName!)) {
          return Result.ok({});
        }
        return Result.err([
          new GeneratorError(
            "Unable to load action because it takes an unloaded object type as a parameter. Make sure to specify it as an argument with --objectTypes <objectTypeApiName>.",
            {
              actionApiName,
              objectTypeApiName: actionTypeParameter.objectTypeApiName,
            },
          ),
        ]);
      case "objectSet":
        if (loadedObjectApiNames.has(actionTypeParameter.objectTypeApiName!)) {
          return Result.ok({});
        }
        return Result.err([
          new GeneratorError(
            "Unable to load action because it takes an ObjectSet of unloaded object type as a parameter. Make sure to specify it as an argument with --objectTypes <objectTypeApiName>.",
            {
              actionApiName,
              objectTypeApiName: actionTypeParameter.objectTypeApiName,
            },
          ),
        ]);
      case "interfaceObject":
      case "interfaceObjectSet":
        if (
          actionTypeParameter.interfaceTypeApiName != null
          && loadedInterfaceApiNames.has(
            actionTypeParameter.interfaceTypeApiName,
          )
        ) {
          return Result.ok({});
        }
        return Result.err([
          new GeneratorError(
            "Unable to load action because it takes an unloaded interface type as a parameter. Make sure to specify it as an argument with --interfaceTypes <interfaceTypeApiName>.",
            {
              actionApiName,
              interfaceTypeApiName: actionTypeParameter.interfaceTypeApiName,
            },
          ),
        ]);
      case "string":
      case "boolean":
      case "attachment":
      case "date":
      case "decimal":
      case "double":
      case "integer":
      case "long":
      case "timestamp":
      case "struct":
      case "mediaReference":
      case "objectType":
      case "marking":
      case "geohash":
      case "geoshape":
      case "scenarioReference":
      case "timeSeriesReference":
      case "geotimeSeriesReference":
        return Result.ok({});

      case "vector":
        return Result.err([
          new GeneratorError(
            "Unable to load action because it takes an unsupported parameter. Specify only the actions you want to load with the --actionTypes argument.",
            {
              actionApiName,
              actionParameterType: JSON.stringify(actionTypeParameter),
            },
          ),
        ]);
      default:
        const _: never = actionTypeParameter;
        return Result.err([
          new GeneratorError(
            "Unable to load action because it takes an unsupported parameter. Specify only the actions you want to load with the --actionTypes argument.",
            {
              actionApiName,
              actionParameterType: JSON.stringify(actionTypeParameter),
            },
          ),
        ]);
    }
  }
}

function validateActionReturnType(
  actionType: ActionTypeV2,
): Result<{}, GeneratorError[]> {
  if (
    actionType.returnType == null
    || wireActionReturnTypeToActionDataTypeDefinition(actionType.returnType)
      != null
  ) {
    return Result.ok({});
  }
  return Result.err([
    new GeneratorError(
      "Unable to load action because it returns an unsupported type. Specify only the actions you want to load with the --actionTypes argument.",
      {
        actionApiName: actionType.apiName,
        actionReturnType: JSON.stringify(actionType.returnType),
      },
    ),
  ]);
}

function hasObjectType(z: PackageInfo, fromFull: ObjectTypeFullMetadata) {
  for (const q of z.values()) {
    const { objectTypes } = q.sdk.inputs.dataScope.ontologyV2;
    if (objectTypes.includes(fromFull.objectType.rid)) {
      return true;
    }
  }
  return false;
}

function hasInterfaceType(z: PackageInfo, fromFull: InterfaceType) {
  for (const q of z.values()) {
    const { interfaceTypes } = q.sdk.inputs.dataScope.ontologyV2;
    if (interfaceTypes.includes(fromFull.rid)) {
      return true;
    }
  }
  return false;
}

function isPermissionOrNotFoundError(
  error: unknown,
): error is PalantirApiError {
  if (!(error instanceof PalantirApiError)) {
    return false;
  }
  return (
    error.statusCode === 403
    || error.statusCode === 404
    || error.errorCode === "PERMISSION_DENIED"
    || error.errorCode === "NOT_FOUND"
  );
}

function createLoadMetadataPermissionError(
  error: PalantirApiError,
  interfaceTypeApiNames: string[],
): GeneratorError {
  const safeParams: Record<string, unknown> = {};
  if (error.statusCode !== undefined) {
    safeParams.statusCode = error.statusCode;
  }
  if (error.errorCode !== undefined) {
    safeParams.errorCode = error.errorCode;
  }
  if (error.errorName !== undefined) {
    safeParams.errorName = error.errorName;
  }
  if (error.errorInstanceId !== undefined) {
    safeParams.errorInstanceId = error.errorInstanceId;
  }

  const unsafeParams: Record<string, unknown> = {
    interfaceTypeApiNames,
    errorMessage: error.message,
  };
  if (error.errorDescription !== undefined) {
    unsafeParams.errorDescription = error.errorDescription;
  }
  if (error.parameters !== undefined) {
    unsafeParams.errorParameters = error.parameters;
  }

  return new GeneratorError(
    "Unable to load ontology metadata. A requested entity or an extended parent interface may be missing from the application data scope or inaccessible with the current token.",
    unsafeParams,
    Object.keys(safeParams).length > 0 ? safeParams : undefined,
  );
}
