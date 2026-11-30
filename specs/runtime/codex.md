# The `codex` driver

_Part of [Runtime: the agent drivers](../runtime.md)._

Status: **Built and proven**: the `codex` descriptor (`proven: true`), the
adapter ([codex.ts](../../packages/runtime/src/adapters/codex.ts)), its decoder
([codex-events.ts](../../packages/runtime/src/adapters/codex-events.ts)), its
ledger of each thread's token totals
([codex-ledger.ts](../../packages/runtime/src/adapters/codex-ledger.ts)) and its
hook ([codex-hook.ts](../../packages/runtime/src/adapters/codex-hook.ts)) are
built, the contract suite passes on the fake `codex`, and the maintainer's
capped gate run on a real `codex` proved it (2026-11-18,
[below](./codex-measured.md#measured-on-the-gate-run)). The facts in this spec
were measured on `codex-cli` 0.169.0 signed in with a ChatGPT account, in
[RFC-024](../../rfcs/archived/RFC-024-codex-driver.md)'s spike, that gate run
and a [usage measurement](./codex-measured.md#measured-what-turncompleted-holds)
(2026-11-30). `ork doctor` shows the driver `ok` when `codex` is signed in, a
run may take it when no `claude-code` is ready, and `ork validate` and `ork run`
refuse only a node that needs what it can't do
([drivers](./which-driver.md#the-ready-driver)). What is still not measured is
[here](./codex-measured.md#not-measured) and in
[the register](../gaps/codex-limits.md).

Why: [ADR-102](../../decisions/ADR-102-codex-driver.md) (this driver),
[ADR-076](../../decisions/ADR-076-cli-drivers-only.md) (CLI drivers only),
[ADR-004](../../decisions/ADR-004-no-credentials.md) (no credentials),
[ADR-083](../../decisions/ADR-083-agent-node-types-and-driver-prefixed-models.md)
(`codex.<model>`).

## Contents

- [A session, its flags and Ork's endpoint](./codex-sessions.md)
  - [A session](./codex-sessions.md#a-session)
  - [The flags of a leg](./codex-sessions.md#the-flags-of-a-leg)
  - [Ork's endpoint](./codex-sessions.md#orks-endpoint)
- [What holds a node to its rules](./codex-rules.md)
  - [The hook](./codex-rules.md#the-hook)
  - [Fail closed](./codex-rules.md#fail-closed)
- [Output, loading and the doctor check](./codex-output.md)
  - [Output, usage and ends](./codex-output.md#output-usage-and-ends)
  - [What a session loads](./codex-output.md#what-a-session-loads)
  - [The doctor check](./codex-output.md#the-doctor-check)
- [Measured and not measured](./codex-measured.md)
  - [Measured on the gate run](./codex-measured.md#measured-on-the-gate-run)
  - [What `turn.completed` holds](./codex-measured.md#measured-what-turncompleted-holds)
  - [Not measured](./codex-measured.md#not-measured)
