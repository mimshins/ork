# Setup, upgrades and the browser view

_Part of [Troubleshooting](../troubleshooting.md)._

## Setup

**`! claude (claude-code driver)  …, not logged in`.** The claude-code driver
needs your `claude` logged in (`claude auth login`, which you run yourself), or
`ANTHROPIC_API_KEY`, or Bedrock, Vertex or Foundry set in your shell
([accounts](../accounts.md#the-claude-code-driver-driver-claude-code)).

**`` driver `sdk` was retired; use `claude-code` ``.** The ids `sdk` and `cli`
of earlier versions are gone. Change `driver:` in the workflow or
`.ork/project.yaml` to `claude-code`, or drop it so the run takes the one that's
ready; on the command line, use `--driver claude-code`. Runs recorded with the
old ids still resume.

**`node … sets maxTurns, but driver … has no turn limit`** (or MCP servers in
`mcp`, or delegates to the nodes it owns). The node asks for something its
driver does not do. Remove the setting, name a driver that has it, or run
`ork validate --driver claude-code` to see each node against that driver
([models and budgets](../models-and-budgets/driver-and-usage.md#the-driver)).

**`driver command-code runs one session per checkout, but … could run at once`**
(a warning from `ork validate`). Command Code holds one session per checkout at
a time, so two nodes in the same checkout, such as `shared` siblings, wait for
each other. Give those nodes `isolation: worktree`, or run them on another
driver.

**`node … runs on driver command-code, which runs one session per checkout, but … one owns another`**
(an error from `ork validate` and `ork run`). A leader and a worker it owns
share a checkout: the leader holds it while it waits on the worker, and the
worker waits for it, so neither would finish. Give the worker
`isolation: worktree`, or run one of them on another driver.

**`node … runs on driver …, which is not yet proven on a real session`.** A
driver is refused until a real session has proven it, and `ork doctor` shows it
as `skip` even when installed. `claude-code`, `open-code`, `command-code`,
`codex` and `omp` are proven; `codex-app-server` is built and not yet proven, so
name another driver, or no driver
([Codex app-server](../drivers/codex-app-server.md)). The one exception is a
[gate run](../drivers/gate-run.md#allowing-an-unproven-driver), which allows the
driver for that run with `--allow-unproven`.

**`node … denies …, but driver codex has no read tool to gate`.** Codex can read
outside the worktree, so a deny on a `Read`, `Glob` or `Grep` path could not
hold, and the node is refused. Remove the deny, or run the node on another
driver ([Codex](../drivers/codex.md#what-holds-a-node-to-its-rules)).

**`… exists: Ork runs its own Codex hook …`.** A hooks file of yours
(`~/.codex/hooks.json`, `$CODEX_HOME/hooks.json` or `/etc/codex/hooks.json`)
would run untrusted beside Ork's, so a Codex node ends before it starts. Move
the file away ([Codex](../drivers/codex.md#if-a-node-stops-before-it-starts)).

**`Trusted extension failed to load …`, `Config overlay not found …`,
`No default model selected`, `omp refused the session's start`.** An `omp` node
ended before its first model request: Ork's guard or settings for the session
could not load, `omp` is not signed in (`omp login`), or `omp` rejected Ork's
host tools ([omp](../drivers/omp.md#if-a-node-stops-before-it-starts)).

**`No agent driver is ready here, and … name none.`** Neither your `claude`
login nor an API key or cloud provider is set up, and the nodes it names don't
pick a driver, so the run doesn't start. The message gives each driver's hint,
such as logging in with `claude` or setting `ANTHROPIC_API_KEY`, then
``See `ork doctor`.`` Do what one hint says, or run `ork doctor` for the same
([accounts](../accounts.md)).

**`--driver command-code: command-code isn't ready here (…).`** You named a
driver with `--driver`, and its tool isn't found or isn't signed in, so the run
doesn't start. The message gives the driver's hint, then ``See `ork doctor`.``
Install or sign in to that tool (an older `claude`, or one not signed in, also
refuses `--driver claude-code`), or leave `--driver` off to use the driver that
is ready ([drivers](../drivers.md)).

**`claude` is older than 2.1.281.** Update Claude Code. Older versions may not
read `AGENTS.md`, so a project with only `AGENTS.md` would run without its
instructions.

**`ork: command not found`.** Install it, then check that npm's global `bin`
folder is on your `PATH`; this prints the folder above it:

```sh
npm install --global @krapht/ork
npm prefix --global
```

Running from a clone instead? Check the alias from
[Installation](../../getting-started/installation.md#install-from-source), and
run `pnpm build` in the clone after pulling.

**Node version errors.** Ork needs Node 24.20 or later (`node --version`).

## Upgrading

**A line says a newer Ork is out.** Upgrade, or only look:

```sh
ork upgrade
ork upgrade --check
```

To stop the daily check, set `ORK_NO_UPDATE_CHECK=1`
([updating](../../getting-started/installation.md#updating)).

**`ork upgrade`, or Upgrade… in the browser, fails with a permissions error.** A
global install can need more rights than you have. Run the command it shows in a
terminal yourself, with your package manager's usual fix, such as a Node
installed through a version manager.

**Ork's skills for Claude Code are old.** `ork doctor` says so after an upgrade.
Write them again:

```sh
ork init --skills
```

## The browser view

**`ork ui` can't start because port 4417 is taken.** Start it on another port:

```sh
ork ui --port 4500
```

**The browser didn't open.** On a server, or without `open` or `xdg-open`,
`ork ui` prints a sign-in link instead. To only print it:

```sh
ork ui --no-open
```

**The page says "That sign-in link is not valid any more".** A sign-in link
works once and lapses after a minute, so a second use, a link opened late, or an
old `?token=` link from an earlier Ork is refused. Run `ork ui` again: it opens
a new one, or prints it with `--no-open`. A browser that was signed in before
you upgraded Ork shows the same once.

**`The running UI is from an older Ork; stop it and run ork ui`.** The `ork ui`
that is running was started by a version without one-time links. Press Ctrl-C in
its terminal (your runs keep going), then run `ork ui`.

**`The UI recorded as running does not answer on its port`.** Its process is
still there, but nothing serves the port (it hangs, or another program took the
process id). Stop that process (`ork ui` names it on the line above), then run
`ork ui` again. Both messages end `ork ui` with exit 1.

**The page says it's from an older Ork.** `ork ui` was restarted on a new
version while the tab was open. Choose **Reload**.
