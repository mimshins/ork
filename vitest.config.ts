/**
 * @file Vitest configuration: where the packages' and tools' tests live. The
 *   UI's tests (`.tsx`) run in a DOM (jsdom); the rest run in Node. `HOME` is a
 *   temp folder, so no test reaches the developer's own `~/.ork/state.db`, and
 *   the caller's `ORK_PLAIN`, `NO_COLOR` and `TERM=dumb` are dropped. The Node
 *   tests' child Node processes share one compile cache, so a CLI start costs
 *   half. A run fails if its tests read a file the tests' `ork once --on` list
 *   leaves out.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import path from "node:path";

import { defineConfig } from "vitest/config";

import { SlowFirstSequencer } from "./tools/vitest/slow-first.ts";

const HOME = mkdtempSync(path.join(tmpdir(), "ork-test-home-"));
// The Node tests' children share one compile cache (tools/vitest/compile-cache.ts).
process.env["ORK_TEST_COMPILE_CACHE"] = path.join(HOME, "compile-cache");
// What the tests read of the repository, checked against the tests' `--on`
// list when the run ends (tools/vitest/read-guard.ts and read-guard-check.ts).
const READ_LOG = path.join(HOME, "reads");
process.env["ORK_TEST_READ_LOG"] = READ_LOG;

// The caller's terminal settings stay out of the tests: an `ork run --plain`
// (or NO_COLOR, or an agent shell's TERM=dumb) around `pnpm check` would change
// what the CLI's tests see.
delete process.env["ORK_PLAIN"];
delete process.env["NO_COLOR"];
if (process.env["TERM"] === "dumb") delete process.env["TERM"];
process.once("exit", () => {
  // A test's straggling child (an `npm` writing its cache) can still add files
  // as the run ends: retry, and never fail a passed run over a temp folder.
  try {
    rmSync(HOME, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  } catch {
    // The OS clears the temp folder.
  }
});

/**
 * A test that polls (`expect.poll`) gives up after 5 s, not Vitest's 1 s: a
 * check in a run shares the machine with another run's at lower priority.
 */
const expect = { poll: { timeout: 5000 } };

// A third of the cores, in a run or not: more workers than that spend more CPU
// for the same tests (cores shared, caches cold; measured on 12 cores: 4 workers
// used about 310 CPU-s for the suite, the default 11 used about 500), and
// several runs' suites share the machine.
const workers = Math.max(1, Math.floor(availableParallelism() / 3));

export default defineConfig({
  test: {
    maxWorkers: workers,
    // The slowest files start first: a fresh worktree has no durations to order by.
    sequence: { sequencer: SlowFirstSequencer },
    // No test waits for a run slot: tests share this one HOME, and the cap is for people's machines.
    env: { HOME, ORK_TEST_READ_LOG: READ_LOG, ORK_MAX_RUNS: "1000" },
    globalSetup: ["tools/vitest/read-guard-check.ts"],
    projects: [
      {
        test: {
          name: "node",
          expect,
          setupFiles: [
            "tools/vitest/compile-cache.ts",
            "tools/vitest/read-guard.ts",
          ],
          // Many tests start the CLI, git or a child process: 2.5-3.5 s in a
          // full run, past Vitest's 5 s default on a busy machine (a pre-push
          // check while a run's sessions work). A test that needs longer still
          // sets its own.
          testTimeout: 15_000,
          include: [
            "packages/*/test/**/*.test.ts",
            "tools/*/test/**/*.test.ts",
          ],
          exclude: ["packages/ui/**"],
        },
      },
      {
        test: {
          name: "ui",
          expect,
          // The Builder's tests drive a whole form: 2-3 s alone, past the 5 s
          // default when a run's check shares the machine with another's (at
          // lower priority, on half the cores).
          testTimeout: 15_000,
          include: ["packages/ui/test/**/*.test.{ts,tsx}"],
          setupFiles: ["tools/vitest/read-guard.ts"],
          environment: "jsdom",
          // The files of a worker share one module graph (React, dockview and
          // the app are imported once, not per file) and the jsdom window.
          // Measured: the UI project's CPU fell from ~160 to ~65 s. A file
          // that stubs a global or leaves DOM behind must undo it: no UI test
          // mocks a module, and the suite passes shuffled.
          isolate: false,
          unstubGlobals: true,
        },
      },
    ],
  },
});
