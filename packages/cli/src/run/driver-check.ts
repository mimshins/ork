/**
 * @file `ork validate`'s driver check: each session node against what its
 *   driver declares (core's `driver-needs.ts`), for `--driver` if given, else
 *   the driver a run would take, the one ready here (`ready-driver.ts`). Also
 *   the `--driver` and `--allow-unproven` values `ork run` and `validate`
 *   take.
 */

import {
  allowUnproven,
  budgetWarnings,
  type DriverNeeds,
  driverQueues,
  driverRefusals,
  namingNoDriver,
} from "@krapht/ork-core";
import {
  AGENT_DRIVERS,
  DRIVER_IDS,
  readyDriver,
} from "@krapht/ork-integrations";
import {
  type Diagnostic,
  type Driver,
  DriverSchema,
  type Locate,
  retiredDriverHint,
  type Workflow,
} from "@krapht/ork-schema";

import { badDriver, isDriver } from "./drivers.ts";
import { checksHere, type DriverChecks } from "./ready-driver.ts";

export const driverDiagnostics = async (
  workflow: Workflow,
  options: {
    override?: Driver | undefined;
    checks?: DriverChecks | undefined;
    drivers?: readonly DriverNeeds[] | undefined;
    locate?: Locate | undefined;
    /** `--allow-unproven`: this driver's proven refusal is lifted. */
    allowUnproven?: Driver | undefined;
  },
): Promise<Diagnostic[]> => {
  // A look at the machine's tools only when a node leaves the driver open: a
  // run takes the one ready here, which may not serve it or be proven.
  // shortcut: no cached readiness exists, so this runs the drivers' checks
  // each time; cache it if validate grows slow.
  const looks =
    options.override === undefined && namingNoDriver(workflow).length > 0;
  const ready = looks
    ? readyDriver(await (options.checks ?? checksHere)())
    : undefined;
  // The ready search above keeps the plain checks: an allowed driver is never taken.
  const drivers = allowUnproven(
    options.drivers ?? AGENT_DRIVERS,
    options.allowUnproven,
  );
  const choice = {
    override: options.override,
    ready: ready?.ok === true ? ready.driver : undefined,
  };
  const at = (
    node: string,
    severity: Diagnostic["severity"],
    code: string,
    message: string,
  ) => {
    const path = ["nodes", node];
    const found: Diagnostic = { severity, code, message, path };
    const place = options.locate?.(path);
    if (place !== null && place !== undefined) {
      found.line = place.line;
      found.column = place.column;
    }
    return found;
  };
  return [
    ...driverRefusals(workflow, drivers, choice).map(({ node, message }) =>
      at(node, "error", "driver.unfit", message),
    ),
    // A dollar budget a driver can't keep is a warning, not a refusal.
    ...budgetWarnings(workflow, drivers, choice).map(({ node, message }) =>
      at(node, "warning", "driver.budget", message),
    ),
    // An owner's queue is a refusal above; siblings only wait.
    ...driverQueues(workflow, drivers, choice)
      .filter(found => found.owner === undefined)
      .flatMap(({ nodes, message }) =>
        nodes
          .slice(0, 1)
          .map(node => at(node, "warning", "driver.queues", message)),
      ),
  ];
};

/** `--allow-unproven`, as `ork run` and `ork validate` take it. */
export const ALLOW_UNPROVEN_ARG = {
  type: "string",
  description:
    "Allow this one unproven driver, for a gate run: a run's resumes and called runs keep it (warns)",
} as const;

/** What a run with an allowance says on stderr each time it starts. */
export const unprovenWarning = (id: Driver): string =>
  `Warning: --allow-unproven ${id}: Ork has not proven this driver on a real session. Its tool rules, pauses, budgets and output reading may not hold. Use it only for a gate run.`;

/**
 * `--allow-unproven`'s driver, with its warning said; a proven one gets a note
 * and changes nothing. `null` once an unknown one is said.
 */
export const unprovenFlag = (
  value: string | undefined,
  err: (line: string) => void,
): Driver | undefined | null => {
  if (value === undefined) return undefined;
  const found = AGENT_DRIVERS.find(d => d.id === value);
  if (found === undefined) {
    err(
      `--allow-unproven must be one of ${DRIVER_IDS.join(", ")}, got \`${value}\``,
    );
    return null;
  }
  if (found.proven) {
    err(
      `Note: --allow-unproven ${value}: ${value} is proven, so the flag changes nothing.`,
    );
    return undefined;
  }
  err(unprovenWarning(found.id));
  return found.id;
};

/**
 * `ork run`'s `--driver` and `--allow-unproven` as typed, or `null` once a bad
 * value is said. The warning goes out at every start: here, before `--yolo`'s
 * y/N and before a detached copy, which says it again in its log.
 */
export const runDriverFlags = (
  args: { driver?: string | undefined; "allow-unproven"?: string | undefined },
  err: (line: string) => void,
): { driver?: Driver; allowed?: Driver } | null => {
  if (args.driver !== undefined && !isDriver(args.driver)) {
    err(badDriver(args.driver));
    return null;
  }
  const allowed = unprovenFlag(args["allow-unproven"], err);
  if (allowed === null) return null;
  return {
    ...(args.driver === undefined ? {} : { driver: args.driver }),
    ...(allowed === undefined ? {} : { allowed }),
  };
};

/** The `--driver` value, or why it is not a driver. */
export const driverArg = (
  value?: string,
): { ok: true; driver?: Driver } | { ok: false; error: string } => {
  if (value === undefined) return { ok: true };
  const parsed = DriverSchema.safeParse(value);
  return parsed.success
    ? { ok: true, driver: parsed.data }
    : {
        ok: false,
        error: `--${retiredDriverHint(value) ?? `driver must be one of ${DRIVER_IDS.join(", ")}, got \`${value}\``}`,
      };
};
