# Next release

_Part of [What's new](../whats-new.md)._

What lands on `main` is listed here until it ships.

- **A node's `claim` and `release` calls with `path` now work.** Models often
  named the file or folder `path` instead of `resource`, and Ork refused the
  call, costing the node a round trip. Both names are taken now; a call that
  names neither is still refused, and says what to give
  ([claims](../guides/leaders-and-delegation/messages-questions-and-budget.md)).

- **A follow-up now says how stale it may be.** Ork records the commit a
  follow-up was written at, and `ork follow-ups show` and a run's follow-up
  brief add a line such as "written at 1a2b3c4; 7 commits since touch these
  files, so check what is already done", so a node checks what later changes
  already did before redoing it. Follow-ups added before this, and ones with no
  files listed, show no line
  ([follow-ups](../guides/follow-ups.md#reading-and-closing-them)).

- **`ork link` and `ork agents list` know Oh My Pi's folders.** A project's
  `.omp/agents` and `.omp/skills`, linked to a shared origin such as `.ai/`, now
  show as routes to an agent in `ork agents list`, and `ork link omp` links them
  to `.ork/` as it does for Claude Code and OpenCode
  ([agents](../guides/agents.md#linking-your-tools-to-ork)).
