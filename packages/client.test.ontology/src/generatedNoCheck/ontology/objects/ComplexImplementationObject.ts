import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/api';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/api';

export namespace ComplexImplementationObject {
  export type PropertyKeys = 'arrayValue' | 'id' | 'localValue' | 'multiStruct' | 'multiStructArray' | 'nestedStruct';

  export type Links = {};

  export interface Props {
    /**
     * (no ontology metadata)
     */
    readonly arrayValue: $PropType['integer'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly id: $PropType['string'];
    /**
     * (no ontology metadata)
     */
    readonly localValue: $PropType['string'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly multiStruct:
      | {
          alpha: $PropType['string'] | undefined;
          beta: $PropType['integer'] | undefined;
          gamma: $PropType['string'] | undefined;
        }
      | undefined;
    /**
     * (no ontology metadata)
     */
    readonly multiStructArray:
      | {
          alpha: $PropType['string'] | undefined;
          beta: $PropType['integer'] | undefined;
          gamma: $PropType['string'] | undefined;
        }[]
      | undefined;
    /**
     * (no ontology metadata)
     */
    readonly nestedStruct:
      | { count: $PropType['integer'] | undefined; label: $PropType['string'] | undefined }
      | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ComplexImplementationObject, ComplexImplementationObject.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ComplexImplementationObject.Props = keyof ComplexImplementationObject.Props,
  > = $Osdk.Instance<ComplexImplementationObject, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ComplexImplementationObject.Props = keyof ComplexImplementationObject.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ComplexImplementationObject extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ComplexImplementationObject';
  primaryKeyApiName: 'id';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ComplexImplementationObject.ObjectSet;
    props: ComplexImplementationObject.Props;
    linksType: ComplexImplementationObject.Links;
    strictProps: ComplexImplementationObject.StrictProps;
    requiredProps: 'id';
    apiName: 'ComplexImplementationObject';
    description: 'Backs ComplexImplementationInterface with one property per impl kind';
    displayName: 'Complex Implementation Object';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'cube';
    };
    implements: ['ComplexImplementationInterface', 'StructImplementationInterface'];
    interfaceImplementations: {
      ComplexImplementationInterface: {
        iLocal: {
          type: 'localProperty';
          propertyApiName: 'localValue';
        };
        iStructField: {
          type: 'structField';
          propertyApiName: 'nestedStruct';
          structFieldApiName: 'label';
        };
        iStruct: {
          type: 'struct';
          mapping: {
            theAlpha: {
              type: 'structFieldOfProperty';
              propertyApiName: 'multiStruct';
              structFieldApiName: 'alpha';
            };
            theBeta: {
              type: 'structFieldOfProperty';
              propertyApiName: 'multiStruct';
              structFieldApiName: 'beta';
            };
          };
        };
        iStructArray: {
          type: 'struct';
          mapping: {
            theAlpha: {
              type: 'structFieldOfProperty';
              propertyApiName: 'multiStructArray';
              structFieldApiName: 'alpha';
            };
            theBeta: {
              type: 'structFieldOfProperty';
              propertyApiName: 'multiStructArray';
              structFieldApiName: 'beta';
            };
          };
        };
        iReduced: {
          type: 'reduced';
          implementation: {
            type: 'localProperty';
            propertyApiName: 'arrayValue';
          };
        };
      };
      StructImplementationInterface: {
        sLocal: {
          type: 'localProperty';
          propertyApiName: 'localValue';
        };
        sStructField: {
          type: 'structField';
          propertyApiName: 'nestedStruct';
          structFieldApiName: 'label';
        };
      };
    };
    interfaceMap: {
      ComplexImplementationInterface: {
        iLocal: 'localValue';
      };
      StructImplementationInterface: {
        sLocal: 'localValue';
      };
    };
    inverseInterfaceMap: {
      ComplexImplementationInterface: {
        localValue: 'iLocal';
      };
      StructImplementationInterface: {
        localValue: 'sLocal';
      };
    };
    links: {};
    pluralDisplayName: 'Complex Implementation Objects';
    primaryKeyApiName: 'id';
    primaryKeyType: 'string';
    properties: {
      /**
       * (no ontology metadata)
       */
      arrayValue: $PropertyDef<'integer', 'nullable', 'array', undefined, true>;
      /**
       * (no ontology metadata)
       */
      id: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      localValue: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      multiStruct: $PropertyDef<{ alpha: 'string'; beta: 'integer'; gamma: 'string' }, 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      multiStructArray: $PropertyDef<{ alpha: 'string'; beta: 'integer'; gamma: 'string' }, 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      nestedStruct: $PropertyDef<{ label: 'string'; count: 'integer' }, 'nullable', 'single'>;
    };
    rid: 'ri.ontology.main.object-type.complex-implementation-object';
    status: 'ACTIVE';
    titleProperty: 'id';
    type: 'object';
    visibility: 'NORMAL';
  };
}

export const ComplexImplementationObject = {
  type: 'object',
  apiName: 'ComplexImplementationObject',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'id',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ontology.main.object-type.complex-implementation-object',
  },
} satisfies ComplexImplementationObject & { internalDoNotUseMetadata: { rid: string } } as ComplexImplementationObject;
