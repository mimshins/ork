/**
 * @file The driver a run takes for the session nodes that name none (core's
 *   `driver.ts` has the whole rule): the one `ork doctor`'s own checks find
 *   ready on this machine, said in one line. With none ready, the run stops
 *   before any session starts, with the hints `ork doctor` gives. A resumed run
 *   keeps the driver it recorded. `--driver <id>` skips that look but checks
 *   that one driver's tool, and stops the run the same way when it isn't
 *   ready.
 */

import {
  allowUnproven,
  type DriverNeeds,
  budgetWarnings,
  driverRefusals,
  namingNoDriver,
} from "@krapht/ork-core";
import {
  AGENT_DRIVERS,
  type DriverCheck,
  driverChecks,
  readyDriver,
  whyReady,
} from "@krapht/ork-integrations";
import type { Driver, Workflow } from "@krapht/ork-schema";

import { exec } from "../doctor/checks.ts";

/**
 * The drivers' checks, or only `only`'s when given; tests pass their own, so no
 * real tool runs (a fake may ignore `only`: the caller picks its driver out).
 */
export type DriverChecks = (only?: Driver) => Promise<DriverCheck[]>;

/** The real checks: the tools on this machine and its environment. */
export const checksHere: DriverChecks = only =>
  only === undefined
    ? driverChecks(exec, process.env)
    : Promise.all(
        AGENT_DRIVERS.filter(({ id }) => id === only).map(async driver => ({
          id: driver.id,
          result: await driver.doctor(exec, process.env),
        })),
      );

/**
 * `only`'s check as if it were proven, for `--allow-unproven`: an unproven
 * driver's own check is never `ok`, though its tool is found and signed in.
 */
const provenCheck: DriverChecks = only =>
  Promise.all(
    AGENT_DRIVERS.filter(({ id }) => id === only).map(async driver => ({
      id: driver.id,
      result: await (driver.asProven?.() ?? driver).doctor(exec, process.env),
    })),
  );

/**
 * What stops a run on `--driver <id>`: its own doctor check isn't `ok`, so its
 * tool isn't found or isn't signed in. Empty when it is ready. Drivers named on
 * nodes aren't looked at here; they can sit on a branch that never runs.
 * `allowed` (`--allow-unproven`) checks that driver as if it were proven.
 */
export const overrideRefusal = async (
  id: Driver,
  checks: DriverChecks | undefined,
  allowed?: Driver,
): Promise<string[]> => {
  const real = allowed === id ? provenCheck : checksHere;
  const found = (await (checks ?? real)(id)).find(c => c.id === id);
  if (found === undefined || found.result.status === "ok") return [];
  const { detail, hint } = found.result;
  return [
    `--driver ${id}: ${id} isn't ready here (${detail}).`,
    ...(hint === undefined ? [] : [hint]),
    "See `ork doctor`.",
  ];
};

export type ReadyChoice =
  | {
      ok: true;
      /** For the nodes that name none; absent when every node names one. */
      driver?: Driver;
      /** What to say, when the run had to look. */
      line?: string;
    }
  | { ok: false; lines: string[] };

const subject = (names: readonly string[], all: boolean): string => {
  if (all) return "No driver is named, so the run uses";
  const [only] = names;
  return names.length === 1 && only !== undefined
    ? `${only} names no driver, so it uses`
    : `${names.join(", ")} name no driver, so they use`;
};

/**
 * The driver for `names`, the session nodes that name none, from `checks`.
 * `all` says whether they are every session node of the run.
 */
export const chooseReadyDriver = (
  names: readonly string[],
  all: boolean,
  checks: readonly DriverCheck[],
): ReadyChoice => {
  const ready = readyDriver(checks);
  if (!ready.ok) {
    return {
      ok: false,
      lines: [
        `No agent driver is ready here, and ${names.join(", ")} ${names.length === 1 ? "names" : "name"} none.`,
        ...ready.hints,
        "See `ork doctor`.",
      ],
    };
  }
  const why =
    ready.ready === 1
      ? `the one ready here (${ready.detail})`
      : whyReady(ready);
  return {
    ok: true,
    driver: ready.driver,
    line: `${subject(names, all)} the ${ready.driver} driver: ${why}.`,
  };
};

/**
 * What a run takes for its session nodes that name no driver: nothing when
 * `--driver` overrides them all or each names one; the driver a resumed run
 * recorded; otherwise the one ready here.
 */
export const runReadyDriver = async (
  workflow: Workflow,
  options: {
    override?: Driver | undefined;
    recorded?: Driver | undefined;
    checks?: DriverChecks | undefined;
    /** `--allow-unproven`: only `--driver`'s check takes it as proven. */
    allowed?: Driver | undefined;
  },
): Promise<ReadyChoice> => {
  if (options.override !== undefined) {
    const lines = await overrideRefusal(
      options.override,
      options.checks,
      options.allowed,
    );
    return lines.length === 0 ? { ok: true } : { ok: false, lines };
  }
  const names = namingNoDriver(workflow);
  if (names.length === 0) return { ok: true };
  if (options.recorded !== undefined) {
    return { ok: true, driver: options.recorded };
  }
  const sessions = Object.values(workflow.nodes).filter(
    node => node.type === "agent.leader" || node.type === "agent.worker",
  ).length;
  return chooseReadyDriver(
    names,
    names.length === sessions,
    await (options.checks ?? checksHere)(),
  );
};

/**
 * `--allow-unproven`'s driver while it is still unproven in `drivers` (a
 * recorded allowance does nothing once its driver is proven), and the
 * descriptors every check then reads, with it as proven. The ready-driver
 * searches keep the plain checks, so it is never taken for a node naming none.
 */
export const allowance = (
  id: Driver | undefined,
  drivers: readonly DriverNeeds[] | undefined,
): { allowed?: Driver; drivers?: readonly DriverNeeds[] } => {
  const all = drivers ?? AGENT_DRIVERS;
  if (id === undefined || !all.some(d => d.id === id && !d.proven)) {
    return drivers === undefined ? {} : { drivers };
  }
  return { allowed: id, drivers: allowUnproven(all, id) };
};

/**
 * The driver `ork run --node` takes: `named` (what `--driver`, the node or its
 * model names; `--driver`'s tool checked ready, `allowed` as if proven), else
 * the one ready here, said in a line.
 */
export const nodeDriver = async (
  nodeId: string,
  named: Driver | undefined,
  options: {
    driver?: Driver | undefined;
    driverChecks?: DriverChecks | undefined;
    err: (line: string) => void;
  },
  allowed: Driver | undefined,
): Promise<{ ok: true; driver: Driver } | { ok: false; lines: string[] }> => {
  if (options.driver !== undefined && named === options.driver) {
    const refusal = await overrideRefusal(
      options.driver,
      options.driverChecks,
      allowed,
    );
    if (refusal.length > 0) return { ok: false, lines: refusal };
  }
  const ready =
    named === undefined
      ? chooseReadyDriver(
          [nodeId],
          true,
          await (options.driverChecks ?? checksHere)(),
        )
      : null;
  if (ready?.ok === false) return { ok: false, lines: ready.lines };
  if (ready?.line !== undefined) options.err(ready.line);
  const driver = named ?? ready?.driver;
  return driver === undefined
    ? { ok: false, lines: ["No agent driver is ready here."] }
    : { ok: true, driver };
};

/**
 * What stops a session node from running on its driver, one line each: the
 * driver's declared `capabilities` and `proven` against what the node asks
 * (`drivers` default: the real descriptors; tests pass their own).
 */
export const unfitLines = (
  workflow: Workflow,
  drivers: readonly DriverNeeds[] | undefined,
  choice: {
    override?: Driver | undefined;
    ready?: Driver | undefined;
    only?: string;
  },
): string[] =>
  driverRefusals(workflow, drivers ?? AGENT_DRIVERS, choice).map(
    ({ message }) => message,
  );

/**
 * What a dollar budget can't see on a session node's driver, one line each
 * (RFC-015): warnings, never a reason to refuse. Same arguments as
 * `unfitLines`.
 */
export const budgetWarningLines = (
  workflow: Workflow,
  drivers: readonly DriverNeeds[] | undefined,
  choice: {
    override?: Driver | undefined;
    ready?: Driver | undefined;
    only?: string;
  },
): string[] =>
  budgetWarnings(workflow, drivers ?? AGENT_DRIVERS, choice).map(
    ({ message }) => message,
  );
