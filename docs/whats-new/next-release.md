# Next release

_Part of [What's new](../whats-new.md)._

What lands on `main` is listed here until it ships.

- **A node that reaches its turn limit is now asked once for its report.**
  Before, a worker that used all of its `maxTurns` ended `Turn limit` with no
  report, and its round failed though its work was in its checkout. Ork now
  resumes the session once, briefly, asking only what is done and what is not,
  and the node ends with that report: a failure report ends it
  `reported_failure`, with the account of what was left, in place of a bare
  `Turn limit`. A session that still hands in nothing ends `Turn limit` as
  before, and a message queued for it is dropped as it was. `codex` and `omp`
  have no turn limit and are not affected
  ([why a node stopped](../guides/why-a-node-stopped.md#turn-limit)).
- **A walk no longer says a long loop ran out of rounds.** The walk follows two
  rounds of a loop whatever its `maxRounds`; a path through a loop allowed more
  than two now reads `went 2 of its N rounds, as far as the walk goes`, not
  `ran out of rounds`.
