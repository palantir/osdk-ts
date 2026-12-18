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
export namespace noArgumentsAgent {
  export interface Signatures {
    experimental_createSession(args?: noArgumentsAgent.CreateSessionArguments): Promise<noArgumentsAgent.Session>;
    experimental_getSession(sessionId: string): Promise<noArgumentsAgent.Session>;
  }

  export interface Session extends $AgentSession {
    experimental_getState($options?: $AgentGetStateOptions): Promise<SessionState>;
    experimental_sendEvent(event: SendEventArguments, $options?: $AgentSendEventOptions): Promise<void>;
  }

  export interface SessionState extends $AgentSessionState {
    arguments: Record<string, never>;
    agentState: { data: Record<string, never> };
    contextItems: Record<string, ContextItem>;
  }

  export type ContextItem = never;

  export type ContextItems = Record<never, never>;

  export type SendEventArguments = never;

  export type Events = Record<never, never>;

  export type CreateSessionArguments = Record<string, never>;
}

/** @beta */
export interface noArgumentsAgent
  extends $AgentDefinition<noArgumentsAgent.Signatures>,
    $VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'noArgumentsAgent';
    createdBy: 'user';
    createdTime: '2026-01-01T00:00:00Z';
    rid: 'ri.aip-agents.main.agent.no-arguments';
    type: 'agent';
    version: '1.2.3';
    arguments: {};
    events: {};
    agentState: { nullable: false; struct: {}; type: 'struct' };
    contextItems: {};
    signatures: noArgumentsAgent.Signatures;
  };
  type: 'agent';
  apiName: 'noArgumentsAgent';
  version: '1.2.3';
  osdkMetadata: typeof $osdkMetadata;
}

/** @beta */
export const noArgumentsAgent: noArgumentsAgent = {
  type: 'agent',
  apiName: 'noArgumentsAgent',
  version: '1.2.3',
  osdkMetadata: $osdkMetadata,
};
