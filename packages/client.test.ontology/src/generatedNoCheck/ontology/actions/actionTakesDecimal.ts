import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace actionTakesDecimal {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    amount: {
      description: undefined;
      displayName: 'Amount';
      multiplicity: false;
      nullable: false;
      type: 'decimal';
    };
    amounts: {
      description: undefined;
      displayName: 'Amounts';
      multiplicity: true;
      nullable: false;
      type: 'decimal';
    };
    optionalAmount: {
      description: undefined;
      displayName: 'Optional Amount';
      multiplicity: false;
      nullable: true;
      type: 'decimal';
    };
  };

  export interface Params {
    readonly amount: ActionParam.PrimitiveType<'decimal'>;

    readonly amounts: ReadonlyArray<ActionParam.PrimitiveType<'decimal'>>;

    readonly optionalAmount?: ActionParam.PrimitiveType<'decimal'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: actionTakesDecimal.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<actionTakesDecimal.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * @param {ActionParam.PrimitiveType<"decimal">} amount
 * @param {ActionParam.PrimitiveType<"decimal">} amounts
 * @param {ActionParam.PrimitiveType<"decimal">} [optionalAmount]
 */
export interface actionTakesDecimal extends ActionDefinition<actionTakesDecimal.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'actionTakesDecimal';
    modifiedEntities: {};
    parameters: actionTakesDecimal.ParamsDefinition;
    rid: 'ri.ontology.main.action-type.9f84017d-cf17-4fa8-84c3-8e01e5d594f4';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'actionTakesDecimal';

    signatures: actionTakesDecimal.Signatures;
  };
  apiName: 'actionTakesDecimal';
  type: 'action';
  unsanitizedApiName: 'actionTakesDecimal';
  osdkMetadata: typeof $osdkMetadata;
}

export const actionTakesDecimal: actionTakesDecimal = {
  apiName: 'actionTakesDecimal',
  type: 'action',
  unsanitizedApiName: 'actionTakesDecimal',
  osdkMetadata: $osdkMetadata,
};
