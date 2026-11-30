/**
 * @file What one session's repeated units cost, for the rediscovery measure
 *   (rediscovery.ts), at API prices: each repeated result's tokens written to
 *   the cache once and reread by each later turn, plus the whole message of a
 *   turn whose every unit is repeated. Numbers only.
 */

import { count, type Json, rec } from "./json.ts";
import {
  type Category,
  REPLACEABLE,
  repeatedFraction,
  type SessionUnits,
  type Turn,
  type Unit,
} from "./rediscovery-units.ts";
import { priceOf } from "./transcripts.ts";

type Replaceable = (typeof REPLACEABLE)[number];

/** USD of one session, or a sum of them. */
export type Cost = {
  /** Every message once. */
  priced: number;
  upper: number;
  failed: number;
  cli: number;
  locate: number;
};

const CHARS_PER_TOKEN = 4;

const REPLACED: ReadonlySet<Category> = new Set(REPLACEABLE);
const UPPER: ReadonlySet<Category> = new Set([...REPLACEABLE, "read"]);

/** Whether the session writes its cache for an hour rather than 5 minutes. */
const writesForAnHour = (turns: readonly Turn[]): boolean => {
  const total = (pick: (split: Json) => unknown): number =>
    turns.reduce(
      (sum, t) => sum + count(pick(rec(t.usage["cache_creation"]))),
      0,
    );
  return (
    total(s => s["ephemeral_1h_input_tokens"]) >=
    total(s => s["ephemeral_5m_input_tokens"])
  );
};

/**
 * `tokens` of a result of `turn`: one cache write by the next turn, then one
 * cache read by each turn after that, until a compaction drops it.
 */
const carryUsd = (
  turns: readonly Turn[],
  turn: number,
  tokens: number,
  hour: boolean,
): number => {
  const made = turns[turn - 1];
  if (made === undefined) return 0;
  const written = priceOf(made.model, {
    cache_creation: {
      ephemeral_5m_input_tokens: hour ? 0 : tokens,
      ephemeral_1h_input_tokens: hour ? tokens : 0,
    },
  });
  return turns
    .slice(turn + 1)
    .filter(later => later.compactions === made.compactions)
    .reduce(
      (usd, later) =>
        usd + priceOf(later.model, { cache_read_input_tokens: tokens }),
      written,
    );
};

type Found = { unit: Unit; fraction: number };

/** The USD one bound attributes, by the category it came from. */
const attributed = (
  { turns }: SessionUnits,
  found: readonly Found[],
  bound: ReadonlySet<Category>,
  hour: boolean,
): Map<Category, number> => {
  const usd = new Map<Category, number>();
  const add = (category: Category, amount: number): void => {
    usd.set(category, (usd.get(category) ?? 0) + amount);
  };
  const inBound = ({ unit }: Found): boolean => bound.has(unit.category);
  for (const each of found.filter(f => inBound(f) && f.fraction > 0)) {
    const tokens = (each.unit.chars * each.fraction) / CHARS_PER_TOKEN;
    add(each.unit.category, carryUsd(turns, each.unit.turn, tokens, hour));
  }
  for (const [turn, calls] of Map.groupBy(found, f => f.unit.turn)) {
    if (!calls.every(f => inBound(f) && f.fraction === 1)) continue;
    const message = turns[turn - 1];
    if (message === undefined) continue;
    const price = priceOf(message.model, message.usage);
    // The message's price is split evenly over its calls' categories.
    for (const f of calls) add(f.unit.category, price / calls.length);
  }
  return usd;
};

const total = (usd: ReadonlyMap<Category, number>): number =>
  [...usd.values()].reduce((sum, x) => sum + x, 0);

/**
 * A session's cost and what `history` (an earlier run's keys, same role) makes
 * repeated in it. Neither bound goes past the session's priced total.
 */
export const sessionCost = (
  session: SessionUnits,
  history: ReadonlySet<string>,
): Cost => {
  const priced = session.turns.reduce(
    (sum, t) => sum + priceOf(t.model, t.usage),
    0,
  );
  const hour = writesForAnHour(session.turns);
  const found = session.units.map(unit => ({
    unit,
    fraction: repeatedFraction(unit, history),
  }));
  const upper = attributed(session, found, UPPER, hour);
  const replaceable = attributed(session, found, REPLACED, hour);
  const whole = total(replaceable);
  const scale = whole > priced ? priced / whole : 1;
  const part = (category: Replaceable): number =>
    (replaceable.get(category) ?? 0) * scale;
  return {
    priced,
    upper: Math.min(total(upper), priced),
    failed: part("failed"),
    cli: part("cli"),
    locate: part("locate"),
  };
};
