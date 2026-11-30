# Output, loading and the doctor check

_Part of [The `codex` driver](./codex.md)._

## Output, usage and ends

[codex-events.ts](../../packages/runtime/src/adapters/codex-events.ts) reads one
JSON object a line: `thread.started` (the session id), `item.started` and
`item.completed` for `agent_message`, `command_execution`, `file_change` and
`mcp_tool_call`, then `turn.completed` with `usage`, or `turn.failed`. The trust
bypass's warning ("`--dangerously-bypass-hook-trust` is enabled. Enabled hooks
may run without review for this invocation.") comes twice a leg as an
`item.completed` whose item is of type `error` (measured), and the decoder drops
it. A top-level `error` line may carry a warning too, so it ends nothing alone,
even on exit 0: only a failed turn, or a non-zero exit whose first
provider-classified `error` sets the end; the bypass's words are kept out of the
end. There is no result line: the process's exit ends the leg.

The descriptors of `codex`, `open-code` and `command-code` live in
[cli-drivers.ts](../../packages/integrations/src/cli-drivers.ts), which the
integrations entry point re-exports whole (`export *`), so it publishes all
three descriptors, not only `codex`.

- **Usage is tokens only** (`price: false`, `costUsd` 0). `output_tokens` is
  output, `cached_input_tokens` cache read, `cache_write_input_tokens` cache
  write, and input is `input_tokens` minus the cached part (floored at 0;
  `input_tokens` includes it, measured); each `turn.completed` counts one
  `turns`. Usage comes once, at a turn's end, so `budgetTokens` stops a session
  between legs ([session ends](./session-ends.md#the-token-cap)); a node with
  only `budgetUsd` is warned. The context (`contextTokens`) stays unset
  ([L455](../gaps/fresh-session-limits.md)): the figures are a sum
  ([measured](./codex-measured.md#measured-what-turncompleted-holds)).
- **A leg's usage is its own share.** `turn.completed` holds the thread's
  running total, so a `codex exec` leg's usage is the latest figures less the
  total stored for the thread it resumes (a fork: its source thread; a new
  session: zero), read once, when the leg starts. The four raw counts are
  subtracted, then mapped as above. Several `turn.completed` lines in a leg are
  not added up; the token cap sees the leg's share too. Two legs' shares add as
  one session's.
- **The stored totals**
  ([codex-ledger.ts](../../packages/runtime/src/adapters/codex-ledger.ts)) are
  one file per thread, `~/.ork/codex/spent/<thread id>` (0600, in a 0700 folder,
  under the home folder of Ork's own process), with the four raw counts and
  nothing else. Each `turn.completed` sets it (never adds) under the leg's own
  thread id, so a fork's goes under its new id; a leg with none writes nothing.
  A missing or unreadable entry reads as zero, a negative or non-finite number
  as 0, and if any count is below the stored one the whole figure is new. An id
  that is not a safe file name reads and writes no file, and a failed write does
  not end the leg ([limits](../gaps/codex-limits.md), L574 to L576).
  `codex-app-server` does not use the files or this subtraction.
- **Ends.** `turn.failed` and `error` text go through the shared provider
  classifier: "The '<model>' model is not supported when using Codex with a
  ChatGPT account." ends `model_unavailable`. Exit 130 is `interrupted`; exit 0
  with no failure and no report is `no_report`.
- **No `hold`:** Codex's hook decides locally only, so `ork pause` and
  `ork stop` land at a leg's end and `heavy` slots are not taken for its shell
  calls.
- **The report** goes by Ork's `report` tool (`reportSchema: false`), checked
  against the node's schema as on the other drivers
  ([node report](./node-report.md)): the API refuses Ork's report schemas under
  `--output-schema` (measured).

## What a session loads

Ork gives `--ignore-user-config` and `--ignore-rules`, and turns off plugins,
apps and remote plugins (`--disable`); memories are off by default. Codex reads
`AGENTS.md`, `.agents/skills` and `.codex/agents` of the checkout. Its bundled
skills and your own (`~/.agents/skills`, `~/.codex/skills`) stay visible by name
and description, and a session is kept in `$CODEX_HOME/sessions`. A new session
with plugins off began at about 19,000 input tokens.

## The doctor check

`codex --version`: missing is `skip`, with a hint to install it; older than
`MIN_CODEX_VERSION` (0.169.0, the version proven) is `warn`. Else
`codex login status` runs, and only its **exit status** is read: 0 is `ok`
("logged in"), else `warn` with "sign in with `codex login`"; Ork never reads
`auth.json`. With more than one driver ready a run takes `claude-code` first
(`PREFERRED_DRIVER`), so a signed-in `codex` never displaces it.
`OPENAI_API_KEY` is not counted as a login: Codex reading it was never measured.
