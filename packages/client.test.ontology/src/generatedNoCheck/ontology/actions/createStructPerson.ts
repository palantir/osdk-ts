import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createStructPerson {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    address: {
      description: undefined;
      displayName: 'Address';
      multiplicity: false;
      nullable: true;
      type: ActionMetadata.DataType.Struct<{
        city: { type: 'string'; nullable: false };
        state: { type: 'string'; nullable: false };
        zipcode: { type: 'integer'; nullable: true };
      }>;
    };
    name: {
      description: undefined;
      displayName: 'Name';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Create a struct
   */
  export interface Params {
    readonly address?: ActionParam.StructType<{
      city: { type: 'string'; nullable: false };
      state: { type: 'string'; nullable: false };
      zipcode: { type: 'integer'; nullable: true };
    }> | null;

    readonly name: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a struct
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createStructPerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createStructPerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a struct
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.StructType<{"city":{"type":"string","nullable":false},"state":{"type":"string","nullable":false},"zipcode":{"type":"integer","nullable":true}}>} [address]
 * @param {ActionParam.PrimitiveType<"string">} name
 */
export interface createStructPerson extends ActionDefinition<createStructPerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createStructPerson';
    description: 'Create a struct';
    modifiedEntities: {};
    parameters: createStructPerson.ParamsDefinition;
    rid: 'ri.ontology.main.action-type.9f24017d-cf17-4fa8-84c3-8e01e5d594f2';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'createStructPerson';

    signatures: createStructPerson.Signatures;
  };
  apiName: 'createStructPerson';
  type: 'action';
  unsanitizedApiName: 'createStructPerson';
  osdkMetadata: typeof $osdkMetadata;
}

export const createStructPerson: createStructPerson = {
  apiName: 'createStructPerson',
  type: 'action',
  unsanitizedApiName: 'createStructPerson',
  osdkMetadata: $osdkMetadata,
};
