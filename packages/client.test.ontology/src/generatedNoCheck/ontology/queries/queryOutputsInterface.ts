import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { FooInterface } from '../interfaces/FooInterface.js';

export namespace queryOutputsInterface {
  export interface Signature {
    (query: queryOutputsInterface.Parameters): Promise<queryOutputsInterface.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly idToLook: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = QueryResult.ObjectSetType<FooInterface>;
}

export interface queryOutputsInterface
  extends QueryDefinition<queryOutputsInterface.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryOutputsInterface';
    displayName: 'description of the query that outputs interface type';
    rid: 'ri.function-registry.main.function.4db06290-7bb9-43fd-a22d-60sdf7ecc1849';
    type: 'query';
    version: '0.14.0';
    isFixedVersion: false;
    parameters: {
      /**
       * (no ontology metadata)
       */
      idToLook: {
        nullable: false;
        type: 'string';
      };
    };
    output: {
      nullable: false;
      objectSet: 'FooInterface';
      type: 'interfaceObjectSet';
    };
    signature: queryOutputsInterface.Signature;
  };
  apiName: 'queryOutputsInterface';
  type: 'query';
  version: '0.14.0';
  osdkMetadata: typeof $osdkMetadata;
}

export const queryOutputsInterface: queryOutputsInterface = {
  apiName: 'queryOutputsInterface',
  type: 'query',
  version: '0.14.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
