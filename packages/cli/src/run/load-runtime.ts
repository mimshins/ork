/**
 * @file The runtime a run's sessions start on, loaded only when a run starts,
 *   and Ork's two debug switches for a driver's gate run, read from Ork's own
 *   environment only (never a workflow's or node's `env`):
 *   `ORK_FRAME_LOG=<folder>` makes each duplex session leg of a node run write
 *   its rpc frames there, and `ORK_OMP_ASK=<tool,...>` (read by the `omp`
 *   adapter) makes `omp` ask for those tools. The folder is checked before any
 *   session starts: an absolute path, outside the project and every checkout of
 *   its repository, and one Ork can create.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, realpathSync } from "node:fs";
import path from "node:path";

import {
  type AgentRuntime,
  inside,
  type ProjectPlace,
  runScrubber,
  withoutGitLocalEnv,
  worktreeHome,
} from "@krapht/ork-core";
import { maskedNamesOfRun, sessionEnv } from "@krapht/ork-nodes";
import type { Driver, Workflow } from "@krapht/ork-schema";

export const FRAME_LOG_ENV = "ORK_FRAME_LOG";
export const OMP_ASK_ENV = "ORK_OMP_ASK";

type Env = Record<string, string | undefined>;

/** What starts a run's sessions: `loadRuntime`, or a test's stand-in. */
export type RuntimeLoader = (
  driver: Driver,
  runs?: string,
  scrub?: (text: string) => string,
) => Promise<AgentRuntime>;

/** A run's masking (its masked variables' values), for its frame log. */
export const scrubOf = (
  workflow: Workflow,
  place: ProjectPlace,
  projects: Parameters<typeof maskedNamesOfRun>[2],
): ((text: string) => string) =>
  runScrubber(maskedNamesOfRun(workflow, place, projects), process.env);

/** The frame log's folder; unset or empty is off. */
export const frameLogDir = (env: Env = process.env): string | undefined => {
  const dir = env[FRAME_LOG_ENV];
  return dir === undefined || dir === "" ? undefined : dir;
};

/**
 * Loads the drivers. Only a caller with the run's scrubber (a node run) gets
 * the frame log, when `ORK_FRAME_LOG` asks for it; chat and the rest never do.
 */
export const loadRuntime: RuntimeLoader = async (driver, runs, scrub) => {
  const dir = frameLogDir();
  return (await import("@krapht/ork-runtime")).createRuntime(
    driver,
    sessionEnv(process.env),
    runs,
    // The resolved folder, so a symlink swapped after the start check is not followed.
    dir === undefined || scrub === undefined
      ? undefined
      : { dir: realPathOf(dir), scrub },
  );
};

/** `target` with every symlink resolved, through its nearest existing folder. */
export const realPathOf = (target: string): string => {
  const rest: string[] = [];
  let at = path.resolve(target);
  while (!existsSync(at) && path.dirname(at) !== at) {
    rest.unshift(path.basename(at));
    at = path.dirname(at);
  }
  return path.join(realpathSync(at), ...rest);
};

/**
 * The project, every checkout of its repository (the main one and each linked
 * worktree, run worktrees too) and the folder run worktrees are made in.
 */
const checkoutsOf = (root: string): string[] => {
  let listed: string[] = [];
  try {
    listed = execFileSync("git", ["worktree", "list", "--porcelain"], {
      cwd: root,
      env: withoutGitLocalEnv(process.env),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
      .split("\n")
      .filter(line => line.startsWith("worktree "))
      .map(line => line.slice("worktree ".length));
  } catch {
    // Not a git checkout: the project alone.
  }
  return [root, ...listed].flatMap(at => [at, worktreeHome(at)]);
};

/**
 * Why `ORK_FRAME_LOG` can't hold a log for a run of the project at `root`, one
 * line, or none; a missing folder is created (`0700`) once it passes.
 */
export const frameLogRefusal = (dir: string, root: string): string[] => {
  const say = (why: string) => [`${FRAME_LOG_ENV}=${dir}: ${why}.`];
  if (!path.isAbsolute(dir)) return say("give an absolute path");
  const real = realPathOf(dir);
  const within = checkoutsOf(root)
    .map(checkout => realPathOf(checkout))
    .find(checkout => inside(checkout, real));
  if (within !== undefined) {
    return say(
      `it is inside ${within}, where a log could be committed; choose a folder outside the project and its checkouts`,
    );
  }
  try {
    mkdirSync(real, { recursive: true, mode: 0o700 });
  } catch (error) {
    return say(`Ork can't create the folder (${String(error)})`);
  }
  return [];
};

/** What the debug switches set in Ork's environment say on stderr. */
export const debugWarnings = (env: Env = process.env): string[] => {
  const dir = frameLogDir(env);
  const ask = env[OMP_ASK_ENV];
  return [
    ...(dir === undefined
      ? []
      : [
          `Warning: ${FRAME_LOG_ENV} is set: each omp or codex-app-server session of a node writes its rpc frames to ${dir}. They hold the session's text (prompts, replies, tool output), masked only as far as Ork can; Ork never deletes them. Read one before you share it.`,
        ]),
    ...(ask === undefined || ask === ""
      ? []
      : [
          `Warning: ${OMP_ASK_ENV}=${ask} is set: omp asks for approval of these tools where the rules would allow them; a rule or --yolo may still answer.`,
        ]),
  ];
};

/**
 * Before any session of a run of the project at `root`: says the debug
 * switches' warnings, and gives the frame log folder's refusal, if any.
 */
export const debugChecks = (
  root: string,
  err: (line: string) => void,
): string[] => {
  for (const line of debugWarnings()) err(line);
  const dir = frameLogDir();
  return dir === undefined ? [] : frameLogRefusal(dir, root);
};
