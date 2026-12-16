import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Employee } from './Employee.js';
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

export namespace Office {
  export type PropertyKeys = 'capacity' | 'entrance' | 'name' | 'occupiedArea' | 'officeId';

  export interface Links {
    readonly occupants: Employee.ObjectSet;
  }

  export interface Props {
    /**
     *   description: The capacity of the Office
     */
    readonly capacity: $PropType['integer'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly entrance: $PropType['geopoint'] | undefined;
    /**
     *   description: The Name of the Office
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   description: The occupied area of the Office
     */
    readonly occupiedArea: $PropType['geoshape'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly officeId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Office, Office.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Office.Props = keyof Office.Props,
  > = $Osdk.Instance<Office, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Office.Props = keyof Office.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Office extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Office';
  primaryKeyApiName: 'officeId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Office.ObjectSet;
    props: Office.Props;
    linksType: Office.Links;
    strictProps: Office.StrictProps;
    requiredProps: 'officeId';
    apiName: 'Office';
    description: 'A office in our Company';
    displayName: 'Office';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'office';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      occupants: $ObjectMetadata.Link<Employee, true>;
    };
    pluralDisplayName: 'Office';
    primaryKeyApiName: 'officeId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   description: The capacity of the Office
       */
      capacity: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      entrance: $PropertyDef<'geopoint', 'nullable', 'single'>;
      /**
       *   description: The Name of the Office
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   description: The occupied area of the Office
       */
      occupiedArea: $PropertyDef<'geoshape', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      officeId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.ontology.main.object-type.404ac022-89eb-4591-8b7e-1a912b9efb45';
    status: 'ACTIVE';
    titleProperty: 'officeId';
    type: 'object';
    visibility: undefined;
  };
}

export const Office = {
  type: 'object',
  apiName: 'Office',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'officeId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ontology.main.object-type.404ac022-89eb-4591-8b7e-1a912b9efb45',
  },
} satisfies Office & { internalDoNotUseMetadata: { rid: string } } as Office;
