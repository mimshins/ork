# Rediscovery: the measurement behind proposed lessons

_Part of [Known gaps and limits](../gaps.md)._

The numbers behind "Proposed lessons" in [the register](../gaps.md#gaps).
Rediscovery is a lookup that an earlier run of the same role had already made.
On 2026-11-20 the maintainer decided to add no memory unit yet, and to measure
first. On 2026-12-01 the maintainer decided, on the numbers below, not to build
proposed lessons, and G50 was closed.

## Proposed lessons, and what exists today

The shape, not built: a node proposes a short project fact in its report, with
the files it rests on. The maintainer accepts it like a follow-up. It joins the
workflow's lessons, scoped to the role. It is dropped when those files change.

Today a lesson comes only from an accepted feedback item
([closing the loop](../feedback/closing-the-loop.md),
[lessons.ts](../../packages/core/src/feedback/lessons.ts),
[ADR-059](../../decisions/ADR-059-closing-the-feedback-loop.md)). It is scoped
to a workflow, with no role and no link to a file. All of a workflow's lessons
share a cap of 1,500 tokens.

## Verdict: don't build

The bar was fixed before measuring and has not changed: build at a replaceable
share of at least 10% overall, or of at least 20% in a role holding at least 10%
of measured cost. Under 50% transcript coverage the result is inconclusive. The
tool's verdict is `dont-build`, and it names no role.

- **Overall:** replaceable 0.5% (failed calls 0.3, CLI usage 0.1, locating
  searches 0.0), about $4.10 of $1,067.25. The upper bound is 1.5%, $15.56.
- **Roles holding at least 10% of cost:** `build.engine` (37.8% of cost) 0.0%
  replaceable, `build.implement` (22.0%) 0.4%, `build.review` (16.3%) 0.3%.
- **Highest replaceable shares:** `build.docs` 9.3%, `build.polish-review` 7.7%
  and `qa-pass.qa` 4.9%, in roles holding 1.2%, 0.1% and 2.8% of cost.

**Recommendation:** don't build proposed lessons. The maintainer keeps or closes
the gap at the next gaps review.

The replaceable share is a ceiling on savings, not a forecast:

- Not every repeat can be written as a short fact.
- A lesson costs tokens in every later session that loads it.
- A lesson dropped when its files change helps less on files that change often.
- A fact about a failed call or about CLI usage may rest on no repository file,
  so a later design has to say when such a lesson expires.
- `qa-pass.qa` gets most of its share from CLI usage. Its job is to exercise
  Ork's own CLI, so a lesson could not replace much of that.

## The run

- **Command:** `pnpm benchmark:rediscovery`, with no options, on 2026-11-30.
  [The method](../../benchmarks/method.md#rediscovery) defines every figure.
- **Window:** runs started from 2026-10-31 to 2026-11-30, both days included, in
  UTC.
- **Coverage:** 1,224 Claude Code sessions, 1,224 measured, none without a
  transcript.
- **How far back history reached:** the tool does not print it. The project's
  first stored run started on 2026-11-08, as the store and
  `ork usage --since all --by day` show. That is inside the window, and no
  session in the window lacked a transcript. Work from before that day is not
  history.
- **Spot-check:** sampled matches among failed calls, CLI usage, locating
  searches and reads were compared with `ork logs`. A matching call was in both
  runs, with the same error status. No session in the history had a compaction
  boundary, so that rule changed no figure and has not been exercised on real
  data. A check of the loader against `ork usage` found that sessions stored
  under Claude Code's retired driver ids were being dropped. That was fixed,
  with a test, before this run.

## Limits of the method

- **One project:** one repository and one maintainer, with most of the spend in
  `build`. History is short, so early sessions have little to repeat.
- **Errs low:** shifted lines, reworded searches, matches across different
  tools, drivers other than Claude Code, forks and subagent transcripts are
  missed. A role's first run stays in the cost with no repeats. A session id
  resumed in a later round spans both rounds, so its later end hides its earlier
  findings from a run that started in between.
- **Errs high:** a necessary second look, such as a repeated listing, counts as
  replaceable. So does routine use of one CLI subcommand with different
  arguments, including testing that CLI.
- **Heuristic shell parsing:** a line is mostly judged by its first real
  command. Heredoc text and quoted pipes can mislabel it, and
  `VAR=$(prog sub …)` reads as the program `sub`.
- **History** uses each transcript's first and last timestamps. Rounds inside
  one run and runs still going when a session started do not count.
- **Cost is approximate:** a token is taken as 4 characters. A repeated result
  is charged one cache write, then a read for each turn from the second after
  its call until a compaction. A turn whose every unit is wholly repeated adds
  its whole message. Models missing from the rate table get its default rates.
- **Dollars are estimates** at API prices, not money paid: each share applied to
  the cost recorded for Claude Code sessions. The total adds only roles with a
  measured session. Shares are more reliable than dollars.
- **Transcripts expire:** a later run can see less history. The coverage floor
  covers only the measured window.
- **Figures are rounded,** so the three categories may not add up to the
  replaceable share, and a share shown as 0.0 can still carry a few cents. The
  store was live, so another run gives slightly different figures.

## By workflow

`Share` is the part of the measured cost, `Cost` the recorded estimate. The
percentages after it are of the row's own measured cost. `Failed`, `CLI` and
`Locate` are points of the replaceable percentage.

| Workflow              | Share % |  Cost $ | Upper % | Upper $ | Repl. % | Repl. $ | Failed | CLI | Locate |
| --------------------- | ------: | ------: | ------: | ------: | ------: | ------: | -----: | --: | -----: |
| `audit`               |     1.0 |   10.43 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build`               |    84.8 |  925.22 |     1.5 |   14.15 |     0.4 |    3.67 |    0.4 | 0.0 |    0.0 |
| `feature`             |     4.6 |   50.02 |     0.1 |    0.05 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-onboard-propose` |     0.0 |    0.36 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-onboard-write`   |     0.0 |    0.19 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-security-audit`  |     1.6 |   17.88 |     1.1 |    0.20 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `plan`                |     3.0 |   32.97 |     1.7 |    0.56 |     0.2 |    0.06 |    0.2 | 0.0 |    0.0 |
| `qa-pass`             |     2.9 |    7.61 |     4.8 |    0.37 |     4.8 |    0.36 |    0.1 | 4.7 |    0.0 |
| `rfc`                 |     0.6 |    6.26 |     0.7 |    0.04 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `start`               |     1.5 |   16.30 |     1.2 |    0.19 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| **Total**             |   100.0 | 1067.25 |     1.5 |   15.56 |     0.5 |    4.10 |    0.3 | 0.1 |    0.0 |

## By role

| Role                          | Share % | Cost $ | Upper % | Upper $ | Repl. % | Repl. $ | Failed | CLI | Locate |
| ----------------------------- | ------: | -----: | ------: | ------: | ------: | ------: | -----: | --: | -----: |
| `audit.critic`                |     0.0 |   0.27 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `audit.hunt`                  |     0.5 |   5.51 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `audit.recon`                 |     0.1 |   1.40 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `audit.report`                |     0.0 |   0.16 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `audit.verify`                |     0.3 |   3.10 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.a11y`                  |     0.4 |   4.85 |     0.1 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.build`                 |     3.3 |  35.42 |     2.0 |    0.70 |     2.0 |    0.70 |    2.0 | 0.0 |    0.0 |
| `build.declare`               |     0.6 |   6.43 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.design`                |     0.9 |  10.19 |     0.2 |    0.02 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.docs`                  |     1.2 |  13.67 |     9.3 |    1.28 |     9.3 |    1.27 |    9.3 | 0.0 |    0.0 |
| `build.engine`                |    37.8 | 412.17 |     1.9 |    7.66 |     0.0 |    0.19 |    0.0 | 0.0 |    0.0 |
| `build.followups`             |     0.6 |   6.87 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.implement`             |    22.0 | 239.46 |     0.9 |    2.17 |     0.4 |    0.98 |    0.3 | 0.0 |    0.0 |
| `build.polish`                |     0.8 |   9.15 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.polish-review`         |     0.1 |   1.09 |     7.7 |    0.08 |     7.7 |    0.08 |    7.7 | 0.0 |    0.0 |
| `build.repair`                |     0.3 |   3.63 |     0.1 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.resolve`               |     0.4 |   4.39 |     0.9 |    0.04 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `build.review`                |    16.3 | 177.92 |     1.2 |    2.18 |     0.3 |    0.45 |    0.2 | 0.0 |    0.0 |
| `feature.a11y`                |     0.1 |   0.57 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.build`               |     0.2 |   2.13 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.design`              |     0.1 |   0.66 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.docs`                |     0.1 |   0.84 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.engine`              |     2.1 |  22.84 |     0.2 |    0.05 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.implement`           |     1.1 |  11.88 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.review`              |     0.6 |   7.06 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `feature.spec`                |     0.4 |   4.04 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-onboard-propose.propose` |     0.0 |   0.36 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-onboard-write.write`     |     0.0 |   0.19 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-security-audit.critic`   |     0.1 |   0.59 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-security-audit.hunt`     |     0.9 |   9.76 |     1.7 |    0.17 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-security-audit.recon`    |     0.2 |   2.17 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-security-audit.report`   |     0.0 |   0.34 |     0.0 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `ork-security-audit.verify`   |     0.5 |   5.02 |     0.7 |    0.03 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `plan.spec`                   |     3.0 |  32.97 |     1.7 |    0.56 |     0.2 |    0.06 |    0.2 | 0.0 |    0.0 |
| `qa-pass.qa`                  |     2.8 |   7.53 |     4.9 |    0.37 |     4.9 |    0.37 |    0.1 | 4.8 |    0.0 |
| `qa-pass.split`               |     0.1 |   0.07 |     0.8 |    0.00 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `rfc.draft`                   |     0.6 |   6.26 |     0.7 |    0.04 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
| `start.frame`                 |     1.5 |  16.30 |     1.2 |    0.19 |     0.0 |    0.00 |    0.0 | 0.0 |    0.0 |
