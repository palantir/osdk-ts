import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace queryTypeReturnsArray {
  export interface Signature {
    (query: queryTypeReturnsArray.Parameters): Promise<queryTypeReturnsArray.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly people: ReadonlyArray<QueryParam.PrimitiveType<'string'>>;
  }

  export type ReturnType = Array<QueryResult.PrimitiveType<'string'>>;
}

export interface queryTypeReturnsArray
  extends QueryDefinition<queryTypeReturnsArray.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryTypeReturnsArray';
    rid: 'ri.function-registry.main.function.c3e58d52-8430-44ee-9f0b-3785d9a9bdda';
    type: 'query';
    version: '0.1.1';
    isFixedVersion: false;
    parameters: {
      /**
       * (no ontology metadata)
       */
      people: {
        array: {
          type: 'string';
          nullable: false;
        };
        nullable: false;
        type: 'array';
      };
    };
    output: {
      array: {
        type: 'string';
        nullable: false;
      };
      nullable: false;
      type: 'array';
    };
    signature: queryTypeReturnsArray.Signature;
  };
  apiName: 'queryTypeReturnsArray';
  type: 'query';
  version: '0.1.1';
  osdkMetadata: typeof $osdkMetadata;
}

export const queryTypeReturnsArray: queryTypeReturnsArray = {
  apiName: 'queryTypeReturnsArray',
  type: 'query',
  version: '0.1.1',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
