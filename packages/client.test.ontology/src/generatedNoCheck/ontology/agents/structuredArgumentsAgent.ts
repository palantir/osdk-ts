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
export namespace structuredArgumentsAgent {
  export interface Signatures {
    experimental_createSession(
      args: structuredArgumentsAgent.CreateSessionArguments,
    ): Promise<structuredArgumentsAgent.Session>;
    experimental_getSession(sessionId: string): Promise<structuredArgumentsAgent.Session>;
  }

  export interface Session extends $AgentSession {
    experimental_getState($options?: $AgentGetStateOptions): Promise<SessionState>;
    experimental_sendEvent(event: SendEventArguments, $options?: $AgentSendEventOptions): Promise<void>;
  }

  export interface SessionState extends $AgentSessionState {
    arguments: {
      nested: {
        count: $AgentResult.PrimitiveType<'integer'>;
        date: $AgentResult.PrimitiveType<'date'>;
        empty: Record<string, never>;
        enabled: $AgentResult.PrimitiveType<'boolean'>;
        float: $AgentResult.PrimitiveType<'float'>;
        label: $AgentResult.PrimitiveType<'string'> | null;
        long: $AgentResult.PrimitiveType<'long'>;
        scores: Record<string, $AgentResult.PrimitiveType<'double'>>;
        short: $AgentResult.PrimitiveType<'short'>;
        tags: Array<$AgentResult.PrimitiveType<'string'>>;
        timestamp: $AgentResult.PrimitiveType<'timestamp'>;
      };
      optionalText?: $AgentResult.PrimitiveType<'string'> | null;
      requiredText: $AgentResult.PrimitiveType<'string'>;
      selection:
        | { kind: 'employee'; employee: $AgentResult.ObjectType<Employee> }
        | { kind: 'employees'; employees: $AgentResult.ObjectSetType<Employee> };
    };
    agentState: { data: Record<string, never> };
    contextItems: Record<string, ContextItem>;
  }

  export type ContextItem = never;

  export type ContextItems = Record<never, never>;

  export type SendEventArguments = never;

  export type Events = Record<never, never>;

  export interface CreateSessionArguments {
    readonly nested: {
      readonly count: $AgentParam.PrimitiveType<'integer'>;
      readonly date: $AgentParam.PrimitiveType<'date'>;
      readonly empty: Record<string, never>;
      readonly enabled: $AgentParam.PrimitiveType<'boolean'>;
      readonly float: $AgentParam.PrimitiveType<'float'>;
      readonly label: $AgentParam.PrimitiveType<'string'> | null;
      readonly long: $AgentParam.PrimitiveType<'long'>;
      readonly scores: Readonly<Record<string, $AgentParam.PrimitiveType<'double'>>>;
      readonly short: $AgentParam.PrimitiveType<'short'>;
      readonly tags: ReadonlyArray<$AgentParam.PrimitiveType<'string'>>;
      readonly timestamp: $AgentParam.PrimitiveType<'timestamp'>;
    };
    readonly optionalText?: $AgentParam.PrimitiveType<'string'> | null;
    readonly requiredText: $AgentParam.PrimitiveType<'string'>;
    readonly selection:
      | { readonly kind: 'employee'; readonly employee: $AgentParam.ObjectType<Employee> }
      | { readonly kind: 'employees'; readonly employees: $AgentParam.ObjectSetType<Employee> };
  }
}

/** @beta */
export interface structuredArgumentsAgent
  extends $AgentDefinition<structuredArgumentsAgent.Signatures>,
    $VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'structuredArgumentsAgent';
    createdBy: 'user';
    createdTime: '2026-01-01T00:00:00Z';
    rid: 'ri.aip-agents.main.agent.structured-arguments';
    type: 'agent';
    version: '1.2.3';
    arguments: {
      nested: {
        nullable: false;
        optional: false;
        struct: {
          count: { nullable: false; optional: false; type: 'integer' };
          date: { nullable: false; optional: false; type: 'date' };
          empty: { nullable: false; optional: false; struct: {}; type: 'struct' };
          enabled: { nullable: false; optional: false; type: 'boolean' };
          float: { nullable: false; optional: false; type: 'float' };
          label: { nullable: true; optional: false; type: 'string' };
          long: { nullable: false; optional: false; type: 'long' };
          scores: { nullable: false; optional: false; type: 'record'; valueType: { nullable: false; type: 'double' } };
          short: { nullable: false; optional: false; type: 'short' };
          tags: { array: { nullable: false; type: 'string' }; nullable: false; optional: false; type: 'array' };
          timestamp: { nullable: false; optional: false; type: 'timestamp' };
        };
        type: 'struct';
      };
      optionalText: { nullable: true; optional: true; type: 'string' };
      requiredText: { nullable: false; optional: false; type: 'string' };
      selection: {
        discriminatorKey: 'kind';
        members: {
          employee: {
            employee: {
              nullable: false;
              object: 'Employee';
              ontologyApiName: 'default-ontology';
              optional: false;
              type: 'object';
              __OsdkTargetType?: Employee;
            };
          };
          employees: {
            employees: {
              nullable: false;
              objectSet: 'Employee';
              ontologyApiName: 'default-ontology';
              optional: false;
              type: 'objectSet';
              __OsdkTargetType?: Employee;
            };
          };
        };
        nullable: false;
        optional: false;
        type: 'discriminatedUnion';
      };
    };
    events: {};
    agentState: { nullable: false; struct: {}; type: 'struct' };
    contextItems: {};
    signatures: structuredArgumentsAgent.Signatures;
  };
  type: 'agent';
  apiName: 'structuredArgumentsAgent';
  version: '1.2.3';
  osdkMetadata: typeof $osdkMetadata;
}

/** @beta */
export const structuredArgumentsAgent: structuredArgumentsAgent = {
  type: 'agent',
  apiName: 'structuredArgumentsAgent',
  version: '1.2.3',
  osdkMetadata: $osdkMetadata,
};
