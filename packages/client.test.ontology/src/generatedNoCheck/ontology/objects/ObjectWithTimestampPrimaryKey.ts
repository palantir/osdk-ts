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

export namespace ObjectWithTimestampPrimaryKey {
  export type PropertyKeys = 'timestamp' | 'value';

  export type Links = {};

  export interface Props {
    /**
     * (no ontology metadata)
     */
    readonly timestamp: $PropType['timestamp'];
    /**
     * (no ontology metadata)
     */
    readonly value: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<
    ObjectWithTimestampPrimaryKey,
    ObjectWithTimestampPrimaryKey.ObjectSet
  > {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ObjectWithTimestampPrimaryKey.Props = keyof ObjectWithTimestampPrimaryKey.Props,
  > = $Osdk.Instance<ObjectWithTimestampPrimaryKey, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ObjectWithTimestampPrimaryKey.Props = keyof ObjectWithTimestampPrimaryKey.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ObjectWithTimestampPrimaryKey extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ObjectWithTimestampPrimaryKey';
  primaryKeyApiName: 'timestamp';
  primaryKeyType: 'timestamp';
  __DefinitionMetadata?: {
    objectSet: ObjectWithTimestampPrimaryKey.ObjectSet;
    props: ObjectWithTimestampPrimaryKey.Props;
    linksType: ObjectWithTimestampPrimaryKey.Links;
    strictProps: ObjectWithTimestampPrimaryKey.StrictProps;
    requiredProps: 'timestamp';
    apiName: 'ObjectWithTimestampPrimaryKey';
    description: 'Object Type With Timestamp Primary Key';
    displayName: 'ObjectWithTimestampPrimaryKey';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'person';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: 'ObjectWithTimestampPrimaryKeys';
    primaryKeyApiName: 'timestamp';
    primaryKeyType: 'timestamp';
    properties: {
      /**
       * (no ontology metadata)
       */
      timestamp: $PropertyDef<'timestamp', 'non-nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      value: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ontology.main.object-type.32bb9402-9cab-4705-81bb-edb65a4a6806';
    status: 'ACTIVE';
    titleProperty: 'value';
    type: 'object';
    visibility: undefined;
  };
}

export const ObjectWithTimestampPrimaryKey = {
  type: 'object',
  apiName: 'ObjectWithTimestampPrimaryKey',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'timestamp',
  primaryKeyType: 'timestamp',
  internalDoNotUseMetadata: {
    rid: 'ri.ontology.main.object-type.32bb9402-9cab-4705-81bb-edb65a4a6806',
  },
} satisfies ObjectWithTimestampPrimaryKey & {
  internalDoNotUseMetadata: { rid: string };
} as ObjectWithTimestampPrimaryKey;
