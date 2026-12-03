# Publishing and the release flow

_Part of [Releasing `@krapht/ork`](../release.md)._

## What is published

Only the CLI, `@krapht/ork` (its `bin` is `ork`), built by tsdown into one
bundle, `packages/cli/dist/bin.mjs`. The private workspace packages
(`@krapht/ork-schema`, `-core`, `-runtime`, and the others) are bundled into it,
so a changeset names only `@krapht/ork`: Changesets refuses one that mixes a
private package with it ("Found mixed changeset"), which stops the release job.
`pnpm lint` checks this (`tools/release/changeset-names.ts`). Third-party
packages in its `dependencies` are installed with it. Versions stay on `0.x`
until the workflow format and the CLI are stable: a breaking change is a `minor`
bump, a fix or addition a `patch`. 1.0.0 comes through the pre-release channels
below.

## Add a changeset (every pull request that ships code)

```sh
pnpm changesets:create   # pick @krapht/ork, patch or minor, one changelog line
pnpm changesets:empty    # docs, tests, tooling: nothing to release
```

Commit the file it writes in `.changeset/`. CI's `changeset` job fails when a
pull request changes `packages/*/src/`, a `package.json`, or a tsdown config
without one
([tools/release/check-changeset.ts](../../../tools/release/check-changeset.ts)).

## The release flow

1. A pull request with a changeset is merged into `main`.
2. [CI](../../../.github/workflows/ci.yml) runs its gates (format, lint,
   typecheck, unit, docs, package, map), then its `release` job runs
   `changesets/action`, which opens or updates the **"chore: release"** pull
   request. The job needs every gate, so nothing unchecked is published, and the
   checks run once per push. That pull request runs `pnpm changesets:version`:
   `changeset version` bumps `packages/cli/package.json`, writes
   `packages/cli/CHANGELOG.md` and deletes the consumed changesets, then
   [build-info.ts](../../../tools/release/build-info.ts) binds the new version
   into `packages/cli/src/__build_info__.ts`, which `ork --version` and feedback
   read. It also binds it into the Claude Code plugins' `plugin.json` versions.
   `pnpm build` binds them again, and a test fails when one and `package.json`
   disagree. It leaves `ork mcp --expects` in `plugins/ork/.mcp.json` alone:
   that's the oldest Ork the plugin works with
   ([ADR-058](../../../decisions/ADR-058-plugin-expects-oldest-ork.md)). A
   plugin or skill change that needs something new in Ork raises it to the first
   Ork that has it, and lands only once that Ork is on npm, as Claude Code reads
   the plugin from `main`. Last,
   [whats-new.ts](../../../tools/release/whats-new.ts) cuts
   [What's new](../../../docs/whats-new.md): Next release's notes move to a page
   named for the new version, the hub lists it first, and Next release starts
   empty. Read that page in the release pull request: it is what users see of
   the release.
3. A maintainer reviews the release pull request, approves its CI run, and
   merges it. The pull request is opened with the built-in `GITHUB_TOKEN`, and
   GitHub holds a workflow run a bot's push starts until a person approves it:
   the run shows `action_required` after 0 seconds and the pull request has no
   checks, so it stays blocked. Approve it with **Approve and run** on the run's
   page, or `gh api -X POST repos/mimshins/ork/actions/runs/<id>/approve`. Every
   push to `main` refreshes the pull request and starts a new run to approve.
   Publishing is not gated by this run: the `release` job needs every gate of
   the push to `main`, so nothing unchecked is published; the pull request's own
   run only shows the person that the release commit passes. Merge once its
   checks are green.
4. The workflow runs again with no changesets left and publishes:
   `pnpm run release` builds the bundle and runs `changeset publish`, which
   publishes to npm with provenance, tags `@krapht/ork@<version>`, and creates
   the GitHub release. Then
   [latest-tag.ts](../../../tools/release/latest-tag.ts) moves npm's `latest` to
   a pre-release
   ([below](./channels-setup-and-troubleshooting.md#every-pre-release-is-latest-too));
   for a plain release it does nothing.

Nothing is published from a laptop. The release job runs only in `mimshins/ork`,
never in a fork.
