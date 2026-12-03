# RFC-030 — Reading outside a node's worktree

- **Status:** Implemented
- **Date:** 2026-12-03
- **Supersedes:** —
- **Superseded by:** —

## Context

Under `reading: extract`, the default
([RFC-025](../archived/RFC-025-extract-only-reading.md)), a session reads files,
searches and sees git output through Ork's `extract` tool, and a shell line that
starts by reading files is refused
([the rules](../../specs/runtime/extract-reading-rules.md#shell-reads)).
`extract` reads only inside the session's folder: a path is resolved with its
symlinks followed and must stay inside the folder's real path and out of Ork's
private session folder
([contain.ts](../../packages/runtime/src/tools/contain.ts)).

So a node that needs a file elsewhere has no allowed way to read it
([G51](../../specs/gaps.md)). Evidence, all from `ork feedback`:

- 33e7ada4d174: a `plan` node tried to find `omp`'s chunk frame format in the
  installed binary. The shell hook refused `grep` and pointed to `extract`,
  which refused the path. The node did not work around the hook, and the real
  frame shape stayed unchecked.
- Four refusals in e75e7212e2a1 of a path outside the folder: a `/tmp` probe
  output, a `/tmp` spike file, a sibling `ork-benchmarks` folder, and a log six
  levels up.

These are the cases seen, not a rate: the item holds 34 refusals in all, and the
others are mistakes the refusals already explain. Two things bound the problem:

- A workflow or project can set `reading: open`, which lets sessions read
  through the shell and its own `Read`. That lifts the rule for every node of
  the workflow, and gives up what `reading: extract` is for: a smaller carried
  weight of reads (RFC-025).
- `reading` is a project and workflow rule, not a node's, so a single node's
  need has no narrower tool today.

What the refusal already says is "use a path inside the folder, or say in your
report that you could not read it". That is honest, but the information is lost
for the run.

## Options

### Option A — Keep the refusal

- **Pros:** no new boundary, no new surface; the node reports what it could not
  read, and a person can run the check.
- **Cons:** the need is real and recurs; a node stops, or its report is weaker,
  where one read would have settled it.

### Option B — A named list of extra read-only folders

A `reads:` list on the workflow (and, as a default, the project), of absolute or
`~`-relative folders that `extract` may also read. Everything else in
`contain.ts` still holds for them: symlinks resolved, Ork's private session
folder refused, the built-in deny list and the session's `Read(...)` denies
applied.

- **Pros:** explicit and reviewable in the workflow file, which is git-friendly;
  the person decides the folders before a run; works the same on every driver,
  since `extract` is an Ork tool, not a driver's.
- **Cons:** new schema field and a check in `ork validate`; a list is only as
  good as its author's guess of what a node will need; a wide folder (`~`)
  defeats the fence, so it must refuse the home folder and `/`.

### Option C — Ask the person per read

An outside path in an `extract` call goes to the existing permission flow, so
the person answers allow or deny, once or for the run
([permissions](../../specs/project-rules/permissions.md)).

- **Pros:** no list to guess; each read is a person's decision.
- **Cons:** an unattended run stalls or denies; it widens the prompts a person
  sees; the permission flow is built around tool calls and shell lines, not
  paths read by Ork's own tool, so this is new plumbing in each driver's
  approval path.

### Option D — Let `reading: open` be set per node

- **Pros:** small change, and no new fence: the node has the shell and `Read`,
  as under `open` today.
- **Cons:** it gives that node all of `open`, not one folder, and a read through
  the shell is not the `extract` path with its own containment and deny list; it
  is a larger loosening than the need.

## Decision

Option B, accepted by the maintainer on 2026-12-03 (the RFC's recommendation). A
`reads:` list names extra read-only folders and files that `extract` may read.
The home folder and `/` are refused as entries, and `ork validate` and
`ork context explain` show what a node may read. Option A stays the default when
the list is empty, so a workflow that does not use it changes nothing. The open
questions are settled below. Any of them can be revisited in the plan.

## Consequences

- New field (`reads:`) in the workflow and project schema, and its JSON Schema;
  `workflow.schema.json` regenerates.
- `contain.ts` takes the allowed roots beside the session folder;
  `extract-reading-rules.md`, `project-rules.md` and the `extract` guide change.
- A changeset, a What's new bullet, and an ADR once accepted; G51 closes when it
  ships.
- Not covered: a driver's own read tool (`Read`) outside the folder, which
  `reading` and each driver's rules already govern.

## Open questions

Settled with the decision; the plan may revisit them.

- A per-workflow list, with the project's as a default. A node-level list waits
  for a case that needs it.
- An entry is a folder or a single file (a log).
- A path made by an earlier node of the same run is not readable unless listed:
  a run's own folder is the place to leave a file for the next node.
- The project's `.claude/settings.json` deny list and the built-in deny list
  apply to the extra roots as to the session's folder.
