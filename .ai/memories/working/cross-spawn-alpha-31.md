---
description:
  cross-spawn 7.1.2 is in the lockfile under an exact-version age exclusion;
  remove the exclusion after 2026-12-06 04:00 UTC (gap C19)
status: blocked
related:
  Dependabot alert 9 (cross-spawn, critical); release 1.0.0-alpha.31; gap C19
created: 2026-12-03
---

# cross-spawn bump and its age exclusion

## Context

- Dependabot alert 9: cross-spawn command injection on Windows when spawning
  batch files; fixed in 7.1.0. It was reached only through
  `@modelcontextprotocol/sdk` (range `^7.0.5`).
- 7.1.2 (published 2026-11-29 03:57 UTC) was younger than `minimumReleaseAge` (7
  days), so Dependabot's security update failed with
  `security_update_not_possible`. The lockfile was bumped by hand with the age
  rule switched off for that one command.
- A lockfile holding a version inside the window fails
  `pnpm install --frozen-lockfile` (`ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`),
  CI included, so `pnpm-workspace.yaml` exempts `cross-spawn@7.1.2` by exact
  version until it is old enough. Re-adding the rule at once is not possible.

## Open questions

- Whether Ork's own code can reach the Windows batch-file path, or only the
  SDK's MCP server spawning does (not checked).

## To promote on resolution

- After 2026-12-06 04:00 UTC: remove the `minimumReleaseAgeExclude` list and
  close C19 in `specs/gaps.md`, then check `pnpm install --frozen-lockfile`.
- Delete this file once that is done. Alpha.31 and alpha.32 are released.
- Release flow notes are already in `runbook/development/release/`.
