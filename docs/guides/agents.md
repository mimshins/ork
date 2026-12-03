# Agents

An **agent** is who does an agent node's work: its role, its model, the tools it
may use, what it reports. A **node** is a place in the flow: its task, its
owner, its edges. Define an agent once, and any node can take it.

## A node that takes an agent

```yaml
nodes:
  approver:
    type: agent.worker
    agent: approver # who does the work
    prompt: Decide whether {{nodes.builder.output.branch}} is ready to merge.
```

The `prompt` is the agent's task for this node. Anything you set on the node
wins over the agent: give the same `reviewer` agent `model: opus` on one node
and leave it on the agent's model on another. A node without `agent` is a plain
node and works as before.

The agent's role is added to the node's system prompt as `# Your role: <name>`.
Its output fields can be read by the node's edges: an approver agent with
`output: { schema: { verdict: [approve, escalate] } }` lets
`when: verdict == 'approve'` work on any node it fills.

## Where agents come from

From lowest to highest precedence, when two have the same name:

| Where                         | Files                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| **Ork**                       | `ork-implementer` and `ork-reviewer`, which ship with Ork                                |
| **You**                       | `~/.ork/agents/<name>.md`                                                                |
| **Your project's tools**      | `.ai/agents/`, `.opencode/agents/`, `.claude/agents/`: what Claude Code and OpenCode use |
| **Your project's Ork agents** | `.ork/agents/<name>.md`                                                                  |
| **The workflow**              | its own `agents:` section                                                                |

Your project's existing agents work as they are: if `.claude/agents/reviewer.md`
exists, a node can say `agent: reviewer`. Linked folders are followed, so a
project that keeps one `.ai/agents/` folder and links `.claude/agents` and
`.opencode/agents` to it has each agent once. Ork doesn't look in
`.commandcode/agents` or `.codex/agents` for an `agent:`; Command Code and Codex
load those folders themselves in their own sessions
([what each driver loads](./drivers.md)).

```console
$ ork agents list           # --source project|user|builtin, --ids, --limit, --json
documenter   project  .ai/agents/documenter.md (via .opencode/agents, .claude/agents)  Use when turning PRDs …
implementer  project  .ai/agents/implementer.md (via .opencode/agents, .claude/agents)  Use when writing …
reviewer     project  .ai/agents/reviewer.md (via .opencode/agents, .claude/agents)  Use when reviewing …
```

`ork agents show <name>` prints one in full; `ork context explain <wf> <node>`
names the agent that fills a node.

## An agent's files

An agent is a markdown file every tool can read, plus an optional file of Ork's
settings beside it:

```markdown
---
name: approver
description: Decides whether a reviewed branch is ready to merge.
---

You approve merges. Approve when it meets its spec and the reviews passed;
escalate to a human when anything is doubtful. Say why.
```

```yaml
# approver.agent.yaml: Ork's settings, which other tools never see
model: claude-code.opus
isolation: readonly
output:
  schema:
    verdict: [approve, escalate]
```

The settings file takes what an agent node takes: `model`, `effort`, `driver`,
`skills`, `context`, `isolation`, `budgetUsd`, `budgetTokens`, `maxTurns`,
`practices`, `tools` and `output`. Paths in `skills` and `context` are relative
to the agent's own folder. Claude Code's `model:`, `tools:` and
`disallowedTools:` in the markdown are used too: `tools: Read, Grep` leaves the
agent only those built-in tools (`tools.only`), and Ork's own tools stay. The
settings file wins.

Ork's settings live in their own file, so other tools never see them.

## Adding and removing agents

```console
$ ork agents add approver --description "Decides whether a branch is ready to merge." --model opus
created .ork/agents/approver.md
created .ork/agents/approver.agent.yaml
$ ork agents add reviewer --from reviewer --model opus   # copy a project agent into .ork/agents
$ ork agents rm approver
```

`--user` uses your own `~/.ork/agents/` instead. A new agent's role starts as
"You are <name>." and its description: edit the markdown to write the real one.
Ork writes only its own folders (`.ork/agents/`, `~/.ork/agents/`), never a
tool's folder such as `.claude/agents`; [link](#linking-your-tools-to-ork) those
to `.ork/` so your other tools see the agents you add.

## Linking your tools to `.ork/`

Keep your agents and skills in one place, `.ork/agents/` and `.ork/skills/`, and
let your other tools read them through links:

```console
$ ork link
linked  .claude/agents → .ork/agents
linked  .claude/skills → .ork/skills
kept    .ai/agents is a real folder, left as it is
```

With no tools named, `ork link` links the ones your project already uses (it has
a `.claude/`, `.opencode/`, `.omp/`, `.agents/` or `.ai/` folder); name them to
add others:

```sh
ork link claude opencode
```

`ork init` does this too, unless you pass `--no-link`.

It only ever creates links. A real folder, or a link you made to somewhere else,
is kept as it is, so a project that keeps its agents in `.ai/` loses nothing.
`ork link --check` shows each folder's state without changing anything, and
`ork doctor` reports a missing or broken link. Commit the links and `.ork/`
together; an empty `.ork/` folder gets a `.gitkeep` so the links work in a fresh
clone.

To make `.ork/` the origin in a project that keeps its agents elsewhere, such as
`.ai/`, run `ork migrate --agents`: it moves the files into `.ork/agents/` and
`.ork/skills/` and points `.ai/agents`, `.claude/agents` and the rest at them,
after showing the plan
([Projects: moving into the repository](./projects/moving-into-the-repository.md#moving-into-the-repository)).

## Agents in a workflow file

A workflow can define its own agents, which win over every other source and
travel with the file:

```yaml
agents:
  security-reviewer:
    description: Reviews a branch for security issues.
    instructions: You review for security … Report changes_requested or pass.
    model: claude-code.opus
    isolation: readonly
```

The `software-factory` and `pr-review` [examples](./examples.md) are written
this way.

## Keeping a session to its step

A project may run its own agent process: a documenter, an implementer, a
reviewer, a human who approves. In an Ork run, each of those steps is another
node, so Ork keeps a session from doing the others':

- **It says so.** Every Claude session is told it is one node of an Ork
  workflow: do only its step; never start another step's role agent (a
  documenter, implementer, reviewer or PR shepherd) as a subagent, except
  [sub-agent nodes](./leaders-and-delegation.md) it owns; a human gate (a
  review, an approval, the choice to commit or open a pull request) is not its
  to wait for or ask; ask with `ask_user`; never stage, commit, push or post
  unless its brief says the node does.
- **`AskUserQuestion` is denied.** A headless session has nobody to answer
  Claude Code's own question prompt, so `ask_user` is the channel. A node that
  does want it names `AskUserQuestion` in its `tools.allow` (or `tools.only`).
- **`agents: isolate` closes the other agents.** Set it in
  [`.ork/project.yaml`](./project-rules.md) or in a workflow's `rules:` (the
  workflow's wins); the default is `open`:

  ```yaml
  rules:
    agents: isolate
  ```

  A node's session then gets an `Agent(<name>)` deny, and the older
  `Task(<name>)`, for each agent that fills another node of the workflow. It is
  never its own agent, or the agents of its own sub-agent nodes. The match is by
  the agent's name in the workflow, so an agent file under a different `name:`
  is not denied.

To keep Ork's own words out of the repository, see the `quiet` practice
([built-in practices](./skills-and-context.md#built-in-practices)).

For the full rules: [the workflow format](../../specs/workflow-format/agents.md)
and [context](../../specs/context.md#agents).
