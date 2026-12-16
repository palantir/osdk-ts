# Writing tests in this repository

Follow the repository workflow in [CLAUDE.md](CLAUDE.md) and the more specific
`AGENTS.md`, `CLAUDE.md`, and `CONTRIBUTING.md` files in the package you change.
This guide covers choosing and writing tests; package-specific requirements still
apply.

## Start with the nearest tests

Before writing a test, read the existing suite for the changed code and its setup
and fixtures. Match its location, imports, client construction, and cleanup.
Inspect a similar merged change with `git log -- <path>` and `git show <commit>`
when the right coverage is unclear: read the production and test diff together.
Finding a pattern elsewhere in the monorepo is not enough to make it appropriate
for this suite.

State the behavior the test must distinguish before adding setup. For a bug fix,
use an input that produces the wrong result before the fix, and assert the corrected
result. When practical, verify that the regression fails without the fix for that
reason, rather than because of a broken fixture or build.

## Choose coverage for the change

Include coverage with the functionality it protects. Start at the smallest layer
that reproduces the behavior; add another layer when the change crosses a boundary
that the first test cannot exercise. Do not repeat the same scenario at every layer
or build a matrix of unrelated edge cases. A behavior-preserving refactor may be
covered by existing tests.

| Change                                       | Coverage to add or extend                                                                                                                                                                                                                               | Nearby example                                                                                                                                                                                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pure transformation, conversion, or helper   | Direct inputs and exact outputs, including the boundary affected by the change.                                                                                                                                                                         | [SelectCanonicalizer.test.ts](packages/client/src/observable/internal/SelectCanonicalizer.test.ts)                                                                                                                                                                             |
| Client requests or loading paths             | Use the normal client and the suite's mock server when the risk spans request construction, parsing, or object construction. Check relevant request fields and the returned SDK values or rejection.                                                    | [InterfaceObjectSet.test.ts](packages/client/src/objectSet/InterfaceObjectSet.test.ts)                                                                                                                                                                                         |
| Observable cache, ordering, or subscriptions | Check the affected sequence of loading/data/error emissions, ordering, invalidation, or cleanup. Control response order when it is part of the bug.                                                                                                     | [ListQuery.test.ts](packages/client/src/observable/internal/list/ListQuery.test.ts)                                                                                                                                                                                            |
| Public TypeScript types or inference         | Check accepted calls, inferred results, and relevant rejected calls with existing type fixtures, `expectTypeOf`, and intentional `@ts-expect-error` assertions. Run typecheck as well as Vitest.                                                        | [ObjectSet.test.ts](packages/api/src/objectSet/ObjectSet.test.ts)                                                                                                                                                                                                              |
| Metadata conversion or generated SDK code    | Assert normalized metadata in converter tests and emitted imports/signatures in generator tests. When usability of generated types changes, regenerate the fixture SDK and typecheck its consumer.                                                      | [Converter tests](packages/generator-converters/src/wireActionTypeV2ToSdkActionMetadata.test.ts), [generator tests](packages/generator/src/v2.0/generatePerActionDataFiles.test.ts), [consumer type checks](packages/e2e.sandbox.catchall/src/typeChecks.ts)                   |
| React hooks or providers                     | Use the existing `renderHook`/provider setup. Test affected input changes, loading/error transitions, and cleanup. Use real SDK construction with the mock server for shared-cache/request behavior; provider option forwarding can use boundary mocks. | [Hook tests](packages/react/src/new/__tests__/useExperimentalAgentSessionState.test.tsx), [provider tests](packages/react/src/new/__tests__/OsdkProvider.test.tsx)                                                                                                             |
| Components                                   | Test base behavior through props, user interactions, DOM output, and callbacks. Add wrapper coverage when provider configuration or OSDK wiring changes. Follow the package's Storybook and visual verification requirements.                           | [Base component tests](packages/react-components/src/workshop-module/__tests__/BaseWorkshopModule.test.tsx), [wrapper tests](packages/react-components/src/workshop-module/__tests__/WorkshopModule.test.tsx), [contribution guide](packages/react-components/CONTRIBUTING.md) |
| `@osdk/unit-testing` features                | Add a small consumer function typed against `Client`/`WriteableClient` and a test driving it through the mock APIs; keep edge cases in the mock unit suite.                                                                                             | [Package instructions](packages/unit-testing/AGENTS.md), [writeable client example](packages/unit-testing/src/example-function-tests/writeableClientEdits/writeableClientEdits.test.ts)                                                                                        |
| Package exports or build artifacts           | Check the generated package's exports and actual artifacts/module formats with the existing packaging harness. Runtime mocks do not exercise package resolution.                                                                                        | [GeneratePackageCommand.test.ts](packages/e2e.test.foundry-sdk-generator/src/GeneratePackageCommand.test.ts)                                                                                                                                                                   |

These choices reflect merged changes: [#3995](https://github.com/palantir/osdk-ts/pull/3995)
paired an ordering fix with one regression whose input order exposes the bug;
[#4463](https://github.com/palantir/osdk-ts/pull/4463) paired action return types with
type-hover, converter, and generator coverage;
[#4409](https://github.com/palantir/osdk-ts/pull/4409) tested shared provider ownership
through two hooks using the same cache; and
[#4157](https://github.com/palantir/osdk-ts/pull/4157) added both mock-client unit tests
and a consumer example.

## Keep cases readable and fixtures typed

- Write new behavioral scenarios as separately named `it(...)` or `test(...)`
  cases. Keep the setup, action, and expected result visible in each case. Avoid
  introducing `it.each`, `test.each`, loops, or mode flags for a handful of distinct
  behaviors. Preserve established fixture-driven generator/snapshot harnesses;
  do not mechanically rewrite unrelated tests.
- Reuse fixtures and factories already available to the package, such as
  `@osdk/client.test.ontology`, `stubData`, `TodoWireOntology`, or FauxFoundry
  registrations. Use type annotations or `satisfies` for new wire payloads and
  metadata. Extend a shared fixture only when the scenario needs something it
  cannot already express.
- Do not make incomplete objects compile with repeated `as unknown as` casts or
  copy legacy `as any` fixtures. Use a real constructor or the existing typed
  factory for the object under test. For example, use `createOsdkObject` with an
  existing client context when an actual `ObjectHolder` is needed. If a malformed
  input is the behavior under test, keep any necessary assertion at that boundary
  and explain it.
- Keep small, scenario-specific payloads local. Extract a helper when it removes
  repeated setup while keeping the scenario readable; avoid a new fixture
  framework, duplicated ontology, or fresh client for every variant when the
  suite already provides one. Preserve the suite's isolation lifecycle.
- Mock the boundary outside the behavior being tested. A test for SDK conversion
  needs wire data to pass through that conversion; mocking the converted result
  cannot establish that it works.

## Assert the contract

- Assert concrete values, relevant metadata, order, errors, or state transitions.
  A check that the result exists or has the right length is insufficient when the
  bug changes its contents. Choose data that distinguishes the correct behavior
  from a plausible wrong implementation.
- Use `toEqual` for exact contents/order, `toBe` for identity, and `toMatchObject`
  when only specific payload fields matter. Derive expected values from the
  contract, not by repeating the implementation. Assert internal call counts only
  when they establish the behavior being changed, such as request deduplication.
- Cover missing/empty values, errors, compatibility, or alternate mappings when
  they exercise a relevant contract or distinct path. Do not multiply every test
  by every available option.
- Reuse deterministic async helpers. Observable tests have `createDefer`,
  `waitForPayload`, and `expectSingleListCallAndClear` in
  [testUtils.ts](packages/client/src/observable/internal/testUtils.ts). React tests
  use `act` and `waitFor`. Control timers or deferred responses when necessary;
  avoid arbitrary sleeps. Restore handlers, subscriptions, timers, and browser
  globals through the suite's cleanup mechanisms.
- Use snapshots where the suite already treats emitted code, serialization, or
  type display as the contract. Review every changed snapshot; updating snapshots
  is not itself evidence that the change is correct. For hover changes, read the
  [quickinfo README](packages/api/src/__quickinfo_snapshot__/README.md): probes
  must match real editor hovers, and hover snapshots do not prove type correctness.

## Validate and report precisely

Use package scripts and Turbo from the repository root. For example:

```sh
pnpm turbo test typecheck lint --filter=@osdk/client
```

Turbo prepares dependencies. Once they are built, iterate on a focused file with:

```sh
pnpm --dir packages/client exec vitest run src/objectSet/InterfaceObjectSet.test.ts
```

Vitest execution alone does not validate TypeScript assertions in this repo.
Run the affected package's typecheck for type tests, typed fixtures, or public API
changes. Use the owning package's snapshot/codegen commands and review generated
diffs. Follow [CLAUDE.md](CLAUDE.md) for API reports and global pre-push transpilation,
and the [README workflow](README.md#dev-workflow) for the full check.

Report what actually ran: focused unit tests, mock-server integration tests,
generated-consumer typechecks, local integration-server tests, or live Foundry
E2E. MSW/FauxFoundry coverage and the CircleCI `e2e` publishing job do not establish
that a live Foundry request works. If a live run is requested, report the actual
result and any blocker separately from passing local tests. Name skipped or blocked
checks; do not describe them as passing.
