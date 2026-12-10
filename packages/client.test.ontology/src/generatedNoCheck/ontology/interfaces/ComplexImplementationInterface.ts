import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';

import type {
  InterfaceDefinition as $InterfaceDefinition,
  InterfaceMetadata as $InterfaceMetadata,
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/api';

export type OsdkObjectLinks$ComplexImplementationInterface = {};

export namespace ComplexImplementationInterface {
  export type PropertyKeys = 'iLocal' | 'iReduced' | 'iStruct' | 'iStructArray' | 'iStructField';

  export interface Props {
    /**
     *   display name: 'i Local'
     */
    readonly iLocal: $PropType['string'] | undefined;
    /**
     *   display name: 'i Reduced'
     */
    readonly iReduced: $PropType['integer'] | undefined;
    /**
     *   display name: 'i Struct'
     */
    readonly iStruct:
      | { theAlpha: $PropType['string'] | undefined; theBeta: $PropType['integer'] | undefined }
      | undefined;
    /**
     *   display name: 'i Struct Array'
     */
    readonly iStructArray:
      | { theAlpha: $PropType['string'] | undefined; theBeta: $PropType['integer'] | undefined }[]
      | undefined;
    /**
     *   display name: 'i Struct Field'
     */
    readonly iStructField: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet
    extends $ObjectSet<ComplexImplementationInterface, ComplexImplementationInterface.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ComplexImplementationInterface.Props = keyof ComplexImplementationInterface.Props,
  > = $Osdk.Instance<ComplexImplementationInterface, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ComplexImplementationInterface.Props = keyof ComplexImplementationInterface.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ComplexImplementationInterface extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'ComplexImplementationInterface';
  __DefinitionMetadata?: {
    objectSet: ComplexImplementationInterface.ObjectSet;
    props: ComplexImplementationInterface.Props;
    linksType: OsdkObjectLinks$ComplexImplementationInterface;
    strictProps: ComplexImplementationInterface.StrictProps;
    apiName: 'ComplexImplementationInterface';
    description: 'Interface with one property per implementation kind';
    displayName: 'Complex Implementation Interface';
    implementedBy: ['ComplexImplementationObject'];
    implements: [];
    links: {};
    properties: {
      /**
       *   display name: 'i Local'
       */
      iLocal: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'i Reduced'
       */
      iReduced: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   display name: 'i Struct'
       */
      iStruct: $PropertyDef<{ theAlpha: 'string'; theBeta: 'integer' }, 'nullable', 'single'>;
      /**
       *   display name: 'i Struct Array'
       */
      iStructArray: $PropertyDef<{ theAlpha: 'string'; theBeta: 'integer' }, 'nullable', 'array'>;
      /**
       *   display name: 'i Struct Field'
       */
      iStructField: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.interface.main.interface.complex-implementation';
    type: 'interface';
  };
}

export const ComplexImplementationInterface = {
  type: 'interface',
  apiName: 'ComplexImplementationInterface',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.main.interface.complex-implementation',
  },
} satisfies ComplexImplementationInterface & {
  internalDoNotUseMetadata: { rid: string };
} as ComplexImplementationInterface;
