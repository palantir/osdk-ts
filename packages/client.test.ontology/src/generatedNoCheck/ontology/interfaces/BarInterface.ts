import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { FooInterface } from './FooInterface.js';
import type {
  InterfaceDefinition as $InterfaceDefinition,
  InterfaceMetadata as $InterfaceMetadata,
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/api';

export interface OsdkObjectLinks$BarInterface {
  toFoo: FooInterface.ObjectSet;
}

export namespace BarInterface {
  export type PropertyKeys = never;

  export interface Props {}
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<BarInterface, BarInterface.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BarInterface.Props = keyof BarInterface.Props,
  > = $Osdk.Instance<BarInterface, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BarInterface.Props = keyof BarInterface.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface BarInterface extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'BarInterface';
  __DefinitionMetadata?: {
    objectSet: BarInterface.ObjectSet;
    props: BarInterface.Props;
    linksType: OsdkObjectLinks$BarInterface;
    strictProps: BarInterface.StrictProps;
    apiName: 'BarInterface';
    description: 'Interface for Bar';
    displayName: 'Bar Interface';
    implementedBy: [];
    implements: [];
    links: {
      toFoo: $InterfaceMetadata.Link<FooInterface, true>;
    };
    properties: {};
    rid: 'ri.interface.main.interface.2';
    type: 'interface';
  };
}

export const BarInterface = {
  type: 'interface',
  apiName: 'BarInterface',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.main.interface.2',
  },
} satisfies BarInterface & { internalDoNotUseMetadata: { rid: string } } as BarInterface;
