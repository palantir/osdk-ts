import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { BarInterface } from '../interfaces/BarInterface.js';

export namespace deleteBarInterface {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    deletedInterface: {
      description: undefined;
      displayName: 'Deleted Interface';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Interface<BarInterface>;
    };
  };

  export interface Params {
    readonly deletedInterface: ActionParam.InterfaceType<BarInterface>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: deleteBarInterface.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteBarInterface.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * @param {ActionParam.InterfaceType<BarInterface>} deletedInterface
 */
export interface deleteBarInterface extends ActionDefinition<deleteBarInterface.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteBarInterface';
    displayName: 'Delete Bar Interface';
    modifiedEntities: {};
    parameters: deleteBarInterface.ParamsDefinition;
    rid: 'ri.actions.main.action-type.3828bab4-4ac7-4fdf-a780-6ccbc359d817';
    status: 'EXPERIMENTAL';
    type: 'action';
    unsanitizedApiName: 'delete-bar-interface';

    signatures: deleteBarInterface.Signatures;
  };
  apiName: 'deleteBarInterface';
  type: 'action';
  unsanitizedApiName: 'delete-bar-interface';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteBarInterface: deleteBarInterface = {
  apiName: 'deleteBarInterface',
  type: 'action',
  unsanitizedApiName: 'delete-bar-interface',
  osdkMetadata: $osdkMetadata,
};
