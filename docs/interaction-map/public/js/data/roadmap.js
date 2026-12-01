/**
 * @file The roadmap: Ork's milestones and what each holds, with the commits
 *   that shipped it. A milestone's progress is worked out from its items, never
 *   stored. `pnpm map:check` checks every commit, date and doc link, and lists
 *   commits on `main` that no item names. Keep it true in the same change that
 *   ships an item ([roadmap.md](../../../roadmap.md)).
 */

/**
 * - `done`: shipped on `main`, with the commits that did it.
 * - `active`: being built now.
 * - `next`: the next thing to build.
 * - `planned`: specified or designed, not started.
 * - `waiting`: ready, held for a decision.
 *
 * @typedef {"done" | "active" | "next" | "planned" | "waiting"} Progress
 */

/**
 * @typedef {object} RoadmapItem
 * @property {string} id Unique on the roadmap.
 * @property {string} title What it is, in a few words.
 * @property {Progress} status
 * @property {string} [detail] One or two sentences; backticks for code.
 * @property {string[]} [commits] Short hashes on `main`, oldest first.
 * @property {string} [date] `YYYY-MM-DD` it shipped: its newest commit's date.
 * @property {string[]} [docs] Repository paths, optionally with `#anchor`.
 */

/**
 * @typedef {object} Milestone
 * @property {string} id E.g. `m1c`.
 * @property {string} title E.g. `M1c · Engine`.
 * @property {string} goal What it delivers, in one sentence.
 * @property {RoadmapItem[]} items In build order.
 */

/** @type {Milestone[]} */
export const MILESTONES = [
  {
    id: "m0",
    title: "M0 · Bootstrap",
    goal: "A public monorepo with CI, the house rules, and the process for building the rest.",
    items: [
      {
        id: "monorepo",
        title: "Monorepo, CI and licence",
        status: "done",
        detail:
          "pnpm workspaces running TypeScript from source, oxlint and oxfmt, vitest, GitHub Actions pinned by SHA, MIT.",
        commits: ["e94370f"],
        date: "2026-10-30",
        docs: ["README.md", "AGENTS.md"],
      },
      {
        id: "spec-driven",
        title: "Spec-driven development and releases",
        status: "done",
        detail:
          "Task specs, RFCs and ADRs for design changes; the design split into specs; changesets and one bundled CLI.",
        commits: ["122e306"],
        date: "2026-10-30",
        docs: [
          "decisions/ADR-001-spec-driven-development.md",
          "runbook/development/release.md",
        ],
      },
      {
        id: "interaction-map",
        title: "Interaction map",
        status: "done",
        detail:
          "An interactive map of how Ork works, with an honest status on every card, checked against the code.",
        commits: ["8f1ddd3", "81b9d83", "5f50dca", "5652c4d"],
        date: "2026-10-30",
        docs: ["docs/interaction-map/README.md"],
      },
      {
        id: "feedback-design",
        title: "Feedback loop, designed",
        status: "done",
        detail:
          "How runs capture friction and turn it into fixes and lessons, and the Discussions forms for sharing it. Building it is M1d and M2.",
        commits: ["2108936", "34f873a"],
        date: "2026-10-30",
        docs: ["specs/feedback.md"],
      },
    ],
  },
  {
    id: "m1a",
    title: "M1a · Schema",
    goal: "Workflows as git-friendly YAML, validated before anything runs.",
    items: [
      {
        id: "format",
        title: "Workflow file format",
        status: "done",
        detail:
          "The Zod model, canonical YAML that round-trips byte for byte, and a JSON Schema for editor autocomplete.",
        commits: ["e94370f"],
        date: "2026-10-30",
        docs: ["specs/workflow-format.md"],
      },
      {
        id: "compiler",
        title: "Graph compiler, `ork init`, `ork validate`",
        status: "done",
        detail:
          "Ownership rules, loops that need `maxRounds`, safe expressions, and errors with YAML line numbers.",
        commits: ["8f1ddd3"],
        date: "2026-10-30",
        docs: ["specs/graph-compiler.md", "specs/expressions.md"],
      },
    ],
  },
  {
    id: "m1b",
    title: "M1b · Runtime",
    goal: "One agent node runs end to end on the user's own account.",
    items: [
      {
        id: "doctor",
        title: "`ork doctor`",
        status: "done",
        detail:
          "Checks node, git, `claude`, `gh` and `aws` logins, and reports them; Ork never handles credentials.",
        commits: ["8f1ddd3"],
        date: "2026-10-30",
        docs: ["specs/cli/worktrees-agents-context-and-doctor.md#doctor"],
      },
      {
        id: "drivers",
        title: "Runtime port and both drivers",
        status: "done",
        detail:
          "The Agent SDK and the headless `claude` CLI behind one port, with Ork's MCP tools and the report as structured output.",
        commits: ["924b06b"],
        date: "2026-10-30",
        docs: ["specs/runtime.md"],
      },
      {
        id: "run-node",
        title: "`ork run --node`",
        status: "done",
        detail:
          "Runs one agent node with a live transcript, questions and permission prompts on the terminal.",
        commits: ["a4fb707"],
        date: "2026-10-30",
        docs: ["specs/cli/running-and-runs.md#running-one-node"],
      },
    ],
  },
  {
    id: "m1c",
    title: "M1c · Engine",
    goal: "`ork run` runs a whole workflow: edges, loops, worktrees, delegation, compiled context.",
    items: [
      {
        id: "scheduler",
        title: "Scheduler and built-in node types",
        status: "done",
        detail:
          "Edges, joins, routers, bounded loops, tool nodes, human gates, the run budget and concurrency.",
        commits: ["c5dcaa4"],
        date: "2026-10-30",
        docs: ["specs/scheduler.md"],
      },
      {
        id: "worktrees",
        title: "Worktrees and `ork worktrees`",
        status: "done",
        detail:
          "A worktree per writing node beside the clone, merges into the owner, and a command to list and clean them.",
        commits: ["e748034"],
        date: "2026-10-30",
        docs: ["specs/worktrees.md"],
      },
      {
        id: "practices",
        title: "Built-in practices",
        status: "done",
        detail:
          "Caveman and ponytail on by default, with a `practices:` block to turn them off for a node or a subtree.",
        commits: ["57c8faf"],
        date: "2026-10-30",
        docs: ["specs/context.md#built-in-practices"],
      },
      {
        id: "registries",
        title: "Integrations behind registries",
        status: "done",
        detail:
          "One adapter per CLI tool and Claude driver, so adding GitLab or GCP is one file and one line.",
        commits: ["858293a"],
        date: "2026-10-30",
        docs: ["decisions/ADR-022-integration-registry.md"],
      },
      {
        id: "delegation",
        title: "Delegation and leader resume",
        status: "done",
        detail:
          "`delegate` and `spawn_worker` run a leader's children in parallel and merge them back; a re-entered leader resumes its session.",
        commits: ["515ad36"],
        date: "2026-10-30",
        docs: ["specs/scheduler.md#delegation"],
      },
      {
        id: "effort",
        title: "Per-node effort",
        status: "done",
        detail:
          "`effort:` next to `model:` on each agent node and in `defaults`.",
        commits: ["d178455"],
        date: "2026-10-30",
        docs: ["specs/workflow-format.md"],
      },
      {
        id: "context-compiler",
        title: "Context compiler",
        status: "done",
        detail:
          "The layers and their precedence, Ork's skills as an `ork` plugin per node, project skills switched off when shadowed, and `ref.skill` diagnostics.",
        commits: ["8e990c2"],
        date: "2026-10-30",
        docs: ["specs/context.md", "decisions/ADR-023-context-compiler.md"],
      },
      {
        id: "context-explain",
        title: "`ork context explain`",
        status: "done",
        detail:
          "Prints a node's resolved layer stack: where each item came from, what was shadowed, and estimated tokens.",
        commits: ["8e990c2"],
        date: "2026-10-30",
        docs: ["specs/cli/worktrees-agents-context-and-doctor.md#context"],
      },
    ],
  },
  {
    id: "release",
    title: "Release · 0.1.0",
    goal: "`@krapht/ork` on npm.",
    items: [
      {
        id: "docs-center",
        title: "User docs center",
        status: "done",
        detail:
          "A short README that links everything; `docs/` with installation (macOS, Linux, Windows via WSL), a quickstart and guides; contributor docs in CONTRIBUTING.md.",
        commits: ["573749c"],
        date: "2026-10-30",
        docs: [
          "docs/README.md",
          "docs/getting-started/installation.md",
          "CONTRIBUTING.md",
        ],
      },
      {
        id: "logo",
        title: "Logo",
        status: "done",
        detail:
          "A phosphor fan mark: an amber owner node handing work down three fading green beams, then the final prompt mark on the logotype's pixel grid, with the favicon and device icons.",
        commits: ["61bcdd9", "25435a9", "902a563"],
        date: "2026-10-30",
        docs: ["assets/logo/README.md"],
      },
      {
        id: "gaps-closed",
        title: "Close the gaps register",
        status: "done",
        detail:
          "Every gap built: sub-agents run in their owner's session, messages survive a resume, a late message gets one more turn, built-in `ork:*` skills and `ork-*` agents, `ork resume --detach`, feedback notes and restore. Limits fixed: readonly nodes read git, agents' Claude Code `tools`, cut-off sessions resume, `ork projects move`; CI pinned. The other limits wait for the M2 review.",
        commits: [
          "c8cafe9",
          "8db91a2",
          "73cc4d2",
          "06a6370",
          "0dc3c5c",
          "bf31afe",
        ],
        date: "2026-11-02",
        docs: ["specs/gaps.md"],
      },
      {
        id: "first-release",
        title: "First npm release",
        status: "done",
        detail:
          "`@krapht/ork` 0.1.0 is on npm, published by the release workflow with provenance once the gaps register was closed; `npm install --global @krapht/ork` installs it.",
        commits: ["378fa98"],
        date: "2026-11-01",
        docs: [
          "runbook/development/release.md",
          "docs/getting-started/installation.md",
        ],
      },
      {
        id: "update-notice",
        title: "New-version notice and `ork upgrade`",
        status: "done",
        detail:
          "A daily background check of the npm registry ends a later command with a one-line notice; `ork upgrade` upgrades through the package manager that installed Ork, after asking. Off in CI, without a terminal, or with `ORK_NO_UPDATE_CHECK=1`.",
        commits: ["25c965a"],
        date: "2026-11-02",
        docs: [
          "decisions/ADR-038-update-notice-and-upgrade.md",
          "specs/cli/updates.md",
        ],
      },
      {
        id: "alpha-channel",
        title: "1.0.0-alpha.0",
        status: "done",
        date: "2026-11-08",
        commits: ["68129b3", "6e2d9fc", "7d8c09b", "36dc0e4"],
        detail:
          "1.0.0 comes through pre-release channels, `alpha`, then `beta`, then `rc`, each Changesets pre mode, and every pre-release is `latest` too. `main` is in pre mode with `alpha`, and 1.0.0-alpha.0 is out: the update check offers the newest version across the `latest`, `alpha`, `beta` and `rc` tags, and a `canary` only to someone running a canary; the release moves `latest` to a just-published pre-release, and fails the run when npm is too slow to list it; a run takes the Claude driver ready on its machine when the workflow names none.",
        docs: ["runbook/development/release.md", "specs/cli/updates.md"],
      },
      {
        id: "clean-sessions",
        title: "Clean Claude sessions",
        status: "done",
        date: "2026-11-08",
        commits: ["953d990", "9c0ee69"],
        detail:
          "In 1.0.0-alpha.1: a run's sessions load no MCP server but Ork's and no auto-memory, and keep the per-machine prompt sections out of the cached prefix, on both drivers; `ork run --machine-claude` (or the Run workflow box) loads the machine's setup for a run, recorded for its resumes and called runs. A probe measured $0.113 loose against $0.032 strict for the same task (ADR-065).",
        docs: [
          "decisions/ADR-065-clean-claude-sessions.md",
          "specs/runtime/what-a-session-loads.md",
        ],
      },
      {
        id: "named-mcp-servers",
        title: "A node names its MCP servers",
        status: "done",
        date: "2026-11-08",
        commits: ["0485790"],
        detail:
          "A leader, a worker or `defaults` takes `mcp: [name]`: those servers from the project's `.mcp.json` load beside Ork's, still under strict MCP, on both drivers, and every other node stays clean. A name the file lacks is a validate error. `feature`'s design and a11y and `qa-pass`'s qa get `chrome-devtools` (ADR-067).",
        docs: [
          "decisions/ADR-067-nodes-name-mcp-servers.md",
          "specs/runtime/what-a-session-loads.md",
        ],
      },
      {
        id: "readable-gates",
        title: "Readable gates",
        status: "done",
        commits: ["aa3b231"],
        date: "2026-11-08",
        detail:
          "A gate takes a `document` beside a short question, stored on the decision and kept out of events. The Decisions panel renders Markdown (no raw HTML), folds long text, opens the document in a dialog and filters by workflow and run; `ork decide` prints or offers it and takes `--workflow` and `--document`. This repository's `plan` and `rfc` gates give their document this way, and a gate's text never shows raw JSON (ADR-068, ADR-069).",
        docs: [
          "decisions/ADR-068-gate-document-and-readable-text.md",
          "decisions/ADR-069-markdown-view-parser.md",
          "specs/messaging.md#decisions",
          "specs/ui/panels-decisions-readable.md",
          "specs/gaps/readable-gates-limits.md",
        ],
      },
      {
        id: "canary",
        title: "Canary snapshots",
        status: "active",
        commits: ["742efac"],
        detail:
          "Built and on `main`: experimental features behind an opt-in (`experimental: [...]` in the project, or `ORK_EXPERIMENTAL`), off by default and listed by `ork doctor`, from one registry of names, empty until the first experiment. A manual workflow (dry run by default) publishes a snapshot from `main` as `1.0.0-canary-<date>-<sha>` under the `canary` tag, never `latest`; the update check offers it only to someone running a canary. Left: the first dispatch of the Canary workflow. It has not been run, so no canary is published yet.",
        docs: [
          "decisions/ADR-066-experiments-registry.md",
          "specs/project-rules.md#experiments",
          "runbook/development/release.md",
          "specs/cli/updates.md",
          ".github/workflows/canary.yml",
        ],
      },
      {
        id: "beta-rc",
        title: "Beta, rc, then 1.0.0",
        status: "planned",
        detail:
          "When the maintainer says: `changeset pre enter beta`, then `rc`, each release staying `latest` too; `changeset pre exit` gives 1.0.0.",
        docs: ["runbook/development/release.md"],
      },
    ],
  },
  {
    id: "m1d",
    title: "M1d · Human loop",
    goal: "Watch, steer and answer a run while it works, and keep everything it did.",
    items: [
      {
        id: "event-store",
        title: "Event store, `ork logs`, `ps`, `tree`",
        status: "done",
        detail:
          "Every run event in `~/.ork/state.db` (built-in SQLite) and a JSONL file per run, secrets masked, and the commands that replay them; tool programs a workflow needs are checked before it starts.",
        commits: ["41c35c9"],
        date: "2026-10-30",
        docs: ["specs/event-store.md", "decisions/ADR-024-event-store.md"],
      },
      {
        id: "bus",
        title: "Message bus",
        status: "done",
        detail:
          "`send_message` and `read_inbox` along the ownership tree and declared channels: a one-line notice at the recipient's next step, mid-turn, and the body pulled when it reads.",
        commits: ["7715239"],
        date: "2026-10-30",
        docs: ["specs/messaging.md", "decisions/ADR-025-message-bus.md"],
      },
      {
        id: "owner-escalation",
        title: "Escalation to a live owner",
        status: "done",
        detail:
          "A loop out of rounds asks the leader that owns its nodes while that leader's session is live (it replies with `answer`), and you only when it cannot.",
        commits: ["7715239"],
        date: "2026-10-30",
        docs: ["specs/scheduler.md#loops"],
      },
      {
        id: "decisions",
        title: "Decision queue, `ork decide`, `stop`, `--detach`",
        status: "done",
        detail:
          "Every question, permission prompt and gate in one inbox, answered from the run's terminal or `ork decide` in any other (first wins); `ork stop` and background runs, woken on a per-run socket.",
        commits: ["393e7e3"],
        date: "2026-10-30",
        docs: ["specs/messaging.md", "specs/cli.md"],
      },
      {
        id: "chat",
        title: "`ork chat`",
        status: "done",
        detail:
          "Talk to a node while it runs (your message reaches it at its next step) or after, by resuming its own session; the exchange goes in the run's log.",
        commits: ["8491499"],
        date: "2026-10-30",
        docs: ["specs/cli.md", "specs/messaging.md#chat"],
      },
      {
        id: "resume",
        title: "`ork resume`",
        status: "done",
        detail:
          "Continue a stopped, failed or crashed run under its own id: finished nodes keep their results (replayed from its events), the rest run again, in the worktrees it left.",
        commits: ["bf1ab4f"],
        date: "2026-10-30",
        docs: [
          "specs/cli/resuming-a-run.md",
          "decisions/ADR-026-resume-by-replay.md",
        ],
      },
      {
        id: "claims",
        title: "`claim` and `release`",
        status: "done",
        detail:
          "Parallel writers claim files, folders or names before they edit; an overlapping claim is refused with who holds it, and released claims are announced.",
        commits: ["06c557b"],
        date: "2026-10-31",
        docs: [
          "specs/messaging.md#claims",
          "decisions/ADR-027-advisory-claims.md",
        ],
      },
      {
        id: "feedback-capture",
        title: "Feedback capture",
        status: "done",
        detail:
          "The `feedback` tool, six system signals from a run's events, fingerprints grouping records into items, and `ork feedback list | show | dismiss`.",
        commits: ["60dc067"],
        date: "2026-10-31",
        docs: [
          "specs/feedback.md",
          "decisions/ADR-028-feedback-capture.md",
          "docs/guides/feedback.md",
        ],
      },
      {
        id: "examples",
        title: "`software-factory` and `pr-review` examples",
        status: "done",
        detail:
          "Both ran end to end on the CLI driver, locally, with every gate kept; the run showed readonly nodes after a leader need its worktree, now theirs.",
        commits: ["ca3542a"],
        date: "2026-10-31",
        docs: [
          "docs/guides/examples.md",
          "examples/pr-review.ork.yaml",
          "decisions/ADR-029-readonly-follows-its-input.md",
        ],
      },
    ],
  },
  {
    id: "m1e",
    title: "M1e · Projects",
    goal: "Ork as mechanism, the project as policy: agents registered once and assigned to nodes, project rules for everything Ork does on its own, and a project's whole process movable into `.ork/`.",
    items: [
      {
        id: "agents",
        title: "Agents, registered and assigned to nodes",
        status: "done",
        detail:
          "An agent is a portable `<name>.md` plus an optional `<name>.agent.yaml`; an agent node takes `agent:` and its prompt is the task. Sources are layered: built-in, `~/.ork/agents`, the project's (and its tool folders'), the workflow's own.",
        commits: ["9a5e215"],
        date: "2026-10-31",
        docs: [
          "specs/workflow-format/agents.md",
          "specs/context.md#agents",
          "decisions/ADR-030-agents-fill-nodes.md",
          "docs/guides/agents.md",
        ],
      },
      {
        id: "link",
        title: "`.ork/` as the origin, tool folders linked",
        status: "done",
        detail:
          "`ork link` points `.claude/`, `.opencode/`, `.agents/` and `.ai/` folders at `.ork/agents` and `.ork/skills`, one adapter per tool; it only creates, `ork init` links the tools in use, and `ork doctor` reports the links.",
        commits: ["5c67061"],
        date: "2026-10-31",
        docs: [
          "specs/cli/worktrees-agents-context-and-doctor.md#linking-tool-folders",
          "decisions/ADR-031-ork-is-the-origin.md",
          "docs/guides/agents.md#linking-your-tools-to-ork",
        ],
      },
      {
        id: "rules",
        title: "Project rules",
        status: "done",
        detail:
          "`.ork/project.yaml` and a workflow's `rules:`: `commit: never` (detached worktrees, work handed over as patches), `merge: patch | never`, branch, worktree and base templates, permissions, defaults and context; `ork worktrees` reads what runs recorded. `session: resume` on any agent node.",
        commits: ["00a2597"],
        date: "2026-10-31",
        docs: [
          "specs/project-rules.md",
          "decisions/ADR-032-project-rules.md",
          "decisions/ADR-033-session-resume-on-any-node.md",
          "docs/guides/project-rules.md",
        ],
      },
      {
        id: "tool-git",
        title: "`tool.git` node",
        status: "done",
        detail:
          "The user's own `git` as a node, so a commit is an explicit step after the gates: `add` and `commit` without an `allow`, `push` only when listed; its output has the staged changes and `head` for a gate to show. Clean keeps a commit on no branch.",
        commits: ["aff72f8"],
        date: "2026-10-31",
        docs: [
          "specs/workflow-format.md",
          "decisions/ADR-034-tool-git.md",
          "docs/guides/project-rules.md#committing-as-a-step",
        ],
      },
      {
        id: "register",
        title: "Register a project from outside the repo",
        status: "done",
        detail:
          "`ork register` and `ork projects`: workflows, rules, runs, lessons and agents in `~/.ork/projects/<id>/`, nothing written into the repository; an attached workflow reads the repository as if it were in `.ork/workflows/`. `ork init` records the in-repo project.",
        commits: ["41e2167"],
        date: "2026-10-31",
        docs: [
          "specs/projects.md",
          "decisions/ADR-035-projects-in-repo-or-attached.md",
          "docs/guides/projects.md",
        ],
      },
      {
        id: "migrate",
        title: "`ork migrate`",
        status: "done",
        detail:
          "Moves an attached project into `.ork/` with its runs; `--agents` moves the agents and skills (se-backend's `.ai/`) into `.ork/` and relinks every tool folder; a checked plan, asked first, nothing committed. `--from-agents` drafts a gated workflow: the agents in order, a reviewer loop, a gated commit under `commit: never`.",
        commits: ["be69fb8"],
        date: "2026-10-31",
        docs: [
          "specs/projects.md#migrating",
          "decisions/ADR-036-ork-migrate.md",
          "docs/guides/projects/moving-into-the-repository.md#moving-into-the-repository",
        ],
      },
      {
        id: "se-backend",
        title: "A real project end to end",
        status: "done",
        detail:
          "se-backend (a local clone) registered from outside with `commit: never`, its `<type>/<slug>` worktrees and `origin/main`; its process drafted from its agents and run on haiku with every gate answered through `ork decide`, committing on the new branch for $0.03. It showed a workflow's branch missing from `ork worktrees` (fixed) and agents diverging in separate worktrees (L21).",
        commits: ["79147f2"],
        date: "2026-10-31",
        docs: [
          "docs/guides/projects/a-worked-example.md#a-worked-example-a-project-with-its-own-process",
          "specs/gaps.md",
        ],
      },
    ],
  },
  {
    id: "m2",
    title: "M2 · UI",
    goal: "`ork ui`: design, run and watch workflows in the browser, on the same engine.",
    items: [
      {
        id: "server",
        title: "Local server",
        status: "done",
        detail:
          "`ork ui` and `@krapht/ork-server`: a JSON API with live event streams on 127.0.0.1, on `node:http` with a typed contract and client. One more client of the store and the sockets: it runs nothing, starts runs detached, and sits behind a per-start token that becomes a cookie. A placeholder page lists runs and decisions live.",
        commits: ["53e1826"],
        date: "2026-11-02",
        docs: [
          "specs/server.md",
          "decisions/ADR-039-local-server.md",
          "docs/getting-started/installation.md#the-browser-view",
        ],
      },
      {
        id: "monitor",
        title: "Monitor, logs, decisions, chats",
        status: "done",
        date: "2026-11-03",
        detail:
          "The UI app and its design system, a dockable workspace, the live graph and ownership tree with status and cost, the event log, the decisions inbox, a chat per node, notifications, and pause, continue and stop for a run or a node.",
        docs: [
          "specs/ui.md",
          "decisions/ADR-040-ui-stack.md",
          "specs/run-control.md",
          "docs/guides/browser-view.md",
        ],
        commits: [
          "08d40b8",
          "e3998b2",
          "f077fd2",
          "e509782",
          "97fec6c",
          "060c6be",
          "be3e2f8",
          "445bf7c",
          "01fd0d4",
          "e26fb35",
          "0f0b3f0",
          "dead65e",
          "b737814",
          "2f9cbd5",
        ],
      },
      {
        id: "timeouts",
        title: "Timeouts on nodes and runs",
        status: "done",
        date: "2026-11-03",
        commits: ["c7a7e8f"],
        detail:
          "A `timeout` on tool nodes, agent nodes and the whole run, whose clock stands still while waiting on the user. An expired node fails with `timedOut`, and a run ends `timed_out`. Tools run in their own process groups, so a stop or a timeout ends what they started; since ADR-087 off Windows the group also ends with `ork`, however `ork` dies.",
        docs: [
          "decisions/ADR-043-timeouts.md",
          "specs/scheduler.md#timeouts",
          "docs/guides/models-and-budgets/across-runs-and-time.md#timeouts",
        ],
      },
      {
        id: "relay",
        title: "A relay between runs",
        status: "done",
        date: "2026-11-03",
        commits: ["74fd6bb", "bf37ee7"],
        detail:
          "`ork relay` introduces nodes of runs in different repositories, so they work in parallel and message each other through the store and the runs' sockets. Proven on real sessions in two repositories on the CLI driver; the SDK driver is covered by unit tests only (C5).",
        docs: [
          "decisions/ADR-044-relay-between-runs.md",
          "specs/messaging/links.md",
          "docs/guides/working-across-projects.md",
        ],
      },
      {
        id: "workflow-call",
        title: "Workflows that call workflows",
        status: "done",
        date: "2026-11-03",
        commits: ["5e3411d"],
        detail:
          "A `workflow.call` node starts a workflow in this project or another, waits on it if asked, and uses its output in later conditions. A `messages` channel to it lets agents talk during the work. Comes before the Monitor, which shows calls.",
        docs: [
          "decisions/ADR-045-workflows-calling-workflows.md",
          "specs/scheduler/calls.md",
          "docs/guides/working-across-projects.md#calling-a-workflow",
          "rfcs/archived/RFC-004-workflows-calling-workflows.md",
        ],
      },
      {
        id: "usage-reports",
        title: "Usage reports and pruning",
        status: "done",
        detail:
          "`ork usage` and a Usage panel add up what sessions spent over time, from a ledger the events fill, with hints from thresholds; no model is involved. `ork prune` forgets old runs and keeps the ledger. Corrects a resumed session's cost, which was counted again.",
        commits: ["aea062e", "1c28826"],
        date: "2026-11-04",
        docs: [
          "decisions/ADR-046-usage-ledger-and-prune.md",
          "specs/usage.md",
          "docs/guides/models-and-budgets/driver-and-usage.md#what-you-spent",
        ],
      },
      {
        id: "script-access",
        title: "Scripts that reach the run",
        status: "done",
        date: "2026-11-04",
        detail:
          "Tool nodes know their run and node, take an `env:`, and return JSON a `when:` can read. They can send a message with `ork send`, and a workflow can declare one with `notify:`, so deterministic work takes no model turn (built, RFC-005). A node can check a report with `verify:`, set itself up with `before:`, hold a short `script:`, and call an MCP tool with `mcp.call` (built, RFC-006).",
        commits: [
          "c4cdefe",
          "ef82721",
          "eeceaf2",
          "b98d841",
          "515b9eb",
          "b86ebfc",
        ],
        docs: [
          "decisions/ADR-047-script-identity-env-json.md",
          "decisions/ADR-048-scripts-and-rules-on-the-bus.md",
          "specs/messaging/scripts.md",
          "decisions/ADR-049-steps-mcp-calls-and-scripts.md",
          "specs/scheduler/steps.md",
          "specs/workflow-format.md",
        ],
      },
      {
        id: "quotas",
        title: "Quotas across runs",
        status: "done",
        date: "2026-11-04",
        detail:
          "Caps per day, week or month, for all projects or one, on top of each run's budget, from the ledger. A plan's rate limit stops runs too, on a subscription. At a limit a run stops, and `ork resume` goes on in the same session.",
        commits: ["636fcd6"],
        docs: [
          "decisions/ADR-050-limits-across-runs.md",
          "specs/usage.md#limits-across-runs",
          "docs/guides/models-and-budgets/across-runs-and-time.md#limits-across-runs",
        ],
      },
      {
        id: "workflow-builder",
        title: "Workflow builder",
        status: "done",
        date: "2026-11-04",
        detail:
          "Create a workflow from scratch in the UI, or edit one, on a canvas that saves the same YAML with its comments, with no file to write by hand. Forms cover the whole format, positions follow from the nodes and edges, and drafts wait in the store until they pass the checks (RFC-008).",
        commits: ["c4ccda9", "ef213ef"],
        docs: [
          "decisions/ADR-051-workflow-builder.md",
          "rfcs/archived/RFC-008-workflow-builder.md",
          "specs/ui.md#workflow-builder",
          "docs/guides/browser-view/panels-and-workspace.md#builder",
        ],
      },
      {
        id: "declared-outputs",
        title: "Conditions from choices",
        status: "done",
        date: "2026-11-04",
        detail:
          "Prevent typos instead of reporting them. Tools and MCP calls can declare their output, a run holds every node to what it declared, and the builder's conditions become dropdowns over those values. RFC-010.",
        docs: [
          "decisions/ADR-052-conditions-from-declared-outputs.md",
          "rfcs/archived/RFC-010-conditions-from-declared-outputs.md",
        ],
        commits: ["bd80e12", "3df572f"],
      },
      {
        id: "watching",
        title: "Watch a source",
        status: "done",
        detail:
          "Wait on something outside a run, or start a run when it happens, with no model turn until it does: a `watch:` block on tool and MCP nodes, and `ork watch` with declared triggers. RFC-011, which also answers what Schedules and webhooks waited on.",
        docs: [
          "decisions/ADR-053-watching-a-source.md",
          "rfcs/archived/RFC-011-watching-a-source.md",
          "specs/scheduler/watching.md",
        ],
        commits: ["dfed497", "1ea63a7", "aadf43a"],
        date: "2026-11-04",
      },
      {
        id: "workflow-walk",
        title: "Check every way through",
        status: "done",
        date: "2026-11-06",
        commits: [
          "3cb93db",
          "7b82d08",
          "613e91d",
          "8100584",
          "9071e39",
          "5d080bc",
          "fb6009d",
          "39f8062",
          "49b1e74",
          "c70d82f",
          "e15d478",
          "9389c79",
          "49b3681",
          "3947f51",
          "b5a2bee",
        ],
        detail:
          "Before a run, find what can't work: a condition that's never true, a node no path reaches, a loop that can only run out of rounds. The stricter compiler checks are in: a value a condition can never see stops the run, and loops without an exit or a budget warn. The walk of every outcome on the real scheduler is built too, with no sessions and no scripts, and `ork validate`, `ork run` and the builder show what it finds. Reviews found false warnings, so its warnings say only what it tried, held to a fuzz against the real scheduler and to each case found. The guide says what it can't tell, and the limits are beside the walking spec. RFC-009, after RFC-010.",
        docs: [
          "decisions/ADR-056-walking-a-workflow.md",
          "rfcs/archived/RFC-009-walking-a-workflow.md",
          "specs/scheduler/walking-limits.md",
        ],
      },
      {
        id: "worktrees-panel",
        title: "Worktrees panel",
        status: "done",
        date: "2026-11-07",
        detail:
          "What `ork worktrees` lists, in the browser, for every project Ork knows, with cleanup a click away: Remove… for one item, with a second, explicit confirm listing what's lost when it needs force, and Clean merged…, merged only and never forced, each read, then confirmed against a digest of the plan shown. `ork worktrees remove` is its twin in a terminal, and both plan in core, so neither removes what the other would keep. Building it found that a clean could take a live run's worktree, which it now always keeps. Its accessibility review set the focus, the names and the failures right, and found the panels' headings skip a level (G10, fixed at the gaps review).",
        docs: [
          "specs/worktrees.md",
          "specs/ui/panels-worktrees.md",
          "docs/guides/worktrees.md",
          "specs/worktrees/limits.md",
        ],
        commits: ["9b568c9", "52dc034", "4be0fe3"],
      },
      {
        id: "console-language",
        title: "A new look for the console",
        status: "done",
        detail:
          "Nested surfaces, two type voices, block meters and a pixel touch, at console density, from a prototype the maintainer approved. Each component now owns its tokens, and a state only sets tokens, so the look changes by changing values. Frames, status glyphs, block meters, tighter panels, the rebuilt Monitor, shorter Notifications rows and the Builder's cards are all in, with new screenshots in the browser guide. Since then, every command the page shows is a code block with its copy button in the corner, never inline code, and a copy button sits only on a block; a test reads the UI's source for a command in backticks.",
        docs: [
          "decisions/ADR-054-component-tokens.md",
          "decisions/ADR-055-console-language.md",
          "specs/ui/design-system.md",
          "specs/ui/design-components-and-copy.md#copy",
        ],
        commits: [
          "b296577",
          "b5943d7",
          "1ad00e4",
          "ba45ab6",
          "b84951e",
          "f1f5123",
          "41621da",
          "41dab31",
          "58133bb",
          "9d49d01",
          "db5c52c",
          "06a6627",
          "52dc034",
        ],
        date: "2026-11-07",
      },
      {
        id: "ui-upgrade",
        title: "New-version banner and upgrade",
        status: "done",
        date: "2026-11-07",
        detail:
          "The CLI's new-version notice as a banner in `ork ui`, from the same record, which the server keeps fresh itself while it stays open. Upgrade… runs `ork upgrade`'s plan once you confirm and streams the package manager's output, and Restart brings `ork ui` back on the new install, on the same port and still signed in: `ork ui` now supervises its server as a child to do it (ADR-060). A clone or an `npx` copy gets the steps instead, each command as a block. Its accessibility review gave each step's heading the focus as it opens, and the banner's button the focus on close.",
        docs: [
          "decisions/ADR-060-ork-ui-supervises-its-server.md",
          "specs/cli/updates.md",
          "docs/guides/browser-view/new-versions.md",
          "specs/cli/upgrade-limits.md",
        ],
        commits: ["0cb18a2", "52dc034", "4be0fe3"],
      },
      {
        id: "context-inspector",
        title: "Context inspector",
        status: "done",
        date: "2026-11-06",
        detail:
          "A read-only Context panel with the latest chosen node's layer stack, as `ork context explain` prints it: what it is told, where each piece comes from, its size, and its words a click away. It follows the Monitor's node and the Builder's draft, and names the files that changed after a run started. Its review dropped side stripes from the whole UI.",
        docs: [
          "specs/ui/panels-context-and-feedback.md#context",
          "docs/guides/browser-view.md",
          "specs/ui/panels-context-limits.md",
        ],
        commits: ["284a23b", "37090bb", "354c8b3"],
      },
      {
        id: "feedback-loop",
        title: "Feedback loop",
        status: "done",
        date: "2026-11-07",
        commits: [
          "2a0882a",
          "74cb402",
          "e1e2814",
          "6421a50",
          "38ea1dc",
          "a2b41c3",
          "9532e22",
          "32add24",
        ],
        detail:
          "Feedback now changes something. An item becomes a lesson its workflow reads under a 1,500-token cap, or `ork feedback apply` runs Ork's own `ork:feedback-apply` to propose a fix on a branch, behind a keep-or-discard gate, never merged. Triage merges near-duplicates by rules, asking each time, and `split` undoes it; notes come from `ork decide` and the Monitor too. An item about Ork is published to its Discussions after a preview, with your own `gh`, and feedback moves as JSON lines with `export` and `import`. The Feedback panel does all but merging, and one rule says what an item allows, in a terminal or the browser (ADR-059).",
        docs: [
          "specs/feedback.md",
          "docs/guides/feedback.md",
          "decisions/ADR-059-closing-the-feedback-loop.md",
          "specs/feedback/limits.md",
        ],
      },
      {
        id: "for-each",
        title: "A node once per item",
        status: "done",
        detail:
          "Running a node for each item of a list from the workflow file (`forEach`, RFC-013, ADR-070), rather than leaving it to a leader's `spawn_worker`. Built: the fan-out and gather in the engine, resume per item, `ork tree` and `ork logs`, a fanned card with its progress and item rows in the Monitor, the Builder's `forEach` group, the guides and `examples/fan-out.ork.yaml`. Left: one real run on each driver (C12). It also settles L61: a resume hands parallel activations their results by position. Each item can take its own `model` and `effort` from `{{item}}` (`build`'s review runs one Opus and two Sonnet reviewers).",
        docs: [
          "specs/scheduler/for-each.md",
          "decisions/ADR-070-for-each-field-group.md",
          "rfcs/archived/RFC-013-for-each.md",
          "docs/guides/writing-workflows/running-per-item.md",
          "specs/gaps/for-each-limits.md",
        ],
        commits: ["ed453d6", "5eff7cd", "d7a2b97", "fc36cec"],
        date: "2026-11-09",
      },
      {
        id: "staged-workflows",
        title: "Staged workflows that ask",
        status: "done",
        detail:
          "Ork's own process as workflows joined by `workflow.call`: `ork run start` recommends a route and calls `rfc`, `plan` and `build`, which also run alone. Agents put design decisions to `ask_user`, a `ratify` gate shows what was decided, and `plan` saves every approved plan. Replaces `feature`. Left: a real run to show a builder's question reaching the maintainer through its leader.",
        docs: [
          "decisions/ADR-071-workflows-by-stage.md",
          "decisions/ADR-072-start-gateway.md",
          "CONTRIBUTING.md",
        ],
        commits: ["2719616", "fe63ae1", "3edad59", "a581c7e"],
        date: "2026-11-09",
      },
      {
        id: "output-gather",
        title: "Report lists kept across rounds",
        status: "done",
        detail:
          "An agent node's `output.gather: [field]` keeps a declared list field across its rounds, each round's entries added to the earlier ones, so a gate after a fix loop sees every decision a leader reported. Joined by the engine, idempotent on resume; `build`'s leader gathers `decisions`. Found when `ratify` in run c1a569ed showed none of the leader's 22.",
        docs: [
          "decisions/ADR-073-output-gather.md",
          "specs/workflow-format/node-types.md",
        ],
        commits: ["1c20f2a"],
        date: "2026-11-10",
      },
      {
        id: "triggers",
        title: "Schedules and webhooks",
        status: "done",
        detail:
          "Starting a run on a schedule or an event, with `ork watch` and `.ork/triggers.yaml` (RFC-011). Webhooks are left out, because a local tool has no always-on process and its server binds loopback only.",
        docs: [
          "decisions/ADR-053-watching-a-source.md",
          "rfcs/archived/RFC-011-watching-a-source.md",
          "specs/scheduler/watching.md",
          "docs/guides/watching.md",
          "specs/server.md",
        ],
        commits: ["dfed497", "1ea63a7"],
        date: "2026-11-04",
      },
      {
        id: "claude-code",
        title: "Ork for Claude Code",
        status: "done",
        date: "2026-11-06",
        detail:
          "Claude Code, outside a run, learns to write, check and run workflows the way Ork is built to save: an `ork mcp` server on the same code as the CLI, skills for writing, running and Ork's principles, a plugin with both, and the skills through `ork init`. It reads, checks and starts runs, and never answers a decision (RFC-012, ADR-057). A review's fixes: the hook stops an answer whatever else is on the line, unknown arguments are refused, a newer Ork's skills aren't downgraded, and the plugin expects the oldest Ork it works with (ADR-058).",
        docs: [
          "decisions/ADR-057-ork-for-claude-code.md",
          "decisions/ADR-058-plugin-expects-oldest-ork.md",
          "rfcs/archived/RFC-012-teaching-claude-code-ork.md",
          "specs/claude-code.md",
          "docs/guides/claude-code.md",
        ],
        commits: [
          "ee4a55e",
          "3a289d5",
          "00ec407",
          "36ac878",
          "b15911c",
          "f84dc9e",
          "9751231",
          "0ffc984",
          "c492d91",
          "a883583",
          "673ed4e",
          "b39cb28",
          "c624bbd",
          "49bbd0d",
          "b717604",
          "f956dc2",
          "28b5e51",
          "87c7e8f",
          "02c90de",
          "46be492",
        ],
      },
      {
        id: "agent-setup",
        title: "Set up Ork with your agent",
        status: "done",
        date: "2026-11-08",
        commits: ["2388727"],
        detail:
          "Getting started opens with two ways in: by hand (Installation, then the Quickstart) or by your coding agent. The `/ork:setup` skill and `ork init --skills`'s `ork-setup` have Claude Code check for `ork`, run `ork doctor`, set up the project with `ork init` or `ork register`, add Ork's tools and offer a first workflow, asking before each change; any MCP client or an agent with a shell gets the same path from the guide. The user docs were reviewed as a newcomer reads them: a What's new page with upgrade notes, How Ork works in plain words, where Ork keeps things and how to remove it, example downloads that match your version, and specs and codes moved out of the guides' running text.",
        docs: [
          "docs/getting-started/with-your-agent.md",
          "docs/whats-new.md",
          "docs/how-ork-works.md",
          "docs/guides/where-ork-keeps-things.md",
          "plugins/ork/skills/setup/SKILL.md",
        ],
      },
      {
        id: "answer-notes",
        title: "A note with an answer",
        status: "done",
        date: "2026-11-08",
        commits: ["2388727"],
        detail:
          "Any decision can be answered with a note: a `human.gate` outputs it as `note`, so a `revise` answer can say what to change; `ask_user` returns it with the choice; a denied tool's message ends with it. Given with `ork decide --say`, the Decisions panel's note box, or a line after the choice on the run's terminal. Built (G19); a note to a loop out of rounds or a link at its limit is only recorded for now (G22).",
        docs: [
          "decisions/ADR-062-notes-on-decision-answers.md",
          "specs/messaging.md#decisions",
        ],
      },
      {
        id: "leader-questions",
        title: "A leader answers its children",
        status: "done",
        date: "2026-11-08",
        commits: ["2388727"],
        detail:
          "With `questions: owner` on an `agent.leader`, a child's `ask_user` goes first to a read-only fork of the leader's latest session, which answers when its task settles the question, or passes it on to you with a note; you're asked as before when the fork can't. Every answer records who gave it. Built and tested against stand-in sessions; next, a real leader forked while it waits in `delegate` (G25).",
        docs: [
          "decisions/ADR-063-leader-questions.md",
          "specs/messaging/leader-questions.md",
          "docs/guides/leaders-and-delegation.md",
        ],
      },
      {
        id: "tab-completion",
        title: "Tab completion",
        status: "done",
        date: "2026-11-08",
        commits: ["8308e0e"],
        detail:
          "`ork completion zsh|bash|fish` prints a script that asks the hidden `ork __complete` for candidates: commands and flags read from the command tree (so a new one shows up with no change), and live values read-only from the project and the store: workflows, run ids newest first, a run's or a workflow's nodes, open decisions, drivers. `ork --help` lists the commands in groups, kubectl-style, from the same tree; zsh labels its menu with them. What it leaves out is in the register (L176–L179).",
        docs: [
          "specs/cli/completion.md",
          "docs/guides/tab-completion.md",
          "specs/gaps.md#limits",
        ],
      },
      {
        id: "cli-drivers-only",
        title: "CLI drivers only",
        status: "done",
        commits: ["692df82"],
        date: "2026-11-10",
        detail:
          "RFC-014. Done: the port and package take neutral names (`AgentRuntime`, `@krapht/ork-runtime`, ADR-074); the Agent SDK driver and its dependencies are gone; the driver ids are `claude-code`, `open-code` and `command-code`, where `claude-code` is ready with a `claude` login, an API key or a cloud provider, and the retired `sdk` and `cli` are refused with the new id and read as `claude-code` in stored runs. Also built: the shared session runner and adapter strategies, a contract suite every adapter passes against a fake tool, capabilities with refusals in `ork validate` and `ork run`, the shared `report` tool, and the Command Code (per-checkout MCP lease, deny by default through an Ork-written mod) and OpenCode (config file at mode 0600 outside the checkout, deny-by-default rules) adapters. Each was proven on a capped real session on 2026-11-10, which found and fixed four bugs: OpenCode took its folder from `PWD` and its path rules were absolute, and Command Code's own `-p` gate refused shell while Ork's mod refused reads and its tool loader. The RFC closed with ADR-076.",
        docs: [
          "rfcs/archived/RFC-014-cli-drivers-only.md",
          "decisions/ADR-074-neutral-runtime-names.md",
          "specs/runtime.md#the-drivers",
        ],
      },
      {
        id: "node-ends",
        title: "Every node ends as one known kind",
        status: "done",
        commits: ["4d2be85"],
        date: "2026-11-11",
        detail:
          "Normalized outcomes. A closed set of end kinds (turn limit, budget limit, timed out, not signed in, rate limited, tool missing, command failed, and more), each with Ork's own message, who should act and what to do, set the same way on every driver by their adapters and one shared provider-error classifier. `node.finished` carries the end and old runs are read through a legacy mapping. `ork run` and `ork logs` print the kind and message, `--verbose` and `ork logs --node` the scrubbed details; the browser view shows a badge, the hint and a Details button; feedback files by actor. Closes L239 (OpenCode's step cap is a turn limit) and changes L240. Left: no `ork runs show`, no automatic retry of transient kinds (L241, L243 to L248); duplicate feedback records and budget_limit proven on Claude Code only are tracked too.",
        docs: [
          "docs/guides/why-a-node-stopped.md",
          "specs/runtime/session-ends.md",
          "decisions/ADR-079-closed-set-of-end-kinds.md",
          "specs/gaps/end-kinds-limits.md",
        ],
      },
      {
        id: "terminal-look",
        title: "A terminal look: one kit for every command",
        status: "done",
        commits: ["9463d8f"],
        date: "2026-11-11",
        detail:
          "One terminal kit with no dependency: colored chips, a stable color per node, wrap and cut, aligned tables, and select, text and yes-or-no prompts on arrow keys that redraw only their own lines and collapse to one line. `ork decide` is a card, `ork run`'s transcript has node chips and short tool lines (`--verbose` whole), and the listings and checks use chips and columns. Not a terminal, `NO_COLOR`, the new `--plain` and `ORK_PLAIN=1` keep plain output and numbered prompts. Left: only tool lines are cut to the width, a live `ork chat` asks line by line, and a screen-reader pass over `--plain` is not done (L249 to L255).",
        docs: [
          "specs/cli/terminal.md",
          "docs/guides/terminal.md",
          "specs/gaps.md#limits",
        ],
      },
      {
        id: "smooth-runs",
        title: "Smooth runs: less CPU, and a machine that stays cool",
        status: "done",
        commits: ["537fa44", "9ceef42", "d6f71ce", "8854ffc", "6d98161"],
        date: "2026-11-13",
        detail:
          "Projects name their `heavy` commands: a node with `verify:` may not run them in its session, and each takes one of 2 machine-wide slots (`ORK_HEAVY_SLOTS`) around Ork's tool commands and a Claude Code session's Bash calls, with the wait shown in `ork ps`, the logs and the UI. Sessions and tool commands start at a lower priority (`priority: low` by default). Builders verify with `pnpm check:changed`, vitest uses half the cores inside a run, the overview stream stopped re-reading every event, and `ork usage --by node` shows each tool command's CPU. A build measured again spent about 75% less on checks. A shell `script:` takes a slot too when one of its commands matches `heavy`; one run through `eval` or a variable is not seen (L363). Left: sessions' own CPU, CPU on Windows, and Bash calls on drivers other than Claude Code (L256 to L258). `ork doctor` sweeps the slot ledger too (L259, closed by the integration lock).",
        docs: [
          "specs/machine.md",
          "docs/guides/running-workflows/several-runs.md",
          "decisions/ADR-080-machine-slots-and-lower-priority.md",
          "specs/gaps/machine-limits.md",
        ],
      },
      {
        id: "check-once",
        title: "Check once: never re-run a passed check on the same files",
        status: "done",
        commits: ["7c63daa", "a8eecf0"],
        date: "2026-11-15",
        detail:
          "`ork once -- <command>` runs a command unless the same check already passed on identical files (a hash of the working tree, the check's name, Node's version, optionally `HEAD`; `--on <pathspec>` keys it by only the files the pathspecs match), and records a pass in the repository's git folder, shared by its worktrees. `once: true` on a `verify:` or a tool node does the same, with a `verify.skipped` event in `ork logs` and the UI. This repository's `pnpm check` and `pnpm check:changed` go through it (the test step keyed by the files tests read, ADR-092), builders loop on `pnpm check:quick`, the docs node verifies with `check:changed`, and the suite is cheaper: a third of the cores, fake timers, a smaller local fuzz, shared fixture repositories (571 to 303 CPU-s on a loaded machine). Left: the suite is not measured on an idle machine (the target is under 200 CPU-s), and a skipped tool node has no `json` (L263 to L269, L375 to L377).",
        docs: [
          "specs/check-once.md",
          "docs/guides/running-workflows/several-runs.md",
          "decisions/ADR-082-check-once-keyed-by-files.md",
          "decisions/ADR-092-check-once-on-pathspecs.md",
          "specs/gaps/check-once-limits.md",
        ],
      },
      {
        id: "attach",
        title: "`ork attach`, and called runs in the terminal",
        status: "done",
        commits: ["b639efe"],
        date: "2026-11-11",
        detail:
          "`ork attach <run>` follows a run and every run it called, at any depth, each line under its call path, and asks their decisions on the terminal (stored as `terminal`; first answer wins, and a prompt answered elsewhere is withdrawn). Ctrl-C detaches and leaves the run going. A foreground `ork run` does the same for the runs it calls, so `start`'s plan gate is answered where it was started; Ctrl-C there still stops. `ork logs -f` stays read-only. Left: a foreground `ork resume` does not show its called runs (L324). Closes L59 (ADR-081).",
        docs: [
          "decisions/ADR-081-attach-and-called-runs-in-the-terminal.md",
          "docs/guides/running-workflows/attaching-to-a-run.md",
          "specs/scheduler/calls.md",
          "specs/gaps.md#limits",
        ],
      },
      {
        id: "follow-many",
        title: "Follow several runs: `decide --follow`, `logs -f --all`",
        status: "done",
        commits: ["267a314"],
        date: "2026-11-15",
        detail:
          "Shipped. `ork decide --follow` asks every open decision, then each new one as it opens across the live runs (a called `build` after its `plan`, a new `ork run`), with the run and workflow on the card; an answer given elsewhere withdraws the prompt, and Ctrl-C leaves everything open. Decisions that arrive while a card is up are held and asked in the order they opened, by a queue `ork attach` shares, so called runs' questions are ordered the same way. `ork logs -f --all` interleaves every live run under a short id and workflow prefix, and `--until-idle` ends both when no live run is left. `ork logs <run>` now prints the runs it called inline under their call node's id (`--no-calls` turns it off). One core follower, `followRuns`, serves both; it finds runs that start later by one 1 s poll. Tests also pin what outlives a SIGKILLed `ork` (a called run, a git command) and record it as limits. Left: the poll is not a push, a called run and git outlive a killed caller. The order across runs came next (below).",
        docs: [
          "docs/guides/running-workflows/attaching-to-a-run.md",
          "docs/guides/running-workflows/looking-back.md",
          "specs/cli.md",
          "specs/scheduler/calls.md",
          "specs/gaps.md#limits",
        ],
      },
      {
        id: "follow-order",
        title: "Follow several runs in store order",
        status: "done",
        commits: ["a03f79a", "eb8a6b0"],
        date: "2026-11-16",
        detail:
          "RFC-020, Option A, now Implemented. `followRuns` (and `followRunTree` with the opt-in `ordered`, which `ork attach` passes) holds each event for one poll (`intervalMs ?? 250` ms) and passes them on sorted by `(at, run, seq)`, the stored backlog and live events alike. With no card up, `ork decide --follow` and `ork attach` ask the earliest opened decision first, and `ork logs -f --all` prints lines in the order stored, each up to one poll later; `ork logs <run>` is unchanged. Held events are all passed on when following ends by itself and dropped on abort. Left (L384): events stored further apart than the window can still arrive in arrival order, the sort relies on a non-decreasing `at` within a run. `ork logs -f --all --limit` counts in the same store order, through the exported `compareStoreOrder`.",
        docs: [
          "decisions/ADR-095-follow-runs-in-store-order.md",
          "docs/guides/running-workflows/attaching-to-a-run.md",
          "docs/guides/running-workflows/looking-back.md",
          "specs/scheduler/calls.md",
          "specs/gaps/machine-limits.md",
        ],
      },
      {
        id: "agent-types",
        title: "A format for several drivers: `agent.*` and `<driver>.<model>`",
        status: "done",
        commits: ["f9633ad"],
        date: "2026-11-12",
        detail:
          "Part 1 of RFC-015. The node types are `agent.worker`, `agent.leader` and `agent.subagent` (the `claude.*` names are refused with the way out), and a `model` may name its driver, `claude-code.opus` or `open-code.anthropic/claude-sonnet-5-5`, which pins the node to that tool ahead of `--driver`; plain models still work, and `{{item.model}}` is parsed per item. A driver descriptor says whether it runs subagents. `ork migrate` renames the types in old files, keeping comments (`--dry-run` shows it), and this repository's workflows and examples use the new names. Left: `ork migrate` scans only the workflows folder, `open-code` and `command-code` `subagents` are unmeasured, and written item prefixes are caught at run (L273 to L276). Part 2, token budgets, is its own item below.",
        docs: [
          "decisions/ADR-083-agent-node-types-and-driver-prefixed-models.md",
          "specs/runtime/which-driver.md",
          "specs/workflow-format/node-types.md",
          "specs/gaps/agent-types-limits.md",
          "rfcs/archived/RFC-015-format-for-several-drivers.md",
        ],
      },
      {
        id: "token-budgets",
        title: "Budgets and quotas in tokens",
        status: "done",
        commits: ["4abfbbf", "2e3b272"],
        date: "2026-11-12",
        detail:
          "Part 2 of RFC-015, which is now Implemented. `budgetTokens` sits beside `budgetUsd` on a node, in `defaults`, in `limits` and in agent files, and counts input, output and cache-write tokens (never cache reads) on any driver: the session runner stops a session at its cap, ending `budget_limit`, at most one usage report past it, and a run's `limits.budgetTokens` is set aside per session as dollars are. `quotas.dayTokens` caps a project's day, shown in `ork usage`. A dollar limit on a driver with no price is warned about, not refused, and a dollar total that misses such sessions reads partial with tokens beside it (the CLI says `(partial)`, the browser view `≥`). Left: no token budget across a `workflow.call`, `run.started` does not record it, a stopped session records $0, no per-row partial mark, and two checks still read only dollars (L278 to L280, L282 to L285).",
        docs: [
          "decisions/ADR-084-budgets-and-quotas-in-tokens.md",
          "docs/guides/models-and-budgets/models-and-limits.md#budgets-in-tokens",
          "specs/usage/tokens.md",
          "specs/runtime/session-ends.md#the-token-cap",
          "specs/gaps/budget-tokens-limits.md",
          "rfcs/archived/RFC-015-format-for-several-drivers.md",
        ],
      },
      {
        id: "parallel-issues",
        title:
          "Parallel issues: a lock on integration, a resolver, and `issues`",
        status: "done",
        commits: ["7bb910c", "f031e5d", "b8609a2"],
        date: "2026-11-12",
        detail:
          "RFC-016, which is now Implemented. A node's `lock: <name>` is held by the run across the nodes that name it, on a machine-wide ledger (`~/.ork/locks`, a `branch:` lock keyed by the origin and the branch): the next run waits, shown with its holder in `ork ps`, `ork tree`, the logs and the UI, and rebases onto what the first pushed. A resume takes the lock again. `ork doctor` clears stale lock and slot records (L259). `examples/resolve-conflict.ork.yaml` is a node group where an agent resolves a rebase conflict and asks you only when it changes behaviour; `examples/issues.ork.yaml` (`ork init --issues`) builds and reviews each issue in its own worktree, integrates them in turn into one branch and opens one pull request that closes them; `build`'s publish holds `branch:main`. Left: L286 to L299 and L313 to L323.",
        docs: [
          "decisions/ADR-085-lock-field-and-hold.md",
          "specs/integration.md",
          "docs/guides/issues-in-parallel.md",
          "specs/gaps/conflict-resolver-limits.md",
          "specs/gaps/issues-limits.md",
          "specs/gaps/machine-limits.md",
          "rfcs/archived/RFC-016-integration-lock.md",
        ],
      },
      {
        id: "follow-ups",
        title: "Follow-ups: what a change leaves for later",
        status: "done",
        commits: ["dedea75", "6387404", "6d98161"],
        date: "2026-11-13",
        detail:
          "A message to a partner, work for another project's agent, infra steps and a check after deploy are kept as follow-ups, apart from feedback: a `follow_up` session tool (30 a session, duplicates merged), a project rule `followUps: { store, file?, label? }` (Ork's store, a file in the repository, or GitHub issues through your own `gh`), `ork follow-ups list | show | add | done | drop | reopen | due | post | published`, `ork run --follow-ups` (an agent's change as a run's brief; `due` takes every due agent follow-up, and Tab offers the open ones), a due check that reads the pull request an `after-merge` one waits on (every call, and every 10 minutes under `ork watch` and `ork ui`), delivery to another project's list and live session, drafts Ork never sends (a github-channel comment posts only after you confirm its text), the server's routes and due count, the Follow-ups panel, and `build`'s `followups`, gate, `polish`, `polish-review`, `published` and `declare` steps. A follow-up a live run has taken is refused, and its `show` and `list` say which run took it (L364, L365). Left: L300 to L312 and L325.",
        docs: [
          "decisions/ADR-086-follow-ups.md",
          "specs/follow-ups.md",
          "docs/guides/follow-ups.md",
          "specs/ui/panels-follow-ups.md",
          "specs/gaps/follow-ups-limits.md",
        ],
      },
      {
        id: "list-filters",
        title: "One way to filter every list command",
        status: "done",
        commits: ["66f0e61", "6387404", "09cba0c"],
        date: "2026-11-13",
        detail:
          "RFC-017, now Implemented. `ork ps`, `usage`, `decide --list`, `follow-ups list`, `feedback list`, `worktrees list`, `agents list` and `projects` each list by one field table, and the flags, their checks and Tab completion's values are made from it: `--status`, `--kind`, `--severity`, `--for`, `--due`, `--workflow`, `--run`, `--project`, `--since`, `--until`, with `--ids` (comma-separated, for `$(...)`), a strict `--limit` and `--json`, and one time parser (age or day) shared with `ork usage` and `ork logs`. The machinery and the core record types' tables are in `@krapht/ork-core`. `--all` is removed (`--project all` and `--status all` replace it), a list refuses a flag it doesn't have, `--run` takes a run's prefix, `ps --json` adds `live`, and `ork mcp` refuses an unregistered project and a bad `limit` in the CLI's words. Covers follow-up cc84367e. The server's list routes read the same tables, so the browser view's six list panels share one filter bar and `ork mcp`'s `runs`, `usage` and `decisions` tools take the same fields (L339 closed). Left: L337, L338, L341, L350 to L352, L359, L360.",
        docs: [
          "decisions/ADR-088-list-filters.md",
          "specs/cli/list-filters.md",
          "specs/ui/design-filter-bar.md",
          "specs/server/api.md",
          "docs/guides/filtering-lists.md",
          "rfcs/archived/RFC-017-list-filters.md",
        ],
      },
      {
        id: "qa-blind-spots",
        title: "Close the QA workflow's blind spots",
        status: "done",
        commits: ["cb76a79", "38e1091", "ea11dae"],
        date: "2026-11-15",
        detail:
          "The commands that act as you (`ork ui`'s sign-in link, `ork decide`, `attach`, `chat`, `continue`, `watch --accept`) refuse in a run only in the stores that run guards, so a tester can try them under a temp HOME (ADR-089); the fake CLIs answer `ork doctor`'s probes; `tools/qa/kit.ts` sets a tester up (HOME, prefix, stand-ins, a committed starter repo), commits in a throwaway repo, and stops and sweeps; `qa-pass` gets a size rule for surfaces, a `sweep` step and a shared read-only Bash rule. QA ran again with the kit, as run bd542734 and as the pass over 1.0.0-alpha.20 (26ac8acf), and what they found is fixed; the second also gave the kit a stand-in `opencode` and let testers read their temp files without a prompt. Left: the kit's limits (L342 to L347, L349).",
        docs: [
          "decisions/ADR-089-guarded-stores-in-run-identity.md",
          "specs/gaps/qa-c9c908b9-limits.md",
          "specs/gaps/qa-bd542734-limits.md",
          "docs/whats-new/1.0.0-alpha.21.md",
          "tools/qa/kit.ts",
        ],
      },
      {
        id: "ui-sign-in-code",
        title: "`ork ui` signs in with a one-time code",
        status: "done",
        commits: ["4435027"],
        date: "2026-11-13",
        detail:
          "RFC-019, now Implemented. `ork ui` gets a single-use code (60 s) from `POST /api/sign-in` with the token as a bearer and opens `/?code=…`; the cookie holds a separate session secret that the supervisor makes and sends over IPC, so a restart keeps the tab signed in. The API token is no longer on the opener's argv or in the browser, and the exchange redirect collapses leading slashes. Also: `maskSecrets` knows npm, `sk-proj-`, Google, Stripe live and `password=`/`token:` forms, one provider list in core is shared with the audit, and feedback, follow-ups and a person's notes also mask the run's env values (ADR-091). With it, agent-facing hardening: a tool argument fed by `nodes.*.output` that starts with `-` fails the node unless `--` comes before it, `delegate` reserves a child before any await so two calls start it once, and OpenCode allows Ork's tools by exact name, not `ork_*`. Task labels are masked before an 80-code-point clip, masked again where the CLI shows them, and shown on the Monitor's table (ellipsis and tooltip) and on a graph card's third line. Left: one session secret for every browser (G32), the `permission` tool still listed because the real `claude` refuses to start without it (G34), no `-` guard for `inputs.*` (G35), labels counted by code point (G36), a hover-only table tooltip (G37).",
        docs: [
          "decisions/ADR-090-ork-ui-signs-in-with-a-code.md",
          "decisions/ADR-091-shared-secret-patterns-and-scrubber-in-core.md",
          "specs/server/streams-contract-and-security.md",
          "rfcs/archived/RFC-019-ui-sign-in-code.md",
          "specs/workflow-format/node-types.md",
          "specs/scheduler.md#delegation",
        ],
      },
      {
        id: "security-audit",
        title: "A security audit workflow",
        status: "done",
        commits: ["da61e3f"],
        date: "2026-11-16",
        detail:
          "Built and shipped with Ork. `ork run ork:security-audit` is a built-in bundle (ADR-096: the workflow plus the vendored skill, a read-only rule and the audit's scripts, written under `.ork/runs/.builtin/<hash>/`), so it runs in an `ork init` project and, in a per-run worktree of `HEAD` that holds the bundle (ADR-100, RFC-021), in an `ork register` project too. It runs free scanners (`pnpm audit` or `npm audit` by lockfile, workflow pinning and permissions, secret patterns), then Cloudflare's security-audit skill, pinned in `.ai/skills/security-audit/`, as read-only nodes: recon and a coverage ledger, one hunter per unit, a critic, a fresh verifier per candidate (its record held to the report schema by a `verify:` check, up to 3 tries), validated findings, and (standard) a recheck. `quick` costs at most $29 and is partial coverage; `standard` at most $72. The report is written to `~/.ork/audits/`, outside the project; it may be sensitive. Left: the first paid run, on the maintainer's go (C15); an attached project's audit sees `HEAD`, not uncommitted changes (L424); only pnpm and npm lockfiles are read (L389).",
        docs: [
          "docs/guides/security-audit.md",
          "runbook/development/security-audit.md",
          "specs/gaps/audit-limits.md",
          "decisions/ADR-096-built-in-bundles.md",
          "decisions/ADR-100-audit-in-attached-projects.md",
          "packages/core/workflows/security-audit.ork.yaml",
        ],
      },
      {
        id: "onboard",
        title: "`ork onboard`: workflows that fit the project",
        status: "done",
        commits: ["ca789e8", "b4399cb"],
        date: "2026-11-16",
        detail:
          "Built. RFC-018, now Implemented (Option B, ADR-097). `ork onboard` does the free steps itself (refusals, the driver, `ork init`'s file steps, a survey of the repository with no model, three fixed questions, a digest of past runs in review mode, the worst-case cost) and runs two built-ins between them, `ork:onboard-propose` (reading tools only) and `ork:onboard-write` (a writer in a worktree), on whichever driver is ready. The command filters the proposer's list in its own process (a suggestion whose evidence or drafted command does not exist is dropped), and a hidden `ork __onboard finish` holds the writer to `.ork/workflows` and `.ork/project.yaml` (ignored paths included), to both caps, to no `driver` or `model`, and to `ork validate` on every ready driver. The gate shows the diff and every new permission; Ork never merges. In a project attached with `ork register` it works too (RFC-022 option D, ADR-114): the writer's worktree is seeded with the project's workflows and rules from Ork's folder and detached, `finish --base` compares with that seed, and keep applies the files to `~/.ork/projects/<id>/`, never to the repository; a folder that changed meanwhile refuses the keep. Left: the attached path's limits (L541 to L542 and L543 to L547: the seed commit stays in `.git` until gc, a stale folder shows only at keep, no `ork keep` command, the `reference-transaction` hook, the `audit-root` name and its empty folder, `finish` flagging a subfolder project's own files), a crash inside the survey or the three questions starts over (L391; a proposal left at the pick, and a propose run that did not finish, are offered again by the next `ork onboard`), the follow-up cap is a prompt (L392), `layers.project: ignore` applies only on `claude-code` (L393), the writer is held by a check and not a sandbox (L395), a crash in `finish` loops like a problem (L403), a hook that rewrites the canonical commit fails the run (L404), standalone `ork:onboard-propose` is unfiltered (L405), the survey's limits (L406 to L412, the last for its history digest), and the first paid trial on three drivers.",
        docs: [
          "docs/guides/onboarding.md",
          "decisions/ADR-097-onboarding-workflows.md",
          "rfcs/archived/RFC-018-onboard.md",
          "specs/cli/onboard.md",
          "specs/cli/onboard-attached.md",
          "decisions/ADR-114-onboard-in-attached-projects.md",
          "specs/gaps/onboard-limits.md",
          "packages/cli/src/commands/onboard.ts",
          "packages/core/workflows/onboard-propose.ork.yaml",
          "packages/core/workflows/onboard-write.ork.yaml",
        ],
      },
      {
        id: "extract-tool",
        title: "`extract`: read less, carry less",
        status: "active",
        commits: ["3195072", "9607eeb", "5625b0e", "5c3919a", "ac86476"],
        detail:
          "Built, and released in full since 1.0.0-alpha.24; what is left is the measurement. RFC-023, option 2a, and RFC-025, both Implemented. Every session gets one read-only tool, `extract`: a `read`, `files`, `search` or `git` diff, show or log step, then `head`, `tail`, `match` (literal or regex) or `count` cuts, up to eight such programs a call, in-process with no shell and no model-written code, returning only the extract (16,000 characters, a count footer). It refuses a path outside the session's folder and secret-looking files, and Ork's notes to every node say to prefer it over `cat`, `sed`, `rg` and whole-file reads. `pnpm benchmark` now also writes `carried.json`, the carried weight (characters of a result times later turns) by role and kind, with turns and calls to `extract`. RFC-025 (ADR-101) also refuses shell reads and withholds Grep, Glob and, for nodes that cannot edit, text Reads, on every driver. Measured so far: an A/B of the reading rule (`reading: open` against `reading: extract`, 8 runs) was inconclusive, as sessions already read through `extract` in both arms and neither cost more; a comparison of 5 runs before `extract` and 6 after, from history, was inconclusive on cost too (cost per turn about a quarter lower after, but the tasks differ and carried weight per turn shows no consistent drop). Shorter sessions (RFC-023's option 5) are estimated from past runs' transcripts: a turn cap is not worth building; starting an owned builder's next task in a fresh session past about 100k tokens of context could save about 7% of builder cost. That rule is built (ADR-103): `sessions.freshOver`, off by default, starts a delegated worker's next task fresh after a `done` ending past the threshold, with a handover note built by code, on every driver that reports a per-request figure (not Codex); its before and after A/B was not run, so it stays off by default (L461). Left: a controlled before and after of `extract` itself, the same tasks with the tool off and on, with `carried.json`.",
        docs: [
          "benchmarks/rfc-025-reading/README.md",
          "benchmarks/rfc-023-option-5/README.md",
          "rfcs/archived/RFC-023-extract-tool-for-session-reads.md",
          "rfcs/archived/RFC-025-extract-only-reading.md",
          "decisions/ADR-101-extract-only-reading.md",
          "decisions/ADR-098-extract-tool.md",
          "specs/runtime/extract-tool.md",
          "specs/gaps/extract-limits.md",
          "docs/guides/skills-and-context.md#reading-part-of-a-file-extract",
          "packages/runtime/src/tools/extract.ts",
          "tools/benchmark/carried.ts",
          "benchmarks/method.md#carried-weight",
        ],
      },
      {
        id: "codex-driver",
        title: "The `codex` driver",
        status: "done",
        commits: ["3c68367", "b56c05e", "f1610f2", "966d11a", "1c418e5"],
        date: "2026-11-18",
        detail:
          "Built and proven on a real session (the gate run, 2026-11-18, codex-cli 0.169.0, a ChatGPT account, token caps), and released in 1.0.0-alpha.25. RFC-024 (closed with ADR-102): OpenAI's `codex` as the fourth driver, one `codex exec --json` per leg (`exec resume` and `exec fork` for follow-ups), Ork's tools over `-c mcp_servers.ork.*` with the token in the leg's environment only and kept out of Codex's shell (`shell_environment_policy.exclude`), the sandbox as the outer wall (`read-only` for a node denied writing, else `workspace-write`, never wider) and a per-session `PreToolUse` hook that holds the node's rules, deny by default, in a private folder outside the checkout. It fails closed: a user or system `hooks.json` ends the node before any model call, and a leg that ran tools with no hook call is killed at once. The gate run measured Ork's tools reaching the model (from Codex's code mode too), the hook refusing, a resumed leg keeping both, `input_tokens` including the cached part, and the API refusing Ork's report schemas under `--output-schema`. Tokens only; a node with `mcp` servers, sub-agents, `maxTurns` or a path-scoped read deny is refused. `codex app-server` for mid-turn messages and Ork-answered approvals is its own driver, `codex-app-server` (RFC-027); `codex` still takes no message mid-turn, by design. Left: the limits (G40 to G44, L438 to L454, L574 to L576).",
        docs: [
          "decisions/ADR-102-codex-driver.md",
          "specs/runtime/codex.md",
          "specs/gaps/codex-limits.md",
          "docs/guides/drivers/codex.md",
          "packages/runtime/src/adapters/codex.ts",
        ],
      },
      {
        id: "omp-driver",
        title: "The `omp` driver",
        status: "done",
        detail:
          "Built and proven on a real session (the capped gate run, 2026-11-21, omp 18.22.2). RFC-026 (closed with ADR-105): oh-my-pi's `omp` as the fifth driver, one `omp` process per leg (`--resume` and `--fork` for follow-ups; first `omp -p --mode json`, now `omp --mode rpc` on the two-way client of RFC-027), Ork's tools as host tools over the leg's own pipe (no plugin folder; the token only in the guard's `hold.json`), a settings overlay that allows only the offered built-ins and Ork's tools, and a guard Ork writes (`--trusted-extension`) that refuses what the node's rules refuse and any edit outside the worktree. Unlike `codex`, it holds a paused node's next call and takes `heavy` slots; a pause past the 9-minute window ends the leg and `ork continue` resumes it. Dollars and tokens: `--max-cost` is Ork's own ledger of the session's spend plus `budgetUsd`. RFC-027's two-way client (2026-11-20, ADR-108) moved it onto `omp --mode rpc`: a message reaches the model before the turn ends (a running call finishes first), Ork answers the tool's approvals, and a long pause is a true deferral (closes G45 and G46); the `codex app-server` codec shipped later as its own driver, `codex-app-server`. The contract suite passes on a fake `omp` that replays the spike's frames, and the gate run on a real `omp` (a Claude subscription, about $0.75) measured a steer during a running call (read after it), an approval allowed and denied, a short pause in the same process, a 9-minute pause that aborted, exited and resumed to finish, a host call held open for 2 minutes 29 seconds, a cost cap ending `budget_limit` at $0.1027, a 2 MB output that `omp` cut itself (no chunked frame), and a question fork with a `parentSession` header. Host tools replaced the plugin route, `ork run` refuses an exact `omp.<provider>/<model>` that `omp models --json` does not list, and a resume names the real reason a call was deferred. Left: the limits (G47 to G49, L464 to L482, L497, L499 to L500, L502, L534 to L535, L537 to L539, L560 to L563), a second hold window, a cap over several prompts and a chunked frame.",
        commits: ["3b46b49"],
        date: "2026-11-21",
        docs: [
          "specs/runtime/omp.md",
          "specs/gaps/omp-limits.md",
          "decisions/ADR-105-omp-driver.md",
          "docs/guides/drivers/omp.md",
          "packages/runtime/src/adapters/omp.ts",
        ],
      },
      {
        id: "codex-app-server-driver",
        title: "The `codex-app-server` driver",
        status: "done",
        detail:
          "Built and proven on one short real session (the gate run, 2026-12-01, codex-cli 0.169.0, ADR-117). RFC-027 (Implemented, closes G39) is now fully built: the two-way session client has its second codec, for `codex app-server` (JSON-RPC 2.0 over stdio), as a new driver id beside the proven `codex`, which is unchanged. A message is a `turn/steer` that reaches the model before the turn ends (a running command may finish first), a stop is a `turn/interrupt`, and Codex's command and file-change approvals come to the human channel, answered once and never for the session; every other server request is refused. The rules bind as on `codex` (the sandbox, the per-session hook, the token in the process environment only, a user or system hooks file refusing the node), but `app-server` cannot ignore the user's `config.toml` or execution-policy rules, which still load. The codec was written from the schema `codex app-server generate-json-schema` produced for codex-cli 0.169.0, with no model call, and the contract suite passes on a fake `codex app-server`. The gate run saw the handshake, commands, an approval after the hook, and the `report` tool; left: a steer, an interrupt, a resume, a refused call, a budget stop and host tools over the pipe on both codecs (L578).",
        commits: ["ca7da46"],
        date: "2026-11-21",
        docs: [
          "specs/runtime/codex-app-server.md",
          "specs/runtime/duplex-client.md",
          "docs/guides/drivers/codex-app-server.md",
          "packages/runtime/src/adapters/codex-app-server.ts",
          "packages/runtime/src/adapters/codex-rpc.ts",
        ],
      },
      {
        id: "fresh-base",
        title: "Fetch the base, read it readonly",
        status: "done",
        detail:
          "A remote `git.base` such as `origin/main` is fetched before a new run (`git.fetch: auto | never`, a failed fetch stops the run), and `git.readonly: base` gives readonly nodes with no owner one shared detached worktree at the base instead of the checkout. Built, not yet on `main`.",
        commits: ["8f16740"],
        date: "2026-11-20",
        docs: [
          "specs/project-rules/fetch.md",
          "decisions/ADR-107-fetch-the-base-and-read-it-readonly.md",
          "docs/guides/worktrees/fresh-base.md",
        ],
      },
      {
        id: "permissions-without-asking",
        title: "Permissions without asking",
        status: "done",
        detail:
          "RFC-028, now Implemented. On `claude-code`, the `permission` tool reads a shell line with one reader in core (loops, subshells, `if`, `while`, and the wrappers `timeout`, `env`, `cd`, `time`, `nice`) and allows it, with no question, when every command is covered by the node's allow rules or by a shipped read-only set (the installed `ork`'s `logs`, `ps`, `tree`, `usage`, `feedback` and `follow-ups` reads, never `pnpm ork`, `jq`, `wc`, `cut`, `sort`, `uniq`, `head`, `tail`, `tr`, `ls`, `echo`, `printf`, `pwd`, `basename`, `dirname`, `date`, `cd`, `true`, `false`, each without its write or run flags). A read-only node is now refused, with a message, a command its rules do not allow (`unlisted: refuse | ask` on a node, a workflow or the project; node over workflow over project). A readable line's prompt offers once, node, run or always; \"always\" appends a prefix rule to `permissions.allow` and keeps the file's comments. A rule allowed 3 times across 2 runs becomes a `permission.suggest` feedback item. The Codex, Command Code and omp guards embed the same reader and now carry the shipped set too (paths inside the worktree, no `cd`, no expansion); open-code does not, since OpenCode matches a rule against a whole command, redirect included. A tool refused 3 times by one node on those three drivers or on open-code becomes a `tool.refused` feedback item. Left: remember and suggest on the other drivers, non-Bash tools still prompt, and the shipped list needs upkeep when a command gains a flag; a replay of a read-only `spec` node to count prompts and refusals. The limits are L503 to L512, L527 to L533.",
        commits: ["5b955f9"],
        date: "2026-11-20",
        docs: [
          "docs/guides/permissions.md",
          "specs/gaps/permissions-limits.md",
          "rfcs/archived/RFC-028-permissions-without-asking.md",
          "packages/core/src/run/shell-line.ts",
          "packages/core/src/run/shell-safe.ts",
          "packages/core/src/run/permission-verdict.ts",
          "packages/core/src/project/allow-rules.ts",
          "packages/core/src/feedback/permission-suggest.ts",
        ],
      },
      {
        id: "sessions-apart",
        title: "Keep Ork sessions apart from a project's own agents",
        status: "done",
        detail:
          "ADR-110. Every Claude session is told it is one node of an Ork workflow (only its step, no other step's role agent, the human gates are Ork's, ask with `ask_user`, no staging or posting unless its node does); `AskUserQuestion` is withheld in every session; `agents: isolate` denies the agents of a workflow's other nodes; the `quiet` practice (on by default) keeps Ork out of repository files, commits and pull request text; `knowledge: ork-only` limits `ork feedback apply` to `.ork/`; an attached project's context can sit in `~/.ork/projects/<id>/context/`.",
        commits: ["ef99e87"],
        date: "2026-11-20",
        docs: [
          "decisions/ADR-110-keep-ork-sessions-apart.md",
          "specs/project-rules/agents-and-knowledge.md",
          "specs/context/session-apart.md",
          "docs/guides/projects/attached-projects.md",
        ],
      },
      {
        id: "model-from-output",
        title: "A node's model from an earlier output or an input",
        status: "done",
        detail:
          "RFC-029, Implemented (option A, ADR-111). A node's `model` and `effort` may be a template reading `inputs.*` and the output of a node that runs before it (`model: \"{{nodes.pick.output.model}}\"`), on any agent node, not only a `forEach` one. `ork validate` checks the reads like a prompt's (`ref.*`, `template.not-upstream`); the value is rendered when the session is planned, and a rendered `claude-code.opus` picks the driver and goes through the contradiction, fit and budget checks. A model that is not one word, starts with `-` or ends with `.` fails; a `nodes.*` read that renders empty fails the node, and a plan with no outputs takes the default with a warning. A resumed session whose driver changed starts fresh, and its `node.started` carries `driverChanged`. `defaults.model` and `defaults.effort` stay refused. Left: a conditional in expressions (option B) and a node that extends another (option C), each its own RFC; a wrong model name still fails at the session (L262).",
        commits: ["b643aa1"],
        date: "2026-11-20",
        docs: [
          "decisions/ADR-111-model-from-an-earlier-output-or-an-input.md",
          "specs/scheduler/for-each.md",
          "specs/scheduler/fresh-sessions.md",
          "specs/runtime/which-driver.md",
          "docs/guides/writing-workflows/choosing-a-model.md",
          "rfcs/archived/RFC-029-model-from-an-earlier-output.md",
        ],
      },
      {
        id: "benchmark",
        title: "Prove it costs less",
        status: "planned",
        detail:
          "Once the core features above are in, run the same real jobs by hand and through Ork, and compare cost per completed task and the quality of the result. First record what a run lacks today: each session's peak context, compaction, and cache rewrites after idle time, and measure what the 1-hour prompt cache leaders now get saves against its dearer writes. The results decide what to build for hours-long runs, such as skipping unchanged work, or disposable sessions with a capped memory on the node, and whether Ork can claim to cost less. It also sets what the gaps review carried here: the link and `ork send` caps (L51, L52, L89), and a size threshold for a Claude report's fields (L171). Not started. The published benchmarks of Ork building itself are not this comparison: their manual cost is an estimate, a rate from this repository's history applied to each change's size.",
        docs: [
          "specs/usage.md",
          "specs/gaps.md#limits",
          "benchmarks/README.md",
        ],
      },
      {
        id: "gaps-review",
        title: "Decide the known gaps",
        status: "done",
        date: "2026-11-08",
        commits: ["2063edb", "2388727"],
        detail:
          "Every open gap, limit and chore in the register decided, on 2026-11-07. Fixed: a run that skipped nodes or handled a failure still reads `succeeded` and now says so; the Builder keeps its workflow across a narrow window; every docked panel has a heading; a run of one node refuses pause, continue and a node's stop with a reason; `ork` from a git hook leaves the hook's repository alone; `ork doctor` warns of a home path too long for sockets; `ork ps` marks a called run's cost as its caller's; a light system gets no dark flash; the graph's card keys are shown; starting a run with no Monitor focuses the Runs panel; the Monitor resumes a run; mail to a node that never ran is warned of; a step's kept output isn't overwritten; `triggers.schema.json`; publishing pages for its thread; Propose fix picks a driver; leaders get the 1-hour cache; a newer file says so. Kept limits moved out of the register, each into a Limits chunk beside its area's spec, ids kept; the register now holds only open work: 31 carried limits, to `benchmark`, `for-each` or unplanned, and four chores.",
        docs: ["specs/gaps.md", "decisions/README.md"],
      },
    ],
  },
];

/**
 * Commits on `main` that are deliberately not on the roadmap (dependency bumps,
 * merges of them, map syncs), so the check does not list them.
 *
 * @type {string[]}
 */
export const OFF_ROADMAP = [
  "a5264d7",
  "bac127c",
  "d1457d6",
  "c465552",
  "f07f12f",
  "74ccac4",
  "26c354c",
  "dc3a004",
  "87f9e47",
  "aaf80c6",
  "f2457c7",
  "71c09e7",
  "d6c8d68",
  "2a0a15f",
  "879c00a",
  "e61aade",
  "fcf9d40",
  "e97d75c",
  "57bdb6f",
  "dc89e77",
  "61f7edb",
  "e93dd79",
  "47546e0",
  "94e472a",
  "f45ced7",
  "e79e608",
  "54f5e81",
  "5854081",
  "ac63fc2",
  "eb664c7",
  "63f28d8",
  "8f3d063",
  "da4cc49",
  "60420b0",
  "50ee914",
  "6a12cf8",
  "14b64af",
  "94cc3d0",
  "9785a0b",
  "84bad82",
  "0fccdc7",
  "5e045ab",
  "ce72ab7",
  "a1bf031",
  "e922c51",
  "455bf70",
  "64e1c4b",
  "7f03734",
  "250b30e",
  "a19864a",
  "4df0480",
  "95169dc",
  "94a1c6e",
  "6b08b98",
  "dd9cf4c",
  "cc85808",
  "60fff55",
  "af99086",
  "fd4b187",
  "e5ad0fb",
  "a0cd60e",
  "bad987b",
  "713f18b",
  "9ac26f2",
  "a70514f",
  "1212977",
  "3a7374c",
  "9f781ba",
  "3d967d4",
  "092acca",
  "d93c598",
  "ba468ce",
  "71f9ca0",
  "1cc3da9",
  "17ba18b",
];

/** The day the roadmap was last brought up to date. */
export const ROADMAP_UPDATED = "2026-11-30";
