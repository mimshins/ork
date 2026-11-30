# ADR-116 — A machine-wide run cap, and `build`'s full check outside `branch:main`

- **Status:** Accepted
- **Date:** 2026-11-30
- **Topic:** scheduler, machine slots, the `build` workflow, the test suite
- **RFC:** waived — the maintainer decided this directly on 2026-11-30, after
  reading the event logs of nine parallel `build` runs

## Context

Nine `build` runs started together took 15 run-hours, 6.5 of them waiting: 4.97
h for `branch:main` and 1.54 h for the two check slots. Six publishes held the
lock for 149 minutes in all, 90% of it in `check`, the full suite. 7 of 13
checks failed (28 of 80 over all runs): timeouts and timing assertions under a
load of 45 to 55 on 12 cores, where a suite takes 504 to 626 s instead of 234 to
305 s. Each failure cost a repair round and a rerun with the lock held. The
slowest 15 of 559 test files were about a third of the suite's time, and a fresh
worktree has no history for vitest to start them first.

## Decision

- **The full suite runs before the lock.** `build` gets `precheck`
  (`pnpm run check`, in the `docs` worktree, a check slot, no lock) and
  `prerepair` between `docs` and `stage`. Under the lock, after the rebase,
  `check` runs `pnpm run check:rebased`: format, lint, types,
  `vitest run --changed origin/main`, docs, map and benchmarks.
- **A node that holds a `lock:` takes a slot first.** A slot ticket may be
  `urgent`; urgent tickets sort ahead of the others, first come among
  themselves.
- **A top-level run takes a run slot.** `~/.ork/run-slots`, `ORK_MAX_RUNS`,
  default `max(2, floor(cores / 3))`, after `run.started` and before its first
  node; a called run takes none. Two events, `run.queued` and `run.admitted`.
- **`pnpm test` retries any failure in at most 8 files once, alone.** Timing
  assertions fail under load as plain assertions, not only as timeouts.
- **The slowest test files start first** (`tools/vitest/slow-first.ts`).

## Options considered

- **Only fewer parallel runs.** Cuts the load, and leaves the lock held for a
  whole suite.
- **Keep the full suite under the lock.** The rebase is what it checks; the cost
  was 6 to 54 minutes of everyone's wait. Recorded as
  [L573](../specs/gaps/machine-limits.md) what the cheaper check can miss.
- **Reuse `slot.waiting` for the run cap.** Those events need a node id and
  every place that shows them says "check slot".
- **No default cap.** The harm came from starting many runs at once.

## Consequences

- A fifth top-level run on a 12-core machine waits where it used to start;
  `ORK_MAX_RUNS` raises it. Tests set it to 1000.
- A merge that breaks only a test the change's files do not reach is found by no
  check after the rebase ([L573](../specs/gaps/machine-limits.md)).
