# ADR-118 — A `reads:` list lets `extract` read outside a node's folder

- **Status:** Accepted
- **Date:** 2026-12-03
- **Topic:** runtime, project rules, security
- **RFC:** [RFC-030](../rfcs/archived/RFC-030-reads-outside-the-worktree.md)
  (Accepted, option B; closed by this build)

## Context

Under `reading: extract`, the default, a node reads through Ork's `extract`
tool, which reads only inside the session's folder. A node that needed a file
elsewhere (a `/tmp` log, a sibling folder) had no allowed way to read it, and
its report was weaker for it (G51, feedback 33e7ada4d174). The only wider
setting was `reading: open`, which lifts the rule for every node of a workflow.

## Decision

A `reads:` list, under `rules:` in a workflow and at the top of
`.ork/project.yaml` as the default (a workflow's list replaces the project's),
names folders and files by absolute or `~/…` path. The `read` step of `extract`
takes an absolute path under one, with the checks it already had: symlinks
resolved and refused when they leave the listed root, Ork's private session
folder refused, the built-in and the session's deny lists applied. The home
folder and `/` are never a root: the schema refuses `/`, `~` and `~/`, and the
runtime ignores a root that resolves to the home folder or `/`. `files`,
`search` and the git steps run `git` in the session's folder and stay there
([L582](../specs/gaps/extract-limits.md)). `ork context explain` lists a node's
`reads`. With no list, nothing changes.

The RFC's open questions were settled: a per-workflow list, not per node;
folders and single files; a path an earlier node wrote is not readable unless
listed; the deny lists apply to listed roots.

## Options considered

- **Keep the refusal (A).** No new boundary, but the need recurs and a node
  stops. Rejected.
- **A named list (B, chosen).** Explicit, reviewable in the file, the same on
  every driver since `extract` is Ork's tool.
- **Ask the person per read (C).** Stalls an unattended run and needs new
  plumbing in every driver's approval path. Rejected.
- **`reading: open` per node (D).** A larger loosening than the need, and the
  shell read has none of `extract`'s containment. Rejected.

## Consequences

- A boundary Ork held is widened by a list a person writes: a wide folder is a
  wide fence. Review `reads:` as you review `permissions`.
- Only `read` crosses it. A listed folder can be read file by file, not searched
  or listed, until L582 is closed.
- New schema field: `workflow.schema.json` and `project.schema.json` regenerate.
