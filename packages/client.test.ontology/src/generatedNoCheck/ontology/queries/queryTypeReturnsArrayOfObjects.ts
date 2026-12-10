import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Employee } from '../objects/Employee.js';

export namespace queryTypeReturnsArrayOfObjects {
  export interface Signature {
    (query: queryTypeReturnsArrayOfObjects.Parameters): Promise<queryTypeReturnsArrayOfObjects.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly people: ReadonlyArray<QueryParam.PrimitiveType<'string'>>;
  }

  export type ReturnType = Array<QueryResult.ObjectType<Employee>>;
}

export interface queryTypeReturnsArrayOfObjects
  extends QueryDefinition<queryTypeReturnsArrayOfObjects.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryTypeReturnsArrayOfObjects';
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
        type: 'object';
        object: 'Employee';
        nullable: false;
      };
      nullable: false;
      type: 'array';
    };
    signature: queryTypeReturnsArrayOfObjects.Signature;
  };
  apiName: 'queryTypeReturnsArrayOfObjects';
  type: 'query';
  version: '0.1.1';
  osdkMetadata: typeof $osdkMetadata;
}

export const queryTypeReturnsArrayOfObjects: queryTypeReturnsArrayOfObjects = {
  apiName: 'queryTypeReturnsArrayOfObjects',
  type: 'query',
  version: '0.1.1',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
