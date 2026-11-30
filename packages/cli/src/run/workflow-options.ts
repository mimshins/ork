/**
 * @file What `ork run` for a whole workflow takes (and `ork resume`), and the
 *   unproven driver it may use.
 */

import type {
  DriverNeeds,
  EventStore,
  GhRunner,
  HumanChannel,
  ResumeState,
  RunHandle,
  StartOptions,
} from "@krapht/ork-core";
import type { ToolRunner } from "@krapht/ork-nodes";
import type { Driver } from "@krapht/ork-schema";

import type { TerminalHuman } from "../human.ts";
import { unprovenWarning } from "./driver-check.ts";
import type { RuntimeLoader } from "./load-runtime.ts";
import type { ModelList } from "./model-check.ts";
import { allowance, type DriverChecks } from "./ready-driver.ts";

export type RunWorkflowOptions = {
  file: string;
  cwd: string;
  /** `name=value` pairs, as given to `--input`. */
  inputs: readonly string[];
  /** Overrides every node's driver. */
  driver?: Driver;
  inPlace: boolean;
  /**
   * Sessions load the machine's MCP servers and auto-memory (ADR-065); a resume
   * reads it from the run's settings.
   */
  machineClaude?: boolean;
  /** `--yolo`, agreed to: no permission prompts (never taken from a resume). */
  yolo?: boolean;
  /**
   * `--allow-unproven`: the one unproven driver a gate run may use. A resume
   * keeps the one the run recorded; called runs inherit it.
   */
  allowUnproven?: Driver;
  /** Run even when agent files have uncommitted changes (ADR-020). */
  allowDirty?: boolean;
  /** Print the run's events as JSON lines instead of a transcript. */
  json: boolean;
  /** A failed node's hint and scrubbed detail in the transcript. */
  verbose?: boolean;
  /** Given the run's masking, `loadRuntime` turns `ORK_FRAME_LOG` on. */
  runtime: RuntimeLoader;
  /**
   * The drivers' checks, for nodes that name no driver (default: the real ones,
   * as `ork doctor` runs them).
   */
  driverChecks?: DriverChecks;
  /**
   * The models a driver lists, for a node that names an exact one (default: the
   * real tool's list, as `ork models` prints it).
   */
  modelList?: ModelList;
  /** The driver descriptors a node is checked against (default: the real ones). */
  drivers?: readonly DriverNeeds[];
  /**
   * The run's own terminal; it races `ork decide` for every question. None for
   * a detached run, whose questions wait for `ork decide`.
   */
  human?: HumanChannel;
  /**
   * A foreground `ork run`: show the runs this one calls, at any depth, under
   * their call paths, and ask their decisions with `ask`, given only when a
   * person is at the terminal. Ignored with `json`.
   */
  showCalls?: { ask?: TerminalHuman };
  /** Starts a called run; tests pass their own (default: `ork run` detached). */
  detach?: StartOptions["detach"];
  out: (line: string) => void;
  err: (line: string) => void;
  /** Where the run is recorded (`~/.ork/state.db`; tests pass their own). */
  store: EventStore;
  /** Runs tool nodes; the default spawns the real programs. */
  tools?: ToolRunner;
  /**
   * Whether a tool program is installed; default: on `PATH` when `tools` is the
   * real runner.
   */
  installed?: (program: string) => boolean;
  /** The `workflow.call` that started this run, as `<run>/<node>` (RFC-004). */
  calledBy?: string;
  /** The hash the file's text must have, or the run refuses (RFC-011). */
  expectWorkflow?: string;
  /** The trigger that started this run, and what's untrusted of its inputs. */
  trigger?: string;
  untrusted?: string[];
  /** What the caller has left of its budget, which caps this run's. */
  budgetCap?: number;
  /** What this run's worktrees start from, instead of the project's `HEAD`. */
  baseRef?: string;
  /** The folders of the checkout the run's sessions may edit under. */
  writeOnly?: string[];
  /**
   * Ork's folder for an attached project, seeded into the run's worktrees as
   * `<prefix>.ork` (`workflows/*.ork.yaml`, `project.yaml`); the run then makes
   * no commit (`commit: never`) and a resume reads it from the settings.
   */
  seed?: string;
  /** The run's id; `ork run --detach` picks it before the run starts. */
  runId?: string;
  /** `~`, for the run's socket; tests pass a folder. */
  home?: string;
  /** How often the run looks at the store for answers and commands. */
  intervalMs?: number;
  /** `ork resume`: continue the run `runId` from its recorded state. */
  resume?: ResumeState;
  /** The person's `gh`, for follow-ups kept in GitHub (default: the real one). */
  gh?: GhRunner;
  onRun?: (handle: RunHandle) => void;
};

/**
 * The options with the run's `--allow-unproven`, or the one a resumed run
 * recorded, kept only while its driver is unproven, and the descriptors every
 * check reads with it as proven. A new run never takes one from a stored run. A
 * resume says the warning again; `ork run` said it at the start.
 */
export const withAllowance = (
  options: RunWorkflowOptions,
): RunWorkflowOptions => {
  const { allowUnproven: given, ...rest } = options;
  const { allowed, drivers } = allowance(
    given ?? options.resume?.settings.allowUnproven,
    options.drivers,
  );
  if (allowed === undefined) return rest;
  if (options.resume !== undefined) options.err(unprovenWarning(allowed));
  return {
    ...rest,
    allowUnproven: allowed,
    ...(drivers === undefined ? {} : { drivers }),
  };
};
