/**
 * @file Tests for `pnpm test`'s retry choice: `retryableFiles` lists the failed
 *   files when they are few and all failed by tests, and nothing for a
 *   suite-level error or too many files; `main` retries those files once alone,
 *   or never retries.
 */

import { writeFileSync } from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { main, retryableFiles, type TestReport } from "../run-tests.ts";

const TEST_TIMEOUT =
  "Error: Test timed out in 15000ms.\nIf this is long-running";
const HOOK_TIMEOUT =
  "Error: Hook timed out in 10000ms.\nIf this is long-running";

const failing = (...messages: string[]) => ({
  status: "failed",
  failureMessages: messages,
});
const passing = { status: "passed", failureMessages: [] };

const file = (
  name: string,
  status: string,
  assertionResults: TestReport["testResults"][number]["assertionResults"],
): TestReport["testResults"][number] => ({ name, status, assertionResults });

const failedFiles = (count: number): TestReport["testResults"] =>
  Array.from({ length: count }, (_, i) =>
    file(`/r/f${i}.test.ts`, "failed", [failing("AssertionError: nope")]),
  );

describe("retryableFiles", () => {
  it("lists each failed file whatever its failures", () => {
    const report: TestReport = {
      testResults: [
        file("/r/a.test.ts", "failed", [failing(TEST_TIMEOUT), passing]),
        file("/r/b.test.ts", "failed", [
          failing(HOOK_TIMEOUT),
          failing("AssertionError: nope"),
        ]),
        file("/r/c.test.ts", "passed", [passing]),
      ],
    };
    expect(retryableFiles(report)).toEqual(["/r/a.test.ts", "/r/b.test.ts"]);
  });

  it("lists up to 8 failed files", () => {
    expect(retryableFiles({ testResults: failedFiles(8) })).toHaveLength(8);
  });

  it("lists nothing when more than 8 files failed", () => {
    expect(retryableFiles({ testResults: failedFiles(9) })).toEqual([]);
  });

  it("lists nothing when more tests failed than were counted in files", () => {
    const report: TestReport = {
      numFailedTests: 2,
      testResults: [file("/r/a.test.ts", "failed", [failing(TEST_TIMEOUT)])],
    };
    expect(retryableFiles(report)).toEqual([]);
  });

  it("lists nothing for a passed report", () => {
    const report: TestReport = {
      testResults: [file("/r/a.test.ts", "passed", [passing])],
    };
    expect(retryableFiles(report)).toEqual([]);
  });

  it("lists nothing for a suite-level error", () => {
    const report: TestReport = {
      testResults: [
        file("/r/a.test.ts", "failed", [failing("AssertionError: nope")]),
        file("/r/b.test.ts", "failed", []),
      ],
    };
    expect(retryableFiles(report)).toEqual([]);
  });
});

const ROOT = path.resolve(import.meta.dirname, "../../..");
const OUTPUT = "--outputFile.json=";

/**
 * A fake runner: records each call's arguments, answers with `codes` in turn (1
 * past the end) and has the first call write its report with `report`.
 */
const fakeRun = (codes: number[], report?: (file: string) => void) => {
  const calls: string[][] = [];
  const run = (args: string[]): number => {
    calls.push(args);
    const out = args.find(a => a.startsWith(OUTPUT));
    if (calls.length === 1 && out !== undefined && report !== undefined) {
      report(out.slice(OUTPUT.length));
    }
    return codes[calls.length - 1] ?? 1;
  };
  return { calls, run };
};

const writeText = (text: string) => (target: string) => {
  writeFileSync(target, text);
};
const writeReport = (report: unknown) => writeText(JSON.stringify(report));
const timeouts = writeReport({
  testResults: [
    file(path.join(ROOT, "pkg/a/test/a.test.ts"), "failed", [
      failing(TEST_TIMEOUT),
    ]),
    file(path.join(ROOT, "pkg/b/test/b.test.ts"), "failed", [
      failing(HOOK_TIMEOUT),
    ]),
  ],
} satisfies TestReport);
const assertions = writeReport({
  testResults: [
    file(path.join(ROOT, "pkg/a/test/a.test.ts"), "failed", [
      failing("AssertionError: expected 1 to be 2"),
    ]),
    file(path.join(ROOT, "pkg/b/test/b.test.ts"), "failed", [
      failing("AssertionError: expected 3 to be 4"),
      passing,
    ]),
    file(path.join(ROOT, "pkg/c/test/c.test.ts"), "passed", [passing]),
  ],
} satisfies TestReport);

describe("main", () => {
  const written: string[] = [];
  beforeEach(() => {
    written.length = 0;
    vi.spyOn(process.stderr, "write").mockImplementation(chunk => {
      written.push(String(chunk));
      return true;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ["timeouts", timeouts],
    ["plain assertions", assertions],
  ])(
    "retries files failed by %s once alone and returns the retry's code",
    (_, report) => {
      const { calls, run } = fakeRun([1, 0], report);
      expect(main([], run)).toBe(0);
      expect(calls).toHaveLength(2);
      expect(calls[0]).toEqual([
        "run",
        "--reporter=default",
        "--reporter=json",
        expect.stringContaining(OUTPUT),
      ]);
      expect(calls[1]).toEqual([
        "run",
        "--maxWorkers=1",
        "pkg/a/test/a.test.ts",
        "pkg/b/test/b.test.ts",
      ]);
      expect(written.join("")).toContain(
        "passed only when run alone after failing under load",
      );
    },
  );

  it("returns a failing retry's code and says it failed again", () => {
    const { calls, run } = fakeRun([1, 3], assertions);
    expect(main([], run)).toBe(3);
    expect(calls).toHaveLength(2);
    expect(written.join("")).toContain("failed again when run alone");
  });

  it("runs vitest once with the arguments and never retries", () => {
    const { calls, run } = fakeRun([1], assertions);
    expect(main(["packages/core"], run)).toBe(1);
    expect(calls).toEqual([["run", "packages/core"]]);
  });

  it("never retries a passing first run", () => {
    const { calls, run } = fakeRun([0], timeouts);
    expect(main([], run)).toBe(0);
    expect(calls).toHaveLength(1);
  });

  it.each([
    ["missing", undefined],
    ["not JSON", writeText("not json")],
    ["not a report", writeReport({ numTotalTests: 1 })],
    [
      "a suite-level error",
      writeReport({
        testResults: [file("/r/a.test.ts", "failed", [])],
      } satisfies TestReport),
    ],
    ["9 failed files", writeReport({ testResults: failedFiles(9) })],
  ])(
    "returns the first run's code without a retry when the report is %s",
    (_, report) => {
      const { calls, run } = fakeRun([2], report);
      expect(main([], run)).toBe(2);
      expect(calls).toHaveLength(1);
      expect(written).toEqual([]);
    },
  );
});
