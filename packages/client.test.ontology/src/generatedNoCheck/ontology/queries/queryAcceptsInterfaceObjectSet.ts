import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { FooInterface } from '../interfaces/FooInterface.js';

export namespace queryAcceptsInterfaceObjectSet {
  export interface Signature {
    (query: queryAcceptsInterfaceObjectSet.Parameters): Promise<queryAcceptsInterfaceObjectSet.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly interfaceObjectSet: QueryParam.ObjectSetType<FooInterface>;
  }

  export type ReturnType = QueryResult.PrimitiveType<'string'>;
}

export interface queryAcceptsInterfaceObjectSet
  extends QueryDefinition<queryAcceptsInterfaceObjectSet.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryAcceptsInterfaceObjectSet';
    displayName: 'description of the query that takes interface type object sets';
    rid: 'ri.function-registry.main.function.4db06290-aab9-43fd-a22d-608b7ecc1849';
    type: 'query';
    version: '0.14.0';
    isFixedVersion: false;
    parameters: {
      /**
       * (no ontology metadata)
       */
      interfaceObjectSet: {
        nullable: false;
        objectSet: 'FooInterface';
        type: 'interfaceObjectSet';
      };
    };
    output: {
      nullable: false;
      type: 'string';
    };
    signature: queryAcceptsInterfaceObjectSet.Signature;
  };
  apiName: 'queryAcceptsInterfaceObjectSet';
  type: 'query';
  version: '0.14.0';
  osdkMetadata: typeof $osdkMetadata;
}

export const queryAcceptsInterfaceObjectSet: queryAcceptsInterfaceObjectSet = {
  apiName: 'queryAcceptsInterfaceObjectSet',
  type: 'query',
  version: '0.14.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
