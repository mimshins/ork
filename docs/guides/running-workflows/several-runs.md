# Running several runs at once

_Part of [Running workflows](../running-workflows.md)._

Runs share your machine, and one full check (`pnpm check`, a whole test suite)
keeps most of its cores busy for half a minute. A build with four builders, or
several runs started together, would run many at once and make the laptop hot
and slow. Ork keeps that bounded with three things you can set in your project's
[rules](../project-rules.md#what-a-run-asks-of-the-machine): a few **slots** for
heavy commands, a **lower priority**, and checks that are **not repeated** by
the agents.

For the full rules: [the machine spec](../../../specs/machine.md).

## Contents

- [Slots for heavy commands](#slots-for-heavy-commands)
- [What waits](#what-waits)
- [Lower priority](#lower-priority)
- [Agents don't repeat your check](#agents-dont-repeat-your-check)
- [Run a check once: `ork once`](#run-a-check-once-ork-once)
- [Seeing where the CPU went](#seeing-where-the-cpu-went)

## Slots for heavy commands

Name your project's full-suite commands in `.ork/project.yaml`:

```yaml
schemaVersion: 1
heavy:
  - pnpm check
  - pnpm test
  - vitest run
```

Each time a run is about to start one of them, it takes a **slot**. The slots
are shared by every run on your machine, in any project; by default there are 2.
A third command waits until one of the first two ends. To change the count:

```sh
export ORK_HEAVY_SLOTS=3
```

Anything that is not a positive whole number is ignored and the default stays.
Slots go first come, first served. If a run is killed while it holds one, the
next one waiting takes it over, and the killed run's command is ended within
about 2 seconds, so for that moment the two may overlap. With no `heavy` in the
project, nothing waits.

Runs queue too: at most a third of your cores (at least 2) top-level runs work
at once, 4 on 12 cores, and `ORK_MAX_RUNS` changes it. The next one shows
`waiting for a run slot` in `ork ps` and starts when one ends; Ctrl-C or
`ork stop` ends a queued run, and a run another run calls is not counted.

Watch for a heavy `verify:` on a node that runs as many copies: a worker its
leader can spawn (`maxWorkers`) or a `forEach` node. Each copy's check queues
for one of the same few slots, so six runs of eight workers each, with a
four-minute check apiece, spend hours waiting. `ork validate` warns about it
(`verify.heavy`). Give such a node a light check (format, lint, typecheck) and
run the full check once, on the owner or at the end.

## What waits

- A tool node's `command`, and a node's `verify:` and `before:` steps, when they
  match `heavy`.
- A tool node's shell `script:` (run by the default `sh -eu`, or by `sh`, `bash`
  or `zsh`), when any of its commands matches `heavy`. Ork reads each line,
  skips blank lines and `#` comments, and splits a line at `;`, `&&`, `||`, `|`
  and `&`. It drops a leading `VAR=value` and a `then`, `do` or `else` before
  matching. One slot is held for the whole script, and its `timeout` counts from
  the slot.
- A Claude Code or `omp` session's own Bash call that matches `heavy`. Ork holds
  the call before it starts, as it does for a [pause](./controlling-a-run.md),
  and lets it go when a slot is free. The slot is given back when the call ends,
  on the session's next call, or when the session ends. On `omp`, a slot that
  does not come in time ends that stretch of the session, and Ork resumes it
  once a slot is free and the node is not paused. OpenCode and Command Code
  sessions don't take slots for their Bash calls yet
  ([L257](../../../specs/gaps/machine-limits.md)), and neither do Codex's
  ([G40](../../../specs/gaps.md#gaps)).

A wait is never silent. `ork ps` shows the run as `waiting for slot`, and
`ork logs`, `ork tree` and the Now column of `ork ui` say
`waiting for a check slot, held by <run>/<node>`. The time spent waiting does
not count towards a `timeout`: a command's clock starts when it gets its slot.

Only the full-suite commands wait. A targeted `vitest run <files>`, a lint or a
`git status` never does.

A script's commands are read without running a shell, so some heavy commands are
not seen and take no slot: one run through `eval` or held in a variable
(`$CHECK`), one inside a heredoc, one in a script the node calls, one after
`if`, `while`, `time`, `exec`, `!` or `(`, one hidden after a quoted `#`, and
any command of a script with a non-shell `interpreter:` (such as `node`). The
`check` node of the [issues workflow](../issues-in-parallel.md) runs
`eval "$CHECK"`, so it takes no slot; it still runs one at a time under the
branch's lock. To make such a check wait, put the heavy command in the script
itself, or in a node's `command:`
([L363](../../../specs/gaps/machine-limits.md)).

## Lower priority

By default Ork starts a run's sessions and tool commands at a lower priority
than your own programs (on macOS also as background-quality work), so your
editor and browser stay quick while runs work. A check may take longer when you
are busy with something else; that is the point. To turn it off:

```yaml
priority: normal # low is the default
```

The `ork` process itself always stays at normal priority, so its prompts and
`ork ui` answer quickly.

## Agents don't repeat your check

A node with `verify:` is checked by Ork after its session. So its session is not
allowed to run the full commands in `heavy`: it is told that Ork runs the check,
and a failed `verify:` comes back to it with the output. It can still run
targeted tests such as `vitest run packages/cli/test/usage.test.ts`. Nodes
without `verify:` are not limited.

In this repository, builders verify with `pnpm check:fast` (formatting, lint,
types and docs; no slot) and run the test files they touch themselves; the
leader and `polish` verify with `pnpm check:changed` (the same plus
`vitest run --changed`), and the publish step runs the full `pnpm check`. A
heavy check on every builder made each one queue for a slot: six builds on
2026-11-20 ran 78 of them through 2 slots and took up to 3 hours. Both go
through `ork once` (below), so a check that already passed on the same files
doesn't run again; the test step is keyed only by the files tests read, so an
edit to a spec or to most guides reruns the static checks but not the tests.
Between edits, builders run `pnpm check:quick` (format and lint on the changed
files, then types). Vitest uses at most a third of your cores, in a run or not.

Three more things keep a busy machine from failing a check in this repository.
The `build` workflow runs the full suite before its last gate, with no lock held
(`precheck`), and takes a check slot like any heavy command, so overlapping
builds queue for it instead of timing out together. After the rebase, under the
`branch:main` lock that makes builds publish in turn, it runs only the checks of
the rebase (`pnpm run check:rebased`: format, lint, types, the tests the change
reaches, docs), so the lock is held for minutes, not for a whole suite. A node
that holds a lock goes ahead of waiting nodes for a free slot. And `pnpm test`
(no arguments) runs the test files that failed, up to eight, once more, alone,
and says which files passed only when run alone. When a check fails in a way
`repair` (or `prerepair`) judges a flake, not caused by the change, `build` runs
the check again rather than failing; a second flake ends the run as any
exhausted loop does.

## Run a check once: `ork once`

`ork once -- <command>` runs the command unless the same check already passed on
identical files, and records a pass when it exits 0. It works in any git
repository, from a terminal or a hook:

```
ork once --as check --covers check:changed -- pnpm check
```

- The key is your working tree's files (tracked and untracked, not ignored), the
  check's name, and Node's version. A commit or a no-op rebase keeps a hit; any
  edit, a new file or another Node version runs the check again.
- `--as <name>` names the check (default: the command's text). `--covers <name>`
  (repeatable) records the pass for other names too: a full check covers a
  quicker one. `--with-head` adds `HEAD` to the key, for checks relative to it,
  such as `vitest --changed`.
- `--on <pathspec>` (repeatable) keys the check by only the files the git
  pathspecs match, relative to where you run it, so an edit elsewhere still
  hits. Use it for a check that reads some of your files, such as a test run
  that never reads your docs:
  `ork once --as tests --on . --on ':(exclude)docs' -- pnpm test`. A new or
  deleted file inside the pathspecs counts as an edit. A pathspec git rejects
  stops with git's message (exit 1) and the command does not run, and so do
  pathspecs that match no file, which is most often a typo. List what the check
  does not read with `exclude`, so a new folder runs it again. Without `--on`,
  every file counts.
- A hit prints one line and exits 0:
  `✓ check already passed on these files · 5m ago · you`. The last part is `you`
  from a terminal, or the run and node that ran it.
- In a workflow, `once: true` on a `verify:` or a tool node does the same, and
  the run logs a `verify.skipped` line (`ork logs` and the UI show it).
- `--force`, or `ORK_ONCE=off`, runs the command anyway. A failing command exits
  with its own code and records nothing.
- Passes are kept in the repository's git folder (`ork-once/`), shared by every
  worktree of it, and pruned past 7 days or 500 entries.

## Seeing where the CPU went

`ork usage --by node` has a `TOOL CPU` column: the seconds of CPU that each
node's tool commands used. It doesn't include the agent sessions' own CPU, and
isn't measured on Windows.

## Runs that push to one branch

Runs never share a worktree, but two that push the same branch race. A node's
`lock:` makes them go in turn, and the second one shows
`waiting for <lock>, held by <run>/<node>` in `ork ps`. How, with the `issues`
workflow that uses it:
[Working on issues in parallel](../issues-in-parallel.md).
