import type { PropertyDef as $PropertyDef } from '@osdk/api';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Todo } from './Todo.js';
import type { Person } from './Person.js';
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

export namespace Task {
  export type PropertyKeys = 'id' | 'name';

  export interface Links {
    readonly RP: $SingleLinkAccessor<Person>;
    readonly Todos: Todo.ObjectSet;
  }

  export interface Props {
    /**
     * (no ontology metadata)
     */
    readonly id: $PropType['integer'];
    /**
     * (no ontology metadata)
     */
    readonly name: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Task, Task.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Task.Props = keyof Task.Props,
  > = $Osdk.Instance<Task, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Task.Props = keyof Task.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Task extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Task';
  primaryKeyApiName: 'id';
  primaryKeyType: 'integer';
  __DefinitionMetadata?: {
    objectSet: Task.ObjectSet;
    props: Task.Props;
    linksType: Task.Links;
    strictProps: Task.StrictProps;
    requiredProps: 'id';
    apiName: 'Task';
    description: undefined;
    displayName: 'Task';
    icon: {
      type: 'blueprint';
      color: 'blue';
      name: 'box';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      RP: $ObjectMetadata.Link<Person, false>;
      Todos: $ObjectMetadata.Link<Todo, true>;
    };
    pluralDisplayName: 'Tasks';
    primaryKeyApiName: 'id';
    primaryKeyType: 'integer';
    properties: {
      /**
       * (no ontology metadata)
       */
      id: $PropertyDef<'integer', 'non-nullable', 'single'>;
      /**
       * (no ontology metadata)
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.task';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const Task = {
  type: 'object',
  apiName: 'Task',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'id',
  primaryKeyType: 'integer',
  internalDoNotUseMetadata: {
    rid: 'ri.task',
  },
} satisfies Task & { internalDoNotUseMetadata: { rid: string } } as Task;
