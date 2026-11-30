/**
 * @file A `codex exec` leg's own usage. `turn.completed`'s usage is the
 *   thread's running total (measured on `codex-cli` 0.169.0, 2026-11-30: a new
 *   leg, a resume of it, then a fork of its thread), so each leg subtracts what
 *   Ork's ledger held for the thread (the source thread for a fork) when it
 *   started; the ledger's files, their modes and the ids they refuse; that no
 *   figure gives a context (`contextTokens`); and how one usage maps to Ork's.
 */

import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";

import type {
  RuntimeEvent,
  SessionOutcome,
  SessionSpec,
  SessionUsage,
} from "@krapht/ork-core";
import { describe, expect, it } from "vitest";

import { codexUsage } from "../src/adapters/codex-events.ts";
import {
  codexSpentFolder,
  codexTurnUsage,
  NO_TOTALS,
  setThreadTotals,
  threadTotals,
} from "../src/adapters/codex-ledger.ts";
import { createCodexAdapter } from "../src/index.ts";

const spec: SessionSpec = {
  nodeId: "cx",
  cwd: "/work",
  prompt: "Do the task",
  systemAppend: "",
  settingSources: [],
  tools: { allow: [], deny: [] },
  permissionMode: "default",
  reportSchema: {},
};

/**
 * The measured `turn.completed` usage: input, cached input, cache write,
 * output.
 */
const measured = (input: number, cached: number, output: number) => ({
  input_tokens: input,
  cached_input_tokens: cached,
  cache_write_input_tokens: 0,
  output_tokens: output,
});

/** Leg 1, a new session: six requests. */
const NEW = measured(144_090, 132_352, 216);
/** Leg 2, a resume of leg 1's thread: two more requests. */
const RESUMED = measured(193_702, 181_760, 257);
/** Leg 3, a fork of leg 1's thread after leg 2: two requests of its own. */
const FORKED = measured(243_540, 220_160, 298);

const temp = (): string => mkdtempSync(path.join(tmpdir(), "ork-codex-spent-"));

type Leg = {
  /** The usage the leg's last line gave, which the token cap reads. */
  capped: SessionUsage | undefined;
  /** The usage of the leg's end. */
  usage: SessionUsage;
};

/** The end among `events`. */
const outcomeOf = (events: readonly RuntimeEvent[]): SessionOutcome => {
  const last = events.at(-1);
  if (last?.type !== "session.finished") throw new Error("no end");
  return last.outcome;
};

/**
 * One `codex exec` leg, in a new adapter's decoder as a new activation (or `ork
 * resume`) makes it: `thread.started` for `thread`, then a `turn.completed`
 * with each of `totals`, then a clean exit.
 */
const legOf = (
  spent: string,
  over: Partial<SessionSpec>,
  thread: string,
  totals: readonly object[],
): Leg => {
  const decoder = createCodexAdapter({ spentRoot: spent }).legDecoder?.({
    ...spec,
    ...over,
  });
  if (decoder === undefined) throw new Error("codex has a leg decoder");
  const decoded = [
    { type: "thread.started", thread_id: thread },
    ...totals.map(usage => ({ type: "turn.completed", usage })),
  ].map(each => decoder.decode(JSON.stringify(each)));
  const { usage } = outcomeOf([
    ...decoded.flatMap(each => each.events),
    ...decoder.exit(0),
  ]);
  return { capped: decoded.at(-1)?.usage, usage };
};

/** A session's usage of these token counts and turns, as Ork keeps it. */
const used = (
  input: number,
  cached: number,
  output: number,
  turns = 1,
): Partial<SessionUsage> => ({
  costUsd: 0,
  inputTokens: input,
  cacheReadTokens: cached,
  cacheWriteTokens: 0,
  outputTokens: output,
  turns,
});

describe("a codex exec leg's usage, on the measured 0.169.0 totals", () => {
  it("counts each leg's own tokens: a new leg, a resume, and a fork of the thread", () => {
    const spent = temp();
    const first = legOf(spent, {}, "th-m", [NEW]);
    const second = legOf(spent, { resume: "th-m" }, "th-m", [RESUMED]);
    const fork = legOf(spent, { resume: "th-m", fork: true }, "th-f", [FORKED]);
    // Leg 1: all its own; 144,090 input holds 132,352 cached.
    expect(first.usage).toMatchObject(used(11_738, 132_352, 216));
    // Leg 2: 49,612 input (49,408 cached) and 41 output of its own.
    expect(second.usage).toMatchObject(used(204, 49_408, 41));
    // Leg 3: 49,838 input (38,400 cached) and 41 output, less the source's total.
    expect(fork.usage).toMatchObject(used(11_438, 38_400, 41));
    // The cap reads each leg's own usage too.
    for (const leg of [first, second, fork]) {
      expect(leg.capped).toEqual({ ...leg.usage, durationMs: 0 });
    }
  });

  it("has no context figure: turn.completed is the thread's running total, a sum", () => {
    expect(legOf(temp(), {}, "th-m", [NEW]).usage).not.toHaveProperty(
      "contextTokens",
    );
  });

  it("combines two legs of one session to the thread's final total, not more", () => {
    const spent = temp();
    const first = legOf(spent, {}, "th-m", [NEW]).usage;
    const second = legOf(spent, { resume: "th-m" }, "th-m", [RESUMED]).usage;
    expect(codexUsage.combine(first, second)).toMatchObject(
      used(193_702 - 181_760, 181_760, 257, 2),
    );
  });

  it("keeps the source thread's entry, and the fork's under its new id", () => {
    const spent = temp();
    legOf(spent, {}, "th-m", [NEW]);
    legOf(spent, { resume: "th-m" }, "th-m", [RESUMED]);
    legOf(spent, { resume: "th-m", fork: true }, "th-f", [FORKED]);
    expect(threadTotals(spent, "th-m")).toEqual(RESUMED);
    expect(threadTotals(spent, "th-f")).toEqual(FORKED);
  });

  it("never adds a leg's several turn.completed lines on top of each other", () => {
    const spent = temp();
    setThreadTotals(spent, "th-m", NEW);
    const middle = measured(170_000, 150_000, 240);
    const leg = legOf(spent, { resume: "th-m" }, "th-m", [middle, RESUMED]);
    expect(leg.usage).toMatchObject(used(204, 49_408, 41, 2));
    expect(leg.capped).toMatchObject(used(204, 49_408, 41, 2));
  });
});

describe("a turn.completed's usage", () => {
  it("counts input without its cached part, as the gate run measured", () => {
    // Codex's own record: input 210,767 with 178,816 cached.
    expect(
      codexTurnUsage({
        input_tokens: 210_767,
        cached_input_tokens: 178_816,
        output_tokens: 1_000,
      }),
    ).toMatchObject({ inputTokens: 31_951, cacheReadTokens: 178_816 });
  });

  it("counts input without its cached part, never below zero, and no dollars", () => {
    expect(
      codexTurnUsage({
        input_tokens: 10,
        cached_input_tokens: 40,
        output_tokens: 3,
      }),
    ).toEqual({
      costUsd: 0,
      inputTokens: 0,
      outputTokens: 3,
      cacheReadTokens: 40,
      cacheWriteTokens: 0,
      turns: 1,
      durationMs: 0,
    });
  });
});

describe("the codex ledger", () => {
  it("reads a missing or unreadable entry as zero", () => {
    const spent = temp();
    writeFileSync(path.join(spent, "th-bad"), "not json");
    expect(threadTotals(spent, "th-none")).toEqual(NO_TOTALS);
    expect(threadTotals(spent, "th-bad")).toEqual(NO_TOTALS);
    // So a resumed leg of either counts the thread's whole total once.
    const leg = legOf(spent, { resume: "th-bad" }, "th-bad", [RESUMED]);
    expect(leg.usage).toMatchObject(used(11_942, 181_760, 257));
  });

  it("counts a total lower than the stored one as new from zero", () => {
    const spent = temp();
    setThreadTotals(spent, "th-m", FORKED);
    const leg = legOf(spent, { resume: "th-m" }, "th-m", [NEW]);
    expect(leg.usage).toMatchObject(used(11_738, 132_352, 216));
    expect(threadTotals(spent, "th-m")).toEqual(NEW);
  });

  it("reads and writes no file for a thread id that is not a safe file name", () => {
    const parent = temp();
    const spent = path.join(parent, "spent");
    writeFileSync(path.join(parent, "escape"), JSON.stringify(NEW));
    expect(threadTotals(spent, "../escape")).toEqual(NO_TOTALS);
    for (const id of ["../escape", ".hidden", "a/b", ""]) {
      setThreadTotals(spent, id, RESUMED);
      legOf(spent, { resume: id }, id, [RESUMED]);
    }
    expect(existsSync(spent)).toBe(false);
    expect(readFileSync(path.join(parent, "escape"), "utf8")).toBe(
      JSON.stringify(NEW),
    );
  });

  it("keeps the leg going when the folder cannot be written", () => {
    const blocked = path.join(temp(), "file");
    writeFileSync(blocked, "");
    const leg = legOf(path.join(blocked, "spent"), {}, "th-m", [NEW]);
    expect(leg.usage).toMatchObject(used(11_738, 132_352, 216));
  });

  it("writes nothing for a leg with no turn.completed", () => {
    const spent = temp();
    legOf(spent, {}, "th-cut", []);
    expect(readdirSync(spent)).toEqual([]);
  });

  it("keeps token counts only, in a 0600 file in a 0700 folder", () => {
    const spent = path.join(temp(), "spent");
    legOf(spent, {}, "th-m", [
      { ...NEW, reasoning_output_tokens: 30, note: "words" },
    ]);
    const file = path.join(spent, "th-m");
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(NEW);
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(statSync(spent).mode & 0o777).toBe(0o700);
  });

  it("keeps it in ~/.ork/codex/spent by default", () => {
    expect(codexSpentFolder()).toBe(
      path.join(homedir(), ".ork", "codex", "spent"),
    );
  });
});
