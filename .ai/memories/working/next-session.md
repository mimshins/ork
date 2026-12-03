---
description:
  Where the work stands after the 2026-12-03 session, and what "what's next"
  should answer: the gaps still open, what waits on a date or on the maintainer,
  and the standing rules for pushing and releasing
status: active
related:
  specs/gaps.md; alpha.32 on npm; alpha.33 release pull request (left alone);
  gap C19
created: 2026-12-03
---

# Next session: state and what is next

## State

- `main` is released as `1.0.0-alpha.32` (npm `latest` and `alpha`). It holds
  the turn-limit report request (G30, incl. the stdin fix for duplex tools such
  as Claude Code), the walk's honest round labels (G20), the `reads:` list for
  `extract` (RFC-030, ADR-118, G51 closed), the `fix` workflow and `start`'s
  `fix` route (ADR-119, C13 closed), and the input-default type check (G12).
- G12's commit is pushed; its changeset opens or updates the alpha.33 release
  pull request. **The maintainer said to leave the release alone: do not open,
  approve, watch, merge or rerun anything for it unless asked.**
- `ork format` (G18 closed: `packages/cli/src/commands/format.ts`, tests, docs,
  changeset `ork-format.md`) is committed locally and **not pushed**; ask before
  pushing.
- Feedback list is empty. No pull request is meant to be open besides the
  release one.

## What is next (the gaps register is the list)

Open gaps, none blocked: G11, G13, G14 to G17, G21 to G25, G28, G32, G34 to G38,
G40 to G44, G47 to G49. Good small picks: G17 (a project `verify:` default,
check which nodes it should reach first), G21 (check a report field written as
JSON Schema), G16 (`ork context explain` beyond the system prompt), G22 (notes
reach a session). G25, G40 to G44 and the `omp`/`codex` ones need a real driver.
Chores: C19 waits on a date; C8, C11, C12, C15 and C17 are carried. Limits worth
a real measurement: L581 (`opencode` and `cmd` at a turn limit), L582 (`reads:`
for `files`, `search` and git steps).

## Standing rules from the maintainer

- Commit locally, then ask; push to `main` only on an explicit yes, each time.
- Never `gh pr merge --admin`; the maintainer merges release pull requests.
- Do not `git stash`, `git clean` or `git reset` in the working tree.
- An `ork run` of a real driver: decide by yourself, do all of the work.
- A release pull request: before it is merged, no changeset may land on `main`,
  an empty one included, or the publish run is green but publishes nothing
  ([runbook](../../../runbook/development/release/channels-setup-and-troubleshooting.md#troubleshooting)).

## To promote on resolution

- Delete this file when its State no longer holds (after the alpha.33 decision
  and the `ork format` push); the standing rules belong in
  `development-workflow.md` if they outlive that.
