/**
 * @file The machine-wide cap on top-level runs: every `ork run`, detached run
 *   and resume on the machine shares a few run slots (`ORK_MAX_RUNS`), so many
 *   runs at once queue, first come, first served, instead of thrashing the
 *   machine. The heavy slots' ledger, in its own folder. A called run takes
 *   none: its caller holds one while it waits for it. A queued run says so with
 *   `run.queued` and `run.admitted`.
 */

import { availableParallelism, homedir } from "node:os";
import path from "node:path";

import type { RunEvent } from "../run/types.ts";
import { fileSlotLedger, type SlotLedger } from "./slot-ledger.ts";

/** A third of the cores, and never less than 2: 4 on 12 cores. */
export const defaultMaxRuns = (): number =>
  Math.max(2, Math.floor(availableParallelism() / 3));

/** `ORK_MAX_RUNS` as a count; anything but a positive integer is the default. */
export const maxRuns = (
  env: Readonly<Record<string, string | undefined>> = process.env,
): number => {
  const count = Number(env["ORK_MAX_RUNS"]);
  return Number.isInteger(count) && count > 0 ? count : defaultMaxRuns();
};

/** The machine's run slots: `~/.ork/run-slots`, `ORK_MAX_RUNS` slots. */
export const machineRunLedger = (
  options: {
    home?: string;
    env?: Readonly<Record<string, string | undefined>>;
  } = {},
): SlotLedger =>
  fileSlotLedger({
    dir: path.join(options.home ?? homedir(), ".ork", "run-slots"),
    slots: maxRuns(options.env),
  });

/** A run's wait for a run slot, as `ork ps`, `ork logs` and the UI say it. */
export const runWaitLine = (holders: readonly string[]): string =>
  holders.length === 0
    ? "waiting for a run slot"
    : `waiting for a run slot, held by ${holders.join(", ")}`;

/**
 * Who held the run slots as a run queued for one, while it waits for its turn
 * now; `undefined` once it has one, or never queued.
 */
export const runQueueOf = (
  events: readonly RunEvent[],
): string[] | undefined => {
  let holders: string[] | undefined;
  for (const event of events) {
    if (event.type === "run.queued") holders = event.holders;
    else if (
      event.type === "run.admitted" ||
      event.type === "run.started" ||
      event.type === "run.finished"
    ) {
      holders = undefined;
    }
  }
  return holders;
};
