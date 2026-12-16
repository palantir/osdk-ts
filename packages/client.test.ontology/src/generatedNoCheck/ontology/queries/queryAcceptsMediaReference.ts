import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace queryAcceptsMediaReference {
  export interface Signature {
    (query: queryAcceptsMediaReference.Parameters): Promise<queryAcceptsMediaReference.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly media: QueryParam.PrimitiveType<'mediaReference'>;
  }

  export type ReturnType = QueryResult.MediaType;
}

export interface queryAcceptsMediaReference
  extends QueryDefinition<queryAcceptsMediaReference.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryAcceptsMediaReference';
    displayName: 'queryAcceptsMediaReference';
    rid: 'ri.function-registry.main.function.c3e58d52-8430-44ee-9f0b-3785d9a9bdd4';
    type: 'query';
    version: '0.1.0';
    isFixedVersion: false;
    parameters: {
      /**
       * (no ontology metadata)
       */
      media: {
        nullable: false;
        type: 'mediaReference';
      };
    };
    output: {
      nullable: false;
      type: 'mediaReference';
    };
    signature: queryAcceptsMediaReference.Signature;
  };
  apiName: 'queryAcceptsMediaReference';
  type: 'query';
  version: '0.1.0';
  osdkMetadata: typeof $osdkMetadata;
}

export const queryAcceptsMediaReference: queryAcceptsMediaReference = {
  apiName: 'queryAcceptsMediaReference',
  type: 'query',
  version: '0.1.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
