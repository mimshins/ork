/**
 * @file Tests the rediscovery measure over a temporary store and home: which
 *   earlier sessions are history, and a command that reads one project and
 *   prints no path, command or result text.
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { describe, expect, it } from "vitest";

import { type Json, rec } from "../json.ts";
import { rediscoveryReport } from "../rediscovery-history.ts";
import { transcriptsOf } from "../transcripts.ts";
import type { Tree } from "../tree.ts";

const SECRET = "planted-secret";
const CWD = `/work/${SECRET}`;
const WINDOW = { since: "2026-11-01", until: "2026-11-30" };
const SONNET = "claude-sonnet-5-5";

/** One stored session: its run, node and transcript hours. */
type Stored = {
  id: string;
  run: string;
  node: string;
  from: number;
  to: number;
  transcript?: false;
};

const stored = (
  id: string,
  run: string,
  from: number,
  more: Partial<Stored> = {},
): Stored => ({ id, run, node: "implement", from, to: from + 1, ...more });

const at = (hour: number): string =>
  new Date(Date.UTC(2026, 10, 10, hour)).toISOString();

const assistant = (id: string, hour: number, content: Json[]): Json => ({
  type: "assistant",
  timestamp: at(hour),
  message: { id, model: SONNET, usage: { output_tokens: 1000 }, content },
});

/** A session that searches once: a call turn, its result, and one more turn. */
const transcript = (s: Stored): string =>
  [
    assistant("m1", s.from, [
      {
        type: "tool_use",
        id: "t1",
        name: "Bash",
        input: { command: `grep -rn ${SECRET}-pattern ${CWD}/src` },
      },
    ]),
    {
      type: "user",
      timestamp: at(s.from),
      message: {
        content: [
          {
            type: "tool_result",
            tool_use_id: "t1",
            content: `src/${SECRET}.ts:1:${SECRET} result text`,
          },
        ],
      },
    },
    assistant("m2", s.to, []),
  ]
    .map(e => JSON.stringify(e))
    .join("\n");

const homeWith = (sessions: readonly Stored[]): string => {
  const home = mkdtempSync(path.join(tmpdir(), "ork-redis-"));
  const dir = transcriptsOf(home, CWD);
  mkdirSync(dir, { recursive: true });
  for (const s of sessions.filter(each => each.transcript !== false)) {
    writeFileSync(path.join(dir, `${s.id}.jsonl`), transcript(s));
  }
  return home;
};

const startedData = (s: Stored): Json => ({
  event: { type: "session.started", sessionId: s.id, cwd: CWD },
});

const runRow = (id: string, startedAt: string) => ({
  id,
  workflow: "build",
  file: "",
  parent: null,
  status: "succeeded",
  startedAt,
  finishedAt: null,
  costUsd: 0,
});

const usageRow = (s: Stored) => ({
  run: s.run,
  workflow: "build",
  node: s.node,
  model: SONNET,
  driver: "claude-code",
  kind: "",
  round: 1,
  failed: false,
  costUsd: 4,
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  turns: 1,
  durationMs: 0,
  at: "",
});

const treeOf = (
  sessions: readonly Stored[],
  days: Readonly<Record<string, string>>,
): Tree => ({
  runs: [...new Set(sessions.map(s => s.run))].map(id =>
    runRow(id, days[id] ?? "2026-11-10T00:00:00Z"),
  ),
  events: sessions.map(s => ({
    run: s.run,
    at: s.from,
    type: "node.event",
    node: s.node,
    data: startedData(s),
  })),
  decisions: [],
  usage: sessions.map(s => usageRow(s)),
});

const measure = (
  sessions: readonly Stored[],
  days: Readonly<Record<string, string>> = {},
) => rediscoveryReport(treeOf(sessions, days), homeWith(sessions), WINDOW);

const replaced = (sessions: readonly Stored[]): number =>
  measure(sessions)?.total.replaceable.percent ?? -1;

describe("rediscovery history", () => {
  const first = stored("a", "r1", 1);

  it("counts a repeat by the same role in a later run", () => {
    expect(replaced([first, stored("b", "r2", 3)])).toBeGreaterThan(0);
  });

  it("counts nothing from another role, the same run or a running one", () => {
    expect(
      [
        [first, stored("b", "r2", 3, { node: "review" })],
        [first, stored("b", "r1", 3)],
        [stored("a", "r1", 1, { to: 5 }), stored("b", "r2", 3)],
      ].map(sessions => replaced(sessions)),
    ).toEqual([0, 0, 0]);
  });

  it("takes history of any age and measures only the window", () => {
    const out = measure([first, stored("b", "r2", 3)], {
      r1: "2026-01-01T00:00:00Z",
    });
    expect(out?.coverage).toEqual({
      sessions: 1,
      measured: 1,
      missing_by_role: {},
    });
    expect(out?.total.replaceable.locate).toBeGreaterThan(0);
  });

  it("counts a session without a transcript only in coverage", () => {
    const out = measure([
      stored("a", "r1", 1, { transcript: false }),
      stored("b", "r2", 3),
    ]);
    expect(out?.coverage).toEqual({
      sessions: 2,
      measured: 1,
      missing_by_role: { "build.implement": 1 },
    });
    expect(out?.total.replaceable.percent).toBe(0);
  });

  it("keeps a role's first run in the cost, with no repeat", () => {
    const alone = measure([first]);
    expect(alone?.total.replaceable.percent).toBe(0);
    expect(alone?.total.estimated_cost_usd).toBe(4);
    const both = measure([first, stored("b", "r2", 3)]);
    expect(both?.total.estimated_cost_usd).toBe(8);
    expect(both?.total.replaceable.percent).toBeLessThanOrEqual(50);
  });

  it.each(["cli", "sdk"])(
    "measures a session stored under the retired driver `%s`",
    driver => {
      const sessions = [first, stored("b", "r2", 3)];
      const tree = treeOf(sessions, {});
      for (const row of tree.usage) row.driver = driver;
      for (const e of tree.events)
        Object.assign(rec(e.data["event"]), { driver });
      const out = rediscoveryReport(tree, homeWith(sessions), WINDOW);
      expect(out?.coverage).toMatchObject({ sessions: 2, measured: 2 });
      expect(out?.total.estimated_cost_usd).toBe(8);
    },
  );

  it("leaves another driver out of the cost and coverage", () => {
    const sessions = [
      first,
      stored("b", "r2", 3),
      stored("c", "r3", 5, { node: "review" }),
    ];
    const tree = treeOf(sessions, {});
    for (const row of tree.usage.slice(2)) row.driver = "codex";
    for (const e of tree.events.slice(2))
      Object.assign(rec(e.data["event"]), { driver: "codex" });
    const out = rediscoveryReport(tree, homeWith(sessions), WINDOW);
    expect(out?.coverage).toMatchObject({ sessions: 2, measured: 2 });
    expect(out?.total.estimated_cost_usd).toBe(8);
    // The total skips a role with no measured session; a workflow does not.
    expect(out?.by_workflow["build"]?.estimated_cost_usd).toBe(8);
  });

  it("counts a session seen under two runs once, under the first", () => {
    const out = measure([first, stored("a", "r2", 1), stored("b", "r2", 3)]);
    expect(out?.coverage).toMatchObject({ sessions: 2, measured: 2 });
    // `b` is of `r2`, so `a` is its history only as a session of `r1`.
    expect(out?.total.replaceable.percent).toBeGreaterThan(0);
  });

  it("gives nothing when no session in the window can be measured", () => {
    expect(measure([stored("a", "r1", 1, { transcript: false })])).toBeNull();
    expect(measure([first], { r1: "2026-10-01T00:00:00Z" })).toBeNull();
  });
});

/** A store with the columns the command reads, for several projects. */
const storeWith = (
  home: string,
  projects: Readonly<Record<string, readonly Stored[]>>,
  workflows: Readonly<Record<string, string>>,
): string => {
  const file = path.join(home, "state.db");
  const db = new DatabaseSync(file);
  db.exec(`
    create table runs (id text, workflow text, file text, project text,
      status text, started_at text, finished_at text, cost_usd real,
      parent text);
    create table events (run_id text, seq integer, at text, type text,
      node text, data text);
    create table usage (run_id text, seq integer, at text, project text,
      workflow text, node text, driver text, cost_usd real);
  `);
  const rows = Object.entries(projects).flatMap(([project, sessions]) =>
    sessions.map((s, seq) => ({ project, s, seq })),
  );
  for (const { project, s, seq } of rows) {
    const workflow = workflows[project] ?? "build";
    db.prepare(
      "insert into runs values (?, ?, ?, ?, 'succeeded', ?, null, 0, null)",
    ).run(s.run, workflow, `${CWD}/w.yaml`, project, at(s.from));
    db.prepare("insert into events values (?, ?, ?, 'node.event', ?, ?)").run(
      s.run,
      seq,
      at(s.from),
      s.node,
      JSON.stringify(startedData(s)),
    );
    db.prepare(
      "insert into usage values (?, ?, ?, ?, ?, ?, 'claude-code', 4)",
    ).run(s.run, seq, at(s.from), project, workflow, s.node);
  }
  db.close();
  return file;
};

const command = (args: readonly string[]) =>
  spawnSync(
    process.execPath,
    [path.join(import.meta.dirname, "..", "rediscovery.ts"), ...args],
    { encoding: "utf8" },
  );

describe("rediscovery command", () => {
  const mine = [stored("a", "r1", 1), stored("b", "r2", 3)];
  const theirs = [stored("c", "r3", 5)];
  const home = homeWith([...mine, ...theirs]);
  const db = storeWith(
    home,
    { [CWD]: mine, "/work/elsewhere": theirs },
    { "/work/elsewhere": "elsewhere-flow" },
  );
  const args = (project: string): string[] => [
    "--db",
    db,
    "--home",
    home,
    "--project",
    project,
    `--since=${WINDOW.since}`,
    `--until=${WINDOW.until}`,
  ];

  it("prints one project's report with no path, command or text", () => {
    const { status, stdout } = command(args(CWD));
    expect(status).toBe(0);
    expect(JSON.parse(stdout)).toMatchObject({
      window: WINDOW,
      coverage: { sessions: 2, measured: 2 },
      by_workflow: { build: {} },
      by_role: { "build.implement": {} },
      verdict: "build",
    });
    expect(
      [SECRET, "grep", "result text", "/work", "elsewhere"].filter(planted =>
        stdout.includes(planted),
      ),
    ).toEqual([]);
  });

  it("prints one line and exits 1 with nothing to measure", () => {
    const { status, stdout, stderr } = command(args("/work/none"));
    expect(status).toBe(1);
    expect(stdout).toBe("");
    expect(stderr.trim().split("\n")).toEqual([
      expect.stringMatching(/^No session to measure/u),
    ]);
  });
});
