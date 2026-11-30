/**
 * @file Tests for the `--allow-unproven` value `ork run` and `ork validate`
 *   take, what it says on stderr, and the `run.started` line naming it.
 */

import type { RunEvent } from "@krapht/ork-core";
import { describe, expect, it } from "vitest";

import { runDriverFlags, unprovenFlag } from "../src/run/driver-check.ts";
import { createView, formatRunEvent } from "../src/run/format.ts";

const GATE = "codex-app-server";

/** Lines said, and the function that says them. */
const said = () => {
  const lines: string[] = [];
  return {
    lines,
    say: (line: string) => {
      lines.push(line);
    },
  };
};

describe("the --allow-unproven value", () => {
  it("takes an unproven driver and says the warning", () => {
    const err = said();
    expect(unprovenFlag(GATE, err.say)).toBe(GATE);
    expect(err.lines).toEqual([
      `Warning: --allow-unproven ${GATE}: Ork has not proven this driver on a real session. Its tool rules, pauses, budgets and output reading may not hold. Use it only for a gate run.`,
    ]);
  });

  it("turns an unknown id away, listing the drivers", () => {
    const err = said();
    expect(unprovenFlag("nope", err.say)).toBeNull();
    expect(err.lines).toEqual([
      "--allow-unproven must be one of claude-code, open-code, command-code, codex, codex-app-server, omp, got `nope`",
    ]);
  });

  it("only notes a proven driver, and allows nothing", () => {
    const err = said();
    expect(unprovenFlag("omp", err.say)).toBeUndefined();
    expect(err.lines).toEqual([
      "Note: --allow-unproven omp: omp is proven, so the flag changes nothing.",
    ]);
  });

  it("is nothing when not given", () => {
    const err = said();
    expect(runDriverFlags({}, err.say)).toEqual({});
    expect(err.lines).toEqual([]);
  });

  it("says a bad --driver first, and stops there", () => {
    const err = said();
    expect(
      runDriverFlags({ driver: "sdk", "allow-unproven": GATE }, err.say),
    ).toBeNull();
    expect(err.lines).toHaveLength(1);
    expect(err.lines[0]).toContain("use `claude-code`");
  });

  it("gives both drivers to ork run", () => {
    const err = said();
    expect(
      runDriverFlags({ driver: GATE, "allow-unproven": GATE }, err.say),
    ).toEqual({ driver: GATE, allowed: GATE });
  });
});

describe("the run.started line", () => {
  it("names the allowed driver", () => {
    const event: RunEvent = {
      type: "run.started",
      runId: "r",
      workflow: "w",
      entries: ["a"],
      nodes: [{ id: "a", type: "agent.worker" }],
      settings: { inPlace: true, allowUnproven: GATE },
    };
    const lines = formatRunEvent(
      event,
      1,
      new Map(),
      false,
      false,
      createView(),
    );
    expect(lines.join("\n")).toContain(`unproven: ${GATE}`);
  });
});
