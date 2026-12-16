import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Employee } from '../objects/Employee.js';

export namespace actionTakesObjectSet {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    employees: {
      description: undefined;
      displayName: 'Employees';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.ObjectSet<Employee>;
    };
  };

  /**
   * An action which takes an Object Set
   */
  export interface Params {
    readonly employees: ActionParam.ObjectSetType<Employee>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * An action which takes an Object Set
     */
    applyAction<OP extends ApplyActionOptions>(
      args: actionTakesObjectSet.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<actionTakesObjectSet.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * An action which takes an Object Set
 * @param {ActionParam.ObjectSetType<Employee>} employees
 */
export interface actionTakesObjectSet extends ActionDefinition<actionTakesObjectSet.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'actionTakesObjectSet';
    description: 'An action which takes an Object Set';
    modifiedEntities: {};
    parameters: actionTakesObjectSet.ParamsDefinition;
    rid: 'ri.ontology.main.action-type.9f84017d-cf17-4fa8-84c3-8e01e5d594f2';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'actionTakesObjectSet';

    signatures: actionTakesObjectSet.Signatures;
  };
  apiName: 'actionTakesObjectSet';
  type: 'action';
  unsanitizedApiName: 'actionTakesObjectSet';
  osdkMetadata: typeof $osdkMetadata;
}

export const actionTakesObjectSet: actionTakesObjectSet = {
  apiName: 'actionTakesObjectSet',
  type: 'action',
  unsanitizedApiName: 'actionTakesObjectSet',
  osdkMetadata: $osdkMetadata,
};
