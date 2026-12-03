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
- **A node can read files outside its folder, when you list them.** Under
  `reading: extract`, the default, `extract` refused any path outside the node's
  folder, so a node that needed a `/tmp` log or a sibling folder stopped. Add
  `reads: [~/notes, /tmp/probe.log]` to `rules:` in a workflow, or at the top of
  `.ork/project.yaml` as the default, and the `read` step may read there too.
  Symlinks that leave a listed folder, Ork's private folder and the deny lists
  still refuse, and `/` and the home folder are not accepted as entries.
  `files`, `search` and the git steps stay in the node's folder.
  `ork context explain` lists what a node may read
  ([permissions](../guides/permissions.md#reading-outside-a-nodes-folder)).
