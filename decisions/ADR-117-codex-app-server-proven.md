# ADR-117 — `codex-app-server` is proven on one short gate run

- **Status:** Accepted
- **Date:** 2026-12-01
- **Topic:** runtime, drivers
- **RFC:** waived — the maintainer decided this directly on 2026-12-01, after
  the gate run below, and chose to flip it on that evidence
- **Amends:** [ADR-115](./ADR-115-codex-app-server-driver.md)

## Context

[ADR-115](./ADR-115-codex-app-server-driver.md) shipped the driver with
`proven: false`, so `ork validate` and `ork run` refused it and `ork doctor`
showed it `skip`, until a capped gate run on a real session. That run was made
on 2026-12-01 (`ork run --allow-unproven codex-app-server`, `ORK_FRAME_LOG`,
codex-cli 0.169.0, a ChatGPT account, three one-node runs, under a cent of
tokens). It saw the handshake, `thread/start`, `turn/start`, command and
MCP-call items, two commands in one message run together, the hook before an
approval and then `item/commandExecution/requestApproval` answered `accept` (the
file was written), and the `report` tool. The codec needed no fix. It did not
see a refused call, a pause, a steer, an interrupt, a resume, a sub-agent, a
budget stop or a file-change approval; one brief that said only "report pass"
made the model print the report as text, so the node failed with "ended without
handing in a report" (L578).

## Decision

The `codex-app-server` descriptor is `proven: true`. The doctor shows it like
any proven driver (`ok` when `codex` is signed in), a run may take it by name,
and `--allow-unproven` for it only notes that it changes nothing. Registry order
is unchanged, so it is still never preferred over the others. The
`--allow-unproven` machinery stays for the next driver; no shipped driver uses
it now.

The flag is hard to reverse as a promise: a node on this driver now passes
`ork validate` and runs. The unmeasured list stays in
[the limits](../specs/gaps/codex-app-server-limits.md) (L548 to L559, L578), not
hidden by the flip.

## Options considered

- **Keep it unproven until every unmeasured item is seen.** Safest, but each
  item needs its own run, and nothing was seen to be wrong. Rejected by the
  maintainer.
- **Flip now (chosen).** One run covered the paths a node takes every day:
  commands, approvals, the hook, the report.
- **Flip with a warning in the doctor.** Rejected: it would be a third state
  beside proven and unproven, and `ork doctor` already has `warn` for a missing
  login.

## Consequences

- The CLI tests that needed a real unproven driver (`--allow-unproven` through
  the `ork` binary: refusal and warning) are gone; the refusal and the warning
  are still tested on stand-in drivers, and the flag's note for a proven driver
  on the real one.
- A model that ends a turn with the report as plain text instead of calling
  `report` fails the node; Ork's own workflows tell it to call the tool, a
  hand-written brief may not.
- The protocol is experimental in OpenAI's own words, so a later codex can
  change a shape; the minimum version stays 0.169.0 until another is measured.
