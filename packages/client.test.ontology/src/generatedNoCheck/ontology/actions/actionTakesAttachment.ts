import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace actionTakesAttachment {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    attachment: {
      description: undefined;
      displayName: 'Attachment';
      multiplicity: false;
      nullable: false;
      type: 'attachment';
    };
  };

  /**
   * An action which takes an attachment
   */
  export interface Params {
    readonly attachment: ActionParam.PrimitiveType<'attachment'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * An action which takes an attachment
     */
    applyAction<OP extends ApplyActionOptions>(
      args: actionTakesAttachment.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<actionTakesAttachment.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * An action which takes an attachment
 * @param {ActionParam.PrimitiveType<"attachment">} attachment
 */
export interface actionTakesAttachment extends ActionDefinition<actionTakesAttachment.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'actionTakesAttachment';
    description: 'An action which takes an attachment';
    modifiedEntities: {};
    parameters: actionTakesAttachment.ParamsDefinition;
    rid: 'ri.ontology.main.action-type.9f84017d-cf17-4fa8-84c3-8e01e5d594f3';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'actionTakesAttachment';

    signatures: actionTakesAttachment.Signatures;
  };
  apiName: 'actionTakesAttachment';
  type: 'action';
  unsanitizedApiName: 'actionTakesAttachment';
  osdkMetadata: typeof $osdkMetadata;
}

export const actionTakesAttachment: actionTakesAttachment = {
  apiName: 'actionTakesAttachment',
  type: 'action',
  unsanitizedApiName: 'actionTakesAttachment',
  osdkMetadata: $osdkMetadata,
};
