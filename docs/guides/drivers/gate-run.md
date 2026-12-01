# Gate runs and driver debugging

_Part of [Drivers](../drivers.md)._

A **gate run** is the capped run on a real tool that proves a driver. Three
switches help with it. All are off unless you set them, and each one warns when
it is on. You don't need them for ordinary work.

## Contents

- [Allowing an unproven driver](#allowing-an-unproven-driver)
- [Logging the frames](#logging-the-frames)
- [Making omp ask](#making-omp-ask)

## Allowing an unproven driver

Ork refuses a driver that is not yet proven. Every driver Ork ships is proven
today (`codex-app-server` was the last, on 2026-12-01), so this is for a driver
added later; for a proven one the flag only notes that it changes nothing. To
use an unproven one for a single gate run:

```sh
ork validate review --allow-unproven <driver>
ork run review --driver <driver> --allow-unproven <driver>
```

**Ork has not proven that driver on a real session. Its tool rules, pauses,
budgets and output reading may not hold.** Use the flag only for a gate run, in
a project where that risk is acceptable. Ork prints this warning every time the
run starts or resumes, and the run's first line ends `· unproven: <driver>`. It
does not ask you to confirm.

- The flag lifts only the "not yet proven" refusal, for one driver. A tool that
  is missing, too old or signed out still stops `--driver`, and everything else
  `ork validate` refuses is still refused.
- A node that names no driver never gets the allowed one. Name it with
  `--driver`, `driver:` or a model prefix.
- It works with `--node` and `--detach` too. The run remembers it: `ork resume`
  and `ork continue` keep it, and the runs it calls get it, in other projects
  too. A new run never does. With `ork continue --detach`, the warning is only
  in the run's `output.log`.
- You can't add it to a run that started without it. Nothing in a project file
  or workflow can set it, and `ork ui`, `ork mcp`, triggers,
  `ork feedback apply` and `ork onboard` can't turn it on.
- An unknown name is an error that lists the drivers. For a proven driver, Ork
  says the flag changes nothing.

## Logging the frames

`omp` and `codex-app-server` talk to Ork in messages called **frames**. To keep
them for debugging, set `ORK_FRAME_LOG` to a folder **outside your project**:

```sh
ORK_FRAME_LOG="$HOME/ork-frames" ork run review --driver omp
```

> **A frame log holds the session's text: your prompts, the model's replies and
> tool output, which may include file contents and secrets.** Ork masks what it
> can, but that is not complete. Read a log before you share it. Ork never
> deletes logs, so remove them yourself.

- Each stretch of a node's session writes one file,
  `<driver>-<time>-<random>.jsonl`, readable only by you (mode `0600`). Ork
  creates a missing folder as private (`0700`) and leaves an existing folder's
  permissions as they are.
- Each line has the time, the direction (`to-tool` or `from-tool`) and the
  frame, or the text of a line that is not JSON.
- Ork masks secrets in known formats, the values of the run's masked variables
  and its own tool token. It misses a secret split across frames, an encoded one
  (base64, for example), and one in no known format and in no masked variable.
- Ork writes each frame again after reading it, so spacing changes and a very
  large integer (above 2^53) can lose precision. The tool's error output, lines
  over 1 MiB and `omp`'s guard calls are not logged.
- Only runs of a workflow or a node write logs, not `ork chat`, and only on
  these two drivers.
- Before any session starts, Ork refuses a relative path, a folder it can't
  create, and a folder inside the project or any of its git checkouts and
  worktrees. A run worktree in a custom place is only caught once it exists. If
  a write fails later, Ork warns once and the session goes on.
- Set it in the shell that starts Ork; a workflow can't set it. Detached runs,
  called runs and any `ork` a session starts inherit it, and so do runs that
  `ork ui`, triggers, `ork feedback apply` or `ork onboard` start if their
  process has it. The run does not remember it: `ork continue` from a shell
  without it writes no log. With `ork continue --detach`, the warning is only in
  the run's `output.log`.

## Making omp ask

On `omp`, Ork's settings allow or deny each tool, so a normal run never asks for
approval through `omp`. To test that path, name the tools:

```sh
ORK_OMP_ASK=bash,ork_feedback ork run review --driver omp
```

- Names are `omp`'s built-in tools (such as `bash`) and Ork's tools as
  `ork_<tool>`, separated by commas, and case matters. A name that is neither
  fails the node before `omp` starts.
- It only turns an allowed tool into one `omp` asks about. A denied tool stays
  denied.
- Ork's guard still checks the node's rules first. A call it allows is then
  answered by a rule, by `--yolo` or by you, so you are not always asked.
- The same inheritance as `ORK_FRAME_LOG` applies: it is not recorded with the
  run, and a workflow can't set it.
- It also affects `ork chat` on `omp`: while the variable is set in that shell,
  `omp` asks about the named tools there too, and `ork chat` prints no warning.
  A name that is neither kind fails the chat's session too. Unset the variable
  when the gate run is over.
- If one message makes several calls, the question can show another call's
  arguments, such as one the guard already refused
  ([L502](../../../specs/gaps/omp-limits.md)).

What is left open:
[the gate-run limits](../../../specs/gaps/gate-run-tools-limits.md).
