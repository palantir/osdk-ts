import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/api';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Employee } from '../objects/Employee.js';

export namespace queryAcceptsObject {
  export interface Signature {
    /**
     * description of the query that takes object types
     */
    (query: queryAcceptsObject.Parameters): Promise<queryAcceptsObject.ReturnType>;
  }

  export interface Parameters {
    /**
     * (no ontology metadata)
     */
    readonly object: QueryParam.ObjectType<Employee>;
  }

  export type ReturnType = QueryResult.ObjectType<Employee>;
}

/**
 * description of the query that takes object types
 */
export interface queryAcceptsObject
  extends QueryDefinition<queryAcceptsObject.Signature>,
    VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'queryAcceptsObject';
    description: 'description of the query that takes object types';
    displayName: 'QueryAcceptsObject';
    rid: 'ri.function-registry.main.function.9b55870a-63c7-4d48-8f06-9627c0805968';
    type: 'query';
    version: '0.11.0';
    isFixedVersion: false;
    parameters: {
      /**
       * (no ontology metadata)
       */
      object: {
        nullable: false;
        object: 'Employee';
        type: 'object';
        __OsdkTargetType?: Employee;
      };
    };
    output: {
      nullable: false;
      object: 'Employee';
      type: 'object';
      __OsdkTargetType?: Employee;
    };
    signature: queryAcceptsObject.Signature;
  };
  apiName: 'queryAcceptsObject';
  type: 'query';
  version: '0.11.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * description of the query that takes object types
 */
export const queryAcceptsObject: queryAcceptsObject = {
  apiName: 'queryAcceptsObject',
  type: 'query',
  version: '0.11.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
