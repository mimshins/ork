/**
 * @file Tests for the machine-wide cap on top-level runs: with two run slots a
 *   third run queues before its first node, says who holds the slots, and
 *   starts once one of them ends; a run with no run slots (a called run) is not
 *   capped; a queued run that is stopped ends without a node; a dead holder's
 *   slot is taken over; `ORK_MAX_RUNS` sets the count, and one slot serializes
 *   two runs.
 */

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { parseWorkflow } from "@krapht/ork-schema";
import { describe, expect, it } from "vitest";

import {
  type CompiledGraph,
  compileWorkflow,
  defaultMaxRuns,
  fileSlotLedger,
  machineRunLedger,
  maxRuns,
  type NodeExecutor,
  type RunEvent,
  runQueueOf,
  runWaitLine,
  type SlotLedger,
  startRun,
} from "../src/index.ts";

const compile = (): CompiledGraph => {
  const parsed = parseWorkflow(
    "schemaVersion: 1\nname: t\nnodes:\n  a: { type: agent.worker, prompt: a }\nedges: []\n",
  );
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.diagnostics));
  const { graph, diagnostics } = compileWorkflow(parsed.workflow);
  if (graph === null) throw new Error(JSON.stringify(diagnostics));
  return graph;
};

const graph = compile();

/** Each run's node holds until `end(run)` lets it finish. */
const nodes = () => {
  const started: string[] = [];
  const ends = new Map<string, PromiseWithResolvers<void>>();
  const endOf = (run: string) => {
    const made = ends.get(run) ?? Promise.withResolvers<void>();
    ends.set(run, made);
    return made;
  };
  const executor: NodeExecutor = async context => {
    started.push(context.runId);
    await endOf(context.runId).promise;
    return { ok: true, output: { status: "pass", summary: "ok" } };
  };
  return {
    executor,
    started,
    end: (run: string) => {
      endOf(run).resolve();
    },
  };
};

const ledgerOf = (slots: number): SlotLedger =>
  fileSlotLedger({
    dir: mkdtempSync(path.join(tmpdir(), "ork-run-slots-")),
    slots,
    pollMs: 10,
  });

const start = (
  runId: string,
  executor: NodeExecutor,
  runSlots?: SlotLedger,
) => {
  const events: RunEvent[] = [];
  const handle = startRun({
    graph,
    runId,
    inputs: {},
    cwd: mkdtempSync(path.join(tmpdir(), "ork-run-cap-")),
    executors: { "agent.worker": executor },
    human: {
      permit: () => Promise.resolve({ allow: true }),
      ask: () => Promise.resolve(""),
    },
    onEvent: event => {
      events.push(event);
    },
    ...(runSlots === undefined ? {} : { runSlots }),
  });
  return { handle, events, types: () => events.map(e => e.type) };
};

const tick = () => sleep(60);

describe("the machine-wide run cap", () => {
  it("queues a third run until one of two ends, saying who holds the slots", async () => {
    const ledger = ledgerOf(2);
    const { executor, started, end } = nodes();
    const one = start("r1", executor, ledger);
    await tick();
    const two = start("r2", executor, ledger);
    await tick();
    const three = start("r3", executor, ledger);
    await tick();
    expect(started).toEqual(["r1", "r2"]);
    expect(three.types()).toEqual(["run.started", "run.queued"]);
    expect(runQueueOf(three.events)).toEqual(["r1", "r2"]);
    expect(runWaitLine(["r1", "r2"])).toBe(
      "waiting for a run slot, held by r1, r2",
    );

    end("r1");
    await one.handle.done;
    await tick();
    expect(started).toEqual(["r1", "r2", "r3"]);
    expect(three.types()).toContain("run.admitted");
    expect(runQueueOf(three.events)).toBeUndefined();

    end("r2");
    end("r3");
    await Promise.all([two.handle.done, three.handle.done]);
    expect(ledger.holders()).toEqual([]);
  });

  it("does not cap a run without run slots, as a called run is", async () => {
    const ledger = ledgerOf(1);
    const { executor, started, end } = nodes();
    const top = start("top", executor, ledger);
    await tick();
    const called = start("called", executor);
    await tick();
    expect(started).toEqual(["top", "called"]);
    expect(called.types()).not.toContain("run.queued");
    end("top");
    end("called");
    await Promise.all([top.handle.done, called.handle.done]);
  });

  it("ends a queued run that is stopped without starting a node", async () => {
    const ledger = ledgerOf(1);
    const { executor, started, end } = nodes();
    const first = start("r1", executor, ledger);
    await tick();
    const queued = start("r2", executor, ledger);
    await tick();
    queued.handle.interrupt();
    const result = await queued.handle.done;
    expect(result.status).toBe("interrupted");
    expect(started).toEqual(["r1"]);
    expect(queued.types()).toEqual([
      "run.started",
      "run.queued",
      "run.finished",
    ]);
    expect(ledger.holders().map(held => held.run)).toEqual(["r1"]);
    end("r1");
    await first.handle.done;
    expect(ledger.holders()).toEqual([]);
  });

  it("takes over the slot of a holder whose process is gone", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "ork-run-slots-"));
    const dead = { id: "x", run: "dead", node: "", pid: 2 ** 30 };
    writeFileSync(path.join(dir, "slot-0.json"), JSON.stringify(dead));
    const ledger = fileSlotLedger({ dir, slots: 1, pollMs: 10 });
    expect(ledger.holders()).toEqual([dead]);
    const { executor, started, end } = nodes();
    const run = start("r1", executor, ledger);
    await tick();
    expect(started).toEqual(["r1"]);
    end("r1");
    await run.handle.done;
  });

  it("reads ORK_MAX_RUNS, and one slot serializes two runs", async () => {
    expect(maxRuns({ ORK_MAX_RUNS: "3" })).toBe(3);
    expect(
      ["0", "-1", "1.5", "lots", undefined].map(value =>
        maxRuns({ ORK_MAX_RUNS: value }),
      ),
    ).toEqual(Array.from({ length: 5 }, () => defaultMaxRuns()));
    expect(defaultMaxRuns()).toBeGreaterThanOrEqual(2);

    const ledger = machineRunLedger({
      home: mkdtempSync(path.join(tmpdir(), "ork-home-")),
      env: { ORK_MAX_RUNS: "1" },
    });
    const { executor, started, end } = nodes();
    const one = start("r1", executor, ledger);
    await tick();
    const two = start("r2", executor, ledger);
    await sleep(700);
    expect(started).toEqual(["r1"]);
    end("r1");
    await one.handle.done;
    await sleep(700);
    expect(started).toEqual(["r1", "r2"]);
    end("r2");
    await two.handle.done;
  });
});
