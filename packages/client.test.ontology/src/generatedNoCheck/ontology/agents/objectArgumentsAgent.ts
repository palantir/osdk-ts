import type { VersionBound as $VersionBound } from '@osdk/api';
import type {
  AgentDefinition as $AgentDefinition,
  AgentParam as $AgentParam,
  AgentResult as $AgentResult,
  AgentSession as $AgentSession,
  AgentSessionState as $AgentSessionState,
  AgentGetStateOptions as $AgentGetStateOptions,
  AgentSendEventOptions as $AgentSendEventOptions,
} from '@osdk/api/unstable';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Employee } from '../objects/Employee.js';

/** @beta */
export namespace objectArgumentsAgent {
  export interface Signatures {
    experimental_createSession(
      args: objectArgumentsAgent.CreateSessionArguments,
    ): Promise<objectArgumentsAgent.Session>;
    experimental_getSession(sessionId: string): Promise<objectArgumentsAgent.Session>;
  }

  export interface Session extends $AgentSession {
    experimental_getState($options?: $AgentGetStateOptions): Promise<SessionState>;
    experimental_sendEvent(event: SendEventArguments, $options?: $AgentSendEventOptions): Promise<void>;
  }

  export interface SessionState extends $AgentSessionState {
    arguments: { employee: $AgentResult.ObjectType<Employee>; employees: $AgentResult.ObjectSetType<Employee> };
    agentState: {
      data: { employee: $AgentResult.ObjectType<Employee>; employees: $AgentResult.ObjectSetType<Employee> };
    };
    contextItems: Record<string, ContextItem>;
  }

  export type ContextItem = { type: 'selection'; data: ContextItems['selection'] };

  export interface ContextItems {
    selection: { employee: $AgentResult.ObjectType<Employee>; employees: $AgentResult.ObjectSetType<Employee> };
  }

  export type SendEventArguments = { readonly SelectEmployees: Events['SelectEmployees'] };

  export interface Events {
    readonly SelectEmployees: $AgentParam.ObjectSetType<Employee>;
  }

  export interface CreateSessionArguments {
    readonly employee: $AgentParam.ObjectType<Employee>;
    readonly employees: $AgentParam.ObjectSetType<Employee>;
  }
}

/** @beta */
export interface objectArgumentsAgent
  extends $AgentDefinition<objectArgumentsAgent.Signatures>,
    $VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'objectArgumentsAgent';
    createdBy: 'user';
    createdTime: '2026-01-01T00:00:00Z';
    rid: 'ri.aip-agents.main.agent.object-arguments';
    type: 'agent';
    version: '1.2.3';
    arguments: {
      employee: {
        nullable: false;
        object: 'Employee';
        ontologyApiName: 'default-ontology';
        optional: false;
        type: 'object';
        __OsdkTargetType?: Employee;
      };
      employees: {
        nullable: false;
        objectSet: 'Employee';
        ontologyApiName: 'default-ontology';
        optional: false;
        type: 'objectSet';
        __OsdkTargetType?: Employee;
      };
    };
    events: {
      SelectEmployees: {
        nullable: false;
        objectSet: 'Employee';
        ontologyApiName: 'default-ontology';
        type: 'objectSet';
        __OsdkTargetType?: Employee;
      };
    };
    agentState: {
      nullable: false;
      struct: {
        employee: {
          nullable: false;
          object: 'Employee';
          ontologyApiName: 'default-ontology';
          optional: false;
          type: 'object';
          __OsdkTargetType?: Employee;
        };
        employees: {
          nullable: false;
          objectSet: 'Employee';
          ontologyApiName: 'default-ontology';
          optional: false;
          type: 'objectSet';
          __OsdkTargetType?: Employee;
        };
      };
      type: 'struct';
    };
    contextItems: {
      selection: {
        nullable: false;
        struct: {
          employee: {
            nullable: false;
            object: 'Employee';
            ontologyApiName: 'default-ontology';
            optional: false;
            type: 'object';
            __OsdkTargetType?: Employee;
          };
          employees: {
            nullable: false;
            objectSet: 'Employee';
            ontologyApiName: 'default-ontology';
            optional: false;
            type: 'objectSet';
            __OsdkTargetType?: Employee;
          };
        };
        type: 'struct';
      };
    };
    signatures: objectArgumentsAgent.Signatures;
  };
  type: 'agent';
  apiName: 'objectArgumentsAgent';
  version: '1.2.3';
  osdkMetadata: typeof $osdkMetadata;
}

/** @beta */
export const objectArgumentsAgent: objectArgumentsAgent = {
  type: 'agent',
  apiName: 'objectArgumentsAgent',
  version: '1.2.3',
  osdkMetadata: $osdkMetadata,
};
