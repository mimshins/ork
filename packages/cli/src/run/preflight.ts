/**
 * @file What must hold before a run starts: the programs it runs are installed,
 *   the variables it reads are set, no limit across runs is spent, a Claude
 *   driver is ready for the nodes that name none, and it has a checkout to work
 *   in. Each stops a run before it spends anything.
 */

// oxlint-disable import/max-dependencies -- one module per check before a run
import type { ProjectPlace, ProjectRecord, RunLimits } from "@krapht/ork-core";
import {
  envProblems,
  missingProgramMessage,
  missingPrograms,
  onPath,
} from "@krapht/ork-nodes";
import type { Driver, Workflow } from "@krapht/ork-schema";

import { prepareCheckout } from "./checkout.ts";
import { limitsRefusal, runLimits } from "./limits.ts";
import { debugChecks } from "./load-runtime.ts";
import { localLockNotes } from "./lock-notes.ts";
import { modelRefusals } from "./model-check.ts";
import { noteLines } from "./node-notes.ts";
import {
  budgetWarningLines,
  runReadyDriver,
  unfitLines,
} from "./ready-driver.ts";
import type { RunWorkflowOptions } from "./workflow.ts";

type Inputs = Parameters<typeof prepareCheckout>[2];
type Checkout = Extract<
  Awaited<ReturnType<typeof prepareCheckout>>,
  { ok: true }
>;

export type Ready =
  | { ok: false; lines: string[] }
  | (Checkout & {
      limits: () => RunLimits;
      /** The driver for the nodes that name none, when some do. */
      readyDriver?: Driver;
    });

export const preflight = async (
  options: RunWorkflowOptions,
  given: {
    workflow: Workflow;
    /** The workflow as it runs: agents and the project's rules filled in. */
    effective: Workflow;
    place: ProjectPlace;
    projects: readonly ProjectRecord[];
    inputs: Inputs;
    /** The run has its own root (a worktree at its base). */
    runRoot?: boolean;
  },
): Promise<Ready> => {
  const { workflow, place, projects } = given;
  const installed =
    options.installed ??
    (options.tools === undefined ? (p: string) => onPath(p) : () => true);
  const missing = missingPrograms(workflow, installed);
  if (missing.length > 0) {
    return { ok: false, lines: missingProgramMessage(missing) };
  }
  const unset = envProblems(
    workflow,
    place,
    projects,
    options.resume?.history,
    options.err,
  );
  if (unset.length > 0) return { ok: false, lines: unset };
  const limits = runLimits(options.store, place, options.home);
  const refused = limitsRefusal(limits, workflow, options.resume?.history);
  if (refused.length > 0) return { ok: false, lines: refused };
  const debug = debugChecks(place.root, options.err);
  if (debug.length > 0) return { ok: false, lines: debug };
  const driver = await runReadyDriver(given.effective, {
    override: options.driver,
    recorded: options.resume?.settings.readyDriver,
    checks: options.driverChecks,
    allowed: options.allowUnproven,
  });
  if (!driver.ok) return { ok: false, lines: driver.lines };
  if (driver.line !== undefined) options.err(driver.line);
  const unfit = unfitLines(given.effective, options.drivers, {
    override: options.driver,
    ready: driver.driver ?? options.resume?.settings.readyDriver,
  });
  if (unfit.length > 0) return { ok: false, lines: unfit };
  const unknownModels = await modelRefusals(
    given.effective,
    {
      override: options.driver,
      ready: driver.driver ?? options.resume?.settings.readyDriver,
    },
    options.modelList,
  );
  if (unknownModels.length > 0) return { ok: false, lines: unknownModels };
  const budget = budgetWarningLines(given.effective, options.drivers, {
    override: options.driver,
    ready: driver.driver ?? options.resume?.settings.readyDriver,
  });
  for (const line of noteLines(budget)) options.err(line);
  const checkout = await prepareCheckout(
    workflow,
    {
      ...options,
      cwd: place.root,
      // A resume, a handed-over base or a run root already has its commit.
      fetch:
        options.resume === undefined &&
        options.baseRef === undefined &&
        given.runRoot !== true,
      runRoot: given.runRoot === true,
    },
    given.inputs,
  );
  if (!checkout.ok) return { ok: false, lines: checkout.lines };
  // The repo the run's locks are keyed by (workflow.ts: `root ?? place.root`).
  const local = await localLockNotes(
    workflow,
    given.inputs,
    checkout.root ?? place.root,
  );
  for (const line of noteLines(local)) options.err(line);
  return {
    ...checkout,
    // A handed-over or recorded base wins over `git.base` resolved again.
    base: options.baseRef ?? options.resume?.settings.baseRef ?? checkout.base,
    limits: limits.now,
    ...(driver.driver === undefined ? {} : { readyDriver: driver.driver }),
  };
};
