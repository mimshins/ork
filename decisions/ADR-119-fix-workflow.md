# ADR-119 — A `fix` workflow for bugs, and a `fix` route in `start`

- **Status:** Accepted
- **Date:** 2026-12-03
- **Topic:** process
- **RFC:** waived — the maintainer decided this directly on 2026-12-03, from the
  C13 plan
- **Amends:** [ADR-072](./ADR-072-start-gateway.md)

## Context

A bug had to go through `plan`'s approval gate, which is built for a design with
open decisions (C13). Most bugs have none: a symptom, a cause, a test and a fix.

## Decision

`.ork/workflows/fix.ork.yaml` takes a `bug` input. One read-only node, `repro`,
reads the code and the spec, reproduces the bug by reading or by one narrow
test, and finds the root cause. Its `verdict` is `bug`, `not_a_bug`,
`cannot_reproduce` or `needs_plan`. Only `bug` goes on: `repro` writes a short
plan (the first acceptance criterion a test that fails without the fix) and the
`build` workflow, called as it is, writes the test, fixes the cause and reviews
it. Any other verdict ends the run before an edit, with its reason. `start`'s
`frame` may recommend `fix`, and its route gate offers it.

## Options considered

- **A standalone graph** with its own implement, check and review nodes.
  Rejected: a second review and publish path to keep in step with `build`.
- **A `fix` route only in `start`.** Rejected: `ork run fix` alone is the short
  way in when you already know it is a bug.
- **Shell checks that the test fails, then passes.** Left out: `build`'s own
  checks and review cover the test, and a red step would need the test's path
  before `build` writes it.

## Consequences

- A bug costs one read-only node (about $0.40 measured on one report) before
  `build`'s own cost, with no gate between them; a `needs_plan` verdict sends
  the brief back to `ork run start`.
- `repro` ran alone on a real report (`ork run fix --node repro`), not the whole
  chain through `build`; the first full run is the check of the `build` call.
