import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace actionTakesMedia {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    media_reference: {
      description: undefined;
      displayName: 'Media Reference';
      multiplicity: false;
      nullable: false;
      type: 'mediaReference';
    };
  };

  /**
   * An action which takes a mediaReference parameter
   */
  export interface Params {
    readonly media_reference: ActionParam.PrimitiveType<'mediaReference'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * An action which takes a mediaReference parameter
     */
    applyAction<OP extends ApplyActionOptions>(
      args: actionTakesMedia.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<actionTakesMedia.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * An action which takes a mediaReference parameter
 * @param {ActionParam.PrimitiveType<"mediaReference">} media_reference
 */
export interface actionTakesMedia extends ActionDefinition<actionTakesMedia.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'actionTakesMedia';
    description: 'An action which takes a mediaReference parameter';
    modifiedEntities: {};
    parameters: actionTakesMedia.ParamsDefinition;
    rid: 'ri.ontology.main.action-type.9f84017d-cf17-4fa8-84c3-8e01e5d594f3';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'actionTakesMedia';

    signatures: actionTakesMedia.Signatures;
  };
  apiName: 'actionTakesMedia';
  type: 'action';
  unsanitizedApiName: 'actionTakesMedia';
  osdkMetadata: typeof $osdkMetadata;
}

export const actionTakesMedia: actionTakesMedia = {
  apiName: 'actionTakesMedia',
  type: 'action',
  unsanitizedApiName: 'actionTakesMedia',
  osdkMetadata: $osdkMetadata,
};
