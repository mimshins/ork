/**
 * @file Tests what a repeat costs, the report's shares, the verdict against its
 *   bar, and the days the command takes.
 */

import { describe, expect, it } from "vitest";

import { sessionCost } from "../rediscovery-cost.ts";
import { report, verdictOf } from "../rediscovery-report.ts";
import {
  type Category,
  historyKeysOf,
  type SessionUnits,
  type Turn,
  type Unit,
} from "../rediscovery-units.ts";
import { windowOf } from "../rediscovery.ts";

const WINDOW = { since: "2026-11-01", until: "2026-11-30" };

const turn = (compactions = 0): Turn => ({
  model: "claude-sonnet-5-5",
  usage: { output_tokens: 1_000_000 },
  compactions,
});

const unit = (category: Category, more: Partial<Unit> = {}): Unit => ({
  category,
  key: category,
  result: "r",
  lines: [],
  workedOut: category === "cli" ? "cli" : undefined,
  chars: 400_000,
  turn: 1,
  ...more,
});

const costOf = (session: SessionUnits, earlier = session.units) =>
  sessionCost(session, new Set(earlier.flatMap(u => historyKeysOf(u))));

const turns = [turn(), turn(), turn()];

/** A turn that writes its cache for 5 minutes. */
const shortTurn = (): Turn =>
  Object.assign(turn(), {
    usage: {
      cache_creation: {
        ephemeral_5m_input_tokens: 1_000_000,
        ephemeral_1h_input_tokens: 0,
      },
    },
  });

describe("rediscovery cost", () => {
  // 100,000 tokens: $0.40 to write for an hour, $0.01 for the third turn to
  // read; each message costs $10.
  it("adds one write, the later reads and a wholly repeated turn", () => {
    const cost = costOf({ turns, units: [unit("locate")] });
    expect(cost.priced).toBeCloseTo(30);
    expect(cost.locate).toBeCloseTo(10.41);
    expect(cost.upper).toBeCloseTo(10.41);
  });

  it("stops the later reads at a compaction", () => {
    const compacted = [turn(), turn(), turn(1)];
    expect(
      costOf({ turns: compacted, units: [unit("locate")] }).locate,
    ).toBeCloseTo(10.4);
  });

  it("writes at the 5-minute rate when the session does", () => {
    const short = [shortTurn(), shortTurn(), shortTurn()];
    // Each message is $2.50, and so is a million tokens written.
    expect(
      costOf({ turns: short, units: [unit("locate")] }).locate,
    ).toBeCloseTo(2.5 + 0.25 + 0.01);
  });

  it("keeps the turn of a partly repeated read", () => {
    const lines = [
      { id: "a", chars: 1 },
      { id: "b", chars: 1 },
    ];
    const read = unit("read", { lines });
    const cost = costOf({ turns, units: [read] }, [
      { ...read, lines: lines.slice(0, 1) },
    ]);
    expect(cost.upper).toBeCloseTo(0.205);
    expect(cost.failed + cost.cli + cost.locate).toBe(0);
  });

  it("judges a turn's price for each bound on its own", () => {
    const cost = costOf({ turns, units: [unit("failed"), unit("read")] });
    expect(cost.upper).toBeCloseTo(10.82);
    expect(cost.failed).toBeCloseTo(0.41);
  });

  it("keeps a turn with a call that is not repeated", () => {
    const units = [unit("cli"), unit("excluded")];
    expect(costOf({ turns, units }).cli).toBeCloseTo(0.41);
  });

  it("caps both bounds at the session's price, never replaced over upper", () => {
    const units = (["failed", "cli", "locate", "read"] as const).map(c =>
      unit(c, { chars: 400_000_000 }),
    );
    const cost = costOf({ turns, units });
    expect(cost.upper).toBeCloseTo(cost.priced);
    expect(cost.failed + cost.cli + cost.locate).toBeCloseTo(cost.priced);
    expect(cost.failed).toBeCloseTo(cost.priced / 3);
  });
});

const verdict = (
  replaceable: number,
  costShare: number,
  inRole: number,
  measured = 10,
) =>
  verdictOf({ sessions: 10, measured }, replaceable, [
    { role: "build.review", costShare, replaceable: inRole },
  ]);

describe("rediscovery verdict", () => {
  it("says build at 10% overall, or 20% in a role of 10% of cost", () => {
    expect(verdict(10, 5, 0)).toEqual({ verdict: "build", verdict_roles: [] });
    expect(verdict(0, 10, 20)).toEqual({
      verdict: "build",
      verdict_roles: ["build.review"],
    });
  });

  it("says don't build just below, or for a small role", () => {
    expect(
      [verdict(9.999, 10, 19.999), verdict(9.999, 9.999, 20)].map(
        v => v.verdict,
      ),
    ).toEqual(["dont-build", "dont-build"]);
  });

  it("is inconclusive under half the transcripts", () => {
    expect(verdict(50, 50, 50, 4).verdict).toBe("inconclusive");
    expect(verdict(50, 50, 50, 5).verdict).toBe("build");
  });
});

const owned = (role: string) => ({ workflow: "build", role });

describe("rediscovery shares", () => {
  const coverage = { sessions: 2, measured: 2, missing_by_role: {} };
  const cost = { priced: 200, upper: 100, failed: 10, cli: 20, locate: 30 };

  it("splits the replaceable percent into its categories", () => {
    const out = report(
      WINDOW,
      coverage,
      [{ ...owned("build.review"), cost }],
      [{ ...owned("build.review"), usd: 50 }],
    );
    expect(out.total).toEqual({
      cost_share_of_measured_percent: 100,
      estimated_cost_usd: 50,
      upper: { percent: 50, usd: 25 },
      replaceable: { percent: 30, usd: 15, failed: 5, cli: 10, locate: 15 },
    });
  });

  it("takes each role's USD from its own cost, and adds them for all", () => {
    const none = { priced: 200, upper: 0, failed: 0, cli: 0, locate: 0 };
    const out = report(
      WINDOW,
      coverage,
      [
        { ...owned("build.implement"), cost: none },
        { ...owned("build.review"), cost },
      ],
      [
        { ...owned("build.implement"), usd: 90 },
        { ...owned("build.review"), usd: 10 },
      ],
    );
    expect(out.by_role["build.review"]?.replaceable.usd).toBe(3);
    expect(out.total.replaceable).toMatchObject({ percent: 15, usd: 3 });
    expect(out.total.estimated_cost_usd).toBe(100);
    // The workflow's share is of its whole recorded cost.
    expect(out.by_workflow["build"]?.replaceable.usd).toBe(15);
  });

  // Overall stays under its bar, so only the review role can say build; 9.97%
  // of the cost shows as 10 and must not count as 10.
  it.each([
    { priced: 1200, shares: [88, 12], verdict: "build", over: true },
    { priced: 997, shares: [90, 10], verdict: "dont-build", over: false },
  ])(
    "judges a role of $priced in 10,000 by its unrounded cost share",
    ({ priced, shares, verdict: expected, over }) => {
      const none = { upper: 0, failed: 0, cli: 0, locate: 0 };
      const out = report(
        WINDOW,
        coverage,
        [
          {
            ...owned("build.implement"),
            cost: { ...none, priced: 10_000 - priced },
          },
          {
            ...owned("build.review"),
            cost: { ...none, priced, cli: priced * 0.4 },
          },
        ],
        [],
      );
      expect(
        ["build.implement", "build.review"].map(
          role => out.by_role[role]?.cost_share_of_measured_percent,
        ),
      ).toEqual(shares);
      expect(out.total.replaceable.percent).toBeLessThan(10);
      expect(out.verdict).toBe(expected);
      expect(out.verdict_roles).toEqual(["build.review"].filter(() => over));
    },
  );
});

describe("rediscovery window", () => {
  const now = Date.parse("2026-11-30T12:00:00Z");

  it("is the 30 days to today unless asked", () => {
    expect(windowOf(undefined, undefined, now)).toEqual({
      since: "2026-10-31",
      until: "2026-11-30",
    });
    expect(windowOf("2026-01-01", "2026-02-01", now)?.since).toBe("2026-01-01");
  });

  it("refuses what names no span of days", () => {
    expect(
      [
        windowOf("yesterday", undefined, now),
        windowOf(undefined, "2026-02-30", now),
        windowOf("2026-12-01", undefined, now),
      ].filter(w => w !== undefined),
    ).toEqual([]);
  });
});
