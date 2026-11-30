# What holds a node to its rules

_Part of [The `codex` driver](./codex.md)._

Two walls, and the node is deny by default
([ADR-094](../../decisions/ADR-094-yolo-runs.md) for `--yolo`):

- **The sandbox** (`-c sandbox_mode`, `codexSandbox`) is the outer wall:
  `read-only` in `plan` mode; for a node whose `deny` has a bare `Edit` and a
  bare `Write` (no path in parentheses, case and spaces aside), as a `readonly`
  node's isolation denies them, whatever its `allow`, `acceptEdits` or `--yolo`
  say (a readonly node's `git status` allows are shell rules); for a node whose
  `tools.only` names no `Bash`, `Edit` or `Write` (that holds under `--yolo` and
  `acceptEdits` too: `only` caps what a node can do); and for a node whose
  `allow` has none of them (and no `--yolo`); else `workspace-write`. A
  path-scoped deny (`Edit(docs/**)`) or one of the two alone changes nothing.
  The cost: a node denied writing can't run a command that writes a file
  anywhere the sandbox guards (a test cache, temporary output), so a readonly
  reviewer that runs the tests on `codex` sees them fail where they write.
  `--yolo` gets `workspace-write`, never wider. Network stays off
  (`sandbox_workspace_write.network_access` is not set), so an `allow` naming
  `WebFetch` allows nothing. Codex asks for no approval in `exec`; its hook
  input reports `permission_mode: "bypassPermissions"`, so the sandbox and the
  hook are the only fences.
- **The hook** is the node's rules: a `PreToolUse` command hook with matcher
  `.*`, given inline by `-c hooks.PreToolUse=[…]`. `exec` runs a hook Ork wrote
  only with `--dangerously-bypass-hook-trust`, which is per invocation and saves
  no trust.

## The hook

Ork writes, per session, a private folder outside the checkout (mode 0700, files
0600, [secret-file.ts](../../packages/runtime/src/secret-file.ts)) holding
`hook.mjs`, `rules.mjs` (the node's rules as a constant, with the matcher shared
with `command-code`'s mod,
[tool-rules-source.ts](../../packages/runtime/src/tools/tool-rules-source.ts))
and `calls.jsonl`. The command is `"<node>" "<hook.mjs>"`. The folder goes when
the session's MCP wiring is released, after a failure too. The script reads
`{tool_name, tool_input}` on stdin and, to refuse, prints
`{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"…"}}`;
the model reads the reason. Printing nothing allows.

- **Tool names are Claude Code's**, the words a node's rules use: `Bash` is
  `Bash`, `apply_patch` is `Edit`, an MCP call is `mcp__<server>__<tool>`.
  `mcp__ork__*` always goes through. **Any other name is denied, `--yolo`
  included**, as Ork cannot say what it does.
- **`deny` and `only` are honoured**; `--yolo` allows what they don't refuse. A
  shell line is checked command by command, and a shipped read needs no rule, as
  on `command-code` ([its page](../architecture/command-code.md)). `Edit` and
  `Write` rules cover a patch; a `Read`, `Glob`, `Grep` or `WebFetch` allow has
  no Codex action and allows nothing.
- **`reading`** refuses a shell read, and a text read when it is `extract-only`,
  with the `extract` call to make ([extract](./extract-tool.md)); Codex has no
  read tool to gate. The sandbox may read outside the worktree, so a `deny` on a
  `Read`, `Glob` or `Grep` path can't hold: `ork validate` and `ork run` refuse
  such a node for this driver (capability `readDenies: false`).
- **An error in the hook refuses the call**, its own loading included.
- **A refusal leaves no item** in Codex's output (only its stderr logs it), so
  Ork shows it from the hook's own record: every call, allowed or refused, is a
  line in `calls.jsonl`, and the leg's decoder (`guarded`,
  [codex.ts](../../packages/runtime/src/adapters/codex.ts)) reads the refused
  ones (`HookFile.refusals()`) at the next output line or the leg's exit and
  emits each as a `tool.called` (the tool's name in Claude Code's words, no
  input) and a `tool.result` with `isError`, `fault: "refused"` (no new event).

## Fail closed

- **Before any model call.** The session's wiring refuses, and the node ends
  with a driver error that names the file, when `$CODEX_HOME/hooks.json`
  (default `~/.codex/hooks.json`) or `/etc/codex/hooks.json` exists: the trust
  bypass would run those hooks untrusted beside Ork's. Ork checks that the file
  exists and never reads it. A checkout's own `.codex/hooks.json` stays off, as
  an untrusted project's configuration (the spike).
- **The canary.** A leg's decoder counts the hook's calls. When a tool call
  (`command_execution`, `file_change` or `mcp_tool_call`) has finished and the
  hook was not called in that leg, the node ends `driver_crashed` ("Codex ran
  tool calls without Ork's hook … the node is stopped"). It is found after the
  fact, at the first finished tool item (`item.completed` of one of those
  three): those first calls ran inside the sandbox with no rules. The line that
  trips it carries `kill` (`Decoded.kill`,
  [adapter.ts](../../packages/runtime/src/adapter.ts)): the leg runner yields
  the end, then stops the process at once as `ork stop` does (SIGINT, then the
  leg's usual kill on its way out) and reads nothing after, so Codex runs no
  further unguarded and no tool event follows the end. The decoder also drops
  any line after the trip, and gives no second end at the exit. No event type is
  added: the end is the `session.finished` it always was.
