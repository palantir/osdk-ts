import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace editTodo {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    completed: {
      description: undefined;
      displayName: undefined;
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    id: {
      description: undefined;
      displayName: undefined;
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    text: {
      description: undefined;
      displayName: undefined;
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Action editTodo
   */
  export interface Params {
    readonly completed?: ActionParam.PrimitiveType<'string'> | null;

    readonly id: ActionParam.PrimitiveType<'integer'>;

    readonly text?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Action editTodo
     */
    applyAction<OP extends ApplyActionOptions>(
      args: editTodo.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<editTodo.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Action editTodo
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [completed]
 * @param {ActionParam.PrimitiveType<"integer">} id
 * @param {ActionParam.PrimitiveType<"string">} [text]
 */
export interface editTodo extends ActionDefinition<editTodo.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'editTodo';
    description: 'Action editTodo';
    modifiedEntities: {};
    parameters: editTodo.ParamsDefinition;
    rid: 'ri.ontology.main.action-type.1fdde97c-323a-41a6-89af-a8cc5ccd6e44';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'editTodo';

    signatures: editTodo.Signatures;
  };
  apiName: 'editTodo';
  type: 'action';
  unsanitizedApiName: 'editTodo';
  osdkMetadata: typeof $osdkMetadata;
}

export const editTodo: editTodo = {
  apiName: 'editTodo',
  type: 'action',
  unsanitizedApiName: 'editTodo',
  osdkMetadata: $osdkMetadata,
};
