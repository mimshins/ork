---
description:
  Bump cross-spawn past the critical advisory once it clears the release-age
  gate, then release 1.0.0-alpha.31
status: blocked
related: Dependabot alert 9 (cross-spawn, critical); 1.0.0-alpha.30 release
created: 2026-12-03
---

# cross-spawn bump and alpha.31

## Context

- Dependabot alert 9: cross-spawn command injection on Windows when spawning
  batch files; fixed in 7.1.0. `main` is on 7.0.6, reached only through
  `@modelcontextprotocol/sdk` (range `^7.0.5`, so 7.1.x fits).
- Dependabot's security update fails with `security_update_not_possible`: 7.1.0
  (2026-11-28) and 7.1.2 (2026-11-29) are younger than `minimumReleaseAge` (7
  days). Waiting was chosen over an exclusion.
- Blocked until 2026-12-05 about 18:48 UTC for 7.1.0, and 2026-12-06 about 03:57
  UTC for 7.1.2.

## Findings / hypotheses

- Release flow as it ran for alpha.30: a push to `main` makes the CI `release`
  job refresh the "chore: release" pull request; its CI run is held as
  `action_required` (bot-pushed branch) until someone approves it
  (`gh api -X POST repos/<owner>/<repo>/actions/runs/<id>/approve`), and each
  refresh starts a new run to approve. Merging publishes.
- npm can list a new version minutes after publish. `latest-tag.ts` waits about
  5 minutes, then fails the job with `latest` unmoved; rerun the failed release
  job (`gh run rerun <run> --failed`) once the registry answers 200.
- Dependency bumps go in one commit with an empty changeset; the pre-push hook
  runs `pnpm check`.

## Open questions

- Whether Ork's own code can reach the Windows batch-file path, or only the
  SDK's MCP server spawning does (not checked).

## To promote on resolution

- Delete this file once alpha.31 is released and alert 9 is closed.
- The release-flow findings above belong in `runbook/development/release.md`
  (the approval step and the `latest` rerun), if not already there.
