import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace queryReturnsMediaReference {
  export interface Signature {
    (): Promise<queryReturnsMediaReference.ReturnType>;
  }

  export type ReturnType = QueryResult.MediaType;
}

export interface queryReturnsMediaReference
  extends QueryDefinition<queryReturnsMediaReference.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryReturnsMediaReference';
    displayName: 'queryReturnsMediaReference';
    rid: 'ri.function-registry.main.function.c3e58d52-8430-44ee-9f0b-3785d9a9bdd3';
    type: 'query';
    version: '0.1.0';
    isFixedVersion: false;
    parameters: {};
    output: {
      nullable: false;
      type: 'mediaReference';
    };
    signature: queryReturnsMediaReference.Signature;
  };
  apiName: 'queryReturnsMediaReference';
  type: 'query';
  version: '0.1.0';
  osdkMetadata: typeof $osdkMetadata;
}

export const queryReturnsMediaReference: queryReturnsMediaReference = {
  apiName: 'queryReturnsMediaReference',
  type: 'query',
  version: '0.1.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
