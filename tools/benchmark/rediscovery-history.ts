/**
 * @file Reads the transcripts of a project's Claude Code sessions for the
 *   rediscovery measure (rediscovery.ts) and prices each measured session
 *   against its history: every session of its role, from another run, that had
 *   ended before it started.
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { CLAUDE_DRIVERS, roleOf, sessionsOf } from "./carried.ts";
import { type Json, parse, rec, text } from "./json.ts";
import { sessionCost } from "./rediscovery-cost.ts";
import { type Measured, report, type Window } from "./rediscovery-report.ts";
import {
  historyKeysOf,
  type SessionUnits,
  unitsOf,
} from "./rediscovery-units.ts";
import { transcriptsOf } from "./transcripts.ts";
import type { Tree } from "./tree.ts";

const entriesOf = (file: string): Json[] =>
  readFileSync(file, "utf8")
    .split("\n")
    .map(line => parse(line))
    .filter(e => e !== undefined)
    .map(e => rec(e));

/** When a transcript's session started and ended. */
const spanOf = (entries: readonly Json[]) => {
  const times = entries
    .map(e => Date.parse(text(e["timestamp"]) ?? ""))
    .filter(at => !Number.isNaN(at));
  // With no time, nothing is before it and it is before nothing.
  return times.length === 0
    ? { start: -Infinity, end: Infinity }
    : {
        start: times.reduce((a, b) => Math.min(a, b)),
        end: times.reduce((a, b) => Math.max(a, b)),
      };
};

type Read = {
  workflow: string;
  role: string;
  run: string;
  start: number;
  end: number;
  keys: string[];
  /** The turns and units of a session in the window; none for older ones. */
  measured: SessionUnits | undefined;
};

/** What the sessions before `session` leave it, of its role's other runs. */
const historyOf = (session: Read, all: readonly Read[]): Set<string> =>
  new Set(
    all
      .filter(
        h =>
          h.role === session.role &&
          h.run !== session.run &&
          h.end < session.start,
      )
      .flatMap(h => h.keys),
  );

/**
 * The rediscovery report of a project's runs, or null when no session of a run
 * started in the window has a transcript.
 */
export const rediscoveryReport = (tree: Tree, home: string, window: Window) => {
  const runs = new Map(tree.runs.map(r => [r.id, r]));
  const inWindow = (run: string): boolean => {
    const day = runs.get(run)?.startedAt.slice(0, 10) ?? "";
    return day >= window.since && day <= window.until;
  };
  const read: Read[] = [];
  const missing: Record<string, number> = {};
  let sessions = 0;
  for (const s of sessionsOf(tree)) {
    const measure = inWindow(s.run);
    if (measure) sessions += 1;
    const file = path.join(transcriptsOf(home, s.cwd), `${s.id}.jsonl`);
    if (!existsSync(file)) {
      if (measure) missing[s.role] = (missing[s.role] ?? 0) + 1;
      continue;
    }
    const entries = entriesOf(file);
    const found = unitsOf(entries, s.cwd);
    read.push({
      workflow: runs.get(s.run)?.workflow ?? "",
      role: s.role,
      run: s.run,
      ...spanOf(entries),
      keys: found.units.flatMap(u => historyKeysOf(u)),
      measured: measure ? found : undefined,
    });
  }
  const measured: Measured[] = read.flatMap(session =>
    session.measured === undefined
      ? []
      : [
          {
            workflow: session.workflow,
            role: session.role,
            cost: sessionCost(session.measured, historyOf(session, read)),
          },
        ],
  );
  if (measured.length === 0) return null;
  const recorded = tree.usage
    // A usage row with no driver is from before there were others.
    .filter(u => u.driver === "" || CLAUDE_DRIVERS.has(u.driver))
    .filter(u => inWindow(u.run))
    .map(u => {
      const workflow = runs.get(u.run)?.workflow ?? "";
      return { workflow, role: roleOf(workflow, u.node), usd: u.costUsd };
    });
  return report(
    window,
    { sessions, measured: measured.length, missing_by_role: missing },
    measured,
    recorded,
  );
};
