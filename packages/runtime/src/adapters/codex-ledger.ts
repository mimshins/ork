/**
 * @file A `turn.completed`'s usage, and Ork's record of what each `codex exec`
 *   thread had reported. That usage is the thread's running total (measured on
 *   0.169.0, 2026-11-30): a resumed leg's includes every earlier leg, and a
 *   fork's includes its source thread's. So a leg's own usage is its latest
 *   figure minus the thread's total before the leg. The totals live in one
 *   small file per thread, `<home>/.ork/codex/spent/<thread id>` (0600, in a
 *   0700 folder), holding the four raw token counts only, set (not added to) at
 *   each `turn.completed`. A missing or unreadable entry reads as zero.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

import type { SessionUsage } from "@krapht/ork-core";

// The same safe-id check as `omp`'s ledger: no separator, no leading dot.
import { fileOf } from "./session-file.ts";

/** A thread's raw token totals, in `turn.completed`'s words. */
export type CodexTotals = {
  input_tokens: number;
  cached_input_tokens: number;
  cache_write_input_tokens: number;
  output_tokens: number;
};

const FIELDS = [
  "input_tokens",
  "cached_input_tokens",
  "cache_write_input_tokens",
  "output_tokens",
] as const;

/** A thread with nothing reported: a new session's baseline. */
export const NO_TOTALS: CodexTotals = {
  input_tokens: 0,
  cached_input_tokens: 0,
  cache_write_input_tokens: 0,
  output_tokens: 0,
};

/** Where Ork keeps the threads' totals, under `home`. */
export const codexSpentFolder = (home: string = homedir()): string =>
  path.join(home, ".ork", "codex", "spent");

const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;

/** `usage`'s four counts; a missing or bad one is zero. */
export const totalsOf = (usage: unknown): CodexTotals => {
  const object: Record<string, unknown> =
    usage !== null && typeof usage === "object" ? { ...usage } : {};
  return {
    input_tokens: count(object["input_tokens"]),
    cached_input_tokens: count(object["cached_input_tokens"]),
    cache_write_input_tokens: count(object["cache_write_input_tokens"]),
    output_tokens: count(object["output_tokens"]),
  };
};

/**
 * One `turn.completed`'s usage, as a session's of one turn. `input_tokens`
 * includes the cached part (measured at the gate run: Codex's own total is
 * input plus output); reasoning is already in `output_tokens`. Codex gives no
 * dollars.
 */
export const codexTurnUsage = (usage: unknown): SessionUsage => {
  const raw = totalsOf(usage);
  return {
    costUsd: 0,
    inputTokens: Math.max(0, raw.input_tokens - raw.cached_input_tokens),
    outputTokens: raw.output_tokens,
    cacheReadTokens: raw.cached_input_tokens,
    cacheWriteTokens: raw.cache_write_input_tokens,
    turns: 1,
    durationMs: 0,
  };
};

/** What the ledger in `dir` holds for thread `id`; zero if none. */
export const threadTotals = (dir: string, id: string): CodexTotals => {
  const file = fileOf(dir, id);
  if (file === undefined) return NO_TOTALS;
  try {
    return totalsOf(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    return NO_TOTALS;
  }
};

/** Sets what the ledger in `dir` holds for thread `id` to `totals`. */
export const setThreadTotals = (
  dir: string,
  id: string,
  totals: CodexTotals,
): void => {
  const file = fileOf(dir, id);
  if (file === undefined) return;
  try {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    writeFileSync(file, JSON.stringify(totalsOf(totals)), { mode: 0o600 });
  } catch {
    // Not fatal to the leg: the thread's next leg then counts its whole total.
  }
};

/**
 * A `codex exec` leg's share of each `turn.completed`'s running total: the
 * total less what ledger `dir` held, when the leg started, for `resume` (the
 * source thread of a fork; none for a new session). Each total is set as the
 * thread's entry, a fork's under its new id.
 */
export const legShare = (
  dir: string,
  resume: string | undefined,
): ((threadId: string, usage: unknown) => CodexTotals) => {
  // Read once a leg, before any of its turns is recorded.
  const before = resume === undefined ? NO_TOTALS : threadTotals(dir, resume);
  return (threadId, usage) => {
    const totals = totalsOf(usage);
    setThreadTotals(dir, threadId, totals);
    return ownTotals(totals, before);
  };
};

/**
 * What `totals` adds to `before`. A count lower than its baseline is a thread
 * that started counting again, so all of `totals` is new.
 */
export const ownTotals = (
  totals: CodexTotals,
  before: CodexTotals,
): CodexTotals =>
  FIELDS.some(field => totals[field] < before[field])
    ? totals
    : {
        input_tokens: totals.input_tokens - before.input_tokens,
        cached_input_tokens:
          totals.cached_input_tokens - before.cached_input_tokens,
        cache_write_input_tokens:
          totals.cache_write_input_tokens - before.cache_write_input_tokens,
        output_tokens: totals.output_tokens - before.output_tokens,
      };
