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

export namespace objectTypeWithAllPropertyTypes {
  export type PropertyKeys =
    | 'attachment'
    | 'attachment2'
    | 'attachmentArray'
    | 'boolean'
    | 'booleanArray'
    | 'byte'
    | 'byteArray'
    | 'cipherText'
    | 'date'
    | 'dateArray'
    | 'dateTime'
    | 'dateTimeArray'
    | 'decimal'
    | 'decimalArray'
    | 'double'
    | 'doubleArray'
    | 'float'
    | 'floatArray'
    | 'geoPoint'
    | 'geoPointArray'
    | 'geoShape'
    | 'geoShapeArray'
    | 'id'
    | 'integer'
    | 'integerArray'
    | 'long'
    | 'longArray'
    | 'mediaReference'
    | 'short'
    | 'shortArray'
    | 'string'
    | 'stringArray'
    | 'vector';

  export interface Links {
    readonly linkedObjectType: $SingleLinkAccessor<objectTypeWithAllPropertyTypes>;
  }

  export interface Props {
    /**
     * (no ontology metadata)
     */
    readonly attachment: $PropType['attachment'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly attachment2: $PropType['attachment'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly attachmentArray: $PropType['attachment'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly boolean: $PropType['boolean'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly booleanArray: $PropType['boolean'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly byte: $PropType['byte'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly byteArray: $PropType['byte'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly cipherText: $PropType['cipherText'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly date: $PropType['datetime'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly dateArray: $PropType['datetime'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly dateTime: $PropType['timestamp'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly dateTimeArray: $PropType['timestamp'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly decimal: $PropType['decimal'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly decimalArray: $PropType['decimal'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly double: $PropType['double'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly doubleArray: $PropType['double'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly float: $PropType['float'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly floatArray: $PropType['float'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly geoPoint: $PropType['geopoint'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly geoPointArray: $PropType['geopoint'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly geoShape: $PropType['geoshape'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly geoShapeArray: $PropType['geoshape'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly id: $PropType['integer'];
    /**
     * (no ontology metadata)
     */
    readonly integer: $PropType['integer'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly integerArray: $PropType['integer'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly long: $PropType['long'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly longArray: $PropType['long'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly mediaReference: $PropType['mediaReference'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly short: $PropType['short'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly shortArray: $PropType['short'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly string: $PropType['string'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly stringArray: $PropType['string'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly vector: $PropType['vector'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<
    objectTypeWithAllPropertyTypes,
    objectTypeWithAllPropertyTypes.ObjectSet
  > {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof objectTypeWithAllPropertyTypes.Props = keyof objectTypeWithAllPropertyTypes.Props,
  > = $Osdk.Instance<objectTypeWithAllPropertyTypes, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof objectTypeWithAllPropertyTypes.Props = keyof objectTypeWithAllPropertyTypes.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface objectTypeWithAllPropertyTypes extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'objectTypeWithAllPropertyTypes';
  primaryKeyApiName: 'id';
  primaryKeyType: 'integer';
  __DefinitionMetadata?: {
    objectSet: objectTypeWithAllPropertyTypes.ObjectSet;
    props: objectTypeWithAllPropertyTypes.Props;
    linksType: objectTypeWithAllPropertyTypes.Links;
    strictProps: objectTypeWithAllPropertyTypes.StrictProps;
    requiredProps: 'id';
    apiName: 'objectTypeWithAllPropertyTypes';
    description: 'An object type with all property types';
    displayName: 'objectTypeWithAllPropertyType';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'person';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      linkedObjectType: $ObjectMetadata.Link<objectTypeWithAllPropertyTypes, false>;
    };
    pluralDisplayName: 'objectTypeWithAllPropertyTypes';
    primaryKeyApiName: 'id';
    primaryKeyType: 'integer';
    properties: {
      /**
       * (no ontology metadata)
       */
      attachment: $PropertyDef<'attachment', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      attachment2: $PropertyDef<'attachment', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      attachmentArray: $PropertyDef<'attachment', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      boolean: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      booleanArray: $PropertyDef<'boolean', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      byte: $PropertyDef<'byte', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      byteArray: $PropertyDef<'byte', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      cipherText: $PropertyDef<'cipherText', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      date: $PropertyDef<'datetime', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      dateArray: $PropertyDef<'datetime', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      dateTime: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      dateTimeArray: $PropertyDef<'timestamp', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      decimal: $PropertyDef<'decimal', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      decimalArray: $PropertyDef<'decimal', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      double: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      doubleArray: $PropertyDef<'double', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      float: $PropertyDef<'float', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      floatArray: $PropertyDef<'float', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      geoPoint: $PropertyDef<'geopoint', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      geoPointArray: $PropertyDef<'geopoint', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      geoShape: $PropertyDef<'geoshape', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      geoShapeArray: $PropertyDef<'geoshape', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      id: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      integer: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      integerArray: $PropertyDef<'integer', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      long: $PropertyDef<'long', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      longArray: $PropertyDef<'long', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      mediaReference: $PropertyDef<'mediaReference', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      short: $PropertyDef<'short', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      shortArray: $PropertyDef<'short', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      string: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      stringArray: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      vector: $PropertyDef<'vector', 'nullable', 'single'>;
    };
    rid: 'ri.ontology.main.object-type.401ac022-89eb-4591-8b7e-0a912b9efb44';
    status: 'ACTIVE';
    titleProperty: 'string';
    type: 'object';
    visibility: undefined;
  };
}

export const objectTypeWithAllPropertyTypes = {
  type: 'object',
  apiName: 'objectTypeWithAllPropertyTypes',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'id',
  primaryKeyType: 'integer',
  internalDoNotUseMetadata: {
    rid: 'ri.ontology.main.object-type.401ac022-89eb-4591-8b7e-0a912b9efb44',
  },
} satisfies objectTypeWithAllPropertyTypes & {
  internalDoNotUseMetadata: { rid: string };
} as objectTypeWithAllPropertyTypes;
