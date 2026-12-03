# Development workflow

## No AI or agent attribution — anywhere

Commits, pull requests, issues, review comments, code, comments in code, docs,
and changelogs carry **no attribution to an AI model or agent**. In particular:

- no `Co-Authored-By:` trailer naming Claude, another model, or any agent or bot
  (for example `Co-Authored-By: Claude … <noreply@anthropic.com>`);
- no "Generated with Claude Code" (or any other tool) line or badge in a pull
  request description, issue, or comment;
- no "written by AI" notes in code, docs, or commit messages.

This rule overrides any tool default that adds such lines. The author of a
commit is the human who made it.

**Why:** the maintainer wants the history and the project's public surface to
credit people only.

**Enforced by:** `.githooks/commit-msg`, which rejects a commit message with an
AI or agent attribution line. Do not bypass it with `--no-verify`.

## Quality gate

- `pnpm check` (format, lint, typecheck, tests, the docs check and the map
  check) passes before every push; the `pre-push` hook runs it.
- Commit messages: a short imperative subject line, a blank line, then what
  changed and why.

## Traps

- A test file is not always named after the module it covers: `readEnv`
  (`packages/core/src/project/environ.ts`) is tested in
  `packages/core/test/scrub.test.ts`. Before calling a function untested, search
  for its name across all of that package's test files.
- In tests, `Object.create(null)` is typed `any`, so using it directly can trip
  the `no-unsafe-assignment` and `no-unsafe-type-assertion` lint rules.
- Stored sessions and usage rows can carry the retired driver ids `cli` and
  `sdk`, read as `claude-code` and never rewritten
  ([ADR-076](../../decisions/ADR-076-cli-drivers-only.md)). A loader of the
  store that filters on `claude-code` alone drops them silently, even from its
  own coverage count, so coverage can show 100%. Check a loader's coverage
  against `ork usage`.
- In a shell tool result, the first line of an error can be `Exit code N`.
  Matching failures on that line makes unrelated failures of one program look
  the same, so skip it and Ork's marker lines.
- An ADR or gap id you take can also be taken upstream while an Ork run is in
  flight. Don't renumber by hand: `build` runs `tools/decisions/renumber.ts`
  before the rebase ([gaps register](../../specs/gaps.md)).
- A zod field that core types as optional (such as `description` against core's
  `Described`) uses `.exactOptional()`, not `.optional()`: `.optional()` does
  not compile under `exactOptionalPropertyTypes`. The JSON Schema still lists it
  as optional.
- The 300-line lint limit bites `packages/core/src/runtime/types.ts`,
  `packages/nodes/src/claude.ts` and `packages/ui/src/panels/logs-model.ts`: a
  change there goes into a new module (`description.ts`, `claude-plan.ts`,
  `session-line.ts`), not the file.
- citty turns an unknown flag into a boolean and pushes its value into `_`, so
  on a command with `refuseExtraArguments` but not `refuseUnknownFlags`,
  `--bogus value` fails as "Unexpected argument `value`." Test the unknown-flag
  path with `orkRaw`, not a plain call.
- citty keeps only the last value of a repeated flag, so repeated `--on` and
  `--covers` are read from the raw args (`packages/cli/src/commands/once.ts`).
- `oxfmt` exits 2 when every given file is ignored, unless
  `--no-error-on-unmatched-pattern` is passed (`tools/check/quick.ts`).
- `client.call` turns a rejected fetch into `{ok:false, error:"No answer: …"}`,
  the same path as an HTTP 500, so one failed-read test covers both.
- oxlint's `max-dependencies` of 10 is why `feedback.ts` wires the plugin as
  `{...cmd, plugins}` and `useDecisionsRead` holds the read-failure check; put
  new imports in a sibling module rather than raising the limit. The same cap
  (`import/max-dependencies`) is why the Builder's announce call lives in
  `builder/use-problem-voice.ts`, not `use-builder.ts`, which keeps
  `problem-voice.ts` pure.
- In a "silent on X" test, if what's already remembered holds the problem, the
  step cannot fail: use a different problem before the step under test.
- A test that picks a run with `store.runs()[0]` depends on store order; select
  the run by id.
- Tests of following several runs in store order (`followRuns`,
  `ork decide --follow`, `ork attach`, `ork logs -f --all`) put both runs'
  events in one read: polling the runs apart made the decision tests flaky
  (about 1 in 4), since the hold window releases the first poll's events alone.
  Each file keeps its own `at`-stamping store wrapper, because a shared fixture
  would pass the 10-import lint limit.
- `packages/cli/test/store-version.test.ts` checks that each caller passes its
  version to `openStore`; add a new such caller to its table. It needs no
  `openStore` mock or agent session, because a versioned open forgets the
  plan-limit warnings other versions recorded. It seeds one `plan_limits` row
  under the expected version and one under an older one, runs the caller to an
  early exit after the store opens, and reads the rows with `node:sqlite`
  (reading through `openStore` could change them). Only the expected row should
  remain: a dropped version keeps both, a wrong one neither. It unsets `RUN_ENV`
  and `SESSION_ENV`, which are set when the suite runs inside an Ork run, since
  `ork chat` then refuses before it opens the store.
- Onboard test traps: the 300 KB `E2BIG` case only reproduces on Linux; a pty
  from `script` has no size, so the card header is not drawn (wait for the
  hidden-cursor escape); the Ctrl-C pty fixture passes a no-op `interrupt`,
  since a self-`SIGINT` would kill the process before it reports.
- Onboard tests are slow under load because of spawning the CLI, not the
  assertions: even ~1.6 s tests crossed 7.5 s with 36 `yes` processes running.
  So all but the first test of each driver call the verbs in-process through
  `runVerb` in `fixtures/onboard.ts`, which mirrors `commands/onboard-verbs.ts`
  and differs only in the stand-in `readyOnly` checks for `finish`. A node's
  script is `sh -eu <file>`, and `verbOf` depends on that layout.
- `finish`'s scope check exempts an ignored worktree file when the project root
  has the same path with identical bytes (what `createWorktree` copies in). It
  cannot tell a copy from a writer's identical rewrite, which changes nothing.
  `readFileSync` follows links, so a link to the identical root file is exempt
  too; harmless.
- Path traps in tests and checks: on macOS a temp dir is `/var/...` but its real
  path is `/private/var/...`, so resolve both sides the same way before an
  `inside()` comparison. `git status --porcelain` paths are relative to the repo
  root, not the cwd.
- The stop-end fix lives in `executePlaced`, which holds the node's own signal.
  `stops.signalFor` registers a fresh AbortController per call, so calling it
  from `executeOne`'s catch would leave stale entries in the stop table.
- omp hold tests (`packages/runtime/test/omp-hold.test.ts`): the heavy test
  pauses the node from the `slot.taken` event callback (`portOf` `onTaken`).
  That works only while `slot.taken` is emitted before `heavy.before` returns
  "go"; reorder them and the test holds the heavy call itself and fails on
  `ran`. After a stop, `holdAtTool` answers "go" because the signal is aborted,
  so the `existsSync(STOPPED)` check in `omp-guard.ts` is the only guard against
  a held call running. `FAKE_OMP_IGNORE_SIGINT=1` keeps the fake alive past
  SIGINT to test it.
- In the guard's hold tests (`omp-guard.test.ts`), wait until the fake endpoint
  has seen the hold request (`endpoint.seen`, filled when the request body ends,
  before the reply), not for a fixed delay. On a slow machine a delay could
  write the stopped marker before the guard's first `STOPPED` check, so the test
  passed without reaching the second, and a "still pending" assertion could fail
  falsely. These waits were checked by shape only; the flake fix is not proven
  under load. Fixed waits asserting that something did not happen stay: nothing
  signals that case.
- In the fake omp (`packages/runtime/test/fixtures/fake-omp.mjs`), a resumed leg
  with no step marked as paused starts at step 0 of its script, so a one-step
  script cannot show whether the `PAUSED` pattern matched the guard's refusal: a
  replay test needs at least one step that ran before the held one. `PAUSED`
  must keep matching the start of `OMP_PAUSED` in `omp-guard.ts`.
- `specs/check-once.md` is near the 200-line hub limit; the next addition to it
  needs a chunk split first
  ([docs-structure](../skills/docs-structure/SKILL.md)).
- A test that builds the `codex` adapter passes a temporary `spentRoot`, so it
  never writes to the real home (`vitest.config.ts` also points `HOME` at a
  temporary folder). The default spent folder comes from the Ork process's
  `os.homedir()`, not the session env's `HOME` as `omp`'s does.
- A shell with `TERM=dumb` forces plain CLI output, which failed 4 CLI tests, so
  `vitest.config.ts` drops that value, as it drops `NO_COLOR` and `ORK_PLAIN`.
- `export * from` an adapter module in the runtime's `index.ts` makes every new
  export in that module public. Keep package-internal helpers in a module the
  entry point does not export (such as `session-file.ts`).
- A duplex tool (Claude Code, `--input-format stream-json`) takes a resumed
  leg's message on stdin: a leg that only resumes with `--resume` waits for one
  and hangs. The runner's stand-in tests passed while a real `claude` hung, so a
  change to how a session resumes needs one real, cheap run (haiku, a few
  cents).
- A source file is capped at 300 lines (`max-lines`), a spec at 280, and a guide
  at 200 before it must be a hub plus chunks; `docs/guides/project-rules.md` and
  `skills-and-context.md` sit at 200, so put new text in a chunk.
- Piping `pnpm check` into `head` or `grep -m` truncates it and gives a false
  exit code; write it to a file (`pnpm -s check > /tmp/check.log 2>&1`) and read
  that.
