# A session, its flags and Ork's endpoint

_Part of [The `codex` driver](./codex.md)._

## A session

One `codex exec --json` process per leg, in the node's worktree: the session
runner sets the spawn's folder and `PWD`, and Codex works in its own folder. The
brief is the message argument (with a leading space when it starts with `-`).
Codex takes nothing mid-turn here (the unproven
[`codex-app-server`](./codex-app-server.md) does), so a message sent during a
leg waits for its end: the next leg is `exec resume <id> <message>`. A fork is
`exec fork <id> <message>`, and the new `thread.started` line gives its id. A
node outside a git repository is refused by Codex itself: Ork never passes
`--skip-git-repo-check`. That refusal, and Ork's own over a user or system hooks
file ([fail closed](./codex-rules.md#fail-closed)), end the node as
`invalid_node` (its setup), not as an Ork crash.

## The flags of a leg

`codexArgs` gives, in order:

```text
codex exec [resume <id> | fork <id>] --json --ignore-user-config --ignore-rules
  --dangerously-bypass-hook-trust --disable plugins --disable apps
  --disable remote_plugin -c sandbox_mode="…" [-m <model>]
  [-c model_reasoning_effort="…"] [-c developer_instructions="…"] <message>
```

then the wiring's keys: `-c mcp_servers.ork.*` and `-c hooks.PreToolUse=[…]`.

- **`-m`** only when the node names a model, as written after the `codex.`
  prefix; otherwise Codex's own default for the account runs.
- **`model_reasoning_effort`** only when the node sets an effort. Ork's `max` is
  passed as `xhigh`, Codex's highest.
- **`developer_instructions`** (Ork's whole instruction text, about 15 to 20 KB;
  Linux allows 128 KB in one argument) on a session's **first leg only**: a
  resumed or forked leg keeps its session's, and the spike showed they do not
  take on a fork.
- **Every `-c` value is TOML**: strings are JSON-escaped (a valid TOML basic
  string), arrays and inline tables are written out
  ([`tomlValue`](../../packages/runtime/src/adapters/codex-hook.ts)).
- **Never present:** `-p`, `--ephemeral`, `--trust`, `--approve-for-me`,
  `--skip-git-repo-check`, a profile, `danger-full-access` or
  `--dangerously-bypass-approvals-and-sandbox`.
- **Resume and fork** pass the sandbox, MCP and hook keys again on every leg
  (the spike showed they hold); `--disable` and the trust bypass are accepted
  there, checked on 0.169.0.

## Ork's endpoint

`kind: "flag"` wiring: `-c mcp_servers.ork.url`, `.bearer_token_env_var`
(`ORK_CODEX_MCP_TOKEN`), `.tool_timeout_sec` (the same ten minutes as
`claude-code`), `.required=true` (a start fails when Ork's server is not ready)
and `.default_tools_approval_mode="approve"` (without it every Ork tool call is
refused as needing an approval `exec` never gives). **The token is in the leg's
environment only**, under that name: never on the command line, in a file or in
an event. Codex 0.169.0 hands its whole environment to a shell it starts (the
gate run read the token from one), so the leg also passes
`-c shell_environment_policy.exclude=["ORK_CODEX_MCP_TOKEN"]`, which keeps it
out (measured again: absent). Ork's tools reach the model as `mcp__ork__<tool>`.
Codex reads no project `.mcp.json` (measured: it listed no MCP servers), so a
node's own servers are not given to it (`mcpServers: false`; `ork validate`
refuses a node that names `mcp`); giving them would mean writing each as
`-c mcp_servers.<name>.*` keys.
