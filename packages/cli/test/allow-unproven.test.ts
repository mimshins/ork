/**
 * @file Tests for `--allow-unproven <driver>` on `ork run` and `ork validate`:
 *   the one unproven driver a gate run may use passes the proven check only;
 *   its tool must still be ready for `--driver`, every capability refusal
 *   holds, it is never the ready driver, and a run records it so a resume keeps
 *   it. The `codex` tool is a fake on `PATH`.
 */

import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { type EventStore, openStore, resumable } from "@krapht/ork-core";
import { parseWorkflow, type Workflow } from "@krapht/ork-schema";
import { afterEach, describe, expect, it, vi } from "vitest";

import { runNode, runWorkflowFile } from "../src/index.ts";
import { driverDiagnostics } from "../src/run/driver-check.ts";
import {
  type DriverChecks,
  overrideRefusal,
  runReadyDriver,
} from "../src/run/ready-driver.ts";
import { readyOnly, standInDrivers } from "./fixtures/drivers.ts";

const GATE = "codex-app-server";
const WARNING = `Warning: --allow-unproven ${GATE}: Ork has not proven this driver on a real session. Its tool rules, pauses, budgets and output reading may not hold. Use it only for a gate run.`;
const UNPROVEN = `node \`build\` runs on driver \`${GATE}\`, which is not yet proven on a real session`;

/** The stand-ins, with only the gate driver not yet proven. */
const gateDrivers = standInDrivers.map(d =>
  Object.assign({}, d, { proven: d.id !== GATE }),
);

/** As `gateDrivers`, and the gate driver has no turn limit. */
const gateNoTurns = gateDrivers.map(d =>
  Object.assign({}, d, {
    capabilities: Object.assign({}, d.capabilities, {
      turnLimit: d.id !== GATE,
    }),
  }),
);

const yamlOf = (extra: string): string =>
  `schemaVersion: 1\nname: notes\nnodes:\n  build:\n    type: agent.worker\n    isolation: shared\n    prompt: go\n${extra}`;

const workflowOf = (yaml: string): Workflow => {
  const parsed = parseWorkflow(yaml);
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.diagnostics));
  return parsed.workflow;
};

const unasked = () => Promise.reject(new Error("the drivers' checks ran"));

/** No checks injected: the real ones run, against the `PATH` a test sets. */
const real: { checks?: DriverChecks } = {};

/** A folder for `PATH` holding only a fake `codex` that is signed in or not. */
const fakeCodex = (signedIn: boolean): string => {
  const dir = mkdtempSync(path.join(tmpdir(), "ork-fake-codex-"));
  writeFileSync(
    path.join(dir, "codex"),
    `#!/bin/sh\nif [ "$1" = "--version" ]; then echo "codex-cli 0.200.0"; exit 0; fi\nexit ${signedIn ? "0" : "1"}\n`,
    { mode: 0o755 },
  );
  return dir;
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("ork validate --allow-unproven", () => {
  it.each([
    ["driver:", `    driver: ${GATE}\n`],
    ["a model prefix", `    model: ${GATE}.gpt-x\n`],
  ])(
    "lifts the proven refusal of a node naming it by %s",
    async (_how, extra) => {
      const workflow = workflowOf(yamlOf(extra));
      const options = { drivers: gateDrivers, checks: unasked };
      expect(
        (await driverDiagnostics(workflow, options)).map(d => d.message),
      ).toEqual([UNPROVEN]);
      expect(
        await driverDiagnostics(workflow, { ...options, allowUnproven: GATE }),
      ).toEqual([]);
    },
  );

  it("lifts it for --driver too", async () => {
    expect(
      await driverDiagnostics(workflowOf(yamlOf("")), {
        override: GATE,
        drivers: gateDrivers,
        checks: unasked,
        allowUnproven: GATE,
      }),
    ).toEqual([]);
  });

  it("keeps every capability refusal", async () => {
    const found = await driverDiagnostics(
      workflowOf(yamlOf(`    driver: ${GATE}\n    maxTurns: 4\n`)),
      { drivers: gateNoTurns, checks: unasked, allowUnproven: GATE },
    );
    expect(found.map(d => d.message)).toEqual([
      `node \`build\` sets maxTurns, but driver \`${GATE}\` has no turn limit`,
    ]);
  });
});

describe("--driver's readiness with --allow-unproven", () => {
  it("passes a signed-in tool only with the allowance", async () => {
    vi.stubEnv("PATH", fakeCodex(true));
    expect(await overrideRefusal(GATE, real.checks, GATE)).toEqual([]);
    const refused = await overrideRefusal(GATE, real.checks);
    expect(refused[0]).toContain(`--driver ${GATE}: ${GATE} isn't ready here`);
  });

  it("still stops on a signed-out or missing tool", async () => {
    vi.stubEnv("PATH", fakeCodex(false));
    const signedOut = await overrideRefusal(GATE, real.checks, GATE);
    expect(signedOut[0]).toContain("not logged in");
    vi.stubEnv("PATH", mkdtempSync(path.join(tmpdir(), "ork-empty-")));
    const missing = await overrideRefusal(GATE, real.checks, GATE);
    expect(missing[0]).toContain("codex CLI not found");
  });

  it("never makes it the ready driver for a node naming none", async () => {
    vi.stubEnv("PATH", fakeCodex(true));
    const chosen = await runReadyDriver(workflowOf(yamlOf("")), {
      allowed: GATE,
    });
    // The same tool serves the proven `codex` driver, which is taken instead.
    expect(chosen).toMatchObject({ ok: true, driver: "codex" });
  });
});

const start = (
  yaml: string,
  extra: Record<string, unknown> = {},
  store: EventStore = openStore(":memory:"),
) => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-unproven-")));
  writeFileSync(path.join(dir, "notes.ork.yaml"), yaml);
  const err: string[] = [];
  const started: string[] = [];
  return runWorkflowFile({
    file: "notes.ork.yaml",
    cwd: dir,
    inputs: [],
    inPlace: true,
    json: false,
    runId: "gate-run",
    runtime: driver => {
      started.push(driver);
      return Promise.reject(new Error("no session needed"));
    },
    driverChecks: readyOnly("claude-code"),
    drivers: gateDrivers,
    human: {
      ask: () => Promise.resolve("none"),
      permit: () => Promise.resolve({ allow: false, message: "no" }),
    },
    store,
    home: mkdtempSync(path.join(tmpdir(), "ork-home-")),
    out: () => {
      // The transcript isn't what these check.
    },
    err: line => {
      err.push(line);
    },
    ...extra,
  }).then(done => ({ ...done, err, started, store, dir }));
};

const settingsOf = (store: EventStore) =>
  store
    .events("gate-run")
    .map(({ event }) => event)
    .find(event => event.type === "run.started")?.settings;

/** One item, whose model names the gate driver once rendered. */
const ITEM = yamlOf(
  `    model: "{{item}}"\n    forEach: { items: ["${GATE}.gpt-x"] }\n`,
);

describe("ork run --allow-unproven", () => {
  it("starts a node naming the driver, and records the allowance", async () => {
    const done = await start(yamlOf(`    driver: ${GATE}\n`), {
      allowUnproven: GATE,
    });
    expect(done.started).toEqual([GATE]);
    expect(settingsOf(done.store)?.allowUnproven).toBe(GATE);
  });

  it("refuses the same node without it", async () => {
    const done = await start(yamlOf(`    driver: ${GATE}\n`));
    expect(done.started).toEqual([]);
    expect(done.err).toContain(UNPROVEN);
  });

  it("accepts a forEach item whose rendered model names it", async () => {
    expect((await start(ITEM, { allowUnproven: GATE })).started).toEqual([
      GATE,
    ]);
  });

  it("refuses that item without it", async () => {
    const done = await start(ITEM);
    expect(done.started).toEqual([]);
    expect(settingsOf(done.store)?.allowUnproven).toBeUndefined();
  });

  it("gives a node naming no driver the ready one, not the allowed one", async () => {
    const done = await start(yamlOf(""), { allowUnproven: GATE });
    expect(done.started).toEqual(["claude-code"]);
  });
});

/** The stored run's resume state; its failed node runs again. */
const resumeOf = (store: EventStore) => {
  const [run] = store.runs();
  if (run === undefined) throw new Error("no run");
  const ready = resumable(store, run, {});
  if (!ready.ok) throw new Error(ready.error);
  return ready.state;
};

describe("a resume of a run started with --allow-unproven", () => {
  const yaml = yamlOf(`    driver: ${GATE}\n`);

  it("keeps the allowance without the flag, and warns again", async () => {
    const first = await start(yaml, { allowUnproven: GATE });
    expect(first.err).not.toContain(WARNING);
    const again = await start(
      yaml,
      { cwd: first.dir, resume: resumeOf(first.store) },
      first.store,
    );
    expect(again.started).toEqual([GATE]);
    expect(again.err).toContain(WARNING);
  });

  it("does nothing once its driver is proven", async () => {
    const first = await start(yaml, { allowUnproven: GATE });
    const again = await start(
      yaml,
      {
        cwd: first.dir,
        resume: resumeOf(first.store),
        drivers: standInDrivers,
      },
      first.store,
    );
    expect(again.started).toEqual([GATE]);
    expect(again.err).not.toContain(WARNING);
  });

  it("is never taken by a new run in the same store", async () => {
    const first = await start(yaml, { allowUnproven: GATE });
    const fresh = await start(yaml, { runId: "fresh" }, first.store);
    expect(fresh.started).toEqual([]);
    expect(fresh.err).toContain(UNPROVEN);
  });
});

/** A project whose `notes` only calls its workflow `child`. */
const callerProject = (): { dir: string; yaml: string } => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-unproven-")));
  const yaml =
    "schemaVersion: 1\nname: notes\nnodes:\n  call: { type: workflow.call, workflow: child }\n";
  // Marks the project's root; the run is in place, so git isn't asked.
  mkdirSync(path.join(dir, ".git"));
  mkdirSync(path.join(dir, ".ork", "workflows"), { recursive: true });
  writeFileSync(path.join(dir, "notes.ork.yaml"), yaml);
  writeFileSync(
    path.join(dir, ".ork", "workflows", "child.ork.yaml"),
    'schemaVersion: 1\nname: child\nnodes:\n  say: { type: tool.shell, command: "true" }\n',
  );
  return { dir, yaml };
};

describe("a run called by a run with --allow-unproven", () => {
  it("is started with the same allowance", async () => {
    const { dir, yaml } = callerProject();
    const called: (readonly string[])[] = [];
    await start(yaml, {
      cwd: dir,
      allowUnproven: GATE,
      // Records what the called run would start with, and starts nothing.
      detach: ({ args }: { args: readonly string[] }) => {
        called.push(args);
        return Promise.resolve({ ok: false, error: "not started here" });
      },
    });
    expect(called).toHaveLength(1);
    expect(called[0]?.join(" ")).toContain(`--allow-unproven ${GATE}`);
  });
});

describe("ork run --node --allow-unproven", () => {
  it("starts the node on the driver it names, and records the allowance", async () => {
    const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-unproven-")));
    writeFileSync(
      path.join(dir, "notes.ork.yaml"),
      yamlOf(`    driver: ${GATE}\n`),
    );
    const started: string[] = [];
    const store = openStore(":memory:");
    await runNode({
      file: "notes.ork.yaml",
      cwd: dir,
      nodeId: "build",
      inputs: [],
      inPlace: true,
      json: false,
      runId: "gate-run",
      allowUnproven: GATE,
      runtime: driver => {
        started.push(driver);
        return Promise.reject(new Error("no session needed"));
      },
      driverChecks: unasked,
      drivers: gateDrivers,
      store,
      home: mkdtempSync(path.join(tmpdir(), "ork-home-")),
      out: () => {
        // The transcript isn't what this checks.
      },
      err: () => {
        // Nor its notes.
      },
    }).catch(() => null);
    expect(started).toEqual([GATE]);
    expect(settingsOf(store)?.allowUnproven).toBe(GATE);
  });
});

describe("--driver <unproven> --allow-unproven, with the real checks", () => {
  it("starts a run once the signed-in tool passes its proven check", async () => {
    vi.stubEnv("PATH", fakeCodex(true));
    const done = await start(yamlOf(""), {
      driver: GATE,
      allowUnproven: GATE,
      driverChecks: real.checks,
    });
    expect(done.started).toEqual([GATE]);
  });

  it("starts run --node the same way", async () => {
    vi.stubEnv("PATH", fakeCodex(true));
    const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-unproven-")));
    writeFileSync(path.join(dir, "notes.ork.yaml"), yamlOf(""));
    const started: string[] = [];
    await runNode({
      file: "notes.ork.yaml",
      cwd: dir,
      nodeId: "build",
      inputs: [],
      inPlace: true,
      json: false,
      driver: GATE,
      allowUnproven: GATE,
      runtime: driver => {
        started.push(driver);
        return Promise.reject(new Error("no session needed"));
      },
      drivers: gateDrivers,
      store: openStore(":memory:"),
      home: mkdtempSync(path.join(tmpdir(), "ork-home-")),
      out: () => {
        // The transcript isn't what this checks.
      },
      err: () => {
        // Nor its notes.
      },
    }).catch(() => null);
    expect(started).toEqual([GATE]);
  });
});
