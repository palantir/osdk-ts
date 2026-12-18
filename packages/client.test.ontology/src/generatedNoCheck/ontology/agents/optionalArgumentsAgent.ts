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

/** @beta */
export namespace optionalArgumentsAgent {
  export interface Signatures {
    experimental_createSession(
      args?: optionalArgumentsAgent.CreateSessionArguments,
    ): Promise<optionalArgumentsAgent.Session>;
    experimental_getSession(sessionId: string): Promise<optionalArgumentsAgent.Session>;
  }

  export interface Session extends $AgentSession {
    experimental_getState($options?: $AgentGetStateOptions): Promise<SessionState>;
    experimental_sendEvent(event: SendEventArguments, $options?: $AgentSendEventOptions): Promise<void>;
  }

  export interface SessionState extends $AgentSessionState {
    arguments: { city?: $AgentResult.PrimitiveType<'string'> | null };
    agentState: { data: Record<string, never> };
    contextItems: Record<string, ContextItem>;
  }

  export type ContextItem = never;

  export type ContextItems = Record<never, never>;

  export type SendEventArguments = never;

  export type Events = Record<never, never>;

  export interface CreateSessionArguments {
    readonly city?: $AgentParam.PrimitiveType<'string'> | null;
  }
}

/** @beta */
export interface optionalArgumentsAgent
  extends $AgentDefinition<optionalArgumentsAgent.Signatures>,
    $VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'optionalArgumentsAgent';
    createdBy: 'user';
    createdTime: '2026-01-01T00:00:00Z';
    rid: 'ri.aip-agents.main.agent.optional-arguments';
    type: 'agent';
    version: '1.2.3';
    arguments: { city: { nullable: true; optional: true; type: 'string' } };
    events: {};
    agentState: { nullable: false; struct: {}; type: 'struct' };
    contextItems: {};
    signatures: optionalArgumentsAgent.Signatures;
  };
  type: 'agent';
  apiName: 'optionalArgumentsAgent';
  version: '1.2.3';
  osdkMetadata: typeof $osdkMetadata;
}

/** @beta */
export const optionalArgumentsAgent: optionalArgumentsAgent = {
  type: 'agent',
  apiName: 'optionalArgumentsAgent',
  version: '1.2.3',
  osdkMetadata: $osdkMetadata,
};
