import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { FooInterface } from '../interfaces/FooInterface.js';

export namespace queryAcceptsInterface {
  export interface Signature {
    /**
     * description of the query that takes interface types
     */
    (query: queryAcceptsInterface.Parameters): Promise<queryAcceptsInterface.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly interfaceObject: QueryParam.InterfaceType<FooInterface>;
  }

  export type ReturnType = QueryResult.InterfaceType<FooInterface>;
}

/**
 * description of the query that takes interface types
 */
export interface queryAcceptsInterface
  extends QueryDefinition<queryAcceptsInterface.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryAcceptsInterface';
    description: 'description of the query that takes interface types';
    displayName: 'QueryAcceptsObject';
    rid: 'ri.function-registry.main.function.9b35870a-63c7-4d48-8f06-9617c0805968';
    type: 'query';
    version: '0.11.0';
    isFixedVersion: false;
    parameters: {
      /**
       * (no ontology metadata)
       */
      interfaceObject: {
        interface: 'FooInterface';
        nullable: false;
        type: 'interface';
      };
    };
    output: {
      interface: 'FooInterface';
      nullable: false;
      type: 'interface';
    };
    signature: queryAcceptsInterface.Signature;
  };
  apiName: 'queryAcceptsInterface';
  type: 'query';
  version: '0.11.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * description of the query that takes interface types
 */
export const queryAcceptsInterface: queryAcceptsInterface = {
  apiName: 'queryAcceptsInterface',
  type: 'query',
  version: '0.11.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
