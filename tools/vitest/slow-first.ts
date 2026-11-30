/**
 * @file Vitest's sequencer: the repository's slowest test files start first.
 *   Vitest orders files by their last duration, but a run's worktree has a
 *   fresh `node_modules` and so no history, and it falls back to file size; a
 *   file that starts a CLI or git for most of a minute then ends up last and
 *   alone, and its time becomes the run's. The list is the slowest files
 *   measured in the full-suite checks of a batch of parallel runs (each took 40
 *   to 150 s under load); a file that is gone or has become fast does no harm
 *   in it.
 */

import { BaseSequencer, type TestSpecification } from "vitest/node";

/** Slowest first, as repository paths. */
export const SLOW_FIRST: readonly string[] = [
  "packages/cli/test/onboard.test.ts",
  "packages/runtime/test/contract/contract.test.ts",
  "packages/cli/test/once.test.ts",
  "packages/nodes/test/issues-example.test.ts",
  "packages/cli/test/worktrees.test.ts",
  "packages/core/test/run-root.test.ts",
  "packages/nodes/test/build-publish.test.ts",
  "packages/cli/test/onboard-saved.test.ts",
  "packages/cli/test/onboard-verbs-finish.test.ts",
  "packages/cli/test/worktrees-filters.test.ts",
  "tools/rfcs/test/renumber.test.ts",
  "packages/core/test/worktree-for-each.test.ts",
  "packages/cli/test/onboard-attached-finish.test.ts",
  "packages/cli/test/run-root-audit.test.ts",
  "packages/core/test/worktree.test.ts",
];

/**
 * `files` with the listed ones first, in the list's order; the rest keep their
 * order (the sort is stable).
 */
export const slowFirst = <T extends { moduleId: string }>(
  files: readonly T[],
): T[] => {
  const rank = (file: T): number => {
    const index = SLOW_FIRST.findIndex(path =>
      file.moduleId.endsWith(`/${path}`),
    );
    return index === -1 ? SLOW_FIRST.length : index;
  };
  return files.toSorted((a, b) => rank(a) - rank(b));
};

export class SlowFirstSequencer extends BaseSequencer {
  override async sort(
    files: TestSpecification[],
  ): Promise<TestSpecification[]> {
    // oxlint-disable-next-line unicorn/no-array-sort -- the base sequencer's `sort`, not Array#sort
    return slowFirst(await super.sort(files));
  }
}
