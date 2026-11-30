# Measured and not measured

_Part of [The `codex` driver](./codex.md)._

## Measured on the gate run

On 2026-11-18, `codex-cli` 0.169.0 with a ChatGPT account, the default model at
effort `low`, under token caps (Codex reports no dollars):

- **Ork's tools reach the model**: `extract`, `report`, `wait_for_messages` and
  `read_inbox` all worked, also when Codex called them from its own JavaScript
  `exec` cell ("code mode": `tools.exec_command(…)`, `tools.mcp__ork__…`). One
  session used plain shell items, another code mode.
- **The hook refuses**: a `touch made.txt` the node did not allow was blocked
  ("Command blocked by PreToolUse hook: Ork: Bash is not allowed for this node.
  Do not retry it. Command: touch made.txt"), a piped `printenv … | wc -c | awk`
  line was refused command by command, and Codex's own `clock.sleep` was refused
  as a tool Ork does not know.
- **The token** was in the agent's shell before
  `shell_environment_policy.exclude`; with it, absent.
- **A resumed leg** (a message sent with `ork chat -m` mid-leg, delivered at its
  end by `exec resume`) kept Ork's tools and the hook: it ran `extract`, and the
  canary did not trip.
- **`input_tokens` includes the cached part**: Codex's own record was input
  210,767, cached 178,816, and its total input plus output.
- **A `readonly` node got the read-only sandbox**: an allowed `touch ro.txt`
  failed with "Operation not permitted".
- **`--output-schema`** refused all 14 report schemas of this repository's
  workflows: "'schema.required' is required to include every key in properties"
  (the API's strict mode; Ork's reports have optional fields and an `artifacts`
  map). So `reportSchema` stays `false`.
- **Outside a git repository** Codex exits 1 with "Not inside a trusted
  directory and --skip-git-repo-check was not specified.", which ends the node
  `invalid_node`. Ork's projects are git repositories, so the flag stays off.
- **A project `.mcp.json`** is not read: Codex listed no MCP servers.
- **Found**: a message sent mid-leg is held for the next leg, so `read_inbox`
  and `wait_for_messages` say "no message" while one waits; a refused call shows
  in `ork logs` with an empty input; a call from code mode is logged as the
  inner tool (L451 to L453 in [the register](../gaps/codex-limits.md)).

## Measured: what `turn.completed` holds

On 2026-11-30, `codex-cli` 0.169.0, outside Ork, with a read-only sandbox at
effort `low` in a scratch repository: a new `exec --json` leg, an `exec resume`
of it, then an `exec fork` of the same thread. Each `turn.completed.usage`, in
tokens:

| Leg                   |   Input | Cached input | Cache write | Output |
| --------------------- | ------: | -----------: | ----------: | -----: |
| 1, new                | 144,090 |      132,352 |           0 |    216 |
| 2, resume             | 193,702 |      181,760 |           0 |    257 |
| 3, fork (after leg 2) | 243,540 |      220,160 |           0 |    298 |

Codex's own per-request records (`last`: one request; `total`: the thread's
running total), as input / cached input / output. No cache-write figure was
taken from them. `r` is the first thread, `f` the fork's own:

| Record | Leg |               `last` |                 `total` |
| ------ | --: | -------------------: | ----------------------: |
| r1     |   1 | 22,337 / 13,696 / 82 |    22,337 / 13,696 / 82 |
| r2     |   1 | 23,270 / 22,144 / 63 |   45,607 / 35,840 / 145 |
| r3     |   1 | 24,501 / 23,168 / 22 |   70,108 / 59,008 / 167 |
| r4     |   1 | 24,582 / 24,448 / 22 |   94,690 / 83,456 / 189 |
| r5     |   1 | 24,660 / 24,448 / 22 | 119,350 / 107,904 / 211 |
| r6     |   1 |  24,740 / 24,448 / 5 | 144,090 / 132,352 / 216 |
| r7     |   2 | 24,759 / 24,704 / 36 | 168,849 / 157,056 / 252 |
| r8     |   2 |  24,853 / 24,704 / 5 | 193,702 / 181,760 / 257 |
| f1     |   3 | 24,872 / 13,696 / 36 | 218,574 / 195,456 / 293 |
| f2     |   3 |  24,966 / 24,704 / 5 | 243,540 / 220,160 / 298 |

- **Is it the last request's usage, or a sum? A sum.** Leg 1's figures are the
  thread's total after its 6 requests (r6's `total`), not r6's own `last`;
  input, cached input and output agree. The last request's prompt cannot be
  known from them.
- **Does a resumed or forked leg include earlier legs? Yes, both.** Leg 2 is leg
  1's 144,090 input plus its own 49,612 (r7 and r8). Leg 3 is its source
  thread's 193,702, which the fork copied, plus its own 49,838 input (f1 and f2)
  and 41 output.

Cache write was 0 in all three legs, so how it totals was not seen; Ork treats
it as the other three. This holds for that version and account (L576 in
[the register](../gaps/codex-limits.md)).

## Not measured

Whether `codex-app-server`'s `tokenUsage.last` is one request's usage was not
measured ([L555](../gaps/codex-app-server-limits.md)). Each of the rest is in
[the register](../gaps/codex-limits.md): auth, rate-limit and credit error
shapes (only text matching is used), the paths `workspace-write` allows besides
the folder, whether a hook can write the calls file, Codex's own web search (no
key found to turn it off on 0.169.0), and holding a paused call from a hook. The
tests that pin the driver's behavior:
[codex.test.ts](../../packages/runtime/test/codex.test.ts),
[codex-ledger.test.ts](../../packages/runtime/test/codex-ledger.test.ts),
[context-tokens.test.ts](../../packages/runtime/test/context-tokens.test.ts),
[codex-hook.test.ts](../../packages/runtime/test/codex-hook.test.ts), and the
contract suite's entry for the fake `codex`
([entries.ts](../../packages/runtime/test/contract/entries.ts)): it reports
every cause of `TOOL_ENDS` but `turn_limit` (`cannot`: no key caps Codex's
turns) and keeps "not supported when using Codex" in the model-refused end's
detail (`modelError`).
