# Next release

_Part of [What's new](../whats-new.md)._

What lands on `main` is listed here until it ships.

- **The Builder says new problems aloud, and reads a group's problem.** After
  your own edit or undo, a screen reader hears each new error or warning once,
  with its node and field; several arrive as one message. A problem on a whole
  list, record, object or For each group is now read with the group's heading,
  and a field that offers several shapes shows its problem once, not twice
  ([accessibility](../guides/browser-view/keys-and-accessibility.md#accessibility)).

- **On `omp`, a held call's refusal no longer says Ork paused the node when it
  waited for a `heavy` slot.** A call held past the 9-minute window is now
  refused with "Ork ended this turn before this call ran, so it did not run. Do
  nothing else." for a pause and a slot wait alike; the message that resumes the
  session still names the cause ([omp](../guides/drivers/omp.md)). Upgrade: none
  required.

- **The browser view says why a node started fresh, and Open run no longer picks
  a node that doesn't exist.** The Logs panel's `node.started` row now says that
  a node started a fresh session, and why (its context size, or a changed
  driver), in the words `ork logs` uses
  ([fresh sessions](../guides/fresh-builder-sessions.md)). In the Worktrees
  panel, **Open run** on a worktree Ork made for no node (`_readonly`,
  `audit-root`) opens the run with no node selected
  ([worktrees in the browser](../guides/worktrees.md#in-the-browser)).

- **A leader's `questions: owner` now forks the leader when it has its own
  worktree.** A leader on the default `worktree` isolation failed the fork's
  plan, so its children's questions went to you with no fork and no word of why.
  The fork now starts from the leader's worktree and answers, or passes the
  question on, as the guide says
  ([questions to a leader](../guides/leaders-and-delegation/messages-questions-and-budget.md)).
  Upgrade: none required; a leader whose questions used to reach you may now be
  answered by its fork first.

- **The `omp` driver is proven.** A capped run on a real `omp` (18.22.2, signed
  in with a Claude subscription) passed, so `ork validate` and `ork run` no
  longer refuse a node on `omp`, and `ork doctor` shows it `ok` when `omp` is
  signed in. A run that names no driver still takes `claude-code`, `open-code`,
  `command-code` or `codex` first when one is ready; name `omp` (`driver: omp`,
  `--driver omp` or `omp.<model>`) to use it. A pause past 9 minutes ends the
  stretch and resumes it on `continue`, as measured; the dollars from a
  subscription login are notional; `omp` has no turn limit, so `maxTurns` is
  still refused ([omp](../guides/drivers/omp.md)). Upgrade: a machine with only
  `omp` signed in now runs nodes that name no driver on it.
