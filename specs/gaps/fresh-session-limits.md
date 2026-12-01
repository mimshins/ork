# Limits found building a fresh session for a builder's next task

_Part of [Known gaps and limits](../gaps.md)._

Status: **Open**: to decide at the next review, as the register's other entries.

Found building [fresh sessions](../scheduler/fresh-sessions.md)
([ADR-103](../../decisions/ADR-103-fresh-session-for-the-next-task.md)), which
starts a delegated worker's next task in a new session once the old one's
context is over `sessions.freshOver`. What was left simpler, or could not be
checked:

- **L455 · The rule never fires on `codex`.** The only usage `codex exec --json`
  gives is on `turn.completed`, and it is a sum: the thread's running total over
  all its requests. Measured on `codex-cli` 0.169.0 (2026-11-30): after a leg of
  6 requests it reported 144,090 input tokens, while the last request's were
  24,740
  ([measurement](../runtime/codex-measured.md#measured-what-turncompleted-holds)).
  The last request's prompt cannot be known from it, so the driver sets no
  `contextTokens` and a `codex` worker always resumes. Codex's per-request
  records are in its own session files, which Ork does not read: their format is
  undocumented and they hold whole conversations.
- **L456 · No handover note after `ork resume`.** A resumed run keeps no earlier
  tasks, so a delegated builder starts fresh there, as before, with no note. The
  note is built from what the scheduler kept in the process.
- **L457 · No per-node override.** The threshold is a project rule that a
  workflow's `rules:` overrides, so one role cannot differ from another inside a
  workflow. A `session` field beside the node's, in `defaults` too, would close
  it.
- **L458 · The owner cannot keep the session for a follow-up.** A fix to the
  builder's own last task arrives through `delegate` like a new task, so a
  builder over the threshold starts fresh for it, with the note's last summary
  and the checkout. A field on a `delegate` task that keeps the session would
  close it, at the price of a model deciding.
- **L459 · `ork chat` cannot reach the old session.** `ork chat <run> <node>`
  talks to the node's latest own session, which after a fresh start is the new
  one.
- **L461 · The quality effect is unmeasured, so the rule stays off.** The
  estimate that found the saving (about 7% of builder cost) could not see what a
  fresh builder loses of its earlier tasks. A same-task A/B of both settings was
  to decide the default
  ([ADR-103](../../decisions/ADR-103-fresh-session-for-the-next-task.md)). It
  was not run: on 2026-11-30 the maintainer closed the follow-up that asked for
  it, without running it. There is no measured result, so no benchmark of it is
  published, `never` stays the default, and this repository's project rules do
  not set the rule. Changing the default needs new work: the same tasks run with
  `never` and with `100000`, where a pair counts only if the `never` run records
  a would-fire and the other a fire
  ([fresh sessions in a benchmark](../../benchmarks/method.md#fresh-sessions)),
  judged by the bar in ADR-103's Consequences.
- **L462 · A sub-agent's requests do not reach the figure, as far as one run of
  each showed.** On 2026-12-01 a real `opencode run --format json` (v2.3.2) and
  a real `cmd -p --output-format json` (1.91.0) each started one sub-agent.
  Neither stream held the sub-agent's own requests: OpenCode's had the parent's
  three `step_finish` lines under one session id, Command Code's had the
  parent's two `model_request_end` frames and a `subagent_stop` with a token
  total. So neither needs a filter
  (`packages/runtime/test/fixtures/opencode-subagent.jsonl` is the OpenCode
  stream). For `claude-code`, `claude -p` showed the sub-agent's prompt line
  with a `parent_tool_use_id` and no assistant line of the sub-agent at all. One
  tiny sub-agent each; a longer one that calls tools, or a Claude Code build
  that streams a sub-agent's turns, was not tried.
- **L580 · The fresh-session A/B was stopped, and `never` stays the default.**
  On 2026-12-01 the `follow-ups` task (the base's own `build` workflow, one run
  per arm, a $50 cap) was started and stopped after one and a half runs. The
  `never` run took 111 minutes and $33.83 and ended `failed` at `publish`: its
  `decide` gate was answered "main" by a second `ork decide` session, and the
  clone had no remote. Its builders' contexts passed 100,000 tokens in 22
  sessions, so the rule had many would-fires. The `on` run fired at once (the
  engine, `starts a fresh session: context 173925 tokens over 100000`, the form
  [the guide](../../docs/guides/fresh-builder-sessions.md) shows) and was
  stopped at 38 minutes and $16.18, so the two arms were never compared at an
  end. The task is a 137-file change that costs about two hours however it is
  run, which is too long and too dear for a measure that needs several pairs.
  The runs' summaries are in `ork-benchmarks/fresh-followups-*`, not published.
  A smaller task that still has a builder take several tasks, or the A/B inside
  real builds, would measure it.
