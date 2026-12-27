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

export type OsdkObjectLinks$StructImplementationInterface = {};

export namespace StructImplementationInterface {
  export type PropertyKeys = 'sLocal' | 'sStructField';

  export interface Props {
    /**
     *   display name: 's Local'
     */
    readonly sLocal: $PropType['string'] | undefined;
    /**
     *   display name: 's Struct Field'
     */
    readonly sStructField: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<
    StructImplementationInterface,
    StructImplementationInterface.ObjectSet
  > {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof StructImplementationInterface.Props = keyof StructImplementationInterface.Props,
  > = $Osdk.Instance<StructImplementationInterface, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof StructImplementationInterface.Props = keyof StructImplementationInterface.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface StructImplementationInterface extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'StructImplementationInterface';
  __DefinitionMetadata?: {
    objectSet: StructImplementationInterface.ObjectSet;
    props: StructImplementationInterface.Props;
    linksType: OsdkObjectLinks$StructImplementationInterface;
    strictProps: StructImplementationInterface.StrictProps;
    apiName: 'StructImplementationInterface';
    description: 'Interface implemented through local and struct field properties';
    displayName: 'Struct Implementation Interface';
    implementedBy: ['ComplexImplementationObject'];
    implements: [];
    links: {};
    properties: {
      /**
       *   display name: 's Local'
       */
      sLocal: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 's Struct Field'
       */
      sStructField: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.interface.main.interface.struct-implementation';
    type: 'interface';
  };
}

export const StructImplementationInterface = {
  type: 'interface',
  apiName: 'StructImplementationInterface',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.main.interface.struct-implementation',
  },
} satisfies StructImplementationInterface & {
  internalDoNotUseMetadata: { rid: string };
} as StructImplementationInterface;
