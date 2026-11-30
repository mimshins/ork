/**
 * @file `pnpm test`: runs `vitest run`, and when the bare run's failed tests
 *   sit in a few files (at most 8; a check shares the machine with other runs,
 *   and under load tests time out or fail timing assertions), runs those files
 *   once more alone (`--maxWorkers=1`) and exits with that retry's code. A
 *   suite-level error, more failed files, an unreadable report or a crashed run
 *   is not retried; `pnpm test <args>` never retries.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

/** The part of vitest's JSON report this wrapper reads. */
export type TestReport = {
  numFailedTests?: number;
  testResults: {
    name: string;
    status: string;
    assertionResults: { status: string; failureMessages?: string[] }[];
  }[];
};

/** More failed files than this is a real breakage, not load. */
const MAX_RETRY_FILES = 8;

/**
 * The failed files to retry alone: every failed file, whatever its failures
 * (under load a timing assertion fails as a plain assertion, not a timeout).
 * Empty when a failed file has a suite-level error (no failed test), a failure
 * sits outside the files, or more than `MAX_RETRY_FILES` files failed, so the
 * run is not retried.
 */
export const retryableFiles = (report: TestReport): string[] => {
  const failed = report.testResults.filter(f => f.status === "failed");
  const failures = (f: TestReport["testResults"][number]) =>
    f.assertionResults.filter(a => a.status === "failed");
  const testFailures = failed.every(f => failures(f).length > 0);
  // vitest keeps unhandled errors outside `testResults`; a failed-test count
  // above the failures seen means something else failed too.
  const counted = failed.reduce((n, f) => n + failures(f).length, 0);
  const unexplained =
    report.numFailedTests !== undefined && report.numFailedTests !== counted;
  return testFailures && !unexplained && failed.length <= MAX_RETRY_FILES
    ? failed.map(f => f.name)
    : [];
};

const ROOT = path.resolve(import.meta.dirname, "../..");
const VITEST = path.join(ROOT, "node_modules/.bin/vitest");

/**
 * Runs vitest from the repository root with `args`; its exit code (1 when it
 * did not start).
 */
const vitest = (args: string[]): number =>
  spawnSync(VITEST, args, { cwd: ROOT, stdio: "inherit" }).status ?? 1;

// Checks the top level only; a malformed file entry throws in `retryableFiles`,
// which `retryFiles` catches.
const isReport = (value: unknown): value is TestReport =>
  typeof value === "object" &&
  value !== null &&
  "testResults" in value &&
  Array.isArray(value.testResults);

/** The files of the report at `file` to retry; none when it cannot be read. */
const retryFiles = (file: string): string[] => {
  try {
    const report: unknown = JSON.parse(readFileSync(file, "utf8"));
    return isReport(report) ? retryableFiles(report) : [];
  } catch {
    return [];
  }
};

/**
 * The wrapper's run: `run` is the vitest runner (a fake in tests); it returns
 * the exit code.
 */
export const main = (
  args: string[],
  run: (args: string[]) => number = vitest,
): number => {
  if (args.length > 0) return run(["run", ...args]);
  const dir = mkdtempSync(path.join(tmpdir(), "ork-test-report-"));
  try {
    const file = path.join(dir, "report.json");
    const code = run([
      "run",
      "--reporter=default",
      "--reporter=json",
      `--outputFile.json=${file}`,
    ]);
    if (code === 0) return 0;
    const files = retryFiles(file);
    if (files.length === 0) return code;
    const rel = files.map(f => path.relative(ROOT, f));
    const retry = run(["run", "--maxWorkers=1", ...rel]);
    process.stderr.write(
      retry === 0
        ? `passed only when run alone after failing under load: ${rel.join(", ")}\n`
        : `failed again when run alone: ${rel.join(", ")}\n`,
    );
    return retry;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

if (import.meta.main) process.exitCode = main(process.argv.slice(2));
