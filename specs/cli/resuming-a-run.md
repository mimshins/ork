# Resuming a run

_Part of [The ork CLI](../cli.md)._

Status: **Built.**

`ork resume [<run>]` ([control.ts](../../packages/cli/src/commands/control.ts),
[tests](../../packages/cli/test/resume.test.ts)) continues a run that is not
running and did not succeed (stopped, failed, out of budget, or crashed), under
the same id and in its own project, from wherever it is called:

- Nodes that finished keep their results; the rest run again, with what they
  feed ([scheduler](../scheduler/resuming-and-events.md#resuming-a-run)). The
  transcript starts with `▸ resumed: … keep their results`, and the summary
  counts those as `kept`, apart from what ran again (`1 ran, 1 kept`).
- A `workflow.call` takes back the runs it started rather than starting them
  again ([calling workflows](../scheduler/calls.md)).
- It starts with the run's inputs and flags; `--input`, `--driver` and
  `--in-place` change them. `--machine-claude` is kept as the run recorded it,
  with no flag to change it. `--yolo` is not kept: a resume is yolo only with
  `--yolo` again, agreed to as `ork run` asks. A recorded `--allow-unproven` is
  kept, with its warning again; a resume has no flag to add one. The project
  checks of `ork run` apply (`--allow-dirty`).
- A running run, a succeeded one, and a run of one node (`ork run --node`) are
  refused with the reason.
- `--detach` resumes it in the background, as `ork run --detach` does
  ([detach.ts](../../packages/core/src/remote/detach.ts)): it returns once the
  background process has the run, its output goes to the run's `output.log`, and
  its questions wait for `ork decide`.
