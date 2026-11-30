/**
 * @file `pnpm benchmark:rediscovery`: estimates what share of run cost went to
 *   looking up facts that an earlier run of the same role had already found, in
 *   one project's stored Claude Code sessions. It reads a copy of the store
 *   (removed afterwards) and the sessions' own transcripts
 *   (rediscovery-history.ts), writes nothing else, and prints only names of
 *   workflows, roles and categories, days and numbers (rediscovery-report.ts).
 *   Options: `--project`, `--since`, `--until`, `--db`, `--home`.
 */

import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";

import { rediscoveryReport } from "./rediscovery-history.ts";
import type { Window } from "./rediscovery-report.ts";
import { copyStore, loadProject } from "./tree.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

const dayOf = (at: number): string => new Date(at).toISOString().slice(0, 10);

const startOf = (day: string): number => Date.parse(`${day}T00:00:00Z`);

const isDay = (value: string): boolean => {
  const at = startOf(value);
  return !Number.isNaN(at) && dayOf(at) === value;
};

/** The window asked for, or nothing when it names no span of days. */
export const windowOf = (
  since: string | undefined,
  until: string | undefined,
  now: number,
): Window | undefined => {
  const last = until ?? dayOf(now);
  if (!isDay(last)) return undefined;
  const first = since ?? dayOf(startOf(last) - WINDOW_DAYS * DAY_MS);
  return isDay(first) && first <= last
    ? { since: first, until: last }
    : undefined;
};

/** The main checkout of the repository here, which Ork files its runs under. */
const repository = (): string =>
  path.dirname(
    execFileSync(
      "git",
      ["rev-parse", "--path-format=absolute", "--git-common-dir"],
      { encoding: "utf8" },
    ).trim(),
  );

const USAGE =
  "Usage: pnpm benchmark:rediscovery [--project <root>] [--since <day>] [--until <day>] [--db <state.db>] [--home <dir>]";

const fail = (line: string): void => {
  console.error(line);
  process.exitCode = 1;
};

const run = async (): Promise<void> => {
  const { values } = parseArgs({
    options: {
      project: { type: "string" },
      since: { type: "string" },
      until: { type: "string" },
      db: { type: "string" },
      home: { type: "string" },
    },
  });
  const window = windowOf(values.since, values.until, Date.now());
  if (window === undefined) {
    fail(`Days are YYYY-MM-DD, with --since not after --until. ${USAGE}`);
    return;
  }
  const store = values.db ?? path.join(homedir(), ".ork", "state.db");
  if (!existsSync(store)) {
    fail("No store there: give Ork's state.db with --db.");
    return;
  }
  const project =
    values.project === undefined ? repository() : path.resolve(values.project);
  const copy = await copyStore(store);
  try {
    const db = new DatabaseSync(copy, { readOnly: true });
    const tree = loadProject(db, project);
    db.close();
    const result = rediscoveryReport(tree, values.home ?? homedir(), window);
    if (result === null) {
      fail(
        `No session to measure: no transcript for a Claude Code session of this project's runs from ${window.since} to ${window.until}.`,
      );
    } else console.log(JSON.stringify(result, undefined, 2));
  } finally {
    rmSync(path.dirname(copy), { recursive: true, force: true });
  }
};

if (import.meta.main) await run();
