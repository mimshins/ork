# Limits found building the gate-run tools

_Part of [Known gaps and limits](../gaps.md)._

Status: **Open**: to decide at the next review, as the register's other entries.

Found building the three switches a driver's gate run needs: `--allow-unproven`
([which driver](../runtime/which-driver.md)), `ORK_FRAME_LOG`
([the frame log](../runtime/duplex-client.md#the-frame-log)) and `ORK_OMP_ASK`
([omp wiring](../runtime/omp-wiring.md)). What is simpler for now:

- **L567 · The frame log's masking is best effort.** It masks known secret
  formats, the values of the run's masked env variables (their JSON-escaped
  forms too) and Ork's endpoint token, line by line. It does not catch a secret
  split across frames (such as streamed chunks), one that is encoded (base64,
  for example), or one in no known format and in no masked variable. A log holds
  prompts, replies and tool output, so nobody should share one unread. Masking
  across frames would need the codec to reassemble text first.
- **L568 · A logged frame is not byte for byte what was sent.** A line that is
  JSON is parsed and written again, so an integer above 2^53 loses precision and
  spacing is normalized. Lines are written synchronously, on the process that
  drives the session. Ork never deletes a log, and nothing limits its size.
- **L569 · The frame log is partial.** It does not hold the tool's stderr, a
  line over 1 MiB or `omp`'s guard calls. CLI-per-turn drivers and `ork chat`
  sessions write none: only a node run has the scrubber that masks it.
- **L570 · Only `ork run` and `ork validate` take `--allow-unproven`.**
  `ork ui`, `ork mcp`, triggers, `ork feedback apply` and `ork onboard` cannot
  turn it on. `ork resume` and `ork continue` keep a recorded allowance but
  cannot add one to a run that started without it. The flag names one driver.
  For `ork continue --detach` the warning appears only in the background
  process's log.
- **L571 · The log folder's check has two edges.** A run worktree in a custom
  place is caught only once it exists, since the check reads the checkouts git
  lists and each `<checkout>-worktrees` folder. A folder that passes is created
  even when a later start check stops the run.
- **L572 · The debug variables are not recorded with the run.** A detached run
  copies Ork's environment, but a later `ork continue` from a shell without
  `ORK_FRAME_LOG` or `ORK_OMP_ASK` drops them, and `ork continue --detach`
  prints their warnings only in the background process's log. A session's shell
  and tool programs keep them, so a nested `ork` and its called runs inherit
  them. Runs started by `ork ui`, triggers, `ork feedback apply` and
  `ork onboard` write logs when their process has `ORK_FRAME_LOG`. A workflow's
  program `env` cannot set either one (Ork reserves `ORK_*`), and agent nodes
  have no `env` field.
