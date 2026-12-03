# @krapht/ork

## 1.0.0-alpha.33

### Patch Changes

- [`60bb166`](https://github.com/mimshins/ork/commit/60bb166f98d197a7c33f7b7de5fb7285f6ac3a0a) Thanks [@mimshins](https://github.com/mimshins)! - `ork format` rewrites workflow files in canonical form, and `--check` exits 1
  when one would change.

- [`780e242`](https://github.com/mimshins/ork/commit/780e242632fbe42f50f8c2bac44240236afc3762) Thanks [@mimshins](https://github.com/mimshins)! - An input's `default` must now be the type the input declares, and a default that
  is a list or a map says what an input's default can be, instead of
  `Invalid input`.

## 1.0.0-alpha.32

### Patch Changes

- [`7b699ee`](https://github.com/mimshins/ork/commit/7b699eefa54f4a7e8b09cc625868023a18a72193) Thanks [@mimshins](https://github.com/mimshins)! - A node that reaches its `maxTurns` is now resumed once, asked only for its
  report (what is done and what is not), so its round ends with that account
  instead of a bare turn-limit failure.

- [`8eeef79`](https://github.com/mimshins/ork/commit/8eeef79014da20cb70bf2c355a450d3a4aab27db) Thanks [@mimshins](https://github.com/mimshins)! - A walk's paths no longer say a loop "ran out of rounds" when the walk, not the
  loop's `maxRounds`, stopped it after two.

- [`a6c2d4c`](https://github.com/mimshins/ork/commit/a6c2d4c7287dea4cea31944c4cafd6b316bfa665) Thanks [@mimshins](https://github.com/mimshins)! - A project or workflow can list extra folders and files under `reads:`, which the
  `extract` tool's `read` step may read outside a node's own folder.
  `ork context explain` shows them.

## 1.0.0-alpha.31

### Patch Changes

- [`98b7700`](https://github.com/mimshins/ork/commit/98b770094779f20300bee54002f5fac82af16512) Thanks [@mimshins](https://github.com/mimshins)! - `ork link` and `ork agents list` now know Oh My Pi's `.omp/agents` and
  `.omp/skills` folders, as they know Claude Code's and OpenCode's.

- [`52e08ba`](https://github.com/mimshins/ork/commit/52e08bae254a9a39f595ef99e69971e0d0482d61) Thanks [@mimshins](https://github.com/mimshins)! - A follow-up now records the commit it was written at. `ork follow-ups show` and
  a run's follow-up brief say how many commits since touch its files, so a node
  checks what a later change already did before trusting its text.

- [`9df9a5e`](https://github.com/mimshins/ork/commit/9df9a5e407bbfe360eda6e5e978ae31537283ac5) Thanks [@mimshins](https://github.com/mimshins)! - `claim` and `release` now take `path` as well as `resource`, the name models
  sent in most of the calls Ork refused, and a call that names neither is refused
  with what to give.

## 1.0.0-alpha.30

### Patch Changes

- [`ae1439e`](https://github.com/mimshins/ork/commit/ae1439effdb2a5098371e47ad0b76894d018b969) Thanks [@mimshins](https://github.com/mimshins)! - In the Builder, a group's problem is read with the group's heading, a field that
  offers several shapes shows its problem once, and a new problem is announced
  after your own edit or undo.

- [`c502470`](https://github.com/mimshins/ork/commit/c5024705bb3204c125b382c8459aab5b2c082bad) Thanks [@mimshins](https://github.com/mimshins)! - The Builder draws a problem with a key a group has no field for inside that
  group, and a removed list row leaves the focus on the group's heading.

- [`b628335`](https://github.com/mimshins/ork/commit/b628335dd682dfd30d0cc81750e049a723683d78) Thanks [@mimshins](https://github.com/mimshins)! - The `codex-app-server` driver is proven on a short gate run (codex 0.169.0):
  `ork validate` and `ork run` accept a node on it, and `ork doctor` shows it `ok`
  when `codex` is signed in.

- [`d2e1eed`](https://github.com/mimshins/ork/commit/d2e1eed0aef9f08d97e6917b1ea912a5f34f868b) Thanks [@mimshins](https://github.com/mimshins)! - On `codex`, a resumed or forked session no longer counts earlier tokens again.
  Codex reports a thread's running total, so Ork keeps each thread's total in
  `~/.ork/codex/spent/` and counts only what a leg added. Usage already recorded
  is not rewritten.

- [`cdd2d34`](https://github.com/mimshins/ork/commit/cdd2d343a830f40d343b92ed7f2c631f6306c43a) Thanks [@mimshins](https://github.com/mimshins)! - When `extract`'s git search fails, the message names git's error, not the
  warning that came before it.

- [`67cf5cf`](https://github.com/mimshins/ork/commit/67cf5cf1dba2eda542d8678fdf5ce807c25f31ed) Thanks [@mimshins](https://github.com/mimshins)! - Runs queue when too many are active: at most a third of your cores (at least 2)
  top-level runs work at once, `ORK_MAX_RUNS` changes it, and the next shows
  `waiting for a run slot` in `ork ps` and `ork logs`. A node that holds a lock
  goes ahead for a check slot, and `pnpm test` retries any failure in up to 8
  files once, alone.

- [`1f84519`](https://github.com/mimshins/ork/commit/1f8451959e236221f87475ad99a009816fc250c2) Thanks [@mimshins](https://github.com/mimshins)! - Tools for a driver's gate run: `ork run` and `ork validate` take
  `--allow-unproven <driver>` (kept by resumes and called runs, with a warning),
  `ORK_FRAME_LOG=<folder>` logs the frames of `omp` and `codex-app-server` node
  sessions, and `ORK_OMP_ASK=<tool,...>` makes `omp` ask for approval of those
  tools. All are off unless set.

- [`cdd2d34`](https://github.com/mimshins/ork/commit/cdd2d343a830f40d343b92ed7f2c631f6306c43a) Thanks [@mimshins](https://github.com/mimshins)! - A graph node card's accessible name now contains its visible text (axe's
  label-content-name-mismatch), with a space between the card's parts.

- [`8b45fa2`](https://github.com/mimshins/ork/commit/8b45fa233c15d29283201809ba33e771384e7f19) Thanks [@mimshins](https://github.com/mimshins)! - On `omp`, only a frame of type `rpc_chunk` (omp's own chunk shape) ends a leg as
  a chunked frame; a frame that merely has a `chunk` field no longer does.

- [`0887021`](https://github.com/mimshins/ork/commit/0887021f33bd7b6fe94248d8d9ee2255b2786194) Thanks [@mimshins](https://github.com/mimshins)! - On `omp`, a call held past the window is refused with "Ork ended this turn
  before this call ran, so it did not run. Do nothing else.", which is true for a
  pause and a `heavy` slot wait alike; the resumed leg's message still names the
  cause.

- [`3b46b49`](https://github.com/mimshins/ork/commit/3b46b49d65e3460df501a85fb5008d562e528f13) Thanks [@mimshins](https://github.com/mimshins)! - The `omp` driver is proven on its capped gate run (omp 18.22.2): `ork validate`
  and `ork run` accept an `omp` node, and `ork doctor` shows `omp` `ok` when it is
  signed in.

- [`b1e039c`](https://github.com/mimshins/ork/commit/b1e039cec8b44be8e2889b1c7a884114576409f3) Thanks [@mimshins](https://github.com/mimshins)! - On `omp`, a message sent in a turn that a pause or `heavy` slot then ended and
  that `omp` never took is sent again by the resumed leg, not lost.

- [`fbd8b8f`](https://github.com/mimshins/ork/commit/fbd8b8fc9124e7e2cec0d24f86142bc52b88724b) Thanks [@mimshins](https://github.com/mimshins)! - A leader with its own worktree is forked to answer its children's questions
  (`questions: owner`); the fork's plan used to fail on the default `worktree`
  isolation, so the question went to the person with no fork.

- [`6a4728f`](https://github.com/mimshins/ork/commit/6a4728fefd76787e6af1612b16d850c226291120) Thanks [@mimshins](https://github.com/mimshins)! - In the browser view, a Logs row says why a node started in a fresh session, and
  Open run on a worktree Ork made for no node (`_readonly`, `audit-root`) selects
  no node.

- [`4875259`](https://github.com/mimshins/ork/commit/4875259270f79d05a4c3f8c7d0f089764ec46a4f) Thanks [@mimshins](https://github.com/mimshins)! - Ork's notes to every node now show one example call each for `extract`, `claim`
  and `ask_user`, the tools whose arguments sessions got wrong most often, and
  `extract`'s refusal of a path outside the node's folder says the file is out of
  its reach instead of asking for a path relative to it.

- [`ed8955d`](https://github.com/mimshins/ork/commit/ed8955d7697d5492ee162c2bb153dc6d44dde334) Thanks [@mimshins](https://github.com/mimshins)! - In `ork ui`, a scrolling text or output box hands the mouse wheel on to the
  panel around it at its end, instead of stopping the panel's scroll.

## 1.0.0-alpha.29

### Minor Changes

- [`ca7da46`](https://github.com/mimshins/ork/commit/ca7da46a3267a03f9e221208386c16564d9ee566) Thanks [@mimshins](https://github.com/mimshins)! - Add `codex-app-server`, the sixth agent driver: it runs your own `codex` as
  `codex app-server` and talks to it in both directions. A message to a node
  (`ork chat`, `ork send`) reaches the model before the turn ends, `ork stop`
  interrupts the turn, and Codex's questions about a command or file change come
  to you in `ork decide`, answered once and never for the session. The `codex`
  driver is unchanged. It is built and **not yet proven**: `ork validate` and
  `ork run` refuse a node on it, and `ork doctor` shows it as `skip`, until a
  capped run on a real `codex` passes. Your own Codex `config.toml` and
  execution-policy rules still load on it, Ork's hook and sandbox still hold the
  node, and a hooks file of yours stops the node before it starts. The README, the
  docs overview, `ork --help` and the npm description now name six drivers. Two
  `omp` fixes ride along: a message sent while a deferral aborts the turn is no
  longer lost, and approvals are paired by call order.

- [`92ce493`](https://github.com/mimshins/ork/commit/92ce4931aa7f4686bc8e72b3c40e13f066f07417) Thanks [@mimshins](https://github.com/mimshins)! - `pnpm ork …` and `pnpm -s ork …` are no longer shipped reads, because `pnpm`
  runs the project's own `ork` script; use the installed `ork …`. The Codex,
  Command Code and omp guards now allow the shipped reads (`ork logs`, `jq`,
  `head`, `ls`, …) inside the worktree on a line with no `cd`, and a call a
  driver's guard refused three times in a node is filed as a `tool.refused`
  feedback item on Codex, OpenCode, Command Code and omp. OpenCode still allows no
  shipped read.

- [`ff51a4f`](https://github.com/mimshins/ork/commit/ff51a4ffca5192d6b3d822bbd257d3d38676278c) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard` works in a project attached with `ork register`: the writer starts
  with the project's workflows and rules from `~/.ork/projects/<id>/`, and keep
  copies its files back there, never into the repository.

### Patch Changes

- [`cf23a39`](https://github.com/mimshins/ork/commit/cf23a390026fcf474ad9fe63c0029fe20b087905) Thanks [@mimshins](https://github.com/mimshins)! - In the Builder, a field's problem is read with its control (`aria-invalid` and
  `aria-describedby`), and a node's Effort hint points to Model's instead of
  repeating its list of templates.

- [`faa0704`](https://github.com/mimshins/ork/commit/faa0704bdb6e969a4d0fadc60554dc066516b396) Thanks [@mimshins](https://github.com/mimshins)! - `ork usage` and the Usage panel say when each plan limit was seen, mark a
  warning older than 3 hours as stale, and Ork forgets the warnings an older
  version stored.

- [`4ffe369`](https://github.com/mimshins/ork/commit/4ffe36997fd71eb0d8d2328043cc24f3a23472d7) Thanks [@mimshins](https://github.com/mimshins)! - The npm page, the security policy and the guides name all five agent drivers
  (Claude Code, OpenCode, Command Code, Codex, omp).

- [`08e085d`](https://github.com/mimshins/ork/commit/08e085d211709c7baf3131a59e13e8861368cf16) Thanks [@mimshins](https://github.com/mimshins)! - The omp driver offers Ork's tools as host tools over the session's own pipe
  instead of a private plugin, so no plugin folder or tool-server token is written
  for it. `ork run` refuses a node whose exact `omp.<provider>/<model>` is not in
  `omp models --json`, before anything is spent. A resumed omp session now tells
  the model the real reason its call did not run: a pause, or a `heavy` slot that
  was not free.

- [`a21bf48`](https://github.com/mimshins/ork/commit/a21bf48ddc96b78228c0a5bc243142987e28a67c) Thanks [@mimshins](https://github.com/mimshins)! - `extract` accepts a `glob`, `context`, `regex`, `max` and several paths in
  `search`, and a `path` on `count`; a missing `search` path is refused as the
  agent's mistake, and a `files` glob without a `/` matches names at any depth.

- [`5e4662f`](https://github.com/mimshins/ork/commit/5e4662f75f485be73553570fb551e958ed090e2f) Thanks [@mimshins](https://github.com/mimshins)! - A sub-agent whose rendered `model` names another driver than its leader's
  session now fails the leader's node (`invalid_node`), in `ork run`,
  `ork run --node` and `ork chat`, instead of losing the prefix. An empty read in
  a sub-agent's model, in a node run alone, is a warning. `ork logs` and the live
  stream print `starts a fresh session: driver changed from <from> to <to>` under
  the start of a session that began fresh because its driver changed.

## 1.0.0-alpha.28

### Minor Changes

- [`8f16740`](https://github.com/mimshins/ork/commit/8f16740b12811f5fb47892bb52efc836f30a8744) Thanks [@mimshins](https://github.com/mimshins)! - A remote `git.base` such as `origin/main` is now fetched before a run starts
  (`git.fetch: auto`, or `never` to skip it; a failed fetch stops the run), and
  `git.readonly: base` makes a readonly node with no owner and no upstream
  worktree read one shared worktree at the base instead of the checkout

- [`b643aa1`](https://github.com/mimshins/ork/commit/b643aa1a4a7aa7a8d6b649566969dc3ca4db2011) Thanks [@mimshins](https://github.com/mimshins)! - A node's `model` and `effort` can be a template on any agent node. They read
  `inputs.*` and the output of a node that runs before it
  (`model: "{{nodes.pick.output.json.model}}"`), and a `forEach` node's item as
  before. `ork validate` accepts it and checks the reads like a prompt's
  (`ref.input`, `ref.node`, `ref.field`, `template.not-upstream`); it still
  refuses `item` off a fanned node and any template in `defaults`. The value is
  read when the node's session starts. A value that is not one word, starts with
  `-` or ends with `.` fails the node, and so does a read of an earlier node's
  output that comes out empty; an empty input or item value uses the default as
  before. A rendered `claude-code.opus` picks the driver, and a node set to resume
  whose driver changed starts a fresh session, recorded as `driverChanged` on its
  `node.started`. A sub-agent's templated model is read when its leader's session
  starts. New example: `examples/pick-a-model.ork.yaml`.

- [`5109550`](https://github.com/mimshins/ork/commit/51095506e60dc4483e852880bc1bb122b7354a42) Thanks [@mimshins](https://github.com/mimshins)! - Run `omp` as one long-lived `omp --mode rpc` process for each stretch, which Ork
  talks to in both directions. A message to an `omp` node (`ork chat`, `ork send`)
  now reaches the model before the turn ends instead of waiting for the stretch to
  end, a stop sends an abort, and a permission question from `omp` comes to you in
  `ork decide` (Ork never answers "approve for this session"). The session ends
  when `omp` says it has settled. A paused node's call now waits 9 minutes; past
  that Ork ends the stretch, and `ork continue` resumes the session with a message
  asking the model to make the held call again, so a long pause costs one resume
  instead of one model request each hour. A message that `omp` splits into chunks
  above its frame limit ends the stretch with a line saying so. `omp` is still
  built and not yet proven, so `ork validate` and `ork run` still refuse it.

- [`ef99e87`](https://github.com/mimshins/ork/commit/ef99e87cb2de6abc3783dcbd9c93be0fa2dd1594) Thanks [@mimshins](https://github.com/mimshins)! - Keep Ork sessions apart from a project's own agent process. Every Claude session
  says it is one node of an Ork workflow, `AskUserQuestion` is denied unless a
  node names it, and `rules.agents: isolate` denies `Agent(<name>)` for the agents
  of other nodes. A new default-on `quiet` practice tells nodes never to write
  about Ork into repository files, commits or pull requests
  (`practices: { quiet: false }` turns it off). In a project registered from
  outside, a context path into `.ork/` reads `~/.ork/projects/<id>/`;
  `knowledge: ork-only` limits `ork feedback apply` to the project's `.ork/` and
  refuses it for an attached project. `ork init` and `ork migrate --agents` warn
  about linked tool folders, and `ork doctor` and `ork migrate` flag a `CLAUDE.md`
  or `AGENTS.md` under `.ork/`.

### Patch Changes

- [`c7ee0db`](https://github.com/mimshins/ork/commit/c7ee0db0d6e36c53f6fb5a65e68bd207173fc325) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate` warns (`verify.heavy`) when a worker a leader can spawn, or a
  `forEach` node, has a `verify:` that runs one of the project's heavy commands,
  since each copy queues for one of the machine's heavy slots.

- [`5b955f9`](https://github.com/mimshins/ork/commit/5b955f9d1d3e7e1ea7c3007a1677005048947d2f) Thanks [@mimshins](https://github.com/mimshins)! - On `claude-code`, a shell line is read through loops, subshells and wrappers and
  allowed without a question when the node's rules or Ork's shipped reads
  (`ork logs`, `jq`, `head`, …) cover every command. A read-only node is refused,
  with a message, a command its rules do not allow; `unlisted: ask` on a node, a
  workflow's `rules.permissions` or the project's `permissions` brings the prompt
  back. A permission for a readable line also offers allow for this node, this run
  or always, and "always" adds the rule to `permissions.allow` of the project's
  rules file, keeping its comments. A rule allowed 3 times across 2 runs is filed
  as a `permission.suggest` feedback item. The Codex, Command Code and omp guards
  read loops and subshells with the same reader.

- [`5ff6fb5`](https://github.com/mimshins/ork/commit/5ff6fb5b063ff75576cb9e5d728bd78e81ac9871) Thanks [@mimshins](https://github.com/mimshins)! - A plan's limit no longer reads "is close" when Claude Code warns at the top of
  its event while the window itself says it is fine.

## 1.0.0-alpha.27

### Minor Changes

- [`62d5533`](https://github.com/mimshins/ork/commit/62d5533800c1fc69d90c9025cee4e777d60e5597) Thanks [@mimshins](https://github.com/mimshins)! - Add `omp`, the fifth agent driver: it runs your own `omp` (the CLI of oh-my-pi)
  headless, one process for each stretch of a session, with Ork's tools through a
  private plugin and a guard Ork writes to hold each node to its rules and to hold
  a paused node's next call. It is built and **not yet proven**: `ork validate`
  and `ork run` refuse a node on it, and `ork doctor` shows it as `skip`, until a
  capped run on a real `omp` passes. `ork doctor` reads `omp models --json` and
  shows the number of models your logins reach. Session files go to
  `~/.ork/omp/sessions/` and a small ledger of what each session spent to
  `~/.ork/omp/spent/`; Ork never prunes either. The README, the docs overview,
  `ork --help` and the npm description now name Codex and `omp` beside Claude
  Code, OpenCode and Command Code.

### Patch Changes

- [`84d88e1`](https://github.com/mimshins/ork/commit/84d88e1f9e09ed8b6a47a792a4801f53e49f0e15) Thanks [@mimshins](https://github.com/mimshins)! - `ork run --detach` and `ork resume --detach` no longer fail with
  `the run did not start in time` when a driver's CLI is slow during the start:
  the background process shows it is starting, and the command waits up to two
  minutes for it (15 seconds with no sign of life). A node that finds too little
  budget left now gives up its reserve only when another node's reserve can free,
  so a node starting beside it can no longer be offered dollars the run's budget
  does not have.

- [`080469a`](https://github.com/mimshins/ork/commit/080469acdb8a84e29fbeca14db89584ddf2fa0f8) Thanks [@mimshins](https://github.com/mimshins)! - Say why an Ork tool call failed. Feedback about a refused or failed Ork tool
  call (`tool.arguments`, `tool.error`) now carries the first line of the tool's
  own message, at most 300 characters, with secrets and your `env:` values masked,
  and one item is kept for each tool instead of one for each node. Only Ork's own
  tools are recorded this way. `extract` now says what to send instead when it
  refuses a call (an empty `match` text or `search` pattern, a cut that starts a
  program, `programs` that is not an array of programs, an unknown field, a path
  outside the folder), takes `null` and a JSON string for `steps` and `programs`,
  and files a regular expression git cannot compile as the agent's mistake rather
  than a failure of Ork.

## 1.0.0-alpha.26

### Minor Changes

- [`c14f1b6`](https://github.com/mimshins/ork/commit/c14f1b69162462bc6dafbe9387f07c3c2a2538e1) Thanks [@mimshins](https://github.com/mimshins)! - Start a worker's next delegated task in a fresh session once its old session has
  grown too long. A new project rule, `sessions.freshOver` (a number of tokens, or
  `never`, the default), in `.ork/project.yaml` or a workflow's `rules:`, turns it
  on for `session: resume` workers whose last task ended `done`. The new session
  gets a note of its earlier tasks and reports, works in the same worktree, and
  `ork logs` says when it starts fresh. The `claude-code`, `open-code` and
  `command-code` drivers now report a session's context size; `codex` does not, so
  the rule never fires there.

### Patch Changes

- [`c93f6b1`](https://github.com/mimshins/ork/commit/c93f6b10780bcc3cc4629c76b74bbe8ec3f46380) Thanks [@mimshins](https://github.com/mimshins)! - A run ends `budget_exhausted` only when its budget is spent, not when a worker
  hits a remainder that other sessions' reserves shrank, and a worker offered less
  than its own cap now waits for a sibling worker's reserve to free instead of
  starting on a sliver.

## 1.0.0-alpha.25

### Minor Changes

- [`3c68367`](https://github.com/mimshins/ork/commit/3c6836706cfebb1f48ebfc3e6ca45d71ecb14604) Thanks [@mimshins](https://github.com/mimshins)! - Add the `codex` driver, built but not proven yet: it runs your own OpenAI
  `codex exec` per leg, with Ork's tools, a sandbox and a per-session hook that
  holds the node's tool rules. `ork doctor` shows it as `skip` and `ork run`
  refuses a node that names it until it has run on a real session.

- [`1c418e5`](https://github.com/mimshins/ork/commit/1c418e5f4ceb437533308df11973d73584fbb22f) Thanks [@mimshins](https://github.com/mimshins)! - The `codex` driver is proven on a real session: `ork doctor` shows it `ok` once
  `codex` is signed in, and `ork validate` and `ork run` take a node that names it
  (a run that names no driver still prefers `claude-code`). It reports tokens and
  no dollars, so cap it with `budgetTokens`; a node that needs `maxTurns`, its own
  `mcp` servers, sub-agents or a path-scoped read deny is still refused, and so
  are `ork onboard` and `ork:security-audit`, whose workflows set `maxTurns`.

### Patch Changes

- [`b56c05e`](https://github.com/mimshins/ork/commit/b56c05e851f8d814a7c91a63d3787f36e87a9704) Thanks [@mimshins](https://github.com/mimshins)! - On the `codex` driver, a node denied `Edit` and `Write` outright (a `readonly`
  node) now runs in Codex's read-only sandbox, so it can't run commands that write
  files; and a leg that ran tools without Ork's hook is stopped at once instead of
  running to the end of its turn. Ork's token for its tools is kept out of the
  shell Codex starts.

- [`8051340`](https://github.com/mimshins/ork/commit/8051340600503398543a37d92c04c550edeb144f) Thanks [@mimshins](https://github.com/mimshins)! - On Command Code too, file an agent's bad arguments to one of Ork's tools as its
  context gap, not an Ork bug.

- [`17a85a0`](https://github.com/mimshins/ork/commit/17a85a0926283ffc4caf5129524ba439c1e667d0) Thanks [@mimshins](https://github.com/mimshins)! - File what `extract` refuses once it runs (a missing file, a refused path, a
  `rev:path` revision) as the agent's bad arguments, not as an Ork bug.

- [`dc61780`](https://github.com/mimshins/ork/commit/dc61780e5cd169d5793638b5b85d7a9739b8f33a) Thanks [@mimshins](https://github.com/mimshins)! - `ork doctor` warns about an `opencode` older than 2.3.2, whose sessions never
  saw Ork's tools, and OpenCode sessions may pipe a command's output through
  `head`, `tail`, `sed`, `awk` or `grep` again.

- [`39f3118`](https://github.com/mimshins/ork/commit/39f311814414a36073fa760f46327d54ec6f731b) Thanks [@mimshins](https://github.com/mimshins)! - `ork stop` ends a node waiting for a heavy slot at once and never resumes a
  stopped session. `ork onboard`'s check of a subfolder project skips Command
  Code's empty `.commandcode/taste/taste.md` at the repository's top, and runs
  `git diff` with `-c diff.relative=false`, so it works on git older than 2.28.

- [`61588b9`](https://github.com/mimshins/ork/commit/61588b9908eee57e495effb72252534206483798) Thanks [@mimshins](https://github.com/mimshins)! - A session Ork stopped, with no report, ends as interrupted on every driver,
  whatever result its tool printed as it was cut off (Claude Code's
  `error_during_execution` no longer reads as an unknown end). `ork onboard`'s
  check of the writer's files reads, commits and checks a project that is a
  subfolder of its repository from the project folder, and refuses a file outside
  it.

- [`647de01`](https://github.com/mimshins/ork/commit/647de011d1978a6c45de5d7de6ea8ec3bc5fe292) Thanks [@mimshins](https://github.com/mimshins)! - Arguments an Ork tool refuses are filed in `ork feedback` as the agent's context
  gap, not as a bug in Ork.

## 1.0.0-alpha.24

### Patch Changes

- [`6713b43`](https://github.com/mimshins/ork/commit/6713b43c62a76d1aa32d41403d3d4cdd79761e93) Thanks [@mimshins](https://github.com/mimshins)! - Ork's note to every session on `extract` covers grep and git output, asks for
  several calls in one turn instead of a chained shell command, and the security
  audit no longer tells its agents to search with Grep.

- [`b62713b`](https://github.com/mimshins/ork/commit/b62713b9a28fd70cc991af8a9edf27a8b277263d) Thanks [@mimshins](https://github.com/mimshins)! - The security audit's advisory scanner runs `npm audit` and `pnpm audit` on
  Windows, through a shell as their `.cmd` shims need.

- [`03b4904`](https://github.com/mimshins/ork/commit/03b49049beff1d01530bdf45a6db5167bcc70510) Thanks [@mimshins](https://github.com/mimshins)! - Ork's built-in workflows and agents no longer tell sessions to read whole files,
  or to read with `cat`, `grep`, `sed` or git in Bash, against Ork's `extract`
  rule.

- [`9607eeb`](https://github.com/mimshins/ork/commit/9607eebeb80f363b4b74fdda78b283768bffced5) Thanks [@mimshins](https://github.com/mimshins)! - Sessions on Claude Code see the `extract` tool from their first turn instead of
  behind a tool search.

- [`5625b0e`](https://github.com/mimshins/ork/commit/5625b0e0a26edaa4213089d5d09e58a8c81087b3) Thanks [@mimshins](https://github.com/mimshins)! - `extract` runs up to eight programs in one call, lists files with a glob
  (`files`), matches a POSIX regex (`match` with `regex: true`) and counts lines
  (`count`).

- [`d8dac4a`](https://github.com/mimshins/ork/commit/d8dac4aa009a365551fbaac2cda5ded46bf48d8b) Thanks [@mimshins](https://github.com/mimshins)! - `ork logs -f --all`, `ork decide --follow` and `ork attach` follow a called run
  again when resuming its caller brings it back after it had ended.

- [`bd1be4a`](https://github.com/mimshins/ork/commit/bd1be4adcc61872ab6c6ac02154d5fe1ce597d39) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard` and `ork feedback apply` keep a change under `commit: never` by
  applying it to the checkout uncommitted, and onboard's check lets an existing
  workflow keep the driver, model and agents it already names.

- [`db865ef`](https://github.com/mimshins/ork/commit/db865ef8a90ddfa8707474a90c3cf24e5d4d28d0) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard`'s note about files not in your worktree lists project-relative
  paths in a project that is a subfolder of its git repository, and no longer
  repeats `ork init`'s starter file.

- [`5c3919a`](https://github.com/mimshins/ork/commit/5c3919a36261cbd0728e8093cfd88f0f6c0a44cc) Thanks [@mimshins](https://github.com/mimshins)! - Sessions on every driver are refused a shell line that starts by reading files,
  with the `extract` call to make instead; `reading: open` in the project or a
  workflow's rules turns it off. Read-only nodes run only `git status` without
  asking.

- [`d6cec60`](https://github.com/mimshins/ork/commit/d6cec601cd0809b45791a6278d3f6aa57473e19f) Thanks [@mimshins](https://github.com/mimshins)! - An attached project's security audit started by an older Ork resumes with the
  bundle it started with, instead of failing on files the newer Ork's bundle keeps
  under another folder.

- [`f045038`](https://github.com/mimshins/ork/commit/f045038b74136e0af5b7a7729b3bf4a87c45551d) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate ork:security-audit` and `ork context explain` work in a project
  attached with `ork register`, with no false `ref.context ... does not exist`
  errors. A node whose session throws after `ork stop` now reads "was stopped",
  not "ended for a reason Ork doesn't recognize". The audit scanner lists an
  unpinned action once, however many jobs use it, and the audit report no longer
  says whether the run is complete (its Run section does). `ork onboard` tells the
  writer about every uncommitted file under `.ork/` and `.gitignore` that its
  worktree lacks, not only the ones `ork init` just made.

- [`aa7ccb4`](https://github.com/mimshins/ork/commit/aa7ccb48f7c0290a6df1c357f72c615ce5246b6b) Thanks [@mimshins](https://github.com/mimshins)! - A `readonly` or `continue` node after a tool node whose `cwd` is in one of the
  run's worktrees works in that worktree, not the project root, also on resume.

- [`ac86476`](https://github.com/mimshins/ork/commit/ac864764cafc98d698e110731fd7969a424a3abd) Thanks [@mimshins](https://github.com/mimshins)! - Sessions get no Grep or Glob unless their node names them, and a node that can't
  edit is refused a Read of a text file, with the `extract` call to make;
  `reading: open` turns both off.

## 1.0.0-alpha.23

### Minor Changes

- [`b5b8db9`](https://github.com/mimshins/ork/commit/b5b8db9284b0b9cdad28ba9b7a99694946630b07) Thanks [@mimshins](https://github.com/mimshins)! - `ork run ork:security-audit` works in a project attached with `ork register`.
  Ork runs the audit in a git worktree of `HEAD` beside the clone, which holds the
  audit's files, and removes it when the run ends. The audit sees `HEAD`, not
  uncommitted changes, and its report names the audited commit.

- [`3195072`](https://github.com/mimshins/ork/commit/31950721765c12fc53d84d5da069a40599df460c) Thanks [@mimshins](https://github.com/mimshins)! - Sessions get an `extract` tool that reads a range of lines, searches, or shows a
  `git` diff, `show` or `log`, cuts the text with `head`, `tail` or `match`, and
  returns only that (16,000 characters at most, with a count footer), so a whole
  file or a long diff does not stay in the conversation. It refuses paths outside
  the session's folder and secret-looking files, and Ork's notes to every node
  tell it to prefer `extract` over `cat`, `sed` and `rg`. `pnpm benchmark` also
  writes `carried.json`, the carried weight by role and kind.

### Patch Changes

- [`3a7e909`](https://github.com/mimshins/ork/commit/3a7e909a52b8a78bd710d3ae4542d96564647b16) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard` tells an attached project to run `ork migrate`, not `ork init`.

- [`549a04b`](https://github.com/mimshins/ork/commit/549a04b8ee196a69a08cd11e1badd7b14d9984dc) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard` offers the proposal you left at the pick (Ctrl-C there now says
  what the proposing run spent), its survey adds a bounded, secret-masked digest
  of recent commit subjects, tags and most-changed paths, its cost line shows
  tokens only on a driver that reports no dollars, its gate lists changes to more
  settings and no plain reads, its writer gets a workflow-format reference and a
  note about the files `ork init` made, and the check on the writer ignores
  Command Code's empty `taste.md`. `ork:security-audit` holds each verifier's
  record to the report schema and lists the previous audit in `prior_run_paths`. A
  `verify:` step reads the session's report from `$ORK_REPORT`.

- [`a14df97`](https://github.com/mimshins/ork/commit/a14df978180cdbb28a53a142c23944b452eea2fb) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard` offers to resume a proposing run that failed, was stopped or
  crashed, instead of starting over. Its gate lists a deleted node as one
  `node <id> removed` line and no longer misreads a field value that contains
  "changes … to". Its survey says `no commits` for a repository with none.

- [`b7c73b9`](https://github.com/mimshins/ork/commit/b7c73b9d761272ffdacf2c6b5ef1866f930cd859) Thanks [@mimshins](https://github.com/mimshins)! - A question's options wrap onto the next lines instead of being cut at the
  terminal's edge.

## 1.0.0-alpha.22

### Minor Changes

- [`ca789e8`](https://github.com/mimshins/ork/commit/ca789e889b197b682f2baf6df0a5833971b01c9d) Thanks [@mimshins](https://github.com/mimshins)! - New `ork onboard`: reads your project (package manager, scripts, test and check
  commands, CI, agents and skills), asks three questions about what slows you
  down, proposes workflows that fit with the evidence for each, writes the ones
  you pick on a branch, and stops at a gate that shows the diff and every new
  permission. Ork shows the most it can spend before it starts and never merges.
  Run again in a project that has workflows and runs, it reviews what the runs
  showed. It uses whichever of Claude Code, OpenCode or Command Code is ready
  (`--driver` picks one; `--review` and `--fresh` set the mode). Two built-in
  workflows, `ork:onboard-propose` and `ork:onboard-write`, do the paid steps.

- [`da61e3f`](https://github.com/mimshins/ork/commit/da61e3ff3e355579b6424c9500ef0210e7efcc12) Thanks [@mimshins](https://github.com/mimshins)! - `ork run ork:security-audit` is a security audit that ships with Ork and works
  in any project set up with `ork init`: free scanners (`pnpm audit` or
  `npm audit` by your lockfile, GitHub workflow pinning and permissions,
  credential formats), then read-only agents hunt and verify, and the report goes
  to `~/.ork/audits/<project>/<run-id>/`, outside the project, marked as possibly
  sensitive. `quick` costs at most $29 and `standard` at most $72. A built-in
  workflow can now carry companion files, written beside it under
  `.ork/runs/.builtin/<hash>/`. A project attached with `ork register` is refused
  by the first step, naming `ork init`. This repository's `ork run audit` is now
  `ork run ork:security-audit`.

### Patch Changes

- [`c0af4eb`](https://github.com/mimshins/ork/commit/c0af4eb8df02cf00b20549f1175562138595259d) Thanks [@mimshins](https://github.com/mimshins)! - `ork attach`: questions that open in several called runs while a card is up now
  come next in the order they opened, as in `ork decide --follow`, not in the
  order each run was polled.

- [`0f5ab8a`](https://github.com/mimshins/ork/commit/0f5ab8a01c626ec01a2eaf558b7aab7efcfd398d) Thanks [@mimshins](https://github.com/mimshins)! - The `issues` workflow `ork init --issues` writes: a new file the conflict
  resolver leaves outside the conflict is set aside out of the commit, rather than
  failing the issue, and the resolver no longer has the `Write` tool.

- [`267a314`](https://github.com/mimshins/ork/commit/267a3143986c549e382201de706e569d6ef98ee2) Thanks [@mimshins](https://github.com/mimshins)! - `ork decide --follow`: questions that open in several runs while a card is up
  now come next in the order they opened, not in the order each run was polled,
  and a waiting question answered elsewhere says so at once.

- [`7ad5336`](https://github.com/mimshins/ork/commit/7ad533640aa2513808170a3ad72bb20871f59584) Thanks [@mimshins](https://github.com/mimshins)! - `ork decide --follow` and `ork attach` print a card's `answered elsewhere` line
  before the next card, not under the next card's `Choose:` prompt on a plain
  terminal.

- [`a03f79a`](https://github.com/mimshins/ork/commit/a03f79a7f53d5e3ba0c0d959c548f51201df1f04) Thanks [@mimshins](https://github.com/mimshins)! - `ork logs -f --all`, `ork decide --follow` and `ork attach` now deliver the
  events of several runs in the order they were stored (by time, then run, then
  sequence), within about one poll, each up to one poll later. With no card up,
  `ork decide --follow` asks the earliest opened question first. `ork attach` (and
  the called-run view of a foreground `ork run`) interleaves a caller's and its
  called runs' events by time; `ork logs <run>` is unchanged.

- [`eb8a6b0`](https://github.com/mimshins/ork/commit/eb8a6b0e2405be090127205b94cb6722097bd7b4) Thanks [@mimshins](https://github.com/mimshins)! - `ork logs -f --all --limit N` keeps the last N lines in the order they print
  (stored order: time, then run, then sequence), not run by run. Core exports
  `compareStoreOrder`, the one comparator for both.

- [`b4399cb`](https://github.com/mimshins/ork/commit/b4399cb8c6d716255fdcecd6e8999b02a5a55b80) Thanks [@mimshins](https://github.com/mimshins)! - `ork onboard` is safer to run: it picks the driver before it writes anything, so
  with none ready your project is left as it was; the writer is no longer re-run
  when its check cannot start (only when the check finds problems); a file the
  writer hides in an ignored path is refused; and a commit hook that rewrites a
  written workflow is reported. The proposer's suggestions are now checked inside
  `ork onboard`, so a long list no longer fails the run; `ork:onboard-propose` run
  alone returns them unfiltered, and the hidden `ork __onboard filter` is gone.
  Built-in workflows also refuse a folder where Ork would write one of their
  files, and the survey keeps `packageManager` to one line.

- [`8517563`](https://github.com/mimshins/ork/commit/8517563cca4f736e831a43bc5fb72acce6744192) Thanks [@mimshins](https://github.com/mimshins)! - A child's `send_message` to a leader that is waiting on it in `delegate` or
  `spawn_worker` is refused, with a note to ask with `ask_user` or decide, instead
  of leaving the child waiting for a reply that can't come.

- [`d4d23f3`](https://github.com/mimshins/ork/commit/d4d23f355754329b65891d48f3d87ce27eee711e) Thanks [@mimshins](https://github.com/mimshins)! - A question fits a terminal shorter than its card: only the highlighted option
  keeps its description, the options scroll around it, the card is cut, and no
  prompt is ever drawn taller than the screen.

- [`847ee0a`](https://github.com/mimshins/ork/commit/847ee0a9288fe4d22e8f16e363c6ba89d24bf2b7) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` accessibility fixes from a WCAG 2.2 AA pass: no sideways scrolling at
  320 px, the Follow-ups tab's name carries its due count, resizing from a tab
  keeps focus there, a Motion: Reduce palette command, heading levels in
  Follow-ups, node controls opened on their group, an emptied filter clears on
  Enter, readable reasons on unavailable palette commands, and a named
  Notifications list.

## 1.0.0-alpha.21

### Minor Changes

- [`38e1091`](https://github.com/mimshins/ork/commit/38e10917f9974873ec978aa2b563522e823ddf8b) Thanks [@mimshins](https://github.com/mimshins)! - A question's card and a permission prompt get a bright green bar down their left
  edge and a green `ASK` chip, so a question stands out among a run's output.

- [`8929488`](https://github.com/mimshins/ork/commit/8929488e076be4f55f1e464f003ab7374cc0c28a) Thanks [@mimshins](https://github.com/mimshins)! - Short flags mean the same in every command: `-a --all`, `-d --detach`,
  `-f --follow`, `-i --input`, `-m --message`, `-n --limit`, `-o --output`,
  `-p --project` and `-y --yes`, from one table, so `ork decide -f` and
  `ork ps -p all -n 5` work. Help shows a long alias as "also --watch". A
  question's options show their label first and the id dimmed in parentheses
  (`Allow (allow)`).

- [`336bab6`](https://github.com/mimshins/ork/commit/336bab6a2c9c93ea706607b568fc38cff613cd64) Thanks [@mimshins](https://github.com/mimshins)! - `ork run --yolo` and `ork resume --yolo` run with no permission prompts: every
  tool a node's deny list doesn't refuse is allowed, on every driver, after a
  warning and a y/N (`--yes` agrees without it). Called runs inherit it, a resume
  needs it again, and `ork ps`, `ork tree`, the run's first line and `ork ui` show
  it while the run is live.

### Patch Changes

- [`5a225a3`](https://github.com/mimshins/ork/commit/5a225a317d5330852a16c4757a9c76197e6e46f1) Thanks [@mimshins](https://github.com/mimshins)! - A reader that closes stdout early (`ork logs -f --all | head`) ends `ork`
  quietly; `ork decide`'s plain prompt takes `q` or the end of input as "later";
  `ork logs` refuses `--calls` with `--no-calls`; an unreadable store is one line
  for the list commands; zsh completion drops the stray `--` after plain values.

- [`ea11dae`](https://github.com/mimshins/ork/commit/ea11dae8c3165b95a1b8032342dac130b36a1998) Thanks [@mimshins](https://github.com/mimshins)! - When claude-code isn't ready and other drivers are, `ork run` and `ork init` say
  so instead of naming another driver as first. A detached run no longer passes
  `ORK_DETACHED` to its nodes, so an `ork run --detach` they start detaches. The
  QA kit puts a fake `opencode` on its PATH.

- [`61b5cd3`](https://github.com/mimshins/ork/commit/61b5cd3892b1f45a9e212ed9804dd481ba533869) Thanks [@mimshins](https://github.com/mimshins)! - `ork logs -f --all --workflow <name>` follows only that workflow's live runs and
  the runs they call. The Runs panel of `ork ui` keeps the last filter that worked
  when it is drawn again (maximized or restored).

- [`682db2a`](https://github.com/mimshins/ork/commit/682db2ab305fde81a971bcda5b93c841f2d4b25e) Thanks [@mimshins](https://github.com/mimshins)! - `ork follow-ups show a,b` says it takes one id; `ork follow-ups due` with an
  unknown id says there is no such follow-up; `ork ui` tells a UI that doesn't
  answer from an older one, and exits 1 when it prints no link.

- [`b0e819d`](https://github.com/mimshins/ork/commit/b0e819db8aabd1604d17be75ef889494d7c61deb) Thanks [@mimshins](https://github.com/mimshins)! - `ork tree` names who holds the check slot a node waits for. When the `issues`
  workflow builds no issue, its `gather` step names every issue and why on the
  line the transcript shows.

- [`c872ac1`](https://github.com/mimshins/ork/commit/c872ac1a578f0eb3bb46d4386dd69bf52db06ab2) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui`: a filter field's hint stays out of the way while you type in it, the
  Decisions filter treats an unknown run as a refused value, and the Logs panel's
  Follow is on only for a live run. `ork logs` of a crashed run ends with a line
  saying it crashed.

## 1.0.0-alpha.20

### Minor Changes

- [`913bc83`](https://github.com/mimshins/ork/commit/913bc83c41d2f52c5663107eeb1066ef3585181d) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback resolve <item>…` marks feedback items fixed by hand resolved,
  taking several ids (space or comma separated) and changing none when one is
  unknown, dismissed, or resolved or published already. `ork feedback list` and
  the Feedback panel hide resolved items by default, as they hide dismissed ones,
  and a resolved item that is seen again after it was resolved goes back to `new`.

- [`03c5af1`](https://github.com/mimshins/ork/commit/03c5af126f539380ac81a0e8a1bee138712f2e05) Thanks [@mimshins](https://github.com/mimshins)! - `ork decide --follow` (alias `--watch`) asks every open decision, then each new
  one as it opens across all live runs, including a called `build` and runs that
  start later; the card names `run <id> · <workflow>`. Ctrl-C ends it with exit 0
  and closes nothing; `--until-idle` ends it when no live run is left. It needs a
  terminal and refuses `--list`, `--json`, `--ids`, `--limit`, `--id` and
  `--choose`. `ork logs -f --all` interleaves every live run (`--project all` for
  every project) under a `<id> <workflow> › ` prefix, and takes `--until-idle`.
  `ork logs <run>` now prints the runs it called inline under the `call › `
  gutter; `--no-calls` prints the caller only, and `--json` includes called runs
  only with `--calls`. `ork logs -f <run>` follows called runs and lists those
  still running. Tab completion offers the new flags.

- [`d54cb88`](https://github.com/mimshins/ork/commit/d54cb8804968f26a331ca275d05e66c64dcb6857) Thanks [@mimshins](https://github.com/mimshins)! - A watched trigger's accepted hash now covers the in-project files an `mcp.call`
  check's server runs (its `command` or an argument, also `--config=./x.json`) and
  a tool check's `--flag=./file`, so a pulled edit to one turns the trigger off. A
  trigger already accepted that names such a file turns off once: run
  `ork watch --accept`. OpenCode now fails a node that names an MCP server named
  `ork` or starting with `ork_`, naming the server, instead of letting its tools
  pass for Ork's own.

- [`a8eecf0`](https://github.com/mimshins/ork/commit/a8eecf078434827a836031cf858375ff25e84bd5) Thanks [@mimshins](https://github.com/mimshins)! - `ork once --on <pathspec>` (repeatable) keys a check by only the files the git
  pathspecs match, so an edit elsewhere still hits; a pathspec git rejects stops
  with git's message and exit 1 before the command runs. Repeating `--covers` now
  records a pass for every name, not only the last.

### Patch Changes

- [`b6ed13c`](https://github.com/mimshins/ork/commit/b6ed13cdf78ed867227880430511710a817dc420) Thanks [@mimshins](https://github.com/mimshins)! - `ork once --on` refuses pathspecs that match no file, and `--on` or `--covers`
  with no value (`--on --force`), before the command runs. A prompt withdrawn
  before it parks is withdrawn at once, so `ork decide --follow` ends the prompt
  that took a Ctrl-C without waiting a tick. In `ork ui`, a filter refused before
  any has worked says "Nothing is filtered yet." Internal: the tests fail when
  they read a file the tests' `--on` list leaves out, Ctrl-C on a real terminal is
  tested for `decide --follow` and `logs -f --all`, and the audit consolidates
  after a failed coverage critic and marks the run incomplete.

- [`2e0d6a7`](https://github.com/mimshins/ork/commit/2e0d6a7a3a6101c64b2a85ad62c9d21cab647903) Thanks [@mimshins](https://github.com/mimshins)! - A watched trigger's hash now takes a digest of the bytes of each in-project file
  its check names, not the file read as UTF-8 text, so a binary that changes only
  in bytes that aren't UTF-8 turns the trigger off too.

- [`b7e3c06`](https://github.com/mimshins/ork/commit/b7e3c06baae8fc0c40abe02d820f0a0ced664788) Thanks [@mimshins](https://github.com/mimshins)! - `ork follow-ups done`, `drop`, `reopen` and `due` take several ids, space or
  comma separated, and change none of them if any id is unknown or can't take the
  action. The other commands that take one id (`follow-ups show`, `post`,
  `published` and `list`, `pause`, `continue`, `attach`, `stop`, `resume`, most of
  `feedback` and `projects forget | move`) refuse a second one with "Unexpected
  argument". A follow-up held by a run the store doesn't know yet now reads "not
  started yet; free in under 2 minutes" instead of "still running".

## 1.0.0-alpha.19

### Minor Changes

- [`09cba0c`](https://github.com/mimshins/ork/commit/09cba0c04de28cc1c8bc0e6f7042769332f71d1d) Thanks [@mimshins](https://github.com/mimshins)! - The list commands now do what the filtering guide says. `--all` is removed from
  `ork ps`, `usage`, `decide`, `follow-ups list` and `feedback list` (it is
  refused like any unknown flag): use `--project all` on the first four and
  `--status all` on `feedback list`; `prune --all`, `worktrees clean --all`,
  `relay list --all` and `feedback export --all` are unchanged. The nine list
  commands refuse a flag they don't have (``Unknown flag `--since`.``), and an
  argument error on any command with no subcommands prints one line instead of the
  help. `--run` on `feedback list` and `worktrees list` takes the start of a run
  id and refuses an unknown one, as `decide` does;
  `follow-ups list --for project:<name>` is checked against the registered
  projects; `--limit 1e21` says the number must be written in digits;
  `ork ps --json` rows carry `live`, the status the table shows. `ork mcp`'s
  `runs`, `usage` and `decisions` refuse an unregistered `project`, and `runs` a
  bad `limit`, in the CLI's words. In the browser view a refused first filter
  shows the unfiltered list, the filter bar's command is the last filter that
  worked, the Usage hint says `--project all`, and the Decisions bar suggests
  projects.

### Patch Changes

- [`4435027`](https://github.com/mimshins/ork/commit/443502727481d44dcc12f1e983c37b32eabf6c57) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` signs the browser in with a one-time code: it gets a single-use code
  (good for 60 seconds) from the server and opens `/?code=…`, so the API token is
  no longer on the browser opener's command line or in the browser's cookie, which
  now holds a separate session secret. A used, expired or wrong code is refused
  with one message, and a path that begins with `//` no longer redirects off the
  server. Upgrade: a tab signed in before, and an old `?token=` link, stop working
  once; run `ork ui` again.

- [`4435027`](https://github.com/mimshins/ork/commit/443502727481d44dcc12f1e983c37b32eabf6c57) Thanks [@mimshins](https://github.com/mimshins)! - Task labels (a leader's task `description`) are masked of secrets before they
  are clipped to 80 characters, and clipped by code point so an emoji is never cut
  in half; `ork tree` lines its columns up by code point. The live run stream, the
  lead's `delegate` tool-call line, `ork tree` and `ork logs` mask them too, and
  `ork tree --help` and `ork logs --help` describe them. In `ork ui`, the
  Monitor's node table shows the whole label on hover, and a graph card shows it
  on a third line (cards are now 60 px tall).

- [`40f6ed1`](https://github.com/mimshins/ork/commit/40f6ed1af40a1f00c3403e5499e887caa8a9fb25) Thanks [@mimshins](https://github.com/mimshins)! - Tab completion and worktrees fixes. Bash completion strips through the last `=`
  as well as `:`, so `--input task=` no longer doubles the key; `--input=`,
  `--node=` and `--driver=` complete their values; `ork completion zsh | head -1`
  exits quietly. A clean detached worktree already on the current branch counts as
  merged, so `ork worktrees clean` removes it. The Worktrees panel counts read
  `2 worktrees · 4 branches without a worktree`, and the not-a-git-repo message
  names the project root and the right verb.

- [`4435027`](https://github.com/mimshins/ork/commit/443502727481d44dcc12f1e983c37b32eabf6c57) Thanks [@mimshins](https://github.com/mimshins)! - A tool node's argument that starts with a `{{nodes.<id>.output…}}` value which
  begins with `-` now fails the node ("argument from nodes.a.output starts with
  `-`; put `--` before it in the command") unless a `--` comes before it, so a
  node's output can't pass an option to the program. Two `delegate` calls at once
  for the same child start it once, and the other is told `already running`. On
  OpenCode, Ork allows its own tools by their exact names, so a project MCP server
  named `ork_<something>` no longer inherits that allow. Upgrade: a tool node
  whose output-fed argument can start with `-` needs a `--` before it.

- [`6d98161`](https://github.com/mimshins/ork/commit/6d981619776571a61753a7157a2d92617c6f7cc8) Thanks [@mimshins](https://github.com/mimshins)! - Make runs, follow-ups and the issues flow do what the docs say. A shell
  `script:` takes a heavy-command slot when one of its commands matches `heavy`. A
  follow-up a live run has taken is refused (or skipped by `--follow-ups due`),
  `follow-ups show` and `list` say which run took it, and a `--detach` start that
  takes none leaves no run folder. A finished run's declared `outputs:` print
  under its summary in `ork run`, `ork logs` and `ork attach`, and show on the run
  page of `ork ui`. `ork tree` shows a crashed run's nodes as cut off or not run,
  a resume counts the nodes it kept, `ork stop` marks an interrupted end, and
  `ork doctor` removes the empty `queue/` folders it leaves. A missing
  `schemaVersion`, an unknown workflow file, a decision id given to `ork decide`
  and a gate with no terminal each say what to do.

- [`4f33111`](https://github.com/mimshins/ork/commit/4f331116ba4cdd67d9dbde32cc05f65be4ec654c) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui`: the filter bars' suggestion lists offer what they should (the Runs
  panel's workflows, and in Decisions every run it knows of, not only those
  asking) and no longer open an empty box over the next field. The bars lay their
  fields out as an even grid, with a panel's own field (Feedback's About) in the
  grid and its Reload at the end of the count line, and a select's value no longer
  wraps. The Monitor's nodes table folds away to give the graph its room, and the
  browser remembers it.

- [`4435027`](https://github.com/mimshins/ork/commit/443502727481d44dcc12f1e983c37b32eabf6c57) Thanks [@mimshins](https://github.com/mimshins)! - Wider secret masking: stored events, feedback and follow-ups now mask npm
  tokens, `sk-proj-` and Google keys, Stripe live keys, and the value after
  `password`, `token`, `secret` or `api_key` (8 characters or more), and feedback
  and follow-ups also mask the values of the run's configured `env:` secrets.

## 1.0.0-alpha.18

### Patch Changes

- [`ea144fe`](https://github.com/mimshins/ork/commit/ea144fe45729c10565d27a7a1d11bea5a20e324f) Thanks [@mimshins](https://github.com/mimshins)! - Harden what a session and other local users can reach. The `command-code` driver
  checks a shell line command by command (every one must be allowed; a
  substitution or a redirect to a file needs a plain `Bash` rule) and checks reads
  by their real path. `claude-code` sessions get Ork's token in private files, not
  on the command line. `~/.ork` is kept 0700 and its database 0600. A reported
  branch that isn't a plain branch name is dropped, and follow-ups scrub who they
  are for, their ref and the draft's channel.

## 1.0.0-alpha.17

### Minor Changes

- [`6387404`](https://github.com/mimshins/ork/commit/638740405cb36b3ada9e59db0c5ecfdcee789b28) Thanks [@mimshins](https://github.com/mimshins)! - The browser view and `ork mcp` filter lists by the same fields as the CLI. The
  server's list routes (`runs`, `usage`, `decisions`, a project's `follow-ups`,
  `feedback` and `worktrees`) take each list's fields by their flag names
  (`status`, `workflow`, `project`, `since`, `until`, `kind`, `severity`, `due`,
  `for`, `run`) with the CLI's value forms and words (a wrong value is a 400), and
  `GET /api/list-fields` serves their descriptions. All six list panels share one
  filter bar built from them, with the matching `ork` command and **Clear
  filter**, and `ork mcp`'s `runs`, `usage` and `decisions` tools take the same
  fields. `GET /api/runs` matches `status=paused` and `crashed` by the live status
  a run shows, as `ork ps` does. The old parameters keep working (`usage`'s ISO
  times, follow-ups' `open`). The Usage panel's period is now the bar's `since`
  (default `30d`) instead of a 7, 30, 90 days or all select.

### Patch Changes

- [`b40be8d`](https://github.com/mimshins/ork/commit/b40be8deca357ea9edb62fae6235f7fdb8e444b9) Thanks [@mimshins](https://github.com/mimshins)! - Claude Code sessions give each Bash command up to ten minutes before moving it
  to the background (`BASH_DEFAULT_TIMEOUT_MS=600000`). At Claude Code's default
  of two minutes, a long check went to the background and the agent polled it with
  `until` or `Monitor`, asking the maintainer to approve each wait.

- [`6387404`](https://github.com/mimshins/ork/commit/638740405cb36b3ada9e59db0c5ecfdcee789b28) Thanks [@mimshins](https://github.com/mimshins)! - `ork run <workflow> --follow-ups due` takes every due agent follow-up of the
  project as the run's brief, alone or beside ids (each once). With nothing due it
  exits 1 and starts no run. A bare `--follow-ups`, `--follow-ups ""` or one
  followed by another flag now says it needs follow-up ids or `due` and names
  `ork follow-ups list`, instead of "missing required input brief". Tab after
  `--follow-ups` offers `due` and the project's open agent follow-ups, with their
  titles.

- [`cb76a79`](https://github.com/mimshins/ork/commit/cb76a79f9d7d087d3de2f1579b369e99b67b63c0) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` and `ork decide` now work under a different store than the run that
  started the process: sessions and programs carry `ORK_GUARDED_STORES`, the
  stores their runs guard, and the commands that act as the user refuse only in
  those. A nested run adds its store to the list, and a marker with no list still
  refuses everywhere.

## 1.0.0-alpha.16

### Minor Changes

- [`66f0e61`](https://github.com/mimshins/ork/commit/66f0e61e189442b122f6b4f55aecee2e09a3144a) Thanks [@mimshins](https://github.com/mimshins)! - Every list command filters the same way. `ork ps`, `usage`, `decide --list`,
  `follow-ups list`, `feedback list`, `worktrees list`, `agents list` and
  `projects` take flags made from one field table per list (`--status`, `--kind`,
  `--severity`, `--for`, `--due`, `--workflow`, `--run`, `--project`, `--source`,
  `--since`, `--until`), with the allowed values checked and offered by Tab
  completion; `ork logs` takes `--since`, `--until` and `--limit`. Every list
  takes `--ids` (the ids, comma-separated on one line, for `$(...)`; not on
  `usage` or `logs`), `--limit` (a positive whole number; anything else is an
  error) and `--json`. `--since` and `--until` read an age (`24h`, `30d`, `12w`)
  or a day (`2026-11-01`) on every list. `--all` is deprecated: use
  `--project all` or `--status all`; it still works for one release, prints a
  warning, and is left out of `--help` and Tab completion. `prune --all` is
  unchanged.

### Patch Changes

- [`72796a4`](https://github.com/mimshins/ork/commit/72796a4576308dbb102355f89c84e74356ee5051) Thanks [@mimshins](https://github.com/mimshins)! - Ork describes itself as an orchestrator of coding agents (Claude Code, OpenCode,
  Command Code), not of Claude agents only: `ork --help`, the npm description and
  keywords, and the README now say so, and say that Ork is built with Ork.

- [`2e3b272`](https://github.com/mimshins/ork/commit/2e3b2729490987261b707cfcf8b037b31d8d667d) Thanks [@mimshins](https://github.com/mimshins)! - Budgets and usage report what really happened. A run whose `limits.budgetUsd` or
  `limits.budgetTokens` runs out while a session is working now ends
  `budget_exhausted` instead of `failed`: no failure edge fires, and `ork resume`
  continues that session. A session stopped by `ork stop` or its token cap keeps
  the tokens it used, so `ork ps`, `ork usage`, the day quota and resume count
  them. `ork validate` and `ork run` warn (`budget.leader`) when a leader with
  nodes to delegate to has no cap of its own under a run budget, since it would
  hold the whole budget and its workers would be refused; the `ork init` starter's
  leader now has `budgetUsd: 2`. A budget stop reads
  `reached its budget (used 250 of 200 tokens)`; a budget that is not a whole
  number above 0 says so; nodes still queued when a run stops count as skipped;
  `ork usage --clear-plan-limits` says how many it cleared; the Limits line shows
  both sides of a dollar cap alike; and `ork usage`, `ork tree` and the Usage
  panel name token figures one way: prompt, out and counted. The guides now say
  that a node's caps start over on each activation and that a session's tokens
  show once it ends or is stopped.

- [`f6e63d7`](https://github.com/mimshins/ork/commit/f6e63d7cb5e06dcea8f574e4ef36f1490083891a) Thanks [@mimshins](https://github.com/mimshins)! - A called run's lines in `ork attach` and a foreground `ork run` fit the
  terminal: they are laid out in the columns the call path (`build › `) leaves, so
  a long line wraps under its own text instead of spilling to the terminal's first
  column.

- [`8b3b647`](https://github.com/mimshins/ork/commit/8b3b647dc1df0303e0a5fd00e7995a6879b974da) Thanks [@mimshins](https://github.com/mimshins)! - A failed `verify:` check always gets its retry. The resume that tells the
  session what failed now gets at least 20 turns, even when the session used all
  of its `maxTurns` before reporting; before, such a node failed at once with no
  retry. Budgets still cap it, and `attempts` still bounds how often.

- [`a41bb23`](https://github.com/mimshins/ork/commit/a41bb23880968a12d5bfa44334d54bfb0f7c50be) Thanks [@mimshins](https://github.com/mimshins)! - A leader can label its tasks. `delegate` and `spawn_worker` tasks take an
  optional `description`, clipped to 80 characters and shown beside the child's id
  in `ork tree`, `ork logs` and the browser view; a model that added one used to
  have its first turn rejected. The issues workflow counts `issues=01,1` as one
  issue, says when every open issue of a label is already in progress, and
  `ork init --issues` reports an unchecked driver as `unknown`. A resumed session
  blames the run's dollar budget only for its own turn's spend, and a follow-up
  action refusal carries its kind (`status` or `draft`).

- [`a484d66`](https://github.com/mimshins/ork/commit/a484d66beddaa13b1989e46892b6f09eb9ab2408) Thanks [@mimshins](https://github.com/mimshins)! - Small fixes from a QA pass. `ork run`, `resume`, `chat` and `feedback apply`
  list all three drivers in `--driver`'s help, and a `--driver` whose tool isn't
  found is refused before the run starts, not at its first node.
  `ork follow-ups add` and `post` refuse a github draft whose `to` isn't an issue
  or pull request URL (and `add --channel github` no longer fills `to` with a
  person's name), a step with no text, and a message without `--text`; with `gh`
  signed out they print one "Can't check PRs" line; `post` without `--confirm`
  shows the preview and exits 0. The panel's **Post to GitHub…** says why it is
  disabled. `ork validate` reports a problem in `.ork/project.yaml` at that file's
  line and column, not at the workflow's first line, and `when: timedOut` on an
  edge no longer warns that the field is unknown.

## 1.0.0-alpha.15

### Minor Changes

- [`dedea75`](https://github.com/mimshins/ork/commit/dedea757d7db159b23886495e8a7dfaf9d43a5d0) Thanks [@mimshins](https://github.com/mimshins)! - Follow-ups keep what a change leaves for later, apart from feedback: a message
  to a partner, work for another project's agent, infra steps, a check after
  deploy. Sessions leave them with a new `follow_up` tool (30 a session,
  duplicates merged),
  `ork follow-ups list | show | add | done | drop | reopen | due | post | published`
  manages them, and the Follow-ups panel in `ork ui` does the same, with a due
  count on its tab. A project's new `followUps` rule keeps them in Ork's store
  (the default), in a file in your repository, or as GitHub issues through your
  own `gh`. An `after-merge` follow-up becomes due when `gh` shows its pull
  request merged, checked on every call and every 10 minutes under `ork watch` and
  `ork ui`. A follow-up for another registered project goes into its list and,
  when a run is live there, to its session. Ork drafts messages and never sends
  them: you send them, or confirm a comment on an issue with
  `ork follow-ups post --confirm`. `ork run <workflow> --follow-ups <ids>` takes
  an agent's changes as a run's `brief`, and `build` asks you once what to do with
  the follow-ups it finds, does the small ones in one more round, and records the
  rest once the change is published.

### Patch Changes

- [`f031e5d`](https://github.com/mimshins/ork/commit/f031e5d83409a52b71cafcc61bc00622567b5e50) Thanks [@mimshins](https://github.com/mimshins)! - The `issues` workflow is safer by default. A run that fails before its pull
  request takes `in-progress` off every issue it listed (and still ends `failed`);
  `list` refuses more than 10 issue numbers, a checkout with no commit or no
  `origin`, and takes a number named twice once; a label run skips issues already
  `in-progress`; and `gather` says whether a builder failed or left no branch. A
  failed tool step shows the last line of its stderr without `--verbose`;
  `ork init --issues` names the driver `issues` runs on and whether it is ready;
  the no-commit hint says to make a first commit; and the walk summary reads "N
  end succeeded, M end failed" instead of "M fail".

- [`b8609a2`](https://github.com/mimshins/ork/commit/b8609a2e048d4c6d481772d024f44bc153b0521e) Thanks [@mimshins](https://github.com/mimshins)! - `ork run` prints a note at the start when a `branch:` lock has no origin to key
  by: `branch:x is local to <folder>: no origin, so no other clone shares it`.

- [`b8609a2`](https://github.com/mimshins/ork/commit/b8609a2e048d4c6d481772d024f44bc153b0521e) Thanks [@mimshins](https://github.com/mimshins)! - A node's `lock:` name reads only `{{inputs.*}}`, as ADR-085 says: `ork validate`
  now refuses `{{run.*}}` in it with `lock.scope`, as it already did
  `{{nodes.*}}`.

- [`b8609a2`](https://github.com/mimshins/ork/commit/b8609a2e048d4c6d481772d024f44bc153b0521e) Thanks [@mimshins](https://github.com/mimshins)! - `ork tree` shows a run waiting for a `lock:` as `ork ps` does: its header reads
  `waiting for <lock>, held by <run>/<node>`, and each waiting node's row reads
  `waiting for <lock>`.

- [`efa3d7a`](https://github.com/mimshins/ork/commit/efa3d7a6ff03dde2e384693ba7fa2285acc9769d) Thanks [@mimshins](https://github.com/mimshins)! - The conflict resolver in the `issues` workflow (`ork init --issues`) and in
  `examples/resolve-conflict.ork.yaml` edits without asking: `Edit` and `Write`
  are now in its `tools.allow`, not only in `tools.only`, so a conflict no longer
  stops the run on a permission prompt per file. Its `stage` step still refuses an
  edit outside the conflicted files.

- [`b8609a2`](https://github.com/mimshins/ork/commit/b8609a2e048d4c6d481772d024f44bc153b0521e) Thanks [@mimshins](https://github.com/mimshins)! - An agent session, and everything it started, now ends when `ork` dies by any
  cause (SIGKILL, the OOM killer, a crash), on macOS and Linux: the session runs
  in its own process group beside a small watcher that sends the group SIGTERM,
  then SIGKILL after 2 s. Ctrl-C reaches the session through `ork`, which stops it
  as before. A session that ends normally leaves its background processes as
  before.

- [`b8609a2`](https://github.com/mimshins/ork/commit/b8609a2e048d4c6d481772d024f44bc153b0521e) Thanks [@mimshins](https://github.com/mimshins)! - A tool node's program, and everything it started, now ends when `ork` dies by
  any cause (SIGKILL, the OOM killer, a crash), on macOS and Linux: a small
  watcher in its process group sends the group SIGTERM, then SIGKILL after 2 s.
  Before, a killed `ork run` left the program running after its integration lock
  or heavy-check slot had been handed on. A program that ends normally leaves its
  background processes as before.

## 1.0.0-alpha.14

### Patch Changes

- [`4abfbbf`](https://github.com/mimshins/ork/commit/4abfbbf64e24a06754c9d60b150d32bef0d1ff5c) Thanks [@mimshins](https://github.com/mimshins)! - Every driver can now be capped in tokens. `budgetTokens` sits beside `budgetUsd`
  on a node, in `defaults`, in a workflow's `limits` and in agent files, and
  counts input, output and cache-write tokens (cache reads never count). A session
  stops once it reaches its cap and ends `budget_limit`, at most one usage report
  past it; a run's `limits.budgetTokens` is set aside per session as dollars are,
  and `quotas.dayTokens` caps a project's day, shown in `ork usage`. A dollar
  budget on a driver that reports no price (`command-code`) is no longer refused:
  `ork validate` and `ork run` warn that only `budgetTokens` applies, and a dollar
  total that misses such sessions reads `(partial)` in `ork usage`, `ork ps` and
  the run summary, and `≥` in the browser view, with the counted tokens beside it.

- [`88c1262`](https://github.com/mimshins/ork/commit/88c1262bddeea97d278b0dc5ee8e364bfffbcf23) Thanks [@mimshins](https://github.com/mimshins)! - Tab completion offers a workflow's input names after `--input`, as `name=` with
  each input's description, for `ork run <workflow>` and `ork resume <run>`; zsh
  and bash leave no space after the `=`.

- [`7bb910c`](https://github.com/mimshins/ork/commit/7bb910c339f55743aaffea3901d7d561674bc7b1) Thanks [@mimshins](https://github.com/mimshins)! - A node's `lock` is now held. One run at a time on the machine holds a lock: a
  `branch:<name>` lock is shared by every clone of the same origin. The run takes
  it before the first node naming it and lets it go after the last one, or when
  the run ends; a fanned node's items take it one at a time. A run that waits says
  so in `ork ps`, `ork logs`, `ork tree` and the UI ("waiting for <lock>, held by
  <run>/<node>"), and its timeouts don't count the wait. A resumed run that ended
  holding a lock takes it again and reruns its locked nodes. `ork doctor` removes
  the lock and check-slot records of processes that are gone.

- [`7bb910c`](https://github.com/mimshins/ork/commit/7bb910c339f55743aaffea3901d7d561674bc7b1) Thanks [@mimshins](https://github.com/mimshins)! - A new `issues` workflow works GitHub issues in parallel, in `examples/` and
  offered by `ork init --issues` (or asked once on a terminal).
  `ork run issues --input label=ready` (or `--input issues=12,15,18`) labels each
  issue `in-progress`, builds each in its own worktree, reviews each, integrates
  the ones that pass one at a time into the branch you name under its lock (an
  agent resolves a rebase conflict, and you are asked only when its resolution
  changes what a reviewed change does), runs your check after each, pushes, and
  opens or updates one pull request that closes them. An issue that failed is left
  out, unlabelled and named in the run's summary; a second run naming the same
  branch adds to the same pull request.

- [`7bb910c`](https://github.com/mimshins/ork/commit/7bb910c339f55743aaffea3901d7d561674bc7b1) Thanks [@mimshins](https://github.com/mimshins)! - Ork no longer commits what a node left in its worktree while a rebase, merge,
  cherry-pick or revert is underway there. A node that resolves a rebase conflict
  keeps its edits uncommitted for the step that finishes the rebase, instead of
  having them committed before that step runs.

- [`7bb910c`](https://github.com/mimshins/ork/commit/7bb910c339f55743aaffea3901d7d561674bc7b1) Thanks [@mimshins](https://github.com/mimshins)! - A node can name a `lock`. Workers, tool nodes and `mcp.call` take `lock: <name>`
  (one name per node, which may read `{{inputs.*}}`, for example
  `branch:{{inputs.branch}}`), parsed and checked by `ork validate`. The run holds
  it across the nodes that name it, as a later entry of this release says.

## 1.0.0-alpha.13

### Minor Changes

- [`f9633ad`](https://github.com/mimshins/ork/commit/f9633ada96c0e4b82d0dd67d7f36a328845c0434) Thanks [@mimshins](https://github.com/mimshins)! - Breaking: the agent node types are renamed `claude.worker` → `agent.worker`,
  `claude.leader` → `agent.leader` and `claude.subagent` → `agent.subagent`, and
  the old names are refused by `ork validate` and `ork run`. Run `ork migrate` in
  each project to rewrite your workflows (`--dry-run` shows the changes first);
  `model` values are left as they are. A `model` may now start with its driver,
  `<driver>.<model>` (`claude-code.opus`,
  `open-code.anthropic/claude-sonnet-5-5`): it pins that node to the driver, ahead
  of `ork run --driver`, and `ork validate` refuses a prefix that contradicts the
  node's `driver`. Plain models such as `deepseek/deepseek-v4.1-flash` still work.
  A driver now says whether it runs subagents, and an `agent.subagent` under a
  leader on one that doesn't is refused. Affected packages: the CLI bundles the
  rest, so only `@krapht/ork` is released.

- [`7c63daa`](https://github.com/mimshins/ork/commit/7c63daaadd11490a39a26ca0804ce1fa31f2aa5a) Thanks [@mimshins](https://github.com/mimshins)! - `ork once -- <command>` runs a command unless the same check already passed on
  identical files (a hash of the working tree, the check's name and Node's
  version; `--with-head`, `--covers`, `--force`), and keeps passes in the
  repository's git folder, shared by its worktrees. `once: true` on a `verify:` or
  a tool node does the same in a workflow, and the run logs a `verify.skipped`
  line in `ork logs` and the UI. The test suite uses less CPU: a third of the
  cores, fake timers, a compile cache for the CLI's child processes, and shared
  fixture repositories.

### Patch Changes

- [`a3b78f3`](https://github.com/mimshins/ork/commit/a3b78f3330986c5f86c66939e995df2094e0be62) Thanks [@mimshins](https://github.com/mimshins)! - A `human.gate` in a run with no terminal (a pipe, a script, a background resume)
  now waits for `ork decide` or the UI instead of being answered "no one" (or its
  recommended option) on the spot. A resumed run's `continue` node now works in
  the worktree a replayed read-only node used, rather than in a new worktree
  without the run's change.

- [`a3d464d`](https://github.com/mimshins/ork/commit/a3d464d1f0e8e4543e5a40e6ff1d53a6f422a23e) Thanks [@mimshins](https://github.com/mimshins)! - A Claude Code session that hands in its report and then keeps writing no longer
  ends as "no report": Ork keeps the report it handed in. Before, such a
  reviewer's findings were lost and it counted as a reviewer that didn't finish.

## 1.0.0-alpha.12

### Minor Changes

- [`b639efe`](https://github.com/mimshins/ork/commit/b639efe1b09e50d40c9376e4d9be1b7314599373) Thanks [@mimshins](https://github.com/mimshins)! - `ork attach <run>` follows a run and every run it called, at any depth, and asks
  their open questions on your terminal; Ctrl-C detaches and leaves the run going.
  A foreground `ork run` that calls workflows now does the same for the runs it
  calls, so a called run's gate (such as `start`'s plan) is answered in the
  terminal that started it. `ork run --detach` points to `ork attach` first.

- [`5f2cd36`](https://github.com/mimshins/ork/commit/5f2cd3648c652bcfa392be5beb4fcd1cd896e150) Thanks [@mimshins](https://github.com/mimshins)! - A Claude node's `model` and `effort` can be `{{item.<field>}}` on a `forEach`
  node, so each item runs on its own model. `ork validate` checks written items,
  an item from `from:` is checked when it runs, and the builder shows a templated
  `effort` as text, and `ork chat` resumes an item on its own model. `build`'s
  review now runs one Opus and two Sonnet reviewers.

### Patch Changes

- [`d6f71ce`](https://github.com/mimshins/ork/commit/d6f71ceeb2cbdef55c6623d12f5302e7233a4bb0) Thanks [@mimshins](https://github.com/mimshins)! - A `low`-priority session or tool command is lowered once, by `nice`, not twice:
  it could land at the lowest priority instead of below Ork's.

## 1.0.0-alpha.11

### Minor Changes

- [`546d0b0`](https://github.com/mimshins/ork/commit/546d0b023300934e5dfbc60af8ba5731e294f8fe) Thanks [@mimshins](https://github.com/mimshins)! - The `open-code` and `command-code` drivers are proven on real sessions and no
  longer refused; `open-code` now takes `maxTurns`. Their gate runs found and
  fixed four bugs: OpenCode worked in the main checkout instead of the node's
  worktree (it reads `PWD`, which every session now gets), and its path rules
  never matched, so every read was refused; Command Code's own print-mode gate
  refused every shell call, and Ork's mod refused reads in the worktree and the
  tool loader a session needs for Ork's `report`. `ork doctor` lists a driver
  whose tool is missing as `skip` with how to install it.

- [`537fa44`](https://github.com/mimshins/ork/commit/537fa44c7d675fdeb80f43f238bb26e1d7b599f2) Thanks [@mimshins](https://github.com/mimshins)! - Runs are lighter on your machine. A project's new `heavy` rule names its
  full-suite commands (`pnpm check`, `pnpm test`, `vitest run`): a node with
  `verify:` may no longer run them in its session, since Ork runs that check, and
  each takes one of 2 machine-wide slots (`ORK_HEAVY_SLOTS` changes the count), so
  three checks at once no longer heat the machine. A wait shows in `ork ps`, the
  logs and the browser view, and doesn't count towards a timeout. A new `priority`
  rule starts sessions and tool commands at a lower OS priority by default
  (`priority: normal` turns it off). `ork usage --by node` shows the CPU each
  node's tool commands used, and the browser view's overview no longer re-reads
  every event of every running run each second.

- [`9463d8f`](https://github.com/mimshins/ork/commit/9463d8f0d5b3c038cf2505817ab3767ba5d51140) Thanks [@mimshins](https://github.com/mimshins)! - `ork decide`, permission prompts and every yes-or-no question (`init`,
  `migrate`, `upgrade`, `worktrees`, `watch`, `feedback`, `usage`) use the
  terminal kit: `ork decide` shows a card with an ASK chip and the node's chip,
  the run and "n of m", the question wrapped, the context dimmed (`--verbose` or
  `d` shows it all), and options moved with ↑/↓, `j`/`k` or `1`–`9`, with the
  recommended one chosen; `q` leaves a question for later and the answered card
  collapses to one line. `ork decide --list` shows chips and columns, and
  `ork chat` takes its message on a line editor. Plain output (not a terminal,
  `NO_COLOR`, `--plain`) keeps the numbered prompts.

- [`9463d8f`](https://github.com/mimshins/ork/commit/9463d8f0d5b3c038cf2505817ab3767ba5d51140) Thanks [@mimshins](https://github.com/mimshins)! - A terminal kit for the CLI's output and prompts: one theme (colored chips,
  stable per-node colors), width-aware wrap and cut, and three prompts (select
  with ↑/↓, `j`/`k`, `1`–`9`, a note and a details toggle; text; yes or no) that
  redraw only their own lines and collapse to one line once answered. Every
  command takes a new global `--plain` flag (or `ORK_PLAIN=1`), like `NO_COLOR` or
  a non-terminal, for output with no color or redraw and line prompts, for screen
  readers and logs. `ork run`'s transcript and summary are the first on it: node
  chips, short tool lines (`--verbose` shows each call whole), wrapped agent text
  and `RUN`, `OK`, `FAIL` and `WAIT` chips. Other commands move onto the kit in
  the following changes.

- [`9463d8f`](https://github.com/mimshins/ork/commit/9463d8f0d5b3c038cf2505817ab3767ba5d51140) Thanks [@mimshins](https://github.com/mimshins)! - `ork ps`, `usage`, `feedback list`, `projects`, `worktrees`, `watch --status`,
  `doctor` and `validate` print on a terminal with chips for status (`OK`, `FAIL`,
  `WARN`, `SKIP`, a run's state, a project's mode), aligned columns, lines cut or
  wrapped to the screen, and dimmed, indented hints. Not a terminal, `NO_COLOR`,
  `--plain`, `ORK_PLAIN=1` and `--json` print what they always did.

### Patch Changes

- [`9ceef42`](https://github.com/mimshins/ork/commit/9ceef422e7f06f9fb95c8adcefa35b0c7e78b22a) Thanks [@mimshins](https://github.com/mimshins)! - `priority: low` now starts sessions and tool commands under `nice` (and, on
  macOS, utility QoS), so they run lower from their first instruction instead of
  being lowered just after they start.

- [`4d2be85`](https://github.com/mimshins/ork/commit/4d2be851c97df253c5c4d012284e3e2c65391128) Thanks [@mimshins](https://github.com/mimshins)! - Every node now ends as one known kind (turn limit, budget limit, timed out,
  command failed, not signed in, and so on), with Ork's own message as its error
  and the raw tool or provider text kept, scrubbed, as the end's detail. Tool,
  MCP, call and Claude nodes all set it; a transient kind marks the result
  transient. Feedback files a node's end by who should act: Ork's bugs, the
  workflow's, or the agent's context, and a report the `report` tool refuses is
  the agent's, not an Ork bug.
  
  `ork run` and `ork logs` print a failed node as `✗ <Label>: <message>`, with
  `(may pass; ork resume retries)` for a kind that may pass; `--verbose` (and
  `ork logs --node <id>`) adds the hint and the scrubbed details. The browser view
  shows the same as a badge with the message, the hint and a Details button.

## 1.0.0-alpha.10

### Minor Changes

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - The Agent SDK driver is gone; Ork runs agents through their CLIs (RFC-014). The
  driver ids are now `claude-code`, `open-code` and `command-code`. `claude-code`
  runs your own `claude` and is ready when it is logged in, or when
  `ANTHROPIC_API_KEY` or `CLAUDE_CODE_USE_BEDROCK`/`_VERTEX`/`_FOUNDRY=1` is set;
  `ork doctor` says which. `open-code` and `command-code` are listed, and refused
  until a real session has proven them. A workflow, `.ork/project.yaml` or
  `--driver` naming `sdk` or `cli` is refused with a message naming `claude-code`;
  runs recorded with them still resume, read as `claude-code`. The published
  package no longer depends on `@anthropic-ai/claude-agent-sdk` or
  `@anthropic-ai/sdk`.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate` and `ork run` now refuse a node its driver can't serve, before
  anything is spent, in words that name both: `maxTurns` on a driver with no turn
  limit, `budgetUsd` on one that reports no dollars (a token budget is planned), a
  leader that delegates on a driver that can't reach Ork's tools, and any node on
  a driver not yet proven on a real session. `ork validate --driver <id>` checks
  against that driver; without it, against the one a run would take.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate` now warns when a workflow could queue on a driver that holds one
  session per checkout (Command Code): session nodes that share a checkout and can
  run at once. The warning names the driver and the nodes, and says to give them
  separate worktrees or use another driver.

### Patch Changes

- [`0198304`](https://github.com/mimshins/ork/commit/0198304ceed0c3d0db343ff323b7f39f9b1e03a6) Thanks [@mimshins](https://github.com/mimshins)! - Messages, `ork doctor` and the setup skill say "agent driver" rather than
  "Claude driver", since a driver can run OpenCode or Command Code

- [`36de123`](https://github.com/mimshins/ork/commit/36de123e3cfdf293e9ceefe426bc09dac488c9be) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate` now refuses a Claude node's output field written as `list:` with
  anything but a map of each item's fields (such as `list: string`), with the same
  message tool nodes get, instead of the session failing when it starts.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - Add the `command-code` adapter: a session runs the user's own `cmd -p` in JSON
  mode, reaches Ork's tools through the checkout's leased `ork` MCP entry, hands
  its report in through Ork's `report` tool, and is held to its node's tool rules
  by a session mod that refuses everything the node did not allow. The driver
  stays unproven, and refused, until a real session proves it.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - Add the Command Code MCP lease: a session's Ork endpoint is an `ork` entry in
  its checkout's Command Code local scope, held one session per checkout (a second
  waits, shown as a `session.waiting` event), and `ork doctor` removes an entry a
  crashed session left, leaving the user's other entries as they were.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - Each driver now declares what it does itself (`capabilities`) and whether it is
  `proven`. `ork doctor` finds the `opencode` and `cmd` binaries and lists
  `open-code` and `command-code` as unproven; neither is taken as the ready driver
  until a real session has proven it.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - Driver fit is stricter, and Command Code and OpenCode sessions are safer:
  
  - `ork validate` and `ork run` refuse a leader and a node it owns that share a
    checkout on a driver holding one session per checkout (Command Code): they
    would wait for each other forever. Siblings still only get a warning.
  - They also refuse a workflow's `limits.budgetUsd`, and a node's `mcp` servers,
    on a driver that can't keep them (Command Code), naming the node and driver.
  - `ork validate` checks every node that names no driver against the one a run
    would take, so an unproven ready driver is reported before `ork run`.
  - An interrupt while a session is still being wired up now stops it before it
    starts; a session that ends in an error is no longer continued to deliver a
    queued message; an OpenCode message starting with `-` is no longer read as a
    flag; a corrupt Command Code lease record no longer makes sessions wait
    forever.

- [`36de123`](https://github.com/mimshins/ork/commit/36de123e3cfdf293e9ceefe426bc09dac488c9be) Thanks [@mimshins](https://github.com/mimshins)! - A node fed by two edges no longer starts its second round while its first is
  still running; the second waits for the first to finish.

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - Add the `open-code` driver's adapter: sessions run the user's own
  `opencode run --standalone --format json` in the node's worktree, with Ork's
  tools, the permission rules (deny by default) and a dedicated agent in a config
  file written at mode 0600 outside the checkout and removed after the session.
  The machine's and the project's OpenCode config stay out. The driver stays
  unproven, so `ork validate` and `ork run` still refuse it until a real session
  proves it.

- [`2741011`](https://github.com/mimshins/ork/commit/27410118fbd30415e919d2085d26cd224a71aa31) Thanks [@mimshins](https://github.com/mimshins)! - A node sent back by a loop with more than its message holds (8 KiB) reads the
  whole with the new `read_input` tool, so the end of a long review is no longer
  lost

- [`9c48562`](https://github.com/mimshins/ork/commit/9c485624a630b0da97938eabd0f51871e947add2) Thanks [@mimshins](https://github.com/mimshins)! - A run records the Ork version that started it in `run.started`, and the version
  that resumed it in `run.resumed`

- [`1bbaab0`](https://github.com/mimshins/ork/commit/1bbaab075124baaac06fbb1dd29291eb6f099327) Thanks [@mimshins](https://github.com/mimshins)! - Sessions running together are no longer offered the same part of a run's
  `limits.budgetUsd`: each sets its cap aside as it starts, so a run passes its
  budget by at most the turn that crosses a session's cap

- [`2a02daa`](https://github.com/mimshins/ork/commit/2a02daa4a3389a894f73e2ae5ffe91b5fbe447d6) Thanks [@mimshins](https://github.com/mimshins)! - A resumed run's `readonly` or `continue` node works in the worktree of the node
  before it, even when the resume replays that node, instead of the project root

- [`692df82`](https://github.com/mimshins/ork/commit/692df8263a976815f500a7c7a98eb75c8947098d) Thanks [@mimshins](https://github.com/mimshins)! - Ork's MCP endpoint has a `report` tool for drivers that cannot hold a final
  answer to a JSON Schema themselves (`open-code`, `command-code`). It checks the
  report against the node's report schema and returns each violation to the model
  so it can fix the report and call again; the session ends with the last report
  it accepted. `claude-code` keeps its structured output and does not get the
  tool.

## 1.0.0-alpha.9

### Patch Changes

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - Turn the Decisions panel's answer buttons off when `ork ui` cannot be reached,
  say so once, and show each option's `ork decide` command.

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - `ork doctor` warns when the repository has no commit (worktree runs branch from
  `HEAD`), and `ork init` says so after writing the starter, still exiting 0. The
  update line says why the daily check is off here, `ork validate` in a folder
  with no `.ork/` says to run `ork init`, and its walk line points to
  `ork validate --paths`. A wrong `forEach` (a string, `from` without `maxItems`,
  an empty `items`, `maxItems: 0`) or a tool's `list: string` rule now says what
  to write. The `fan-out` example's gate still runs when some tasks passed and
  others failed.

- [`51af341`](https://github.com/mimshins/ork/commit/51af3410da28316a81bed81b4740d3ffb1f5553a) Thanks [@mimshins](https://github.com/mimshins)! - Fix a `continue` or `readonly` node after a `forEach` node losing the worktree
  its items worked in.

- [`1c20f2a`](https://github.com/mimshins/ork/commit/1c20f2a17ba8ed30c68985d64c3d205633a8819d) Thanks [@mimshins](https://github.com/mimshins)! - Add `output.gather` to keep a report's list fields across a node's rounds
  instead of replacing them, so a gate reading a leader's decisions after a fix
  loop sees every round's.

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - Show why `claude` really died instead of the `Node.js v24` banner, say
  `interrupted` after a signal or a stop, keep a failed program item's `exitCode`
  and `error` in `results`, name `output.json.<field>` when a `forEach` reads a
  tool's list elsewhere, count only started items as ran, refuse `ork logs --node`
  for a node the run never had, and start a new paragraph after a list in a gate's
  text.

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - Fix three resume and budget faults. A resumed run no longer reuses a stored
  decision id, which handed the store's error to a session instead of its
  question; what the last process left open is withdrawn and asked again. Results
  kept across more than one resume now hold: a source that finished in an earlier
  resume is not rerun, and items are never given results from an older list. The
  run's budget now also counts what running sessions last reported, so nothing new
  starts once that reaches the cap.

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - Keep the worktree of a fanned item that failed (reason
  `item failed; kept for inspection`), label a node that failed or did not merge
  `✗ fail` or `! pass, merge conflict` instead of `pass`, say
  `removed worktree of <branch> (branch kept)`, say a terminal answers a question,
  and say why a detached run has none.

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - Make a stop reach what waits for an answer. `ork stop`, `ork stop --node`,
  Ctrl-C and SIGTERM now end the wait on a list over `maxItems`, in a detached run
  too. Stopping a node or one item withdraws the question or permission prompt it
  left open, instead of leaving it in `ork decide`. Ctrl-C at a question's prompt
  now interrupts the run; readline used to swallow it.

- [`2a563a4`](https://github.com/mimshins/ork/commit/2a563a40199e3a229aa747d0ee2154cafea79564) Thanks [@mimshins](https://github.com/mimshins)! - `ork worktrees clean` and `remove` no longer delete an `ork/` branch no run
  recorded creating; it is listed as "not created by Ork" and kept.
  `clean --force` now lists the uncommitted files and unmerged commits it would
  lose before asking. An unknown `--run` is an error, "Nothing to clean." is not
  printed after kept items, declining prints `Cancelled.`, `remove` resolves a
  symlinked path, and `ork worktrees` in a repository with no commit prints an
  empty list.

## 1.0.0-alpha.8

### Minor Changes

- [`fc36cec`](https://github.com/mimshins/ork/commit/fc36cec389d4dedfec3520c1269840fd1e73bd8b) Thanks [@mimshins](https://github.com/mimshins)! - Show a node run once per item (`forEach`) in the Monitor as one card with its
  progress and its items as rows, add the `forEach` group and a `from` list
  dropdown to the Builder, keep a node's items with it in the Logs filter, and add
  the guides, the plugin's `write` skill and `examples/fan-out.ork.yaml`.

### Patch Changes

- [`f93117d`](https://github.com/mimshins/ork/commit/f93117d6fbf936b75399e02cf34e179070d17819) Thanks [@mimshins](https://github.com/mimshins)! - Show a graph edge's whole condition, wrapped instead of cut, and keep a
  self-loop's condition clear of the card above it and of the labels beside it.

## 1.0.0-alpha.7

### Patch Changes

- [`5eff7cd`](https://github.com/mimshins/ork/commit/5eff7cd1b8505e3936f0bf53efd18ca829f2d828) Thanks [@mimshins](https://github.com/mimshins)! - A `forEach` item whose work can't be merged into its owner now fails the node
  instead of passing, and `ork validate` refuses fanned nodes that would share one
  worktree at once, could never run, or merge into an owner yet to run. Under
  `commit: auto` with `merge: patch`, a child that runs again hands over only what
  is new.

- [`d7a2b97`](https://github.com/mimshins/ork/commit/d7a2b97e8251cd8d5628a8489b43abc37fb56318) Thanks [@mimshins](https://github.com/mimshins)! - A `watch` on a `forEach` node tests what each item says, a walk stops claiming a
  condition on `statuses` can never hold, and `ork validate` refuses a `from` list
  that is not there on the first activation, `{{item}}` in `outputs`, and a
  `notify` rule to a fanned node.

- [`ed453d6`](https://github.com/mimshins/ork/commit/ed453d6f568f11b6d843cf6e122451413c58fdf8) Thanks [@mimshins](https://github.com/mimshins)! - A node can now run once per item of a list with `forEach`: a `claude.worker`, a
  tool node, an `mcp.call` or a `workflow.call` takes a list written in the file
  (`items`) or one an earlier node reports (`from`, with `maxItems`), runs each
  item in its own session and worktree, up to `maxParallel` at a time, and
  finishes once with the results in order. `{{item}}`, `{{index}}`, `ORK_ITEM` and
  `ORK_INDEX` read the item, a run resumes per item, a list over `maxItems` asks
  whether to stop or go on, and `ork tree`, `ork logs --node` and `ork validate`
  show and check items. The Monitor and the workflow builder don't draw them yet.

## 1.0.0-alpha.6

### Patch Changes

- [`6332204`](https://github.com/mimshins/ork/commit/6332204050b2ee2af131f77f73833c0eb83bf0bc) Thanks [@mimshins](https://github.com/mimshins)! - `delegate` and `spawn_worker` now offer a leader's own child ids as an enum, and
  a wrong field or id is an error that names the field and the valid ids.

- [`c517c25`](https://github.com/mimshins/ork/commit/c517c25ac07c22a59122a6401a512613cf415de7) Thanks [@mimshins](https://github.com/mimshins)! - The Feedback panel no longer shows an empty card instead of its list when the
  item you had open left the list and the panel then became narrow.

- [`6332204`](https://github.com/mimshins/ork/commit/6332204050b2ee2af131f77f73833c0eb83bf0bc) Thanks [@mimshins](https://github.com/mimshins)! - A leader's claims no longer block its own children. When `delegate` or
  `spawn_worker` starts work, Ork releases what the leader holds, so a child can
  claim those paths, and the result tells the leader to claim again before it
  edits. Children still contend with each other and with nodes outside the team.

- [`c517c25`](https://github.com/mimshins/ork/commit/c517c25ac07c22a59122a6401a512613cf415de7) Thanks [@mimshins](https://github.com/mimshins)! - An expanded event in the Logs panel shows in full and scrolls with the list,
  instead of trapping the wheel in a box of its own.

- [`6332204`](https://github.com/mimshins/ork/commit/6332204050b2ee2af131f77f73833c0eb83bf0bc) Thanks [@mimshins](https://github.com/mimshins)! - `ork worktrees clean <name>` now stops with an error that points to
  `ork worktrees remove <name>`, instead of ignoring the name and saying "Nothing
  to clean."

## 1.0.0-alpha.5

### Minor Changes

- [`aa3b231`](https://github.com/mimshins/ork/commit/aa3b231f3da4b87d81f508ea5e5bcbb4892ae703) Thanks [@mimshins](https://github.com/mimshins)! - A `human.gate` can give a `document` to read beside a short `question`. The
  Decisions panel renders decision text as Markdown, folds long text, opens the
  document in a dialog, filters by workflow and run, and a run in the Monitor with
  open decisions opens them. `ork decide` takes `--workflow` and `--document`, and
  prints or offers a gate's document in the terminal. A gate's text shows lists
  and objects as readable lines, never raw JSON, and a permission's command shows
  as written.

## 1.0.0-alpha.4

### Minor Changes

- [`0485790`](https://github.com/mimshins/ork/commit/04857904cc3edf50f13be53d4474ffd2bdb10a04) Thanks [@mimshins](https://github.com/mimshins)! - A Claude node, or `defaults`, can name the MCP servers its sessions load with
  `mcp: [name]`, from the project's `.mcp.json`, beside Ork's own and still under
  strict MCP. `ork validate` reports a name the file doesn't have.

## 1.0.0-alpha.3

### Minor Changes

- [`742efac`](https://github.com/mimshins/ork/commit/742efacfe7e7d8d51af3739480b9479d1f7123ac) Thanks [@mimshins](https://github.com/mimshins)! - Experimental features can ship on `main` turned off. `experimental: [<name>]` in
  `project.yaml` or `ORK_EXPERIMENTAL=<name>[,<name>…]` turns one on, `ork doctor`
  lists what is on and who turned it on, and a name Ork doesn't know fails
  `ork validate`, `ork run` and that doctor check. No experiment ships yet.

### Patch Changes

- [`a995575`](https://github.com/mimshins/ork/commit/a995575b437c4207e913ef85f69b1520ec794dc0) Thanks [@mimshins](https://github.com/mimshins)! - `ork worktrees remove` takes a detached worktree by the `<run>/<node>` name
  `ork worktrees list` shows, not only by its path.

- [`e55448a`](https://github.com/mimshins/ork/commit/e55448a3a0648a8c3932a5b78ae61897b1de1cfe) Thanks [@mimshins](https://github.com/mimshins)! - A child whose worktree was removed outside Ork while the run went on (an agent
  ran `git worktree remove`) gets it opened again from its owner's work the next
  time it runs, instead of failing with "spawn git ENOENT"; git run in a missing
  folder now says which folder.

## 1.0.0-alpha.2

### Patch Changes

- [`d1457d6`](https://github.com/mimshins/ork/commit/d1457d679e25f85db447f1b508bc05a3315769a3) Thanks [@mimshins](https://github.com/mimshins)! - Two children a leader starts at once no longer fail with "git add failed: remove
  the file manually to continue". Ork runs its git commands in one worktree one at
  a time, so their hand-offs from the leader's worktree don't collide on its
  index.

## 1.0.0-alpha.1

### Minor Changes

- [`953d990`](https://github.com/mimshins/ork/commit/953d990a65b2294e476faa52744c05f4a1a0a756) Thanks [@mimshins](https://github.com/mimshins)! - A run's Claude sessions start clean of the machine's Claude setup, on both
  drivers: no MCP server but Ork's (`--strict-mcp-config`), Claude Code's
  auto-memory off (`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`), and the per-machine
  system prompt sections out of the cached prefix
  (`--exclude-dynamic-system-prompt-sections`). The repository's `CLAUDE.md`,
  `AGENTS.md` and `.claude/` still load. A machine's MCP servers changing
  mid-session made Claude rewrite its prompt cache: a measured 4-turn task cost
  $0.113 before and $0.032 after. `ork run --machine-claude`, or "Use this
  machine's Claude setup" in the Run workflow form, loads the machine's MCP
  servers and memory for a run; the run records it, and `ork resume`, `ork chat`
  and the runs it calls keep it.

### Patch Changes

- [`c465552`](https://github.com/mimshins/ork/commit/c4655520654afcef196ff28fa2a1215a4cd9e968) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui`: scrolling a panel past its end no longer carries the whole panel, its
  header included, up the window. Every scroll area keeps its scrolling, and the
  text only a screen reader reads, to itself.

## 1.0.0-alpha.0

### Major Changes

- [`68129b3`](https://github.com/mimshins/ork/commit/68129b383d5509a6f3ff71c2bfc3f56402c33253) Thanks [@mimshins](https://github.com/mimshins)! - Ork 1.0.0 begins with this alpha. From here every release is `1.0.0-alpha.N`
  until the beta, and a plain `npm install --global @krapht/ork` or
  `pnpm add --global @krapht/ork` installs it. Workflow files need no changes. One
  behavior to know: a Claude node that names no driver takes the one ready on your
  machine (the `claude` CLI when both are) instead of the Agent SDK, and `ork run`
  says which; name `driver: sdk` or pass `ork run --driver sdk` to keep the old
  behavior. To stay on 0.4, install `@krapht/ork@0.4` and set
  `ORK_NO_UPDATE_CHECK=1`.

### Minor Changes

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - Answer any decision with an optional note. A `human.gate` outputs it as `note`
  (`{{nodes.<gate>.output.note}}`, empty when none), so a `revise` answer can say
  what to change; `ask_user` returns it with the choice; a denied tool's message
  ends with it. Give it with `ork decide --id … --choose … --say "…"`, in the
  Decisions panel's "Note for the run" box, or on the run's terminal as an
  optional line after the choice (Enter skips it). It is stored masked with the
  decision and shows in `ork logs` and the panel's Settled list. `--note` and
  `--rating` keep recording feedback about the node, as before.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - A leader can answer its children's questions: with `questions: owner` on a
  `claude.leader`, a child's `ask_user` goes first to a read-only fork of the
  leader's session, which answers when its task already settles the question, or
  passes it on to you with a note. The fork can only read files, and has 3 turns
  and 5 minutes. You're asked as before when the leader has no session yet or the
  fork fails or runs out. The fork's cost is the run's, against the leader, and
  its lines in the logs say `fork`. Every answer records who gave it:
  `ork decide --list`, the transcript and the Decisions panel show the leader that
  answered or passed a question on. The default, `questions: user`, changes
  nothing. The `answer` tool takes an optional note.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - Ask your agent to set Ork up for you. A new skill, `/ork:setup` in Ork's Claude
  Code plugin and `/ork-setup` through `ork init --skills`, checks `ork` and
  `ork doctor`, sets the project up with `ork init` or `ork register`, makes Ork's
  tools available to the agent, and offers a first workflow, asking before it
  installs anything, edits a config or starts a run. It never asks for a
  credential and never answers a decision. `ork doctor` says when a project's copy
  is older than Ork, as for the other skills. A new getting-started page, With
  your agent, shows how with Claude Code, any MCP client through `ork mcp`, and an
  agent that only has a shell.

- [`8308e0e`](https://github.com/mimshins/ork/commit/8308e0e05f098660526269df76344e62a1876dd7) Thanks [@mimshins](https://github.com/mimshins)! - Tab completion for zsh, bash and fish: `ork completion <shell>` prints a script
  that completes commands, flags, workflow names (with `ork:` ones), run ids
  newest first with their workflow and status, node ids after `--node`, open
  decision ids after `ork decide --id`, and `--driver` values. The script asks the
  hidden `ork __complete`, which reads the project and the store read-only and
  prints nothing when it can't. `ork --help` now lists the commands in groups (Get
  started, Workflows, Runs, Steer a running run, After runs, Projects, Ork itself)
  with a short line each, `wt` shown as `worktrees`' alias, and a command with
  subcommands shows `<command> [flags]` in its usage line.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - `triggers.yaml` has a JSON Schema, `triggers.schema.json`, for autocomplete in
  your editor: add
  `# yaml-language-server: $schema=https://raw.githubusercontent.com/mimshins/ork/main/packages/schema/triggers.schema.json`
  at the top.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - Resume a run from the browser view. A run that stopped, failed or crashed has a
  **Resume…** button among its controls in the Monitor: it asks first, says it's a
  paid run and what runs again, shows the `ork resume <run> --detach` command it
  stands for, and picks the run up in the background with the inputs and flags it
  started with. The Feedback panel's **Propose fix…** now offers a choice of
  driver, as `ork feedback apply --driver` does, and its command follows it.

### Patch Changes

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback publish` pages through the Agent feedback category (up to 1,000
  threads) for the item's thread, instead of reading only the 100 most recently
  updated, so a quiet thread gets a "+1" rather than a duplicate.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - The npm page no longer says the web UI is coming: it shows `ork ui`, how to have
  your agent set Ork up, and where to read what's new. The documentation was
  rewritten for people who use Ork: a choice of setting it up yourself or with
  your agent, a Quickstart that names no driver, downloadable examples, and new
  pages on how Ork works, where it keeps things and what's new.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - `ork doctor` warns when your home folder's path is too long for a run's socket
  (103 bytes on macOS, 107 on Linux), which made answers and commands wait up to a
  second without a word.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - Ork run from a git hook acts on its own repositories, not the hook's: `ork`
  clears git's local variables (`GIT_DIR`, `GIT_INDEX_FILE`, `GIT_WORK_TREE` and
  the rest of `git rev-parse --local-env-vars`) as it starts, so its sessions,
  tool nodes and detached runs start clean, and its own git runner leaves them out
  too. An outer `git -c key=value` no longer reaches Ork's git.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - Clearer `--help`: `ork validate` shows it takes files, `ork link` the tools to
  link, `ork resume` that it takes any run that didn't succeed, and `ork feedback`
  names all its subcommands. `ork run` no longer lists the flags only Ork passes
  to itself, and `ork doctor`'s SDK hint names Foundry.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - A workflow no longer needs to name a Claude driver, and `ork init`'s starter
  names none, since `.ork/workflows/` is committed and one person's login doesn't
  belong in it. When nothing names a driver (the node, its agent, the workflow,
  `.ork/project.yaml`'s `defaults.driver`, or `--driver`), `ork run` uses the one
  `ork doctor` finds ready on the machine running it, `cli` when both are, and
  says so in one line; with neither ready it stops before any session starts, with
  `ork doctor`'s hints. The run records the driver, and `ork resume` keeps it.
  `ork init` says which driver runs would use here. Before, such a workflow ran on
  the SDK driver.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - A run no longer ends succeeded when a join waited on a node that could never
  run. In a later round of a loop, an edge whose source can't run any more (a
  second builder the loop didn't go back to) counts as not taken, so the node it
  fed is skipped and the join behind it fires, for `all` and `any` joins alike;
  the run reaches its gate, or asks when the loop is out of rounds. A run that
  still ends with a node waiting fails with an `ork engine error:` reason instead
  of succeeding, and `ork validate` reports such a path as a bug in Ork rather
  than as a way to succeed.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - A `before:` or `verify:` step's long output is kept in a file named for the step
  and its try (`review.1.verify-2.stdout.txt`, `review.1.verify-2.txt`), so a
  later try no longer overwrites the file a session was pointed at.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - Leaders run with the one-hour prompt cache (`ENABLE_PROMPT_CACHING_1H=1`) on
  both drivers, as the context spec says, so a leader waiting on its children
  keeps its cached prefix.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - A workflow, `project.yaml`, `triggers.yaml` or settings file written by a newer
  Ork now says so, with `ork upgrade` as the fix, instead of
  `Invalid input: expected 1` and a list of unknown keys. `ork feedback import`
  says the same of a line with a newer `feedbackVersion`.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - `ork upgrade` and the browser view's Upgrade recognise a global install by pnpm
  11, which keeps global packages in its store, instead of offering the npm
  command.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - A run that skipped nodes or handled a failure still reads `succeeded`, and now
  says so: the run result, `ork run`'s last line
  (`2 ran, 1 skipped, 1 failure handled`), `ork ps --json` (`skipped`,
  `failuresHandled`) and the Monitor's stat strip count both. `ork run` also warns
  about each node that never ran but had messages nobody read. `ork ps` shows a
  called run's cost dimmed as `in <caller>`, since its caller's cost already
  counts it.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - `ork pause`, `ork continue` and `ork stop --node` (and the same routes of
  `ork ui`) refuse a run of one node (`node-…`) with "stop the whole run instead",
  where they used to say they had worked and do nothing. `ork stop` still stops
  it.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - The browser view keeps more of what you were doing, and reads better. The
  Builder keeps its open workflow, selected card and undo when its panel is moved,
  closed and reopened, or stacked in a narrow window. On a light system the page
  is light from its first paint, with no dark flash. Each docked panel has a
  heading for screen readers, so its cards no longer skip a level. The graph's
  **Keys on the graph** button lists every key it takes, a card's too. Starting a
  run with no Monitor showing puts the focus on the Runs panel, not the page.

- [`2388727`](https://github.com/mimshins/ork/commit/2388727ffcfbb815d05debee3377b41b2d38df71) Thanks [@mimshins](https://github.com/mimshins)! - The new-version check, `ork upgrade` and `ork ui`'s banner now offer the newest
  version across npm's `latest`, `alpha`, `beta` and `rc` tags, so a pre-release
  of 1.0.0 reaches you as soon as it's out. A `canary` build is offered only to
  someone already running one.

## 0.4.0

### Minor Changes

- [`2a0882a`](https://github.com/mimshins/ork/commit/2a0882ae36fbcc045934d6c73cf8d5d3da04dfa1) Thanks [@mimshins](https://github.com/mimshins)! - `ork run`, `ork validate` and `ork context explain` take Ork's own workflows by
  an `ork:` name. The first is `ork:feedback-apply`, which proposes a fix for a
  feedback item on a branch and asks whether to keep it. Ork writes a built-in
  into the project's run folder (`.ork/runs/.builtin/`), so its runs belong to the
  project and resume from the text they started with.

- [`2a0882a`](https://github.com/mimshins/ork/commit/2a0882ae36fbcc045934d6c73cf8d5d3da04dfa1) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback apply <item>` has Ork propose a fix for a feedback item: it runs
  Ork's own `ork:feedback-apply` workflow in the project the item came from, whose
  worker can read and edit files but run no command, and Ork commits its change on
  its own branch. Before you keep or discard it, you see what the branch changes
  (`git diff --stat`) and how to read the whole of it. Ork never merges it.

- [`2a0882a`](https://github.com/mimshins/ork/commit/2a0882ae36fbcc045934d6c73cf8d5d3da04dfa1) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback accept <item> --lesson` turns a feedback item into a lesson: one
  line in `.ork/lessons/<workflow>.md` of the project it came from, which every
  later session of that workflow reads. `-m` gives its words. A workflow's lessons
  are held to 1,500 tokens: accepting past that is refused, and a longer file is
  cut, which `ork context explain` and the Context panel say.

- [`2a0882a`](https://github.com/mimshins/ork/commit/2a0882ae36fbcc045934d6c73cf8d5d3da04dfa1) Thanks [@mimshins](https://github.com/mimshins)! - `ork decide --id <d> --choose <option>` takes `--note <text>` and
  `--rating good|bad`, and notes how the decision's node went, as the run's
  feedback. The `ork ui` server takes the same note at `POST /api/runs/:id/notes`.

- [`e1e2814`](https://github.com/mimshins/ork/commit/e1e281496edeed583fed82b73e874039d51fa0cd) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback publish <item>` shares feedback about Ork itself with its
  maintainers, in the "Agent feedback" category of its GitHub Discussions, with
  your own `gh`. Ork redacts it (secrets, your projects' paths, home folder,
  emails, hosts and IPs; `--hide-names` for names), shows exactly what it will
  post, a new thread or a "+1" on the one there, and sends nothing unless you say
  yes. `ork feedback export` and `import` move feedback as JSON lines.

- [`2a0882a`](https://github.com/mimshins/ork/commit/2a0882ae36fbcc045934d6c73cf8d5d3da04dfa1) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback triage` merges feedback items about the same problem, with the
  same target and kind and titles that share at least 80% of their words, after
  asking about each merge. No model runs. A merged item lists under the one seen
  first, and `ork feedback split <item>` takes a merge apart.

- [`284a23b`](https://github.com/mimshins/ork/commit/284a23ba430b504324e636ceda521541dd5027c3) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has a Context panel: what the node you chose last is told, and where
  each piece comes from, as `ork context explain` prints it, with each piece's
  words a click away. It follows a node chosen in the Monitor, Logs or Chats, and
  the card selected in the Builder, whose draft it plans again after each edit. A
  run's node is planned from the project's files as they are now, naming each one
  that changed after the run started. `ork context explain` says when it plans a
  spawned worker as the node it came from, and names each practice by its own
  words when one is switched off.

- [`0cb18a2`](https://github.com/mimshins/ork/commit/0cb18a2b6f1fdc97209a68f121b6172bcd35ee73) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` tells you when a newer Ork is out, with a banner above the panels from
  the same record as the CLI's notice; it keeps that record fresh itself while it
  stays open, at most once a day, and `ORK_NO_UPDATE_CHECK`, `NO_UPDATE_NOTIFIER`
  and `CI` turn it off. **Upgrade…** (or **Upgrade Ork…** in the palette) does
  what `ork upgrade` does once you confirm: it shows the exact command, streams
  its output, and offers **Restart**, which brings `ork ui` back on the new
  version on the same port, still signed in, and reloads the page. A clone or an
  `npx` copy gets the steps to run instead, each command as a block. The dialog
  works by keyboard and screen reader: each step's heading takes the focus and is
  heard, the plan and the outcome are said aloud, and closing it returns the focus
  to the banner's button, or to the panels. `ork ui` now runs its server as a
  child process it supervises; Ctrl-C still stops both. Stopped while an upgrade
  runs, it waits for the package manager to finish, so Ork isn't left
  half-installed, and says so; a second Ctrl-C stops it at once. A mirror's URL in
  `ORK_UPDATE_REGISTRY` shows on the page without its user name and password.

- [`9b568c9`](https://github.com/mimshins/ork/commit/9b568c992ba78ad8a94ccee1b0d649c8f56aafbe) Thanks [@mimshins](https://github.com/mimshins)! - The browser view has a **Worktrees** panel: what `ork worktrees` lists, for
  every project at once, with **Remove…** for one worktree or branch and **Clean
  merged…** for what's merged into each project's current branch. Each shows its
  plan and its command (run from the project's folder, quoted to paste as is), and
  asks; removing work that would be lost (uncommitted changes, unmerged or
  unreachable commits) shows exactly what first and needs a second, explicit
  confirm. A plan that changed after you read it removes nothing.
  
  `ork worktrees remove <branch|path> [--branch] [--force] [--yes]` removes one,
  the panel's twin: it prints the plan, and what's lost when it needs `--force`.
  It changes only that item: a worktree whose folder is gone is dropped by its own
  path, never by pruning every missing one.

### Patch Changes

- [`71c09e7`](https://github.com/mimshins/ork/commit/71c09e78f9ea5177aabe7a635af9e3317d6ae767) Thanks [@mimshins](https://github.com/mimshins)! - Ork uses `@anthropic-ai/sdk` 1.3.0, and builds with `tsdown` 0.23.4.

- [`38ea1dc`](https://github.com/mimshins/ork/commit/38ea1dc1804da4cdf960a35e618a56bc8a8b0277) Thanks [@mimshins](https://github.com/mimshins)! - `ork feedback` and the browser view now follow one rule for what an item allows:
  nothing on a dismissed item until you restore it, `accept` only on a new or
  triaged one, `publish` only once, and no second `apply` while one is proposing a
  fix for the item. A lesson added to an item that's resolved already leaves it
  resolved.

- [`4be0fe3`](https://github.com/mimshins/ork/commit/4be0fe3fd359597c417daaf37200bd56790c79a7) Thanks [@mimshins](https://github.com/mimshins)! - A run that crashed is no longer shown as running after its process id is reused,
  by a process started after a reboot or by another user. Ork now records when a
  run's process started, beside its id, and a live process with that id but
  another start reads as `crashed`, so `ork ps`, `ork stop`, `ork prune`,
  `ork worktrees` and the browser view see it as crashed, and an upgrade no longer
  waits on it. Runs recorded before this change are judged as they were.

- [`52dc034`](https://github.com/mimshins/ork/commit/52dc0348569f5a63973b6f3b1672adcd62b54c11) Thanks [@mimshins](https://github.com/mimshins)! - The browser view shows every command as a code block, never as inline code: a
  full-width block with its copy button in the top-right corner, under a sentence
  that ends in a colon. Empty states, a confirm dialog's command, the triggers'
  next step and the Upgrade dialog's command all take one, and a control's tooltip
  shows its command as a block line under its words. A copy button now sits only
  in a block or a well, always in its corner, so "Copied." no longer pushes it
  aside, and a feedback item's id is no longer copied from beside it.

- [`38ea1dc`](https://github.com/mimshins/ork/commit/38ea1dc1804da4cdf960a35e618a56bc8a8b0277) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has a Feedback panel: every item from your runs, filtered by status and
  by what it's about, with its records newest first. Dismiss or restore an item,
  accept it, add it as a lesson for its workflow, have Ork propose a fix
  (confirmed first, then followed in the Monitor), split what triage merged, or
  preview exactly what would be shared about Ork and post it. In the Monitor,
  **Note…** on a node, or the note button among a run's controls, adds your own
  feedback on how it went.

- [`52dc034`](https://github.com/mimshins/ork/commit/52dc0348569f5a63973b6f3b1672adcd62b54c11) Thanks [@mimshins](https://github.com/mimshins)! - The browser view keeps the focus and the announcements where a keyboard or
  screen reader user expects them. A dialog opened from the command palette keeps
  the focus, rather than the palette taking it back behind the dialog. Dialogs are
  marked modal. The same message twice in a row is now heard twice. Output wells
  and command blocks have a visible edge in the light theme.

- [`37090bb`](https://github.com/mimshins/ork/commit/37090bb761b20bf48d54c70b0be4897c777e2454) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` no longer marks anything with a colored stripe down one side. An unread
  notification is tinted, with a heavier title and the word "unread"; a chat
  message is its speaker's line, then the words; and a Builder field with a
  problem shows the failed glyph beside the problem's words.

- [`9b568c9`](https://github.com/mimshins/ork/commit/9b568c992ba78ad8a94ccee1b0d649c8f56aafbe) Thanks [@mimshins](https://github.com/mimshins)! - `ork worktrees clean` no longer removes the worktree of a run that's still
  going, even with `--force`: a node that hadn't committed yet looked merged, so a
  plain clean could take its worktree from under it. The plan says "its run is
  still going"; stop the run first. A worktree whose folder is gone now shows as
  `prune worktree` in the plan, and is dropped by its own path: clean no longer
  runs `git worktree prune`, which dropped git's record of every missing worktree
  in the repository, your own included. A branch a run created that you've since
  checked out in a worktree of your own is left alone ("checked out in <path>"),
  and that worktree is no longer taken for Ork's. The list's words read "2 commits
  not merged" and "checked out in the main checkout".

## 0.3.0

### Minor Changes

- [`515b9eb`](https://github.com/mimshins/ork/commit/515b9ebd7075a334e47b0331b4fed4029dd34cff) Thanks [@mimshins](https://github.com/mimshins)! - A leader or worker can now run `before:`, a program in its own checkout before
  its session starts. If it fails, no model turn is spent, and its prompt can read
  what it gave as `{{before.*}}`. `defaults:` can set one for every node in a
  workflow or project.

- [`3df572f`](https://github.com/mimshins/ork/commit/3df572f30fadddcd651c369fc2478e169803ce2a) Thanks [@mimshins](https://github.com/mimshins)! - Tools and MCP calls can declare their output with `output.schema`, and a run
  holds every node to what it declared: a value that doesn't fit fails the node
  and says why. An edge can now read `ok`, so `when: "!ok"` handles any failure.
  In the builder, conditions are picked from what a node can say, new edges start
  valid, and renaming a value follows into the conditions that read it.

- [`515b9eb`](https://github.com/mimshins/ork/commit/515b9ebd7075a334e47b0331b4fed4029dd34cff) Thanks [@mimshins](https://github.com/mimshins)! - A `tool.shell` node can now hold a short program as `script:`, instead of
  `command:`. It takes no templates, so a value can't become code: values arrive
  through `env:`. It runs under `sh -eu` by default, or the `interpreter:` it
  names.

- [`53e1826`](https://github.com/mimshins/ork/commit/53e18266c9d682a11b9da6bbd32b3bc541f6fa05) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` starts Ork's local server on `127.0.0.1:4417` and opens it in your
  browser, signed in; run it again to open the one that is running. For now its
  page lists your runs and open decisions live; the UI's panels come next. Behind
  it is a JSON API with live event streams: runs, trees, events and decisions to
  read, and starting, resuming, stopping, messaging runs and answering decisions,
  each as the matching `ork` command does. The server runs nothing itself: closing
  it stops no run. It listens on loopback only, behind a per-start token that
  becomes an `HttpOnly` cookie, and refuses other hosts and other sites.
  
  `ork logs -f` now ends as soon as a run's `run.finished` arrives over its
  socket, instead of waiting for the run's process to close it.

- [`515b9eb`](https://github.com/mimshins/ork/commit/515b9ebd7075a334e47b0331b4fed4029dd34cff) Thanks [@mimshins](https://github.com/mimshins)! - `mcp.call` is a new node that calls one named tool on an MCP server, with no
  session and so no model turn. It reads the server from the project's
  `.mcp.json`, keeps secrets in your environment and masks them, and a run won't
  start if a server is missing or a variable it reads isn't set. Stdio servers and
  HTTP servers with static headers work; OAuth and SSE ones are refused.

- [`c624bbd`](https://github.com/mimshins/ork/commit/c624bbd293f91ac9b577892a54a1400c1367c981) Thanks [@mimshins](https://github.com/mimshins)! - `ork init` offers Ork's skills for Claude Code: `--skills` writes them into
  `.ork/skills/` as `/ork-write`, `/ork-run` and `/ork-principles`, linked from
  `.claude/skills`, so everyone who clones the project gets them. On a terminal it
  asks once. `ork doctor` says when the copies are older than your Ork.

- [`9751231`](https://github.com/mimshins/ork/commit/975123169959662e9474d19bbc3a3008e6612b9b) Thanks [@mimshins](https://github.com/mimshins)! - `ork mcp` can now check a workflow as `ork validate` does (a draft's text or a
  file, each problem with its line, then the walk), explain what a node's session
  loads, and start a run in the background, which Claude Code asks you about
  first. Inside a run it starts nothing. `--expects <version>` lets a caller such
  as a plugin say which Ork it needs.

- [`b15911c`](https://github.com/mimshins/ork/commit/b15911ceb8967f85ca8c8d24eafc0e3e2fe15a0b) Thanks [@mimshins](https://github.com/mimshins)! - `ork mcp` serves Ork's tools to Claude Code over stdio: your projects and
  workflows, the workflow format a part at a time, runs and their events, what
  they spent, and the decisions waiting on you. Add it with
  `claude mcp add ork -- ork mcp`. It only reads: no tool answers a decision or
  acts on a run.

- [`e3998b2`](https://github.com/mimshins/ork/commit/e3998b248ba6d72746f1e2a000431c987cffa8f8) Thanks [@mimshins](https://github.com/mimshins)! - Pause, continue, and stop one node. `ork pause [run] [--node n]` pauses a live
  run, or one of its nodes, without cutting anything short: nothing new starts, a
  running session finishes its step and waits before its next tool call, and a
  gate's timeout waits too. `ork continue` lets it go on from where it waited,
  even after a long pause. `ork stop --node n` stops one running node: it fails,
  "stopped by the user", and the rest of the run goes on. `ork ps` shows a paused
  run as `paused`, and `ork tree` marks the nodes that are waiting. The local
  server has the same as `POST /api/runs/:id/pause`, `/continue` and `/stop` (each
  with `{ node? }`), and lists a project's workflows at
  `GET /api/projects/:id/workflows`.

- [`636fcd6`](https://github.com/mimshins/ork/commit/636fcd658cef70f5d41eeedf7956dddef05fd02e) Thanks [@mimshins](https://github.com/mimshins)! - Limits across runs. `quotas` with `dayUsd`, `weekUsd` and `monthUsd`, in
  `~/.ork/settings.yaml` for all your projects and `.ork/project.yaml` for one,
  caps what runs spend together. At a cap, or when your Claude plan refuses a
  session, a run starts nothing new and ends `quota_exhausted`, and `ork resume`
  goes on. `ork usage` and the Usage panel show each cap and when it resets.

- [`e26fb35`](https://github.com/mimshins/ork/commit/e26fb358330dd9acef48a78d43794ee698169c72) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has its Logs and Decisions panels. Logs shows a run's events live,
  filtered by node, type or text, holds its place when you scroll up, and reads
  older events a page at a time. Decisions lists every open question across runs,
  with the recommended option standing out: answer with a click or the keys `1` to
  `9`, and see who answered one that was settled elsewhere. The server gains
  `GET /api/decisions/:id`.

- [`dead65e`](https://github.com/mimshins/ork/commit/dead65e27303c8b80d99f8cdc4c4a6c5b6060a5c) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has its notification center: a bell with the unread count, and a panel
  of open decisions and of runs that ended, crashed or paused. Mark items read
  singly or all together, per browser. New items are announced to screen readers,
  and desktop notifications can be turned on from the panel.

- [`c4cdefe`](https://github.com/mimshins/ork/commit/c4cdefe344ba6f4f2589d7d938589e206de0d5f9) Thanks [@mimshins](https://github.com/mimshins)! - Tool nodes can steer a run without a model turn. A program now sees who it is
  (`ORK_RUN`, `ORK_NODE` and more), a node takes an `env:` that can read your own
  variables as `{{env.NAME}}`, and `output: { format: json }` gives `output.json`
  from stdout or `$ORK_OUTPUT`. `ork chat` now refuses when run by a program or an
  agent in a run.

- [`b98d841`](https://github.com/mimshins/ork/commit/b98d8417529e59596878f862baf6bf60c1ec6538) Thanks [@mimshins](https://github.com/mimshins)! - Deterministic steps can now tell a working session what happened with no model
  turn. A program in a tool node writes with `ork send <to> -m <body>` or
  `--stdin`, and a node's `notify:` declares a message to send when it finishes.
  Both land as a notice and `read_inbox`, labelled `via`, and show in `ork logs`
  and the Logs and Chats panels. A channel can now have a tool node on one side,
  one way. The extra turn that reads a late message now stays within what's left
  of the budgets, and can no longer fail a node that already reported.

- [`0f0b3f0`](https://github.com/mimshins/ork/commit/0f0b3f0787ff43fd380369b66e26e7b9297cc8d4) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has its Chats panel: one thread per leader or worker of a run, built
  from its events and following the node chosen in the Monitor. Write to it while
  the run is live; for a run that has ended it gives the `ork chat` command, ready
  to copy.

- [`08d40b8`](https://github.com/mimshins/ork/commit/08d40b89a6dfd35a2cae7395e6ce655a6c169953) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` now serves Ork's browser app, bundled inside the package and loaded
  only from your machine (no CDNs, no remote fonts). This first cut only shows
  which Ork serves it; the panels follow. The page runs under a strict content
  security policy, and the licenses of the third-party code it bundles are in
  `dist/ui/THIRD_PARTY_LICENSES.txt`.

- [`aea062e`](https://github.com/mimshins/ork/commit/aea062e20f69ebf2e43ae7ba4de5c22d97b436f1) Thanks [@mimshins](https://github.com/mimshins)! - Add `ork usage` and the Usage panel, to see what runs spent over time, and
  `ork prune`, to forget old runs' logs while keeping what they spent. Costs in
  `ork ps`, `ork tree` and run budgets no longer count a resumed session's earlier
  spend again.

- [`515b9eb`](https://github.com/mimshins/ork/commit/515b9ebd7075a334e47b0331b4fed4029dd34cff) Thanks [@mimshins](https://github.com/mimshins)! - A leader or worker can now declare `verify:`, a program that must pass before
  its report is accepted. A failure goes back to the same session, up to
  `attempts` times and within its budgets, with only the end of the output, and
  then the node fails.

- [`fb6009d`](https://github.com/mimshins/ork/commit/fb6009dcccc2164df6a61488ebabc020ec9b9c49) Thanks [@mimshins](https://github.com/mimshins)! - The workflow builder now shows what walking a workflow finds, in Problems and on
  the cards, with how many ways it tried, such as
  `Walked 14 ways through: 8 succeed, 6 fail.` A finding never blocks a save. A
  problem no longer names its node twice.

- [`9071e39`](https://github.com/mimshins/ork/commit/9071e39a1ff80cf19297d7e3357218074cdef430) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate` now tries every way through a workflow, without running a
  session, a tool or a script. It warns about a node no way reaches and a loop
  only its rounds can end, says how many ways it walked, and `--paths` lists how a
  run can end. `ork run` prints the same warnings before it starts.

- [`01fd0d4`](https://github.com/mimshins/ork/commit/01fd0d446b3e77a274bc7d8afcfebd822ae01c0f) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has its Monitor: the selected run's graph and ownership tree, live,
  with each node's status, model, tokens and cost. Pause, continue and stop the
  run or a node from it; stop asks first, and a control that does not apply says
  why. A `workflow.call` opens the run it started, and a run lists its links to
  other runs. A run now records its edges and channels, so its graph shows what it
  ran even after the workflow file changes.

- [`1ea63a7`](https://github.com/mimshins/ork/commit/1ea63a7c52e5cf7d6d725ea411319d7fd94a3c44) Thanks [@mimshins](https://github.com/mimshins)! - Wait on something outside a run, or start one when it happens, with no model
  turn until it does. A tool or MCP node takes `watch: { every, until, timeout }`,
  looking again until a condition holds: the time between looks doesn't count as
  work, it holds no session slot, and `$ORK_STATE` keeps what a script has seen.
  `ork watch` runs the triggers in a project's `triggers.yaml`, starting a run for
  each new thing a check reports. Its first look starts nothing, each key starts
  once, the workflow must have a budget, and each trigger has a daily cap and
  takes one run at a time. It runs only what you accepted on this machine with
  `ork watch --accept`, in a terminal. See the guide, Watching a source.

- [`3cb93db`](https://github.com/mimshins/ork/commit/3cb93db7a61c17b5dd9acd67bfedfdb082e70ec7) Thanks [@mimshins](https://github.com/mimshins)! - `ork validate` and `ork run` now stop on a condition that compares a field with
  a value it can't have, such as `status == 'failed'` or a gate's `choice` with a
  typo, and warn on a condition that's always false, a loop only its rounds can
  end, a plain edge beside a loop, and a loop of sessions with no budget or
  timeout. `ork run` prints warnings before it starts.

- [`ef213ef`](https://github.com/mimshins/ork/commit/ef213efdcc4d645ca996b073b44af234d9ca7e22) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` has a Builder panel: create or edit a workflow with no YAML to write.
  It saves the same file you could write by hand, keeping its comments, and what
  you change waits as a draft until it passes the same checks as `ork validate`.
  
  Cards now always follow from a workflow's nodes and edges, so
  `<name>.layout.json` is no longer read. A file left behind is ignored and can be
  deleted.

- [`5e3411d`](https://github.com/mimshins/ork/commit/5e3411d4bd79cf3b2e9c33523d28a6d6e5a86a1e) Thanks [@mimshins](https://github.com/mimshins)! - A new node type, `workflow.call`, starts a workflow as a run of its own, in this
  project or another registered one, and waits for it. Workflows can declare
  `outputs:`, which later conditions and prompts read through
  `{{nodes.<call>.output.outputs.*}}`. Name a `node` to wait on its report and
  keep one run as a conversation, and add a `messages` channel for your agents to
  write to it by name. A called run shares its caller's budget, stops when its
  caller stops, and resumes when its caller resumes. A project can limit who calls
  it with `calls.accept` in `.ork/project.yaml`, and `ork validate` checks what a
  call names. See the guide, Working across projects.

### Patch Changes

- [`2a0a15f`](https://github.com/mimshins/ork/commit/2a0a15fd7e97bd037f46ebea8750da0a269b4bb1) Thanks [@mimshins](https://github.com/mimshins)! - The UI shows Ork's wordmark in the top bar, and titles, labels and descriptions
  read as three things. Panels no longer have lines sticking out behind their
  corners, and cards that nearly line up get a straight edge between them. In the
  builder, a message has its own line, so it no longer moves the canvas, and
  focusing a field can no longer slide a panel under the top bar.

- [`41621da`](https://github.com/mimshins/ork/commit/41621dab7a658c9aa8fb515ccda1a5d883075db5) Thanks [@mimshins](https://github.com/mimshins)! - Runs, Logs, Chats, Usage and Notifications in the browser view are tighter: each
  toolbar sits in its own card, run rows are shorter, and a selected row is now a
  neutral outline, so amber in a list always means something needs you. The
  recommended option in a decision says so in a caption.

- [`b296577`](https://github.com/mimshins/ork/commit/b29657775de06ad488fdca2029385df5d22e9580) Thanks [@mimshins](https://github.com/mimshins)! - The browser view now follows your browser's text size throughout: borders,
  corners and spacing scale with the text, not just the text itself. At the
  default size nothing looks different.

- [`db5c52c`](https://github.com/mimshins/ork/commit/db5c52c940cd5962bf6bad67edc577b8e5b17e67) Thanks [@mimshins](https://github.com/mimshins)! - The Builder's tools, palette, canvas and inspector are now cards in a frame,
  like the other panels, and Notifications rows are shorter.

- [`1ad00e4`](https://github.com/mimshins/ork/commit/1ad00e4fe282fac43e7f30ebd45131baacd5f7e7) Thanks [@mimshins](https://github.com/mimshins)! - The browser view has a new frame: each panel is a frame holding a card, on a
  darker canvas, with slimmer bars and tabs. Column heads, stat names and section
  headings are now small monospace captions. The light theme's canvas is darker,
  so panels stand out from it.

- [`9f781ba`](https://github.com/mimshins/ork/commit/9f781baffcde3664aa2cb89134c55159e363a641) Thanks [@mimshins](https://github.com/mimshins)! - The browser UI uses containerized-state 3.4.0, its React package 3.4.0 and its
  persistence plugin 1.4.0.

- [`b737814`](https://github.com/mimshins/ork/commit/b7378146e7f7d78687cc639b3e89ddc7b98ce492) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` reads better and keeps its place. Chats shows what a node reported, and
  tool names in words; a run that has ended no longer shows nodes as queued; and
  the Monitor's header says when a run is waiting on you. For keyboards and screen
  readers: the focus stays in Notifications when an item goes, and goes to a new
  run's heading after starting it; lists stay named while open; filter results and
  the run's changes are said without talking over each other, and a minimized
  panel is no longer called closed. Selected, unread and disabled states now show
  in forced colors.

- [`01fd0d4`](https://github.com/mimshins/ork/commit/01fd0d446b3e77a274bc7d8afcfebd822ae01c0f) Thanks [@mimshins](https://github.com/mimshins)! - In `ork ui`, the Run workflow dialog's Project, Workflow and Driver lists opened
  behind the dialog, so typing seemed to do nothing. They show now, and typing
  highlights the first match for Enter to take. The dialog also says what to type,
  holds Workflow back until there is a project, and says when a project has no
  workflows or they cannot be read.

- [`60fff55`](https://github.com/mimshins/ork/commit/60fff55b7ca2551a03698810b2dea0190d9eb5f1) Thanks [@mimshins](https://github.com/mimshins)! - A workflow's first node can now loop back to itself with `maxRounds`, for a
  simple retry. `ork validate` used to reject this with "no node can start".

- [`58133bb`](https://github.com/mimshins/ork/commit/58133bb94bed48b57450f8d211d283f9555d5365) Thanks [@mimshins](https://github.com/mimshins)! - The Monitor in the browser view is rebuilt for long runs: a stat strip with
  spend against the budget, nodes done and elapsed time; smaller graph cards, with
  dotted edges for what hasn't started and moving packets into what's running; and
  a node table with a Now column saying what each node is doing, with its time and
  cost.

- [`28b5e51`](https://github.com/mimshins/ork/commit/28b5e5101301657f73e0bacdb329c9463b4b6213) Thanks [@mimshins](https://github.com/mimshins)! - `ork mcp` refuses an argument a tool doesn't take, rather than drop it, and
  `ork init --skills` keeps a copy of Ork's skills that a newer Ork wrote. The
  Claude Code plugin's hook stops `ork decide` only when it answers (`--id` or
  `--choose`), whatever else is on the line, and lets listing through; the plugin
  expects the oldest Ork it works with, not the newest release.

- [`e61aade`](https://github.com/mimshins/ork/commit/e61aadece634bf5391a89e9d409c49792fb562ce) Thanks [@mimshins](https://github.com/mimshins)! - A workflow or node that sets one built-in practice no longer undoes the other.
  Before, `defaults: { practices: { ponytail: ultra } }` in a workflow switched
  caveman back on when `.ork/project.yaml` had turned it off, and a node's
  `practices:` did the same to its agent's.

- [`445bf7c`](https://github.com/mimshins/ork/commit/445bf7c7b9376de4cc30dac8058357e6af2d4df4) Thanks [@mimshins](https://github.com/mimshins)! - Toasts in `ork ui` stay in their corner when more arrive than can show. Those
  over the limit were invisible but still took up room, which pushed the ones
  showing up the screen with each new one.

- [`74fd6bb`](https://github.com/mimshins/ork/commit/74fd6bb18b0008c0a2637dcf9e5b28252f440383) Thanks [@mimshins](https://github.com/mimshins)! - Add `ork relay`: introduce two running nodes of different runs, even in
  different repositories, so they can message each other while they work. Sessions
  get `wait_for_messages` to wait for a reply. See the guide, Working across
  projects.

- [`b86ebfc`](https://github.com/mimshins/ork/commit/b86ebfcb81ae86183257d3c0d42b2b94b63523bc) Thanks [@mimshins](https://github.com/mimshins)! - Fixes to checks, setup steps and MCP calls. A failed `verify:` now sends the
  real end of a long output, and a long error line no longer reaches the session
  whole. A resume stays within `maxTurns`, and a re-entered leader no longer loses
  a retry it can afford. A message that arrives during a passing check gets read.
  A node stopped or paused during `before:` starts no session. A run masks what
  `.mcp.json` reads across all its nodes, `plainEnv` works there, and numbers are
  masked in results. A server's slow start no longer fails at 60 seconds. A run no
  longer refuses a relative program it can't yet see, and `when: before.x` is now
  a compile error.

- [`eeceaf2`](https://github.com/mimshins/ork/commit/eeceaf2a9aba962c258040b40590b137cce50e41) Thanks [@mimshins](https://github.com/mimshins)! - Secrets read through `{{env.NAME}}` no longer reach the store in a JSON parse
  error, in JSON keys or numbers, in any form a JSON encoder writes them, line by
  line, as the values of a JSON secret, or from a later node or a called run that
  prints them. A node's new `plainEnv` lists variables that are not secret, so a
  region isn't masked. `$ORK_OUTPUT` and `$ORK_RUN_DIR` now point at the run's
  real folder. `ork decide` and `ork continue` refuse from a program or an agent
  in a run, and `ork ui` withholds its sign-in link there. A variable a called
  workflow needs gets a warning at the start, and the call fails if reached.
  SIGTERM and SIGHUP stop a run as Ctrl-C does.

- [`b84951e`](https://github.com/mimshins/ork/commit/b84951ea540b9d5210c853d6fbaddba563f1a853) Thanks [@mimshins](https://github.com/mimshins)! - Statuses in the browser view have new pixel glyphs and a monospace word, with a
  tinted pill in a run's header, and meters are now rows of blocks that turn red
  at the limit.

- [`879c00a`](https://github.com/mimshins/ork/commit/879c00ac17f383bc86b5e8e8a11b64b991bb3d1c) Thanks [@mimshins](https://github.com/mimshins)! - A run no longer hangs when a loop runs out of rounds and the answer is to stop,
  or when it's interrupted while that question is open, if the node had another
  edge still to follow. It now ends with the reason.

- [`c7a7e8f`](https://github.com/mimshins/ork/commit/c7a7e8f5cf8276183642bd7061109873260af5cb) Thanks [@mimshins](https://github.com/mimshins)! - Add `timeout` to tool and Claude nodes, `defaults` and `limits`, such as
  `timeout: 30m`. Time spent waiting on you doesn't count. A node that runs out
  fails with `timedOut` in its output, and a run ends as `timed_out`.
  
  `ork stop`, Ctrl-C and a timeout now end a tool node's command and whatever it
  started, even if they ignore SIGTERM. Before, they could keep running.

- [`f077fd2`](https://github.com/mimshins/ork/commit/f077fd21b2b8b5c840bf4d1063229c5d523348dd) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` now has Ork's look: a dark theme by default and a light one, each
  following your system's setting, with more contrast when the system asks for it.
  Text and controls meet WCAG 2.2 AA in every theme. The interface uses Geist and
  Geist Mono, served by `ork ui` itself.

- [`be3e2f8`](https://github.com/mimshins/ork/commit/be3e2f8c5486c2d3ffd668c0a866050c4245d1c2) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` now has its first panel: Runs lists your runs live, filtered by
  project, and **Run workflow** starts one, with a form for the workflow's inputs
  and the `ork run` command that does the same.

- [`dd9cf4c`](https://github.com/mimshins/ork/commit/dd9cf4c80fc4fe778cead50f7816189a76da6de7) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` keeps your saved layout and preferences more reliably: a change is
  saved even if something reacting to it fails, and saved data that does not fit
  is ignored.

- [`060c6be`](https://github.com/mimshins/ork/commit/060c6be59f9f467b3680a48be45d971701b3ddcf) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` now follows the server live: its status bar shows the runs and
  decisions in play, says why when it cannot reach the server, and recovers by
  itself when the server returns. The command palette sets the theme and the
  density, and your browser remembers them. The events API takes `?last=` for a
  run's newest events.

- [`97fec6c`](https://github.com/mimshins/ork/commit/97fec6c61102b1c1ce84f887e969b4d0a24f6a18) Thanks [@mimshins](https://github.com/mimshins)! - `ork ui` now opens a workspace: panels you can resize, dock, tab, float,
  maximize and minimize to a rail, by mouse or by keyboard, with a Window menu, a
  command palette (`⌘K` or `Ctrl K`) and a layout your browser remembers. Below
  1024 px wide the panels stack in one column. The panels themselves come next;
  until then each names the `ork` command that shows the same thing.

- [`1c28826`](https://github.com/mimshins/ork/commit/1c2882619e4d4727743d62f27b3f7f5d51b1aa8d) Thanks [@mimshins](https://github.com/mimshins)! - The Usage panel keeps its chart in view in the default dock, labels columns with
  their dates when there is room, marks the day or week still going, lines up its
  costs, lists only days with spend in its table, and offers `ork usage` commands
  and a retry. `ork usage --since 7d` now counts seven whole days, as the panel
  does. The Runs panel and the CLI show no spend as `$0.00`.

- [`3cb93db`](https://github.com/mimshins/ork/commit/3cb93db7a61c17b5dd9acd67bfedfdb082e70ec7) Thanks [@mimshins](https://github.com/mimshins)! - The browser view shows the values it names as inline code: a node, a field, a
  node type or a command, in Problems, notifications, decisions, dialogs and
  errors. Ork's messages mark those values with backticks in the terminal too.

- [`49b1e74`](https://github.com/mimshins/ork/commit/49b1e7406a4e0bccd517a184bee7fff1d32b7c05) Thanks [@mimshins](https://github.com/mimshins)! - A decision's card now shows its question exactly as written, backticks included,
  so a person approves the text they were asked about. Values with backticks of
  their own stay one value in more messages, and more values show as inline code,
  in the terminal too.

- [`e15d478`](https://github.com/mimshins/ork/commit/e15d47823397a03a0aa47948c351fc57571df6fe) Thanks [@mimshins](https://github.com/mimshins)! - Walking a workflow now says only what it tried: "no way the walk tried reaches
  `x`", not that no way does. It holds those warnings back in more places where
  they'd be wrong, such as a join behind a node that can run twice, a wait an
  input can end, or a gate's answer read through a router, and a walk of layered
  routers no longer takes minutes. A tool whose JSON says it failed is tried on
  exit 0 too. A failed Claude node keeps its branch. Logs and Chats show what a
  node said when it finished, and why it failed, exactly as written.

- [`49b1e74`](https://github.com/mimshins/ork/commit/49b1e7406a4e0bccd517a184bee7fff1d32b7c05) Thanks [@mimshins](https://github.com/mimshins)! - Fix what `ork validate` got wrong. `when.value` no longer stops a condition that
  can hold, such as `status == 'fail'` on a node with its own list of statuses, or
  a value a loop brings back to a router. A declared `status` a session can't
  report is now an error. Walking a workflow says a node never runs in fewer cases
  where it can, and stops at its time limit even inside one path. A failed node's
  output no longer holds values it didn't declare.

## 0.2.0

### Minor Changes

- [`25c965a`](https://github.com/mimshins/ork/commit/25c965a1d210a22e8d21c940cd7d3a01fea9c8c7) Thanks [@mimshins](https://github.com/mimshins)! - New: `ork upgrade`, and a notice when a newer Ork is out. Once a day, in the
  background, Ork asks the npm registry for the latest version and, when it is
  newer, ends a later command with one line saying so. `ork upgrade` upgrades Ork
  the way you installed it (npm, pnpm, yarn, bun or Volta), after asking;
  `--check` only reports, and `--yes` skips the question. `ork doctor` shows your
  version against the last check. The check is off in CI, without a terminal and
  with `--json`; `ORK_NO_UPDATE_CHECK=1` turns it off everywhere.

## 0.1.0

### Minor Changes

- [`8db91a2`](https://github.com/mimshins/ork/commit/8db91a26f38d0a5bb6f52a7afebbe04f00aec97f) Thanks [@mimshins](https://github.com/mimshins)! - An agent's Claude Code frontmatter `tools:` and `disallowedTools:` are now read:
  `tools: Read, Grep` leaves the node only those built-in tools (new `tools.only`,
  also settable on a node or in the agent's settings file), and Ork's own tools
  stay available.

- [`9a5e215`](https://github.com/mimshins/ork/commit/9a5e215e0827cf7354049198d6db308e5c090e63) Thanks [@mimshins](https://github.com/mimshins)! - New: agents. Define who does the work once and give it to any Claude node with
  `agent: <name>`; the node's `prompt` is its task, and anything set on the node
  wins. Agents come from `~/.ork/agents`, your project's `.claude/agents`,
  `.opencode/agents`, `.ai/agents` and `.ork/agents` (linked folders counted
  once), or a workflow's own `agents:` section. An agent is a portable `<name>.md`
  plus an optional `<name>.agent.yaml` with Ork's settings.
  `ork agents list | show | add | rm` manages them, `ork context explain` names
  the agent that fills a node, and both examples now use agents.

- [`bf31afe`](https://github.com/mimshins/ork/commit/bf31afe28f837507da9faec15661fffe2ef10305) Thanks [@mimshins](https://github.com/mimshins)! - Ork now ships built-in skills and agents. Skills: `ork:review` (review a change
  with git and report findings), `ork:brief` (write a self-contained brief to
  delegate) and `ork:report` (end with an honest report), named on a workflow or
  node. Agents: `ork-implementer` and `ork-reviewer`, which any agent of the same
  name in your project or `~/.ork/agents` replaces.

- [`8491499`](https://github.com/mimshins/ork/commit/84914999dd41f1dc8e247de7cc9c143c910d8543) Thanks [@mimshins](https://github.com/mimshins)! - New: `ork chat <run> <node>` talks to a leader or worker. While the run is
  going, each message reaches the node at its next step, even mid-task, and its
  replies stream back; a node that is not running gets it when it next starts.
  After the run, `ork chat` resumes the node's own session where it ran, so it
  remembers its work, and the exchange is added to the run's log. `-m` sends one
  message; `--driver` picks the driver for a resumed session. `ork logs` now also
  prints what comes after a run's summary.

- [`06c557b`](https://github.com/mimshins/ork/commit/06c557b6b812eb80b8891715973d0b0b463adfff) Thanks [@mimshins](https://github.com/mimshins)! - New: `claim` and `release` for nodes that write at the same time. A node claims
  a file, folder or other shared resource before it edits it; an overlapping claim
  is refused with who holds it, and the node is told when it is released. Claims
  are released when a node finishes, and `ork logs` shows them.

- [`8e990c2`](https://github.com/mimshins/ork/commit/8e990c2779a5b9928273db80ba1929f931662e03) Thanks [@mimshins](https://github.com/mimshins)! - Each Claude node's session is now compiled from its layers. Skills in
  `~/.ork/skills`, the workflow's `layers.skills` and a node's `skills` load as
  `ork:<name>` through a plugin Ork writes for the node; a project skill they
  shadow, or one `layers.project.skills` leaves out, is switched off; and
  `~/.ork/context`, `layers.context`, `.ork/lessons/<workflow>.md` and a node's
  `context` are added to its system prompt. References are `ork:<name>` or paths
  relative to the workflow file, and `ork validate` reports the ones that resolve
  to nothing. New: `ork context explain <wf> <node>` shows what a node's session
  loads, layer by layer, with estimated tokens. Ork leaves `AGENTS.md` to Claude
  Code, and `ork doctor` warns when `claude` is older than 2.1.281.

- [`393e7e3`](https://github.com/mimshins/ork/commit/393e7e344718707b18b5cf6e12c168cddf75cb2f) Thanks [@mimshins](https://github.com/mimshins)! - Questions now wait in one place. Every `ask_user` call, permission prompt, gate
  and exhausted loop is a decision in the store, answered on the run's own
  terminal or with the new `ork decide` from any other terminal, whichever comes
  first. New: `ork stop` stops a live run from anywhere, and `ork run --detach`
  runs in the background (its questions wait for `ork decide`). Each live run
  listens on a local socket, `~/.ork/sockets/<run>.sock`, so answers and `stop`
  reach it at once and `ork logs --follow` streams its events as they happen.

- [`515ad36`](https://github.com/mimshins/ork/commit/515ad3608dd492228654be5bb85203b8715886da) Thanks [@mimshins](https://github.com/mimshins)! - Leaders can now hand work to the nodes they own. A `claude.leader` in a run gets
  `delegate`, which runs its declared children in parallel and returns their
  reports, and `spawn_worker`, which starts more instances of a child worker up to
  the leader's `maxWorkers`. Ork commits the leader's work first, gives each child
  its own worktree branched from it, and merges each passing child back before the
  call returns. A waiting leader lends its session slot to its children, so
  `limits.concurrency: 1` cannot deadlock. A leader that a loop sends work back to
  now resumes its session instead of starting over. With the CLI driver, Ork's
  tool server allows calls of up to 24 hours, so long delegations are not cut off
  at 60 seconds.

- [`41c35c9`](https://github.com/mimshins/ork/commit/41c35c9fc471455cc7f263c3130e8a1744d0cb4e) Thanks [@mimshins](https://github.com/mimshins)! - Every run is now recorded in `~/.ork/state.db` (Node's built-in SQLite), with a
  copy in the project's `.ork/runs/<run>/events.jsonl`, secrets masked. New:
  `ork ps` lists runs, `ork logs` replays or follows a run's transcript (`--node`,
  `--follow`, `--json`), and `ork tree` shows the ownership tree with each node's
  state, tokens and cost. `ork run` now checks, before anything starts, that the
  programs its tool nodes run are installed, so integrations stay optional: only
  the ones a workflow uses must be there. `ork doctor` says so, and
  `ork context explain` accepts a workflow name like `ork run`.

- [`ca3542a`](https://github.com/mimshins/ork/commit/ca3542a5bc19274e34d4adeb0f1f83b7f7effe85) Thanks [@mimshins](https://github.com/mimshins)! - A `readonly` node with no owner now works in the worktree its input came from,
  so an approver after a leader reads the leader's branch. `ork validate <name>`
  finds a workflow by name, like `ork run`. The `software-factory` example ends
  with your go-ahead to push and open a pull request, and a new `pr-review`
  example reviews a checked-out pull request and posts a comment only if you say
  so.

- [`60dc067`](https://github.com/mimshins/ork/commit/60dc067c21bba714724d8ae6aee92a19930780f7) Thanks [@mimshins](https://github.com/mimshins)! - New: feedback capture. Ork notes what got in the way of a run, on your machine
  only: system signals from the run's own events (a loop out of rounds, a budget
  that ran out, a tool you denied, an Ork tool that failed, a gate that timed out,
  an answer other than the recommended one) and reports from agents through a new
  `feedback` tool (at most 3 per session). Records about the same thing are
  grouped into items: `ork feedback list`, `ork feedback show <item>` and
  `ork feedback dismiss <item>`.

- [`122e306`](https://github.com/mimshins/ork/commit/122e306cf5dc7b84c0d28e6087b100c8b7bd451f) Thanks [@mimshins](https://github.com/mimshins)! - First release: `ork init`, `ork validate` (schema, ownership tree, edges,
  bounded loops and references, with file, line and column), and `ork doctor`
  (your own claude, gh and aws logins; Ork stores no credentials).

- [`c8cafe9`](https://github.com/mimshins/ork/commit/c8cafe92aa28f6e1a56cdbaaa8ba4c8e1ab5b6a8) Thanks [@mimshins](https://github.com/mimshins)! - Readonly nodes now run read-only git (`git diff`, `log`, `show`, `status`, also
  with `-C <path>`) without asking; any other command asks instead of being
  impossible. New: `ork resume --detach` resumes a run in the background;
  `ork projects move <id> <path>` follows a clone you moved or renamed, with its
  runs; `ork feedback note <run> [<node>] -m <text>` records your own note or
  rating as feedback; `ork feedback restore <item>` brings back a dismissed item.

- [`8f3d063`](https://github.com/mimshins/ork/commit/8f3d0634ed2e2ed06eec96807b96b73387b9b33b) Thanks [@mimshins](https://github.com/mimshins)! - New: `isolation: continue`. A Claude node with no owner works in the worktree
  its input came from (found as for a readonly node, through control nodes and
  gates), writes there, and has its work committed on that worktree's branch; with
  no one worktree upstream it gets its own. A `continue` node can neither own
  nodes nor have a parent (`tree.continue`). Workflows drafted with
  `ork migrate --from-agents` now chain their agents in one worktree, so a later
  agent sees an earlier one's edits.

- [`5c67061`](https://github.com/mimshins/ork/commit/5c67061095af822059c249e9d2d26866dd213f6d) Thanks [@mimshins](https://github.com/mimshins)! - New: `ork link`. Make `.ork/agents` and `.ork/skills` the one place your agents
  and skills live, and point `.claude/agents`, `.opencode/skills` and the other
  tools' folders at them. It links the tools your project already uses (or the
  ones you name), never replaces a real folder or a link you made, and `--check`
  shows each folder's state. `ork init` links the same way (`--no-link` to skip),
  and `ork doctor` reports missing or broken links.

- [`7715239`](https://github.com/mimshins/ork/commit/771523930b1027a1eb4737045627832361c46b62) Thanks [@mimshins](https://github.com/mimshins)! - Nodes in a run can now message each other. `send_message` reaches a node's
  owner, the nodes it owns and the nodes it shares a `messages` channel with; the
  recipient gets a one-line notice at its next step, even mid-task, and reads the
  message with `read_inbox`. When a loop runs out of rounds while the leader that
  owns it is still working, Ork asks that leader (it replies with `answer`)
  instead of you; if its session ends first, the question comes to you as before.
  `ork logs` shows messages and these questions.

- [`06a6370`](https://github.com/mimshins/ork/commit/06a6370523684bf8db9771505ccb5faabd032a26) Thanks [@mimshins](https://github.com/mimshins)! - Messages are no longer lost: `ork resume` rebuilds each node's unread messages
  and your queued `ork chat` messages from the run's events, and a node whose
  session ends with an unread message (one that came in as it wrote its report)
  gets one more turn to read it and report again.

- [`d178455`](https://github.com/mimshins/ork/commit/d1784559773d1fc383803f7d4aae3ff6ff11ca9b) Thanks [@mimshins](https://github.com/mimshins)! - Claude nodes and `defaults` take an `effort` (`low`, `medium`, `high`, `xhigh`,
  `max`) next to `model`, so each node can think as hard as its task needs: for
  example opus at `high` for the planner and sonnet at `low` for reviewers. A
  node's own value wins, then `defaults`, then Claude Code's default for the
  model. Both drivers pass it on (`effort` for the Agent SDK, `--effort` for the
  CLI).

- [`be69fb8`](https://github.com/mimshins/ork/commit/be69fb85cbbe12735adc293f54b95c855e10a7ca) Thanks [@mimshins](https://github.com/mimshins)! - New: `ork migrate` moves an attached project into its repository's `.ork/`, with
  its runs, and records it as in-repo. `--agents` also moves the agents and skills
  your tools' folders hold (such as `.ai/agents`) into `.ork/` and points those
  folders at it. It shows the plan first, moves nothing on a clash or while a run
  is live, asks before applying (`--yes`, `--dry-run`), and commits nothing.
  `ork migrate --from-agents a,b --reviewer r` drafts a workflow from your agents:
  each in its worktree, a gate before the reviewer, a review loop, then a gated
  commit on a branch you name, with `git.commit: never`. A readonly node now
  follows its input through human gates too.

- [`57c8faf`](https://github.com/mimshins/ork/commit/57c8faffa5ffc898bcf94220797365c4bb1b5dd3) Thanks [@mimshins](https://github.com/mimshins)! - Built-in practices, on by default for every Claude node: **caveman** (a terse
  voice in chat, reports and messages; adapted from Caveman v4.0.1) and
  **ponytail** (the smallest complete change; adapted from Ponytail v5.3.2). Turn
  them off or set Ponytail's level with `practices:` on `defaults` or on a node;
  the setting cascades down the ownership tree, and a project skill of the same
  name takes precedence. The CLI now ships `THIRD_PARTY_NOTICES.md`.

- [`00a2597`](https://github.com/mimshins/ork/commit/00a2597d08753b7f895f77c19f0cc83499260c42) Thanks [@mimshins](https://github.com/mimshins)! - New: project rules. `.ork/project.yaml` says what Ork may do on its own in your
  project, and a workflow's `rules:` override it. `git.commit: never` runs no
  commit at all: worktrees are detached, work stays uncommitted, and a passing
  child's changes are applied to its owner's worktree (`merge: patch`).
  `merge: never` keeps every child's worktree. `git.base`, `git.branch` and
  `git.worktrees` take templates such as `{inputs.type}/{inputs.slug}`. The file
  also sets `permissions` for every Claude node, `defaults`, and `context` files.
  Ork still never pushes, never takes over a branch it did not create, and
  `ork worktrees` now lists what runs recorded creating, whatever it is called.
  
  New: `session: resume | fresh` on leaders, workers and agents, so a reviewer can
  keep its session across a loop's rounds.

- [`41e2167`](https://github.com/mimshins/ork/commit/41e21671f270eb793fcf4601c3f71e6e985074d3) Thanks [@mimshins](https://github.com/mimshins)! - New: `ork register` attaches a project from outside its repository. Its
  workflows, `project.yaml`, runs, lessons and agents live in
  `~/.ork/projects/<id>/`, and Ork writes nothing into the repository; inside the
  clone, `ork run <name>` finds them. An attached workflow reads the repository as
  if it were in `.ork/workflows/`, so it can move in later unchanged.
  `ork projects` lists registered projects (`forget` drops one, keeping its
  files), and `ork init` now records the in-repo project.

- [`73cc4d2`](https://github.com/mimshins/ork/commit/73cc4d28ce82c29ab396798e7b20bd4961ff5e15) Thanks [@mimshins](https://github.com/mimshins)! - `ork resume` now continues the Claude session of a node that was cut off
  mid-session (the run was stopped, crashed or ran out of budget), instead of
  starting it over; a node that failed in a failed run still starts fresh.

- [`bf1ab4f`](https://github.com/mimshins/ork/commit/bf1ab4fe9a3f923bfade62bd14039abb65e2d563) Thanks [@mimshins](https://github.com/mimshins)! - New: `ork resume <run>` continues a run that was stopped, failed, ran out of
  budget or crashed, under the same id. Nodes that finished keep their results and
  do not run again; the node that failed or was cut off runs again, with
  everything it feeds. The run keeps its inputs and flags (`--input`, `--driver`
  and `--in-place` change them), adopts the worktrees it left, and reuses your
  answers to its loop questions. Runs now record their inputs and flags so they
  can be resumed.

- [`a4fb707`](https://github.com/mimshins/ork/commit/a4fb707f7209905a2bd8f5bfd271b473065dd5aa) Thanks [@mimshins](https://github.com/mimshins)! - Add `ork run <workflow> --node <id>`: run one Claude node through the Agent SDK
  or your own `claude` CLI, with `--input`, `--driver`, `--in-place` and `--json`.
  It streams the transcript, prints the node's report and usage, and asks you on
  the terminal when the node has a question or wants a tool its rules leave open.

- [`c5dcaa4`](https://github.com/mimshins/ork/commit/c5dcaa4df86b90be13d0bd3ce6f94adb0a417145) Thanks [@mimshins](https://github.com/mimshins)! - `ork run <workflow>` now runs the whole workflow: flow edges and `when:`
  conditions, `control.split`, `control.router` and `control.join`, bounded loops
  that ask you when they run out of rounds, `tool.gh` / `tool.aws` / `tool.shell`
  nodes (no shell; checked against their `allow` list), `human.gate` with
  timeouts, and the run's budget and concurrency limits. The transcript prefixes
  each line with its node, and the run ends with a summary.

- [`0dc3c5c`](https://github.com/mimshins/ork/commit/0dc3c5c8cb39c14789cc91c28b5411e9bfd3c9d0) Thanks [@mimshins](https://github.com/mimshins)! - `claude.subagent` nodes now run: each is passed to its parent's session as a
  Claude Code subagent (the SDK's `agents`, the CLI's `--agents`), with its role,
  instructions and prompt as its system prompt, its description saying when to use
  it, and its model, turns and tool limits carried over.

- [`aff72f8`](https://github.com/mimshins/ork/commit/aff72f8c06c3ce8f7f9167b6999acdb7c3da2f85) Thanks [@mimshins](https://github.com/mimshins)! - New: `tool.git` nodes run your own `git`, so a commit can be an explicit step
  after your gates. Without `allow`, a `tool.git` node may run `add` and `commit`;
  `push` and anything else need the node's own `allow`. Its output has `staged`
  (the `git diff --cached --stat` summary), `diff` (the staged patch) and `head`,
  so a gate after an `add` step shows exactly what will be committed.
  `ork worktrees clean` keeps a detached worktree holding a commit no branch has
  unless `--force`, and `ork doctor` says whether your git identity is set.

- [`e748034`](https://github.com/mimshins/ork/commit/e748034dfcfcb08ceeed1df9b6deff6ae172f4f7) Thanks [@mimshins](https://github.com/mimshins)! - Each writing node now runs in its own git worktree, beside the clone in
  `../<clone>-worktrees/` on an `ork/<run>/<node>` branch, with your
  `CLAUDE.local.md`, `.claude/settings.local.json` and `.worktreeinclude` files
  copied in. Reviewers work in their owner's worktree, a passing child is merged
  into its owner's branch, and the run keeps its result's worktree for you. A run
  refuses to start while instructions or skills have uncommitted changes
  (`--allow-dirty` to override). New: `ork worktrees` lists Ork's worktrees and
  branches, and `ork worktrees clean` removes them safely. `ork init` no longer
  adds `.ork/worktrees/` to `.gitignore`.

### Patch Changes

- [`95169dc`](https://github.com/mimshins/ork/commit/95169dcf28d819acaebfb0219ccdb29955695a65) Thanks [@mimshins](https://github.com/mimshins)! - `ork --version` reports the published version, bound from `package.json` at
  release and build time; feedback records carry the same version.

- [`79147f2`](https://github.com/mimshins/ork/commit/79147f209d4ef566684cf2528ba777434ddbec32) Thanks [@mimshins](https://github.com/mimshins)! - `ork worktrees` now shows the branch a workflow made in a worktree Ork created
  detached (`commit: never`, then `tool.git` `switch -c`), with its unmerged
  commits, instead of "detached, nothing committed"; `clean` never deletes that
  branch. A workflow drafted by `ork migrate --from-agents` takes a `message`
  input for its commit instead of using the task.
