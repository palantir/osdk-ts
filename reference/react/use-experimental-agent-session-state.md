# useExperimentalAgentSessionState

Source: https://palantir.github.io/osdk-ts/reference/react/use-experimental-agent-session-state

> Subscribe to changes in an agent session.

```ts
import { useExperimentalAgentSessionState } from "@osdk/react/experimental/agents";

function useExperimentalAgentSessionState<D extends AgentDefinition<unknown>>(
  agentDef: D,
  session: string | AgentSessionFromDef<D>,
  options?: UseExperimentalAgentSessionStateOptions,
): UseExperimentalAgentSessionStateResult<D>;
```

Subscribes to changes in an agent session. Pass a session ID or an existing `Session` object as the second argument.

Subscribers share one poll loop per session. The default interval is 2,000 ms. If subscribers request different intervals with `pollIntervalMs`, the client uses the shortest one.

The client retries on failures. Any previously loaded state and its timestamp stay available in the result alongside the error. Polling stops when the last subscriber leaves or the session completes, fails, or is canceled.

## Options

### UseExperimentalAgentSessionStateOptions

| Prop              | Type      | Description                                                     |
| ----------------- | --------- | --------------------------------------------------------------- |
| `enabled?`        | `boolean` | Set to false to pause observation. Defaults to true.            |
| `pollIntervalMs?` | `number`  | The delay in milliseconds between reads. Defaults to 2 seconds. |

## Returns

### UseExperimentalAgentSessionStateResult

| Prop           | Type                                                                                                                                                                                                                                                                                                             | Description                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `data`         | `Awaited<ReturnType<Awaited<ReturnType<CompileTimeMetadata<D>["signatures"] extends never ? (sessionId: string) => Promise<AgentSession> : CompileTimeMetadata<D>["signatures"] extends ... ? CompileTimeMetadata<...>["signatures"]["experimental_getSession"] : ...>>["experimental_getState"]>> \| undefined` | State from the last successful read.                                           |
| `isLoading`    | `boolean`                                                                                                                                                                                                                                                                                                        | True while reading the session before any state has loaded.                    |
| `isValidating` | `boolean`                                                                                                                                                                                                                                                                                                        | True during any session read, including background polls and manual refreshes. |
| `error`        | `Error \| undefined`                                                                                                                                                                                                                                                                                             | The most recent read failure.                                                  |
| `lastUpdated`  | `number`                                                                                                                                                                                                                                                                                                         | Unix timestamp in milliseconds of the current data, or 0 if none.              |
| `refetch`      | `() => Promise<void>`                                                                                                                                                                                                                                                                                            | Read the session again immediately.                                            |

## Example

```tsx title="src/SessionStatus.tsx"
import { employeeAssistant } from "@my-app/sdk";
import { useExperimentalAgentSessionState } from "@osdk/react/experimental/agents";

export function SessionStatus({ id }: { id: string }) {
  const { data, isLoading, isValidating, error, refetch } = useExperimentalAgentSessionState(employeeAssistant, id);

  return (
    <section aria-busy={isValidating}>
      <p>{isLoading ? "Loading session…" : data?.status}</p>
      {error && <p role="alert">{error.message}</p>}
      <button onClick={() => void refetch()}>Refresh</button>
    </section>
  );
}
```

## Observe a session outside React

Call `observableClient.experimental_observeAgentSessionState(agentDef, session, options, observer)`. Pass `{}` for the default polling interval or set `pollIntervalMs`. The observer receives session state through `next`. Call `unsubscribe()` on the returned subscription to stop observing.

Pass `mode: "offline"` to receive cached state and updates from other readers without starting or keeping a poll alive. Pass `mode: "force"` to request an immediate read when subscribing, even if other subscribers are already polling. Concurrent reads share the in-flight request.

## See also

- [Start a session for a generated agent](https://palantir.github.io/osdk-ts/ai/agents.md#start-a-session-for-a-generated-agent)