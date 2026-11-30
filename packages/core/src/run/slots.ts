/**
 * @file Session slots: at most `limits.concurrency` Claude sessions run at
 *   once. Queued activations take a free slot when the scheduler pumps;
 *   delegated children and leaders returning from `delegate` wait for one and
 *   are served first, so a leader waiting on its children never holds a slot
 *   they need. And the run's own turn on the machine: a top-level run takes a
 *   machine-wide run slot (`ORK_MAX_RUNS`) before its first node, first come,
 *   first served; `run.queued` names who holds them, `run.admitted` ends the
 *   wait, and the run's clock stands still meanwhile.
 */

import { isClaudeNode, type Node } from "@krapht/ork-schema";

import type { RunOptions, RunStatus } from "./handle.ts";
import type { SlotWaitClock } from "./machine.ts";

/** Only a Claude session takes a slot; tools and gates are not limited. */
export const needsSlot = (node: Node): boolean => isClaudeNode(node);

/** A call spends through its run, so it needs budget as a session does. */
export const spendsBudget = (node: Node): boolean =>
  needsSlot(node) || node.type === "workflow.call";

export type Slots = {
  /** At most this many sessions at once: `limits.concurrency`. */
  limit: number;
  /** Takes a slot if one is free and nobody is waiting for it. */
  tryTake: () => boolean;
  /** Waits for a slot. */
  take: () => Promise<void>;
  release: () => void;
};

export const createSlots = (limit: number, onFree: () => void): Slots => {
  let used = 0;
  const waiting: (() => void)[] = [];

  return {
    limit,
    tryTake: () => {
      if (used >= limit || waiting.length > 0) return false;
      used += 1;
      return true;
    },
    take: () => {
      if (used < limit && waiting.length === 0) {
        used += 1;
        return Promise.resolve();
      }
      const { promise, resolve } = Promise.withResolvers<void>();
      waiting.push(resolve);
      return promise;
    },
    release: () => {
      // A waiter inherits the slot, so `used` stays the same.
      const next = waiting.shift();
      if (next === undefined) {
        used -= 1;
        onFree();
      } else {
        next();
      }
    },
  };
};

/**
 * Takes the run's turn: at once without `runSlots` (a called run), else once a
 * run slot is free; then `ready` (the pump) starts its nodes. The slot goes
 * when the run is `done`; a run stopped while it waits takes none.
 */
export const admitRun = (
  options: Pick<RunOptions, "runSlots" | "onEvent">,
  run: {
    runId: string;
    clock: SlotWaitClock;
    stop: (status: RunStatus, reason: string) => void;
    stopping: AbortSignal;
    done: Promise<unknown>;
  },
  ready: () => void,
): { ready: () => boolean } => {
  const { runSlots: ledger, onEvent } = options;
  if (ledger === undefined) {
    queueMicrotask(ready);
    return { ready: () => true };
  }
  const { runId, stopping } = run;
  let release: (() => void) | undefined;
  let ended = false;
  void run.done.finally(() => {
    ended = true;
    release?.();
  });
  let queued = false;
  const onWait = (holders: { run: string }[]): void => {
    queued = true;
    onEvent({ type: "run.queued", holders: holders.map(held => held.run) });
  };
  const taken = (got: (() => void) | null): void => {
    if (got === null) return;
    // Stopped as it got the slot: the run is over, or about to be.
    if (ended || stopping.aborted) {
      got();
      return;
    }
    release = got;
    if (queued) onEvent({ type: "run.admitted" });
    ready();
  };
  void run.clock
    .waitFor(runId, () =>
      ledger.take(
        { run: runId, node: "", pid: process.pid },
        { signal: stopping, onWait },
      ),
    )
    .then(taken, (error: unknown) => {
      run.stop("failed", `couldn't take a run slot: ${String(error)}`);
      ready();
    });
  return { ready: () => release !== undefined };
};
