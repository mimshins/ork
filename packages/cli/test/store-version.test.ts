/**
 * @file Every caller that opens the store with a version passes it to
 *   `openStore`. Opening with a version forgets the plan-limit warnings other
 *   versions recorded, so each case seeds one warning under the expected
 *   version and one under an older one: a dropped version keeps both, a wrong
 *   one keeps neither. Each caller takes an early exit, so none starts a run or
 *   a session.
 */

// oxlint-disable import/max-dependencies -- one import per caller under test
import { mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { openStore, storePath } from "@krapht/ork-core";
import { RUN_ENV, SESSION_ENV } from "@krapht/ork-nodes";
import { startServer } from "@krapht/ork-server";
import { runCommand } from "citty";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ORK_VERSION } from "../src/__build_info__.ts";
import { chat } from "../src/commands/chat.ts";
import { resume } from "../src/commands/control.ts";
import { apply } from "../src/commands/feedback-loop.ts";
import { orkMcpServer } from "../src/commands/mcp.ts";
import { onboard } from "../src/commands/onboard.ts";
import { run } from "../src/commands/run.ts";
import { usage } from "../src/commands/usage.ts";
import { watch } from "../src/commands/watch.ts";

/** Not `ORK_VERSION`, so the server must pass on the one it is given. */
const SERVER_VERSION = "0.0.0-server-test";

/** A throwaway home, with the environment pointed at it. */
const tempHome = (): string => {
  const home = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-version-")));
  vi.stubEnv("HOME", home);
  vi.stubEnv("ORK_PLAIN", "1");
  // `ork chat` refuses before it opens the store when the suite is in a run.
  for (const marker of [RUN_ENV, SESSION_ENV]) {
    // oxlint-disable-next-line unicorn/no-useless-undefined -- it unsets the variable
    vi.stubEnv(marker, undefined);
  }
  return home;
};

/** A store holding a warning of `version` and one of an older version. */
const seed = (home: string, version: string): void => {
  openStore(storePath(home)).close();
  const db = new DatabaseSync(storePath(home));
  const insert = db.prepare(
    "INSERT INTO plan_limits (name, status, resets_at, at, ork_version) VALUES (?, 'allowed_warning', '2030-01-01T00:00:00.000Z', ?, ?)",
  );
  const at = new Date().toISOString();
  insert.run("expected", at, version);
  insert.run("older", at, "0.0.0-older");
  db.close();
};

/** The limits left, read without `openStore` so that reading changes none. */
const remaining = (home: string): unknown[] => {
  const db = new DatabaseSync(storePath(home));
  const rows = db.prepare("SELECT name FROM plan_limits ORDER BY name").all();
  db.close();
  return rows.map(row => row["name"]);
};

type Caller = {
  name: string;
  version: string;
  call: (home: string) => Promise<unknown>;
};

const callers: Caller[] = [
  {
    name: "run",
    version: ORK_VERSION,
    call: home =>
      runCommand(run, { rawArgs: [path.join(home, "missing.ork.yaml")] }),
  },
  {
    name: "resume",
    version: ORK_VERSION,
    call: () => runCommand(resume, { rawArgs: ["nope"] }),
  },
  {
    name: "chat",
    version: ORK_VERSION,
    call: () => runCommand(chat, { rawArgs: ["nope", "node"] }),
  },
  {
    name: "watch",
    version: ORK_VERSION,
    call: () => runCommand(watch, { rawArgs: ["--status"] }),
  },
  {
    name: "usage",
    version: ORK_VERSION,
    call: () => runCommand(usage, { rawArgs: [] }),
  },
  {
    name: "onboard",
    version: ORK_VERSION,
    call: () => runCommand(onboard, { rawArgs: ["--review", "--fresh"] }),
  },
  {
    name: "apply",
    version: ORK_VERSION,
    call: () => runCommand(apply, { rawArgs: ["nope"] }),
  },
  {
    name: "server",
    version: SERVER_VERSION,
    call: async home => {
      const server = await startServer({
        version: SERVER_VERSION,
        home,
        port: 0,
        log: () => {
          /* quiet */
        },
      });
      await server.close();
    },
  },
  {
    name: "mcp",
    version: ORK_VERSION,
    call: home => {
      orkMcpServer({ home }).close();
      return Promise.resolve();
    },
  },
];

/** Runs a caller with what it prints kept off the test's output. */
const quietly = async (caller: Caller, home: string): Promise<void> => {
  vi.spyOn(process.stdout, "write").mockImplementation(() => true);
  vi.spyOn(process.stderr, "write").mockImplementation(() => true);
  try {
    await caller.call(home);
  } finally {
    vi.restoreAllMocks();
  }
};

afterEach(() => {
  vi.unstubAllEnvs();
  process.exitCode = undefined;
});

describe("callers pass their version to openStore", () => {
  it.each(callers)("$name", async caller => {
    const home = tempHome();
    seed(home, caller.version);
    await quietly(caller, home);
    expect(remaining(home)).toEqual(["expected"]);
  });
});
