# Next release

_Part of [What's new](../whats-new.md)._

What lands on `main` is listed here until it ships.

- **Scrolling over a text box in `ork ui` no longer gets stuck.** A drafted
  message, a program's output or another boxed block that scrolls on its own
  swallowed the mouse wheel when it reached its end, so the panel around it
  stopped moving while the pointer was on it. The wheel now carries on to the
  panel at the box's end.

- **The `codex-app-server` driver is proven.** A short capped run on a real
  `codex` 0.169.0 (commands, an approval, the `report` tool) passed, so
  `ork validate` and `ork run` accept a node on it and `ork doctor` shows it
  `ok` when `codex` is signed in; it is still never chosen over the other
  drivers on its own. A refused call, a pause, a steer, an interrupt and a
  resume were not seen in that run
  ([Codex app-server](../guides/drivers/codex-app-server.md)). Upgrade:
  `--allow-unproven codex-app-server` now only prints a note; no shipped driver
  is unproven.

- **A node card's accessible name now contains the text it shows.** axe, run in
  Chromium over the Builder, flagged the card (`a, 1 error, worker` against the
  visible "a" and "1 error") as a WCAG 2.5.3 mismatch for speech-input users;
  the card now has a space between its parts, which closes it.

- **The Builder shows a problem with a key it has no field for, and keeps the
  focus when you remove a row.** A node with `output: {bogus: 1}` listed the
  problem only under "Fix these before saving"; it now also shows in the node's
  Output group. Removing a row from a list or from named values left the
  keyboard focus on the page; it now goes to the group's heading
  ([accessibility](../guides/browser-view/keys-and-accessibility.md#accessibility)).

- **On `omp`, a message sent in a turn that a pause or `heavy` slot then ended
  is no longer lost.** `omp` drops a message it had not taken into the
  conversation when the turn is aborted, while it answers the send with success.
  Ork now sends such a message again once the node continues. A message sent
  after a session has already finished still goes nowhere, and `codex` messages
  are not sent again ([omp](../guides/drivers/omp.md)).

- **On `omp`, only a real chunk ends a stretch as "sent a frame in chunks".**
  Ork now looks for `omp`'s own chunk frame (`type: "rpc_chunk"`) and no longer
  ends a stretch at any frame that has a `chunk` field or a type containing
  "chunk" ([omp](../guides/drivers/omp.md#if-a-node-stops-before-it-starts)).

- **Resumed and forked `codex` sessions no longer count earlier tokens again.**
  Codex reports a session's running total, and Ork added it up as each stretch's
  own, so usage read high and `budgetTokens` stopped sessions early. Ork now
  keeps each session's total in `~/.ork/codex/spent/` and counts only what a
  stretch added. A session started before this counts its whole total once more
  when next resumed or forked. Usage already recorded is not rewritten. A
  `codex` worker still never gets a
  [fresh session](../guides/fresh-builder-sessions.md) by size
  ([Codex](../guides/drivers/codex.md)).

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

- **Tools for a driver's gate run.** You can now do one on a shipped Ork, with
  no patched source. `ork run` and `ork validate` take
  `--allow-unproven <driver>`, which lifts the "not yet proven" refusal for that
  one driver, with a warning that its rules and budgets may not hold; the run's
  resumes and called runs keep it. `ORK_FRAME_LOG=<folder outside the project>`
  writes the frames of `omp` and `codex-app-server` node sessions to files only
  you can read. They hold prompts, replies and tool output, masked only as far
  as Ork can, and Ork never deletes them, so read one before you share it.
  `ORK_OMP_ASK=<tool,...>` makes `omp` ask for approval of tools it would
  otherwise allow ([gate runs](../guides/drivers/gate-run.md)). Upgrade: none
  required; all three are off unless you set them.

- **Runs queue when too many are active, and a build's lock is held for less.**
  Nine builds started together took twice as long as they needed: the machine
  was overloaded, checks timed out, and each build held the `main` lock for a
  whole test suite. At most a third of your cores' worth (at least 2) of
  top-level runs now work at once, and the rest show `waiting for a run slot` in
  `ork ps` and `ork logs` until one ends
  ([several runs](../guides/running-workflows/several-runs.md)). In this
  repository's `build`, the full suite runs before the last gate and the lock
  holds only the checks of the rebase. `pnpm test` retries up to 8 failed files
  once, alone. Upgrade: a run past the cap now waits instead of starting; set
  `ORK_MAX_RUNS=<n>` to change it.
