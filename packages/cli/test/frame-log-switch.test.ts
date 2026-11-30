/**
 * @file Tests for Ork's debug switches as `ork run` reads them: the
 *   `ORK_FRAME_LOG` folder is refused before any session when it is relative,
 *   can't be created, or lies (through symlinks too) in the project or any
 *   checkout of its repository; a run warns about both switches; and only Ork's
 *   own environment turns the log on, never a workflow's `env`.
 */

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { openStore } from "@krapht/ork-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { runNode, runWorkflowFile } from "../src/index.ts";
import {
  debugWarnings,
  frameLogDir,
  frameLogRefusal,
} from "../src/run/load-runtime.ts";
import { readyOnly, standInDrivers } from "./fixtures/drivers.ts";

const temp = (name: string): string =>
  realpathSync(mkdtempSync(path.join(tmpdir(), `ork-${name}-`)));

const git = (cwd: string, ...args: string[]): void => {
  execFileSync(
    "git",
    ["-c", "user.name=Ork Test", "-c", "user.email=test@example.com", ...args],
    { cwd, stdio: "ignore" },
  );
};

/** A repository with one commit, and a linked worktree of it beside it. */
const repoWithWorktree = () => {
  const parent = temp("repo");
  const main = path.join(parent, "main");
  mkdirSync(main);
  git(main, "init", "-q");
  git(main, "commit", "-q", "--allow-empty", "-m", "start");
  const linked = path.join(parent, "linked");
  git(main, "worktree", "add", "-q", "--detach", linked);
  return { main, linked };
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("ORK_FRAME_LOG's folder", () => {
  it("is off when unset or empty", () => {
    expect(frameLogDir({})).toBeUndefined();
    expect(frameLogDir({ ORK_FRAME_LOG: "" })).toBeUndefined();
    expect(frameLogDir({ ORK_FRAME_LOG: "/tmp/x" })).toBe("/tmp/x");
  });

  it("must be an absolute path", () => {
    expect(frameLogRefusal("logs", temp("project"))).toEqual([
      "ORK_FRAME_LOG=logs: give an absolute path.",
    ]);
  });

  it("is created private when it passes", () => {
    const dir = path.join(temp("logs"), "a", "b");
    expect(frameLogRefusal(dir, temp("project"))).toEqual([]);
    expect(statSync(dir).mode & 0o777).toBe(0o700);
  });

  it("is refused when Ork can't create it", () => {
    const file = path.join(temp("logs"), "file");
    writeFileSync(file, "");
    const found = frameLogRefusal(path.join(file, "logs"), temp("project"));
    expect(found).toHaveLength(1);
    expect(found[0]).toContain("Ork can't create the folder");
  });

  it("is refused inside the project, and creates nothing there", () => {
    const project = temp("project");
    const dir = path.join(project, "logs");
    expect(frameLogRefusal(dir, project)).toEqual([
      `ORK_FRAME_LOG=${dir}: it is inside ${project}, where a log could be committed; choose a folder outside the project and its checkouts.`,
    ]);
    expect(existsSync(dir)).toBe(false);
  });

  it("is refused inside the main checkout, from a linked one", () => {
    const { main, linked } = repoWithWorktree();
    expect(frameLogRefusal(path.join(main, "logs"), linked)[0]).toContain(
      `it is inside ${main}`,
    );
  });

  it("is refused inside a linked checkout, from the main one", () => {
    const { main, linked } = repoWithWorktree();
    expect(frameLogRefusal(path.join(linked, "logs"), main)[0]).toContain(
      `it is inside ${linked}`,
    );
  });

  it("is refused where run worktrees are made", () => {
    const { main } = repoWithWorktree();
    const home = `${main}-worktrees`;
    expect(frameLogRefusal(path.join(home, "logs"), main)[0]).toContain(
      `it is inside ${home}`,
    );
  });

  it("is refused through a symlink, existing or not", () => {
    const project = temp("project");
    mkdirSync(path.join(project, "real"));
    const link = path.join(temp("links"), "to-project");
    symlinkSync(project, link);
    expect(frameLogRefusal(link, project)[0]).toContain(
      `it is inside ${project}`,
    );
    expect(
      frameLogRefusal(path.join(link, "not", "yet"), project)[0],
    ).toContain(`it is inside ${project}`);
  });
});

describe("the debug switches' warnings", () => {
  it("are quiet when neither is set", () => {
    expect(debugWarnings({})).toEqual([]);
  });

  it("name the folder, and the tools omp asks for", () => {
    expect(
      debugWarnings({
        ORK_FRAME_LOG: "/logs",
        ORK_OMP_ASK: "bash,ork_feedback",
      }),
    ).toEqual([
      "Warning: ORK_FRAME_LOG is set: each omp or codex-app-server session of a node writes its rpc frames to /logs. They hold the session's text (prompts, replies, tool output), masked only as far as Ork can; Ork never deletes them. Read one before you share it.",
      "Warning: ORK_OMP_ASK=bash,ork_feedback is set: omp asks for approval of these tools where the rules would allow them; a rule or --yolo may still answer.",
    ]);
  });
});

const SECRET = "s3cret-value-for-the-log";

/** A workflow whose program's `env` sets `extra` and reads a masked variable. */
const yamlOf = (extra = ""): string =>
  [
    "schemaVersion: 1",
    "name: notes",
    "nodes:",
    "  prep:",
    "    type: tool.shell",
    '    command: "true"',
    "    env:",
    `${extra}      GATE_KEY: '{{env.GATE_SECRET}}'`,
    "  build:",
    "    type: agent.worker",
    "    isolation: shared",
    "    prompt: go",
    "",
  ].join("\n");

/** Runs the workflow, or its node alone, with a runtime that starts nothing. */
const run = async (node: boolean, extra = "") => {
  vi.stubEnv("GATE_SECRET", SECRET);
  const dir = temp("project");
  writeFileSync(path.join(dir, "notes.ork.yaml"), yamlOf(extra));
  const err: string[] = [];
  const scrubs: ((text: string) => string)[] = [];
  const common = {
    file: "notes.ork.yaml",
    cwd: dir,
    inputs: [],
    inPlace: true,
    json: false,
    runtime: (
      _driver: string,
      _runs?: string,
      scrub?: (text: string) => string,
    ) => {
      if (scrub !== undefined) scrubs.push(scrub);
      return Promise.reject(new Error("no session needed"));
    },
    driverChecks: readyOnly("claude-code"),
    drivers: standInDrivers,
    store: openStore(":memory:"),
    home: temp("home"),
    out: () => {
      // The transcript isn't what these check.
    },
    err: (line: string) => {
      err.push(line);
    },
  };
  await (
    node
      ? runNode({ ...common, nodeId: "build" })
      : runWorkflowFile({
          ...common,
          human: {
            ask: () => Promise.resolve("none"),
            permit: () => Promise.resolve({ allow: false, message: "no" }),
          },
        })
  ).catch(() => null);
  return { dir, err, scrubs };
};

describe.each([
  ["ork run", false],
  ["ork run --node", true],
])("%s with the debug switches", (_command, node) => {
  it("refuses a relative ORK_FRAME_LOG before any session", async () => {
    vi.stubEnv("ORK_FRAME_LOG", "logs");
    const done = await run(node);
    expect(done.scrubs).toEqual([]);
    expect(done.err).toContain("ORK_FRAME_LOG=logs: give an absolute path.");
  });

  it("warns about both switches when Ork's environment sets them", async () => {
    const logs = path.join(temp("logs"), "here");
    vi.stubEnv("ORK_FRAME_LOG", logs);
    vi.stubEnv("ORK_OMP_ASK", "bash");
    const done = await run(node);
    expect(done.scrubs).toHaveLength(1);
    expect(done.err.join("\n")).toContain(`rpc frames to ${logs}`);
    expect(done.err.join("\n")).toContain("ORK_OMP_ASK=bash is set");
  });

  it("starts quiet, with no log, when ORK_FRAME_LOG is empty", async () => {
    vi.stubEnv("ORK_FRAME_LOG", "");
    const done = await run(node);
    expect(done.scrubs).toHaveLength(1);
    expect(done.err.join("\n")).not.toContain("ORK_FRAME_LOG");
  });

  it.each(["ORK_FRAME_LOG", "ORK_OMP_ASK"])(
    "refuses a workflow whose env sets %s",
    async name => {
      const done = await run(node, `      ${name}: /logs\n`);
      expect(done.scrubs).toEqual([]);
      expect(done.err.join("\n")).toContain(
        `${name}: Ork sets ORK_* itself (env.reserved)`,
      );
    },
  );

  it("gives the runtime the run's masking of its variables", async () => {
    const [scrub] = (await run(node)).scrubs;
    expect(scrub?.(`key ${SECRET}`)).not.toContain(SECRET);
  });
});
