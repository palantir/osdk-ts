# Contributing to @osdk/client

Start with the [repository contributing guide](../../CONTRIBUTING.md). This page covers what's specific to `@osdk/client`.

## Caching and data loading

The observable client in `src/observable/` holds the shared cache that applications read data through. A change there affects every consumer of that cache.

Please open an issue before you change how the client:

- caches, normalizes, or deduplicates data
- invalidates or refreshes cached data, including after actions
- loads, pages, or retries requests

In the issue, describe the current behavior, the behavior you expect, and a reproduction. A maintainer will agree on the approach with you before you write code.

Read [the ObservableClient architecture](architecture_observable_client.md) and [`src/observable/CLAUDE.md`](src/observable/CLAUDE.md) before making changes.

## Running commands

```sh
pnpm turbo typecheck --filter=@osdk/client
pnpm turbo test --filter=@osdk/client
pnpm --dir packages/client lint
```
