# Contributing to osdk-ts

Thanks for contributing. This guide covers how we review pull requests. Package-specific setup and conventions live next to each package:

- [`@osdk/client`](packages/client/CONTRIBUTING.md)
- [`@osdk/react`](packages/react/CONTRIBUTING.md)
- [`@osdk/react-components`](packages/react-components/CONTRIBUTING.md)

## Before you write code

Search [open and closed pull requests](https://github.com/palantir/osdk-ts/pulls?q=is%3Apr) and issues first. If one already covers your problem, comment there instead of opening a new PR.

### Small fixes

For a small bug fix, feel free to open a pull request directly. Include a test that fails without your fix.

### Larger changes

Please open an issue or start a discussion first if your change:

- adds or changes a public API (a new option, export, hook, or default)
- changes core behavior that other packages depend on, such as caching or data loading in `@osdk/client`
- touches more than one package
- is your first contribution and is more than a small fix

Describe the problem, include a reproduction, and outline your approach. A maintainer will confirm the direction and help plan how to split the work into PRs.

Before proposing a new option, check whether a smarter default or an existing option could solve the problem.

## Keep pull requests small

- **Keep each PR small enough to review in one sitting.** Lockfiles, generated code, snapshots, and API reports don't count toward its size.
- **Give each PR one purpose.** A bug fix, a refactor, and a new feature work best as three PRs.
- **Split by package.** Put changes to different packages in separate PRs, and land the lower-level change first. For example, merge a `@osdk/client` change before the `@osdk/react` change that uses it.
- **Stack PRs when a change is too big for one.** Split along reviewable seams, for example types and API first, then logic and tests, then UI wiring. Each PR must build, pass CI, and be safe to merge on its own. Put new behavior behind an option or flag until the last PR turns it on.
- **Keep refactors and renames separate** from behavior changes.

A change that can't be split without breaking the build (for example, a dependency bump plus its required fixes) can be larger. Note the reason in the PR description.

## Avoid unnecessary changes

- Limit changes to what your PR's purpose requires.
- Leave code you aren't otherwise changing as it is, rather than reformatting, renaming, reordering, or cleaning it up.
- Add abstractions, helpers, or options only once a change needs them.
- Open an issue or a follow-up PR for unrelated problems you notice.

## Write a reviewable description

Keep it short and include:

1. **What** changes, in one or two sentences.
2. **Why**, with a link to the issue.
3. **How you tested it**, including steps a reviewer can rerun. For a performance or correctness improvement, include the test or benchmark that shows it.
4. **Risks**: behavior that changes for existing users, and anything you're unsure about.

Add a screenshot or short recording for any visible UI change, so reviewers can see it without checking out the branch.

## What reviewers look for

1. **CI passes.** We start reviewing once checks are green.
2. **Correctness.** The change works as described and doesn't break existing behavior.
3. **Simplicity.** It's the most direct way to reach the goal, without a more general solution than the problem needs.
4. **Tests.** They fail without the change and cover the edge cases.
5. **Focus.** The PR changes only what its purpose requires.
6. **Consistency.** The code follows the patterns of the surrounding code and the rules in [`CLAUDE.md`](CLAUDE.md).

## Checklist

Before requesting review:

- [ ] An issue or discussion exists for any API, cache, or cross-package change
- [ ] The PR has one purpose and touches one package where possible
- [ ] It's small enough to review in one sitting, or the description explains why it can't be split
- [ ] It contains only edits related to its purpose
- [ ] Tests cover the change, and `pnpm turbo typecheck test --filter=<package>` passes
- [ ] Docs and JSDoc are updated for user-facing changes (see [`CLAUDE.md`](CLAUDE.md#documentation))
- [ ] There's exactly one changeset for changed packages (see the package guides)

## License

By contributing, you agree that your contributions are licensed under the Apache 2.0 License.
