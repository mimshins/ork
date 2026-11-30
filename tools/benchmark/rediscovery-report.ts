/**
 * @file The rediscovery measure's report (rediscovery.ts): the upper bound and
 *   the replaceable share in total, by workflow and by role, and the verdict
 *   against the bar fixed before measuring. It holds only names of workflows,
 *   roles and categories, days and numbers.
 */

import { r1, r2 } from "./json.ts";
import type { Cost } from "./rediscovery-cost.ts";

export type Window = { since: string; until: string };

export type Coverage = {
  sessions: number;
  measured: number;
  missing_by_role: Record<string, number>;
};

/** A measured session, or a recorded cost, of a role of a workflow. */
type Owned = { workflow: string; role: string };
export type Measured = Owned & { cost: Cost };
export type Recorded = Owned & { usd: number };

/** The bar, in percent, and the least transcript coverage that can decide. */
const OVERALL_BAR = 10;
const ROLE_BAR = 20;
const ROLE_SIZE = 10;
const COVERAGE_FLOOR = 0.5;

/**
 * `build` when the replaceable share reaches the overall bar, or the role bar
 * in a role of enough of the measured cost; every figure unrounded.
 */
export const verdictOf = (
  coverage: { sessions: number; measured: number },
  replaceable: number,
  roles: readonly { role: string; costShare: number; replaceable: number }[],
) => {
  if (coverage.measured < coverage.sessions * COVERAGE_FLOOR) {
    return { verdict: "inconclusive" as const, verdict_roles: [] };
  }
  const over = roles
    .filter(r => r.costShare >= ROLE_SIZE && r.replaceable >= ROLE_BAR)
    .map(r => r.role);
  return {
    verdict:
      replaceable >= OVERALL_BAR || over.length > 0
        ? ("build" as const)
        : ("dont-build" as const),
    verdict_roles: over,
  };
};

const sum = <T>(xs: readonly T[], of: (x: T) => number): number =>
  xs.reduce((s, x) => s + of(x), 0);

const percentOf = (part: number, whole: number): number =>
  whole === 0 ? 0 : (part / whole) * 100;

const replacedOf = (cost: Cost): number => cost.failed + cost.cli + cost.locate;

/** A group's unrounded percentages and estimated USD. */
const figures = (
  sessions: readonly Measured[],
  recorded: number,
  measuredUsd: number,
) => {
  const priced = sum(sessions, s => s.cost.priced);
  const share = (of: (cost: Cost) => number): number =>
    percentOf(
      sum(sessions, s => of(s.cost)),
      priced,
    );
  const upper = share(c => c.upper);
  const replaceable = share(replacedOf);
  return {
    costShare: percentOf(priced, measuredUsd),
    recorded,
    upper,
    upperUsd: (upper / 100) * recorded,
    replaceable,
    replaceableUsd: (replaceable / 100) * recorded,
    failed: share(c => c.failed),
    cli: share(c => c.cli),
    locate: share(c => c.locate),
  };
};

type Figures = ReturnType<typeof figures>;

const shareOf = (f: Figures) => ({
  cost_share_of_measured_percent: r1(f.costShare),
  estimated_cost_usd: r2(f.recorded),
  upper: { percent: r1(f.upper), usd: r2(f.upperUsd) },
  replaceable: {
    percent: r1(f.replaceable),
    usd: r2(f.replaceableUsd),
    failed: r1(f.failed),
    cli: r1(f.cli),
    locate: r1(f.locate),
  },
});

export const report = (
  window: Window,
  coverage: Coverage,
  sessions: readonly Measured[],
  recorded: readonly Recorded[],
) => {
  const measuredUsd = sum(sessions, s => s.cost.priced);
  const groups = (key: keyof Owned): [string, Figures][] =>
    [...new Set(sessions.map(s => s[key]))].toSorted().map(name => [
      name,
      figures(
        sessions.filter(s => s[key] === name),
        sum(
          recorded.filter(r => r[key] === name),
          r => r.usd,
        ),
        measuredUsd,
      ),
    ]);
  const roles = groups("role");
  const shares = (list: readonly [string, Figures][]) =>
    Object.fromEntries(list.map(([name, f]) => [name, shareOf(f)]));
  // The total's percentages are of the measured cost; its USD adds the roles'.
  const overall = figures(sessions, 0, measuredUsd);
  const total = {
    ...overall,
    recorded: sum(roles, ([, f]) => f.recorded),
    upperUsd: sum(roles, ([, f]) => f.upperUsd),
    replaceableUsd: sum(roles, ([, f]) => f.replaceableUsd),
  };
  return {
    window,
    coverage,
    total: shareOf(total),
    by_workflow: shares(groups("workflow")),
    by_role: shares(roles),
    ...verdictOf(
      coverage,
      overall.replaceable,
      roles.map(([role, f]) => ({
        role,
        costShare: f.costShare,
        replaceable: f.replaceable,
      })),
    ),
  };
};
