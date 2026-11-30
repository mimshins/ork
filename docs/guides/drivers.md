# Drivers

A **driver** is how Ork reaches an agent tool: Ork runs that tool's own
command-line program, headless, and reads what it prints. Ork has six drivers. A
workflow, a node, a node's `model` (`claude-code.opus`) or `ork run --driver`
names one by its id.

| Driver             | Runs                                  | Status                                      |
| ------------------ | ------------------------------------- | ------------------------------------------- |
| `claude-code`      | your own `claude`                     | Proven; the one a run takes when it is here |
| `open-code`        | your own `opencode`                   | Proven on a real session                    |
| `command-code`     | your own `cmd`                        | Proven on a real session                    |
| `codex`            | your own `codex`                      | Proven on a real session                    |
| `codex-app-server` | your own `codex` (`codex app-server`) | Built, not yet proven: a run refuses it     |
| `omp`              | your own `omp`                        | Proven on a real session                    |

Each driver passes Ork's tests against a stand-in for its tool, and a proven one
has run a real session; the first four and `omp` have, `codex-app-server` has
not. A driver that has not is refused by `ork validate` and `ork run`
(`not yet proven on a real session`) until it has, and `ork doctor` shows it as
`skip`, so no run takes it. `ork doctor` lists a driver whose tool it can't find
as `skip`, with how to install it. Logins, and what each tool needs:
[Accounts and credentials](./accounts.md).

`ork run --driver <id>` (also `ork resume` and `ork feedback apply`) looks at
that one driver's tool before any session starts. If `ork doctor` wouldn't call
it ready (the tool isn't found, or it isn't signed in), the run stops with the
driver's detail and hint. A driver named on a node, or in a model's prefix, is
checked when its session starts instead, since that node may never run.

`open-code` needs `opencode` 2.3.2 or later: on an older one Ork's tools never
reached the model, so every node ended with no report. `ork doctor` warns about
it; `opencode upgrade` fixes it.

Run Claude models on `claude-code`. Through OpenCode's `commandcode` provider
they fail after their first tool call, an error between OpenCode and that
provider; other models through it work.

## Naming the driver in the model

A `model` may start with its driver and a dot, so a node's tool and model can't
disagree:

```yaml
nodes:
  planner:
    type: agent.leader
    model: claude-code.opus
  reviewer:
    type: agent.worker
    model: command-code.deepseek/deepseek-v4.1-flash
```

The text before the first `.` is the driver when it is one of the six ids; the
rest goes to that tool as written. Anything else is a plain model for the run's
driver, so `deepseek/deepseek-v4.1-flash` still works. A prefixed node needs no
`driver`, and `ork run --driver` does not change it. `driver: open-code` with
`model: claude-code.opus` fails `ork validate`. It works in `defaults.model`, in
an agent file and in a template such as `model: "{{item.model}}"` or
`model: "{{nodes.pick.output.json.model}}"`, which is read when the node's
session starts ([choosing a model](./writing-workflows/choosing-a-model.md)).
`ork validate` can't see a template's driver, so a `driver:` that disagrees with
it fails when the node runs, and a session that resumes on another driver starts
fresh. Which driver a session uses, in order: the model's prefix, `--driver`,
the node's `driver`, `defaults.driver`, the driver ready on your machine.

## What each driver does

Tools differ. Ork writes down what each driver does itself, and a node that
needs more is refused rather than half-run:

| Capability                                     | `claude-code` | `open-code`              | `command-code`           | `codex`                  | `codex-app-server`         | `omp`                    |
| ---------------------------------------------- | ------------- | ------------------------ | ------------------------ | ------------------------ | -------------------------- | ------------------------ |
| Ork's tools (`ask_user`, `delegate`, messages) | yes           | yes                      | yes                      | yes                      | yes                        | yes                      |
| Permission prompts mid-session                 | yes           | no                       | no                       | no                       | yes                        | yes                      |
| Cost in dollars (`budgetUsd`)                  | yes           | yes                      | no, tokens only          | no, tokens only          | no, tokens only            | yes                      |
| Cap in tokens (`budgetTokens`)                 | yes           | yes                      | yes                      | yes                      | yes                        | yes                      |
| A message mid-turn                             | yes           | no (next leg)            | no (next leg)            | no (next leg)            | yes (before the turn ends) | yes (after the call)     |
| Report as structured output                    | yes           | no (Ork's `report` tool) | no (Ork's `report` tool) | no (Ork's `report` tool) | no (Ork's `report` tool)   | no (Ork's `report` tool) |
| Turn limit (`maxTurns`)                        | yes           | yes                      | yes                      | no                       | no                         | no                       |
| A node's own MCP servers (`mcp`)               | yes           | yes                      | no                       | no                       | no                         | no                       |
| Sub-agents (`agent.subagent`)                  | yes           | no                       | no                       | no                       | no                         | no                       |
| A `deny` on a `Read`, `Glob` or `Grep` path    | yes           | yes                      | yes                      | no                       | no                         | yes                      |

A dollar budget on a driver that reports no dollars is not refused, but warned
about (below). Where Ork has a fallback it uses it, and nothing is refused: a
driver without structured output reports through Ork's `report` tool, which
checks the report against the node's schema and sends the violations back to the
model; a message to a driver that can't take one mid-turn arrives when the
session next resumes; permissions are handled as below.

## What `ork validate` and `ork run` refuse

A node asks for something its driver does not do. Each refusal names both:

- `maxTurns` on a driver with no turn limit.
- `mcp` servers on a driver that does not load a node's own servers.
- A leader that delegates, on a driver that can't reach Ork's tools (a worker's
  own `ask_user` and run-time messages are not checked,
  [L234](../../specs/gaps.md)).
- An `agent.subagent` under a leader whose driver does not run subagents.
- A `deny` on a `Read`, `Glob` or `Grep` path, on `codex` or `codex-app-server`:
  Codex has no read tool to gate, so the deny could not hold.
- A driver that is not yet proven (`codex-app-server`, today). For a gate run
  only,
  [`--allow-unproven <id>`](./drivers/gate-run.md#allowing-an-unproven-driver)
  allows one.

`ork validate` checks against `--driver` if you give it, else against the driver
a run would take. `ork run` checks again with the real driver before any session
starts. To see every node against one driver:

```sh
ork validate --driver claude-code
```

A workflow that uses a feature only one driver has runs only on that driver;
`ork validate` says so before a run. More:
[troubleshooting](./troubleshooting/setup.md).

## What `ork validate` warns about

`budgetUsd` on a node, or `limits.budgetUsd` on the workflow, can't see a
session on a driver that reports no dollars (`command-code`, `codex`). Each is a
warning, and the run goes on:

- A node with only `budgetUsd`: "only budgetTokens applies on command-code". Add
  `budgetTokens`, which every driver can keep
  ([budgets in tokens](./models-and-budgets/models-and-limits.md#budgets-in-tokens)).
- A node under the workflow's `limits.budgetUsd`: "that limit can't see its
  sessions". Add `limits.budgetTokens`. The starter workflow `ork init` writes
  sets `limits.budgetUsd`, so on `command-code` it warns until you add one.

`ork run` prints the same warnings on stderr and starts anyway.

## Permissions: denied unless allowed

`claude-code` asks you when a tool isn't allowed, and the question shows up in
`ork decide` ([permissions](./permissions.md) says what it allows or refuses
without asking); `omp` can ask too, for a tool its Ork-written settings do not
list ([omp](./drivers/omp.md)), and so can `codex-app-server`, for a command or
file change Codex's sandbox would refuse, answered once and never for the
session ([Codex app-server](./drivers/codex-app-server.md)). `open-code`,
`command-code` and `codex` have no way to ask in the middle of a session, so Ork
**denies by default**: the node's `allow` and `deny` lists are written as that
tool's own rules, and everything else is refused. A node that would have been
asked about on `claude-code` is refused here, and the session sees the refusal
and goes on without it. Give the node the tools it needs in its `allow` list.

On `codex`, `command-code` and `omp`, Ork's own reads and the filters and
printers listed in [permissions](./permissions.md#reads-ork-already-knows) need
no rule either: a shell line is allowed when every command in it is covered by
an `allow` rule or is one of those reads, each path is inside the node's
worktree, and the line has no `cd` and no `$VAR`, `~` or glob. A `deny` rule, an
`only` list and a read-only node's `extract` refusal still win. `open-code` gets
none of this: OpenCode matches a rule against the whole command text, a redirect
included, so a rule for `ls` could also allow `ls > file`. A read there needs an
`allow` rule.

When one of these four drivers refuses the same tool three times in one node,
Ork files a [feedback](./feedback/reading.md#where-it-comes-from) item
(`tool.refused`) that names the tool.

`ork run --yolo` turns this around for one run, on every driver: nothing is
asked, and every tool is allowed but what a node's `deny` list refuses
([with no permission prompts](./running-workflows/running-and-answering.md#with-no-permission-prompts---yolo)).

On `command-code`, the rules read as Claude Code's do. A shell line is checked
command by command: `git status && pnpm test` needs both `Bash(git:*)` and
`Bash(pnpm:*)` (or rules like them), and a deny on either refuses the line.
Output may go only to `/dev/null` or another stream (`2>&1`); a line Ork can't
read, with another redirect, a `$(…)` or backtick substitution, or an unclosed
quote, runs only under a plain `Bash` rule. Reading inside the worktree needs no
rule; a path outside it (after links are followed, and anything under `~`) needs
a `Read` rule.

## Command Code runs one session per checkout

Command Code keeps Ork's connection in a per-folder setting, so two sessions in
one checkout can't run together. A second waits for the first; the log says
`waiting for <checkout>: Command Code runs one session per checkout`. Ork adds
its entry before the session and removes it after, even after a crash (the next
Command Code session, or `ork doctor`, cleans up what a crash left), and leaves
your other entries as they were.

- `ork validate` **warns** where nodes could wait on each other, such as
  `shared` siblings. Give them `isolation: worktree`, or run them on another
  driver.
- `ork validate` and `ork run` **refuse** a Command Code node that owns another
  node in the same checkout: the owner holds the checkout while it waits for the
  worker, and the worker waits for the owner, so neither would finish. Give the
  worker `isolation: worktree`, or run one of them elsewhere. A Command Code
  leader can still delegate to a `claude-code` worker.

## What stays out of a session

`claude-code` and `open-code` keep your machine's own setup out of a session
([skills and context](./skills-and-context.md)): they load no MCP server but
Ork's and the ones the node names. Command Code still loads your own skills,
memory and MCP servers; Ork blocks the calls a node did not allow, but those
servers start. Codex ignores your config and turns plugins off, but still shows
your own skills ([Codex](./drivers/codex.md#what-a-codex-session-loads)).
`codex-app-server` cannot ignore your config: your `~/.codex/config.toml` and
execution-policy rules still load
([Codex app-server](./drivers/codex-app-server.md#what-holds-a-node-to-its-rules)).
`omp` starts with its skills, rules and other tools' files and MCP servers off,
but keeps the rest of your own `omp` settings
([omp](./drivers/omp.md#what-an-omp-session-loads)). A project's own `.mcp.json`
is never touched.

## What the onboarding sessions read

[`ork onboard`](./onboarding.md) runs two built-in workflows on the driver you
pick, and its sessions read your repository, which may not be yours. They ask
the session to ignore your project's instructions and skills, and only
`claude-code` does: it drops `CLAUDE.md`, `.claude/rules`, `AGENTS.md` and the
project's skills (not `.claude/settings.json`, hooks included). `open-code`
still loads the repository's `AGENTS.md`. `command-code` still loads
`AGENTS.md`, `.commandcode/skills` and `.commandcode/agents`, and your own
skills, memory and mods. Nothing warns about it. The proposer's `Read`, `Grep`
and `Glob` stay in your project by its prompt alone on `claude-code` and
`command-code`.

On `open-code`, a node can't load a server named `ork` or starting with `ork_`.
OpenCode names a tool `<server>_<tool>`, so its tools could pass for Ork's own
`ork_<tool>`. The node fails before its session starts, with an error that names
the server; rename it in `.mcp.json`. A name such as `orkish` or `my_ork_x` is
fine.

## Contents

- [Codex](./drivers/codex.md)
- [Codex app-server](./drivers/codex-app-server.md)
- [omp](./drivers/omp.md)
- [Gate runs and driver debugging](./drivers/gate-run.md)
