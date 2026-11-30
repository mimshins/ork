# The machine runs share: slots, priority and CPU

Status: **Built** for Ork's tool commands and for a Claude Code or `omp`
session's Bash calls; OpenCode, Command Code and Codex are not covered yet
([L257](./gaps/machine-limits.md)). A build measured again spent about 75% less
on checks ([numbers](../benchmarks/method.md#a-build-measured-again)). Code:
[slot ledger](../packages/core/src/machine/slot-ledger.ts),
[heavy rules](../packages/core/src/project/heavy.ts),
[a node's port](../packages/core/src/run/machine.ts),
[spawn](../packages/nodes/src/spawn.ts),
[tool CPU](../packages/core/src/store/tool-cpu.ts)
([tests](../packages/core/test/slot-ledger.test.ts),
[heavy commands](../packages/nodes/test/heavy-slots.test.ts),
[the `verify.heavy` warning](../packages/core/test/heavy-verify.test.ts),
[CPU](../packages/core/test/tool-cpu.test.ts)). Why:
[ADR-080](../decisions/ADR-080-machine-slots-and-lower-priority.md).

Several runs share one machine, and one full check keeps most of its cores busy.
This spec is what Ork does so that runs stay cool: a few **slots** for heavy
commands, a **lower priority** for what a run starts, and the **CPU** it records
so the next look at heat starts from numbers. The project's side is two
[rules](./project-rules.md#machine-rules); the user's side is
[running several runs at once](../docs/guides/running-workflows/several-runs.md).

## Contents

- [Heavy commands](#heavy-commands)
- [Slots](#slots)
- [Priority](#priority)
- [CPU](#cpu)
- [Around a run](#around-a-run)

## Heavy commands

`heavy` in `project.yaml` is a list of command patterns in the permission
patterns' syntax (`*` is any text; a pattern without `*` matches only that
command, so `vitest run` leaves `vitest run <files>` alone):

```yaml
heavy:
  - pnpm check
  - pnpm test
  - vitest run
```

- **Denied to a checked node.** An agent node with `verify:` gets each pattern
  as a `Bash(…)` deny rule when the project's rules are put under the workflow
  ([precedence](./project-rules.md#precedence)); Ork runs that check, and a
  failed `verify:` goes back to the session with its output. Nodes without
  `verify:` and targeted test runs are never denied.
- **Taking a slot.** A command that matches takes a [slot](#slots) around it: a
  tool node's `command`, a `verify:` and a `before:` step, and a Bash call of a
  session (below).
- **A shell script's commands.** A tool node whose `script:` runs under a shell
  (the default `sh -eu`, or a program named `sh`, `bash` or `zsh`) passes the
  script to `MachinePort.slot` beside its command line, and takes one slot for
  the whole script when any of its commands matches (`isHeavyScript`). The
  splitter (`scriptCommands`) drops blank lines and `#` comments, splits at
  newlines, `;`, `&&`, `||`, `|` and `&` (not the `&` of a redirect such as
  `2>&1`), trims each piece, and drops a leading `VAR=value` and a `then`, `do`
  or `else`. It is a heuristic that only decides whether to wait: it cannot see
  `eval`, a command in a variable, a heredoc or a called script, and a script
  with another interpreter takes no slot ([L363](./gaps/machine-limits.md)).
- **Warned on a node of many copies.** The compiler (`checkHeavyVerify`, from
  `checkRules` with the project) warns with `verify.heavy` at
  `nodes.<id>.verify.command` (or `.script`, matched through `scriptCommands`)
  when a `verify:` runs a heavy command on a node that runs as many copies: one
  with `forEach`, or an `agent.worker` whose `parent` is an `agent.leader` with
  `maxWorkers` above 0. Each copy's check queues for a machine-wide slot, so the
  copies wait on each other's checks; the message suggests a light check there
  and the full one on the owner or at the end. A warning, not an error: the
  project may want it. A worker a leader without `maxWorkers` delegates to runs
  once at a time and is not warned.
- With no `heavy`, nothing is denied, no slot is taken and nothing is warned.

## Slots

A slot is a record in `~/.ork/slots`, shared by every run on the machine, in any
project. `ORK_HEAVY_SLOTS` sets how many at once; anything but a positive
integer is the default, 2.

- **First come, first served.** A command that finds no free slot queues a
  ticket and polls; slots go to tickets in order. A node that holds a `lock:`
  other runs queue behind goes ahead of waiters that do not (its ticket is
  `urgent`; still first come among urgent ones), so a publisher is not held up
  by builds that are still polishing.
- **Atomic.** A record is written whole and linked into a free slot, which fails
  if the slot exists, as the [lease ledger](../packages/runtime/src/lease.ts)
  does.
- **A dead holder frees its slot.** A record or ticket whose process is gone is
  swept by the next waiter, and its slot taken over. `ork doctor` sweeps them
  too, and those of the locks (`~/.ork/locks`), naming each record it removed
  ([ledger checks](../packages/cli/src/doctor/ledger-checks.ts)).
- **Locks share the mechanism.** A node's `lock:`
  ([RFC-016](../rfcs/archived/RFC-016-integration-lock.md)) is a one-slot ledger
  per lock in `~/.ork/locks/<hash of its key>`
  ([lock ledger](../packages/core/src/machine/lock-ledger.ts)); its wait is
  `lock.waiting`, shown as `waiting for <lock>, held by <run>/<node>`.
- **A record holds** a run id, a node id and a pid, and nothing else.

### A wait is shown

When a slot is not free, `slot.waiting` is appended with who holds the slots
(`<run>/<node>`); when it is taken, `slot.taken`
([events](./event-store.md#runs-and-events)). Meanwhile:

- `ork ps` shows the run as `waiting for slot`;
- `ork logs` and `ork tree` say `waiting for a check slot, held by <run>/<node>`
  (the Now column of `ork ui` too: [the Monitor](./ui.md));
- the node's clock, its owners' and the run's stand still, as while it waits on
  a decision, so a command's `timeout` counts from the slot
  ([run control](./run-control.md)).

### A session's Bash call

The pre-call hook Ork already puts in a Claude Code session takes a slot for a
Bash call that matches `heavy`. Waiting is a hold
([ADR-041](../decisions/ADR-041-pause-continue-stop.md)): the hook waits within
the hold window and defers past it, as a pause does. The post-call hook releases
the slot; so does the session's next call, and its end.

On `omp` the same hold request takes the slot: the session's guard asks Ork's
`/hold` endpoint before each call, and `heavy.before` runs for a `Bash` call
after the pause check, within the same window. A slot that does not come in time
is the `defer` answer: the leg ends deferred and, once `heavy.ready()` says a
slot is free, resumes with a message asking the model to make the call again.
The guard frees the slot at once with a `PostToolUse` request from its
`tool_result` handler, which `omp` fires after a call that ran; a call refused
first fires none, so the session's next call and its end are the backstop, as on
Claude Code ([the `omp` page](./runtime/omp-rules.md#pausing-and-heavy-slots)).

### A run slot

A top-level run takes a slot in `~/.ork/run-slots` after `run.started` and
before its first node, and gives it back when it ends in any way
([run cap](../packages/core/src/machine/run-cap.ts)). `ORK_MAX_RUNS` sets how
many (a positive integer; the default is `max(2, floor(cores / 3))`, read by the
process that starts the run). Same ledger, so first come, first served, and a
dead holder's slot is taken over. A run another run calls takes none, so a
caller waiting on its child can't deadlock; a resume takes one again. A wait is
`run.queued` (with who holds the slots) and `run.admitted`; `ork ps` and
`ork tree` say `waiting for a run slot, held by <run>`. A queued run's clock
stands still, and Ctrl-C or `ork stop` ends it without a node having run.

## Priority

`priority: low` (the default) or `normal`. Under `low`, a session and a tool
command start below the `ork` process: under `nice -n 10`
(`PRIORITY_BELOW_NORMAL`), and on macOS under `taskpolicy` utility QoS too, so
they and what they start run lower from the first instruction, and the user's
editor and browser come first. `normal` leaves them. The `ork` process itself
always stays normal, so prompts and the UI answer quickly.

Without `nice` (Windows), Ork lowers the child with `os.setPriority` just after
it starts, which is all Windows gets.

## CPU

A tool command's user and system CPU time, children included, comes from `times`
and rides on its `tool.result` event (`cpu: { userMs, systemMs }`). The
`tool_cpu` table in `~/.ork/state.db` (migration 19, filled from the runs
already stored) keeps one row per command beside the
[usage ledger](./usage.md#the-ledger), so pruning a run keeps it.

- `ork usage --by node` has a `TOOL CPU` column (seconds); the benchmark records
  `tool_cpu_seconds` ([benchmark-run](../.ai/skills/benchmark-run/SKILL.md)).
- Not measured on Windows ([L258](./gaps/machine-limits.md)). A session's own
  CPU (Claude Code, OpenCode, Command Code processes) is not measured at all
  ([L256](./gaps/machine-limits.md)).

## Around a run

Quick changes that go with these, in this repository's own process:

- `pnpm check:changed` runs the static checks and `vitest run --changed`;
  `build`'s leader and `polish` verify with it (its `implement` and `engine`
  nodes verify with `pnpm check:fast`, which takes no slot, and its `docs` node
  with `pnpm check:static`), and the leader and the publish keep `pnpm check`.
  Both skip when they already passed on the same files
  ([check once](./check-once.md)).
- `vitest.config.ts` caps `maxWorkers` at a third of the cores, in a run or not:
  more workers used more CPU for the same tests
  ([check once](./check-once.md#a-cheaper-suite)).
- The overview stream reads a running run's live and paused state from
  `EventStore.controlEvents` (its pause, continue, start and finish events), not
  from every event.
