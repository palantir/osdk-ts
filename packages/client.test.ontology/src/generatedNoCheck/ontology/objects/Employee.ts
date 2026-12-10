import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Office } from './Office.js';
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

export namespace Employee {
  export type PropertyKeys =
    | 'bonusHistory'
    | 'class'
    | 'employeeId'
    | 'employeeLocation'
    | 'employeeProfile'
    | 'employeeSensor'
    | 'employeeStatus'
    | 'favoriteRestaurants'
    | 'fullName'
    | 'office'
    | 'performanceScores'
    | 'skillSet'
    | 'skillSetEmbedding'
    | 'startDate';

  export interface Links {
    readonly lead: $SingleLinkAccessor<Employee>;
    readonly officeLink: $SingleLinkAccessor<Office>;
    readonly peeps: Employee.ObjectSet;
    readonly visitedOffices: Office.ObjectSet;
  }

  export interface Props {
    /**
     *   description: Bonus history with the latest amount as its main value
     */
    readonly bonusHistory:
      | { amount: $PropType['integer'] | undefined; year: $PropType['integer'] | undefined }[]
      | undefined;
    /**
     * (no ontology metadata)
     */
    readonly class: $PropType['string'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly employeeId: $PropType['integer'];
    /**
     *   description: Geotime series reference of the location of the employee
     */
    readonly employeeLocation: $PropType['geotimeSeriesReference'] | undefined;
    /**
     *   description: Employee profile with main value being the bio
     */
    readonly employeeProfile:
      | { bio: $PropType['string'] | undefined; yearsExperience: $PropType['integer'] | undefined }
      | undefined;
    /**
     *   description: TimeSeries sensor of the status of the employee
     */
    readonly employeeSensor: $PropType['stringTimeseries'] | undefined;
    /**
     *   description: TimeSeries of the status of the employee
     */
    readonly employeeStatus: $PropType['stringTimeseries'] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly favoriteRestaurants: $PropType['string'][] | undefined;
    /**
     * (no ontology metadata)
     */
    readonly fullName: $PropType['string'] | undefined;
    /**
 *   description: The unique "ID" of the employee's \"primary\" assigned office.
 This is some more text.
 */
    readonly office: $PropType['string'] | undefined;
    /**
     *   description: Array of performance scores with reducers
     */
    readonly performanceScores: $PropType['double'][] | undefined;
    /**
     *   description: The skills of the employee
     */
    readonly skillSet: $PropType['string'] | undefined;
    /**
     *   description: Vectorized skill set
     */
    readonly skillSetEmbedding: $PropType['vector'] | undefined;
    /**
     *   description: The date the employee was hired (most recently, if they were re-hired)
     */
    readonly startDate: $PropType['datetime'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Employee, Employee.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Employee.Props = keyof Employee.Props,
  > = $Osdk.Instance<Employee, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Employee.Props = keyof Employee.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Employee extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Employee';
  primaryKeyApiName: 'employeeId';
  primaryKeyType: 'integer';
  __DefinitionMetadata?: {
    objectSet: Employee.ObjectSet;
    props: Employee.Props;
    linksType: Employee.Links;
    strictProps: Employee.StrictProps;
    requiredProps: 'employeeId';
    apiName: 'Employee';
    description: 'A full-time or part-time \n\n employee of our firm';
    displayName: 'Employee';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'person';
    };
    implements: ['FooInterface'];
    interfaceImplementations: {
      FooInterface: {
        fooSpt: {
          type: 'localProperty';
          propertyApiName: 'fullName';
        };
        fooIdp: {
          type: 'localProperty';
          propertyApiName: 'office';
        };
      };
    };
    interfaceMap: {
      FooInterface: {
        fooSpt: 'fullName';
        fooIdp: 'office';
      };
    };
    inverseInterfaceMap: {
      FooInterface: {
        fullName: 'fooSpt';
        office: 'fooIdp';
      };
    };
    links: {
      lead: $ObjectMetadata.Link<Employee, false>;
      officeLink: $ObjectMetadata.Link<Office, false>;
      peeps: $ObjectMetadata.Link<Employee, true>;
      visitedOffices: $ObjectMetadata.Link<Office, true>;
    };
    pluralDisplayName: 'Employees';
    primaryKeyApiName: 'employeeId';
    primaryKeyType: 'integer';
    properties: {
      /**
       *   description: Bonus history with the latest amount as its main value
       */
      bonusHistory: $PropertyDef<{ year: 'integer'; amount: 'integer' }, 'nullable', 'array', ['amount'], true>;
      /**
       * (no ontology metadata)
       */
      class: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      employeeId: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       *   description: Geotime series reference of the location of the employee
       */
      employeeLocation: $PropertyDef<'geotimeSeriesReference', 'nullable', 'single'>;
      /**
       *   description: Employee profile with main value being the bio
       */
      employeeProfile: $PropertyDef<
        { bio: 'string'; yearsExperience: 'integer' },
        'nullable',
        'single',
        ['bio'],
        false
      >;
      /**
       *   description: TimeSeries sensor of the status of the employee
       */
      employeeSensor: $PropertyDef<'stringTimeseries', 'nullable', 'single'>;
      /**
       *   description: TimeSeries of the status of the employee
       */
      employeeStatus: $PropertyDef<'stringTimeseries', 'nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      favoriteRestaurants: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       * (no ontology metadata)
       */
      fullName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
 *   description: The unique "ID" of the employee's \"primary\" assigned office.
 This is some more text.
 */
      office: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   description: Array of performance scores with reducers
       */
      performanceScores: $PropertyDef<'double', 'nullable', 'array', undefined, true>;
      /**
       *   description: The skills of the employee
       */
      skillSet: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   description: Vectorized skill set
       */
      skillSetEmbedding: $PropertyDef<'vector', 'nullable', 'single'>;
      /**
       *   description: The date the employee was hired (most recently, if they were re-hired)
       */
      startDate: $PropertyDef<'datetime', 'nullable', 'single'>;
    };
    rid: 'ri.ontology.main.object-type.401ac022-89eb-4591-8b7e-0a912b9efb44';
    status: 'ACTIVE';
    titleProperty: 'fullName';
    type: 'object';
    visibility: 'NORMAL';
  };
}

export const Employee = {
  type: 'object',
  apiName: 'Employee',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'employeeId',
  primaryKeyType: 'integer',
  internalDoNotUseMetadata: {
    rid: 'ri.ontology.main.object-type.401ac022-89eb-4591-8b7e-0a912b9efb44',
  },
} satisfies Employee & { internalDoNotUseMetadata: { rid: string } } as Employee;
