/**
 * @file Turns a Claude Code transcript into units for the rediscovery measure:
 *   one per tool call, or per program of an `extract` call, each in at most one
 *   category (the first that matches, in the order of `categoryOf`), with what
 *   an earlier session must hold for it to count as repeated. Units carry
 *   paths, commands and result text, so none of their fields but the category
 *   and the numbers may reach a report.
 */

import { type Json, rec, records, text } from "./json.ts";
import {
  type Call,
  type Draft,
  draftsOf,
  type Line,
  type Result,
  stripRoot,
} from "./rediscovery-drafts.ts";

/** A lesson could stand in for a repeat of these. */
export const REPLACEABLE = ["failed", "cli", "locate"] as const;

export type Category = (typeof REPLACEABLE)[number] | "read" | "excluded";

export type Unit = {
  category: Category;
  /** What the unit asked; empty when it is excluded. */
  key: string;
  /** The result without the worktree's root, for an identical-result match. */
  result: string;
  /** A read's numbered lines; empty for any other unit. */
  lines: Line[];
  /** The `program subcommand` the call worked out, whatever its category. */
  workedOut: string | undefined;
  /** The characters of the result, as the conversation carries it. */
  chars: number;
  /** The turn that made the call: `turns[turn - 1]`. */
  turn: number;
};

/**
 * One assistant message: its last logged usage, and the compaction boundaries
 * before it. A later turn rereads a result only while `compactions` is equal.
 */
export type Turn = { model: string; usage: Json; compactions: number };

export type SessionUnits = { turns: Turn[]; units: Unit[] };

/** Lines of an error that say nothing about what went wrong. */
const NOISE =
  /^(?:Exit code \d+|Invalid arguments, nothing ran:|Ork tool failed:)?$/u;

/** The first telling line of an error, without what changes between runs. */
const errorLine = (body: string, cwd: string): string => {
  const line = body
    .replaceAll(/<\/?tool_use_error>/gu, "")
    .split("\n")
    .map(each => each.trim())
    .find(each => !NOISE.test(each));
  return stripRoot(line ?? "", cwd)
    .replaceAll(/"[^"]*"|`[^`]*`|(?<!\w)'[^']*'(?!\w)/gu, "<quoted>")
    .replaceAll(/\S*\/\S*/gu, "<path>")
    .replaceAll(/\d+/gu, "#");
};

/**
 * The shell calls that worked out how to use a CLI: each call for help, and,
 * where a session called one `program subcommand` with different arguments,
 * every call to it but the last.
 */
const workingOut = (drafts: readonly Draft[]): Map<Draft, string> => {
  const found = new Map<Draft, string>();
  const chains = new Map<string, Draft[]>();
  for (const draft of drafts) {
    const { shell } = draft;
    if (shell?.cli === undefined || shell.check || shell.excluded) continue;
    if (shell.help) found.set(draft, shell.cli);
    if (!shell.chainable) continue;
    chains.set(shell.cli, [...(chains.get(shell.cli) ?? []), draft]);
  }
  for (const [cli, calls] of chains) {
    if (new Set(calls.map(c => c.query)).size < 2) continue;
    for (const draft of calls.slice(0, -1)) found.set(draft, cli);
  }
  return found;
};

/** The first rule that matches names the unit. */
const categoryOf = (draft: Draft, cli: string | undefined): Category => {
  if (draft.shell?.check === true) return "excluded";
  if (draft.error) return "failed";
  if (draft.shell?.excluded === true) return "excluded";
  if (cli !== undefined) return "cli";
  return draft.as;
};

const keyOf = (
  category: Category,
  draft: Draft,
  cli: string | undefined,
  cwd: string,
): string => {
  if (category === "excluded") return "";
  if (category === "failed") {
    return [draft.tool, draft.about, errorLine(draft.body, cwd)].join("\0");
  }
  return category === "cli" ? (cli ?? "") : draft.query;
};

const unitOf = (draft: Draft, cli: string | undefined, cwd: string): Unit => {
  const category = categoryOf(draft, cli);
  return {
    category,
    key: keyOf(category, draft, cli, cwd),
    result: stripRoot(draft.body, cwd).trimEnd(),
    lines: category === "read" ? draft.lines : [],
    workedOut: cli,
    chars: draft.chars,
    turn: draft.turn,
  };
};

const resultText = (content: unknown): string =>
  text(content) ??
  records(content)
    .map(part => text(part["text"]) ?? "")
    .join("");

/** A transcript's turns and units; `cwd` is the session's folder. */
export const unitsOf = (
  entries: readonly Json[],
  cwd: string,
): SessionUnits => {
  const turns: Turn[] = [];
  const turnOf = new Map<string, number>();
  const calls = new Map<string, Call>();
  const results = new Map<string, Result>();
  let compactions = 0;
  for (const e of entries) {
    if (e["isSidechain"] === true) continue;
    const m = rec(e["message"]);
    const model = text(m["model"]);
    if (e["type"] === "system" && e["subtype"] === "compact_boundary") {
      compactions += 1;
    } else if (e["type"] === "assistant" && model !== "<synthetic>") {
      // Claude Code logs a message once per content block.
      const id = text(m["id"]) ?? text(e["requestId"]) ?? text(e["uuid"]) ?? "";
      const turn = turnOf.get(id) ?? turns.length + 1;
      turnOf.set(id, turn);
      const before = turns[turn - 1];
      turns[turn - 1] = {
        model: model ?? before?.model ?? "",
        usage: rec(m["usage"] ?? before?.usage),
        compactions: before?.compactions ?? compactions,
      };
      for (const block of records(m["content"])) {
        const use = text(block["id"]);
        if (block["type"] !== "tool_use" || use === undefined) continue;
        const tool = text(block["name"]) ?? "";
        calls.set(use, { tool, input: rec(block["input"]), turn });
      }
    } else if (e["type"] === "user") {
      for (const block of records(m["content"])) {
        if (block["type"] !== "tool_result") continue;
        results.set(text(block["tool_use_id"]) ?? "", {
          body: resultText(block["content"]),
          error: block["is_error"] === true,
        });
      }
    }
  }
  const drafts = [...calls].flatMap(([id, call]) =>
    draftsOf(call, results.get(id), cwd),
  );
  const worked = workingOut(drafts);
  return {
    turns,
    units: drafts.map(draft => unitOf(draft, worked.get(draft), cwd)),
  };
};

const lineKey = (line: Line): string => `line\0${line.id}`;

/** The one thing history must hold for a unit that isn't matched by lines. */
const wholeKey = (unit: Unit): string =>
  unit.category === "locate" || unit.category === "read"
    ? `${unit.category}\0${unit.key}\0${unit.result}`
    : `${unit.category}\0${unit.key}`;

/** What a unit leaves in its role's history, for later sessions to match. */
export const historyKeysOf = (unit: Unit): string[] => {
  const worked = unit.workedOut === undefined ? [] : [`cli\0${unit.workedOut}`];
  // A `cli` unit's own key is the one it worked out.
  if (unit.category === "excluded" || unit.category === "cli") return worked;
  return [
    ...worked,
    ...(unit.lines.length > 0 ? unit.lines.map(lineKey) : [wholeKey(unit)]),
  ];
};

const charsOf = (lines: readonly Line[]): number =>
  lines.reduce((sum, line) => sum + line.chars, 0);

/**
 * The share of a unit, 0 to 1, that `history` already holds: by characters of
 * its numbered lines for a read that has them, else all or nothing.
 */
export const repeatedFraction = (
  unit: Unit,
  history: ReadonlySet<string>,
): number => {
  if (unit.category === "excluded") return 0;
  if (unit.lines.length === 0) return history.has(wholeKey(unit)) ? 1 : 0;
  const total = charsOf(unit.lines);
  return total === 0
    ? 0
    : charsOf(unit.lines.filter(line => history.has(lineKey(line)))) / total;
};
