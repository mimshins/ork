/**
 * @file Tests for `--allow-unproven` through the `ork` command itself: `ork
 *   validate`, `ork run` and `ork run --node` on a node that names the unproven
 *   `codex-app-server` driver. The flag says its warning and lifts the proven
 *   refusal; without it the refusal stands. `codex` is a fake on `PATH` (signed
 *   in; its session ends at once), every other agent CLI is missing, and HOME
 *   is a new folder, so no real tool or account is reached.
 */

import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { pathWithoutDrivers } from "./fixtures/drivers.ts";

const BIN = path.resolve(import.meta.dirname, "../src/bin.ts");
const GATE = "codex-app-server";
const WARNING = `Warning: --allow-unproven ${GATE}: Ork has not proven this driver on a real session.`;
const REFUSAL = `runs on driver \`${GATE}\`, which is not yet proven on a real session`;

/** A `PATH` folder whose `codex` is signed in and ends any session at once. */
const fakeCodex = (): string => {
  const dir = mkdtempSync(path.join(tmpdir(), "ork-fake-codex-"));
  writeFileSync(
    path.join(dir, "codex"),
    '#!/bin/sh\nif [ "$1" = "--version" ]; then echo "codex-cli 0.200.0"; fi\nexit 0\n',
    { mode: 0o755 },
  );
  return dir;
};

/** A git repository with `w.ork.yaml`, one worker on the gate driver. */
const project = (): string => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-gate-")));
  mkdirSync(path.join(dir, ".ork"));
  writeFileSync(
    path.join(dir, "w.ork.yaml"),
    `schemaVersion: 1\nname: w\nnodes:\n  build:\n    type: agent.worker\n    isolation: shared\n    driver: ${GATE}\n    prompt: go\n`,
  );
  const git = (...args: string[]): void => {
    execFileSync("git", args, { cwd: dir, stdio: "ignore" });
  };
  git("init", "-q");
  git("add", "-A");
  git(
    "-c",
    "user.email=t@example.com",
    "-c",
    "user.name=t",
    "commit",
    "-qm",
    "i",
  );
  return dir;
};

const SPAWN_MS = 60_000;
/** Past the spawn's limit, so a slow `ork` on a loaded machine can finish. */
const CASE = { timeout: SPAWN_MS + 5000 };

/** `ork <args>` from source in a new project, with its own HOME. */
const ork = (args: string[]) => {
  const dir = project();
  const home = mkdtempSync(path.join(tmpdir(), "ork-gate-home-"));
  const done = spawnSync(process.execPath, [BIN, ...args], {
    cwd: dir,
    encoding: "utf8",
    timeout: SPAWN_MS,
    env: {
      PATH: `${fakeCodex()}${path.delimiter}${pathWithoutDrivers()}`,
      HOME: home,
      ORK_PLAIN: "1",
      ORK_NO_UPDATE_CHECK: "1",
    },
    input: "",
  });
  return { ...done, all: `${done.stdout}${done.stderr}` };
};

describe("ork validate --allow-unproven", CASE, () => {
  it("refuses the node without the flag", () => {
    const done = ork(["validate", "w.ork.yaml"]);
    expect(done.all).toContain(REFUSAL);
    expect(done.status).toBe(1);
  });

  it("warns, and lifts the refusal, with it", () => {
    const done = ork(["validate", "w.ork.yaml", "--allow-unproven", GATE]);
    expect(done.stderr).toContain(WARNING);
    expect(done.all).not.toContain(REFUSAL);
    expect(done.status).toBe(0);
  });
});

describe("ork run --allow-unproven", CASE, () => {
  it("refuses the node without the flag", () => {
    expect(ork(["run", "w.ork.yaml"]).all).toContain(REFUSAL);
  });

  it("warns, starts the run, and names the driver on its first line", () => {
    const done = ork(["run", "w.ork.yaml", "--allow-unproven", GATE]);
    expect(done.stderr).toContain(WARNING);
    expect(done.all).not.toContain(REFUSAL);
    expect(done.stdout).toContain(`unproven: ${GATE}`);
  });

  it("does the same for one node with --node", () => {
    const done = ork([
      "run",
      "w.ork.yaml",
      "--node",
      "build",
      "--allow-unproven",
      GATE,
    ]);
    expect(done.stderr).toContain(WARNING);
    expect(done.all).not.toContain(REFUSAL);
  });

  it("refuses the node alone without the flag", () => {
    expect(ork(["run", "w.ork.yaml", "--node", "build"]).all).toContain(
      REFUSAL,
    );
  });
});
