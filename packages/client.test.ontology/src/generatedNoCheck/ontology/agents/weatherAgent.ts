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
export namespace weatherAgent {
  export interface Signatures {
    experimental_createSession(args: weatherAgent.CreateSessionArguments): Promise<weatherAgent.Session>;
    experimental_getSession(sessionId: string): Promise<weatherAgent.Session>;
  }

  export interface Session extends $AgentSession {
    experimental_getState($options?: $AgentGetStateOptions): Promise<SessionState>;
    experimental_sendEvent(event: SendEventArguments, $options?: $AgentSendEventOptions): Promise<void>;
  }

  export interface SessionState extends $AgentSessionState {
    arguments: { city: $AgentResult.PrimitiveType<'string'> };
    agentState: { data: { temperature: $AgentResult.PrimitiveType<'integer'> } };
    contextItems: Record<string, ContextItem>;
  }

  export type ContextItem =
    | { type: 'weather-result'; data: ContextItems['weather-result'] }
    | { type: 'temperature'; data: ContextItems['temperature'] };

  export interface ContextItems {
    temperature: $AgentResult.PrimitiveType<'integer'> | null;
    'weather-result': $AgentResult.PrimitiveType<'string'>;
  }

  export type SendEventArguments =
    | { readonly LookupWeather: Events['LookupWeather']; readonly SetTemperature?: never }
    | { readonly LookupWeather?: never; readonly SetTemperature: Events['SetTemperature'] };

  export interface Events {
    readonly LookupWeather: { readonly city: $AgentParam.PrimitiveType<'string'> };
    readonly SetTemperature: $AgentParam.PrimitiveType<'double'> | null;
  }

  export interface CreateSessionArguments {
    readonly city: $AgentParam.PrimitiveType<'string'>;
  }
}

/** @beta */
export interface weatherAgent extends $AgentDefinition<weatherAgent.Signatures>, $VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'weatherAgent';
    createdBy: 'user';
    createdTime: '2026-01-01T00:00:00Z';
    rid: 'ri.aip-agents.main.agent.weather';
    type: 'agent';
    version: '1.2.3';
    arguments: { city: { nullable: false; optional: false; type: 'string' } };
    events: {
      LookupWeather: {
        nullable: false;
        struct: { city: { nullable: false; optional: false; type: 'string' } };
        type: 'struct';
      };
      SetTemperature: { nullable: true; type: 'double' };
    };
    agentState: {
      nullable: false;
      struct: { temperature: { nullable: false; optional: false; type: 'integer' } };
      type: 'struct';
    };
    contextItems: {
      temperature: { nullable: true; type: 'integer' };
      'weather-result': { nullable: false; type: 'string' };
    };
    signatures: weatherAgent.Signatures;
  };
  type: 'agent';
  apiName: 'weatherAgent';
  version: '1.2.3';
  osdkMetadata: typeof $osdkMetadata;
}

/** @beta */
export const weatherAgent: weatherAgent = {
  type: 'agent',
  apiName: 'weatherAgent',
  version: '1.2.3',
  osdkMetadata: $osdkMetadata,
};
