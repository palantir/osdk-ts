import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace addGeoshape {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    geohashParam: {
      description: undefined;
      displayName: 'Geohash Param';
      multiplicity: false;
      nullable: false;
      type: 'geohash';
    };
    geoshapeParam: {
      description: undefined;
      displayName: 'Geoshape Param';
      multiplicity: false;
      nullable: false;
      type: 'geoshape';
    };
  };

  export interface Params {
    readonly geohashParam: ActionParam.PrimitiveType<'geohash'>;

    readonly geoshapeParam: ActionParam.PrimitiveType<'geoshape'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: addGeoshape.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<addGeoshape.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * @param {ActionParam.PrimitiveType<"geohash">} geohashParam
 * @param {ActionParam.PrimitiveType<"geoshape">} geoshapeParam
 */
export interface addGeoshape extends ActionDefinition<addGeoshape.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'addGeoshape';
    displayName: 'Add Geoshape';
    modifiedEntities: {};
    parameters: addGeoshape.ParamsDefinition;
    rid: 'ri.actions.main.action-type.5828bab4-49c7-4fdf-a780-6ccbc359d817';
    status: 'EXPERIMENTAL';
    type: 'action';
    unsanitizedApiName: 'addGeoshape';

    signatures: addGeoshape.Signatures;
  };
  apiName: 'addGeoshape';
  type: 'action';
  unsanitizedApiName: 'addGeoshape';
  osdkMetadata: typeof $osdkMetadata;
}

export const addGeoshape: addGeoshape = {
  apiName: 'addGeoshape',
  type: 'action',
  unsanitizedApiName: 'addGeoshape',
  osdkMetadata: $osdkMetadata,
};
