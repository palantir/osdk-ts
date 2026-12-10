import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { BarInterface } from './BarInterface.js';
import type {
  InterfaceDefinition as $InterfaceDefinition,
  InterfaceMetadata as $InterfaceMetadata,
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/api';

export interface OsdkObjectLinks$FooInterface {
  toBar: BarInterface.ObjectSet;
}

export namespace FooInterface {
  export type PropertyKeys = 'fooArray' | 'fooIdp' | 'fooSpt';

  export interface Props {
    /**
     *   display name: 'Foo Array',
     *
     *   description: An array-valued Foo property
     */
    readonly fooArray: $PropType['string'][] | undefined;
    /**
     *   display name: 'Foo IDP',
     *
     *   description: A Foo IDP
     */
    readonly fooIdp: $PropType['string'] | undefined;
    /**
     *   display name: 'Foo',
     *
     *   description: A foo
     */
    readonly fooSpt: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<FooInterface, FooInterface.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FooInterface.Props = keyof FooInterface.Props,
  > = $Osdk.Instance<FooInterface, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FooInterface.Props = keyof FooInterface.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface FooInterface extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'FooInterface';
  __DefinitionMetadata?: {
    objectSet: FooInterface.ObjectSet;
    props: FooInterface.Props;
    linksType: OsdkObjectLinks$FooInterface;
    strictProps: FooInterface.StrictProps;
    apiName: 'FooInterface';
    description: 'Interface for Foo';
    displayName: 'Foo Interface';
    implementedBy: ['Employee', 'Person'];
    implements: [];
    links: {
      toBar: $InterfaceMetadata.Link<BarInterface, true>;
    };
    properties: {
      /**
       *   display name: 'Foo Array',
       *
       *   description: An array-valued Foo property
       */
      fooArray: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       *   display name: 'Foo IDP',
       *
       *   description: A Foo IDP
       */
      fooIdp: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Foo',
       *
       *   description: A foo
       */
      fooSpt: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.interface.main.interface.1';
    type: 'interface';
  };
}

export const FooInterface = {
  type: 'interface',
  apiName: 'FooInterface',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.main.interface.1',
  },
} satisfies FooInterface & { internalDoNotUseMetadata: { rid: string } } as FooInterface;
