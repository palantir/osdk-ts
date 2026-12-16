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

export namespace BgaoNflPlayer {
  export type PropertyKeys = 'address' | 'addressArray' | 'gamesPlayed' | 'id' | 'name' | 'number' | 'wikiUrl';

  export type Links = {};

  export interface Props {
    /**
     * (no ontology metadata)
     */
    readonly address:
      | {
          addressLine1: $PropType['string'] | undefined;
          addressLine2: $PropType['string'] | undefined;
          city: $PropType['string'] | undefined;
          state: $PropType['string'] | undefined;
          zipCode: $PropType['integer'] | undefined;
        }
      | undefined;
    /**
     * (no ontology metadata)
     */
    readonly addressArray:
      | {
          addressLine1: $PropType['string'] | undefined;
          addressLine2: $PropType['string'] | undefined;
          city: $PropType['geoshape'] | undefined;
          location: $PropType['geopoint'] | undefined;
          zipCode: $PropType['integer'] | undefined;
        }[]
      | undefined;
    /**
     * (no ontology metadata)
     */
    readonly gamesPlayed: $PropType['integer'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly id: $PropType['string'];
    /**
     * (no ontology metadata)
     */
    readonly name: $PropType['string'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly number: $PropType['integer'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly wikiUrl: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<BgaoNflPlayer, BgaoNflPlayer.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BgaoNflPlayer.Props = keyof BgaoNflPlayer.Props,
  > = $Osdk.Instance<BgaoNflPlayer, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BgaoNflPlayer.Props = keyof BgaoNflPlayer.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface BgaoNflPlayer extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'BgaoNflPlayer';
  primaryKeyApiName: 'id';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: BgaoNflPlayer.ObjectSet;
    props: BgaoNflPlayer.Props;
    linksType: BgaoNflPlayer.Links;
    strictProps: BgaoNflPlayer.StrictProps;
    requiredProps: 'id';
    apiName: 'BgaoNflPlayer';
    description: undefined;
    displayName: 'id';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'box';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: 'BgaoNflPlayers';
    primaryKeyApiName: 'id';
    primaryKeyType: 'string';
    properties: {
      /**
       * (no ontology metadata)
       */
      address: $PropertyDef<
        { addressLine1: 'string'; addressLine2: 'string'; city: 'string'; state: 'string'; zipCode: 'integer' },
        'nullable',
        'single'
      >;
      /**
       * (no ontology metadata)
       */
      addressArray: $PropertyDef<
        { addressLine1: 'string'; addressLine2: 'string'; city: 'geoshape'; location: 'geopoint'; zipCode: 'integer' },
        'nullable',
        'array'
      >;
      /**
       * (no ontology metadata)
       */
      gamesPlayed: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      id: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      number: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      wikiUrl: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.nflplayer';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const BgaoNflPlayer = {
  type: 'object',
  apiName: 'BgaoNflPlayer',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'id',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.nflplayer',
  },
} satisfies BgaoNflPlayer & { internalDoNotUseMetadata: { rid: string } } as BgaoNflPlayer;
