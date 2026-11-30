/**
 * @file Reads one tool call of a transcript and its result into drafts for the
 *   rediscovery measure (rediscovery-units.ts): one per call, or per program of
 *   an `extract` call, with what was asked, what came back, and a read's
 *   numbered lines. The session's folder is stripped from paths, so that two
 *   worktrees match.
 */

import path from "node:path";

import { type Json, parse, records, text } from "./json.ts";
import { type ShellCall, shellCall } from "./rediscovery-shell.ts";

/** A numbered line of a read: `id` is its path, number and text. */
export type Line = { id: string; chars: number };

export type Call = { tool: string; input: Json; turn: number };

export type Result = { body: string; error: boolean };

/** One unit before its category. */
export type Draft = {
  turn: number;
  tool: string;
  body: string;
  /** The characters of the result, as the conversation carries it. */
  chars: number;
  error: boolean;
  /** The primary argument, which names a failed call. */
  about: string;
  /** What the call is when no earlier rule takes it. */
  as: "locate" | "read" | "excluded";
  query: string;
  lines: Line[];
  shell: ShellCall | undefined;
};

export const stripRoot = (value: string, cwd: string): string => {
  if (cwd === "") return value;
  const root = cwd.replaceAll(/[$()*+.?[\\\]^{|}]/gu, "\\$&");
  return value.replaceAll(new RegExp(`${root}(?:/|(?![\\w.-]))`, "gu"), found =>
    found.endsWith("/") ? "" : ".",
  );
};

const relative = (file: string, cwd: string): string =>
  path.posix.normalize(stripRoot(file, cwd) || ".");

const commandOf = (line: string, cwd: string): string =>
  stripRoot(line, cwd)
    .replace(/^\s*cd \.\/?\s*(?:&&|;|\n)/u, "")
    .replaceAll(/[ \t]+/gu, " ")
    .trim();

/** JSON with sorted keys and no root, so one query has one spelling. */
const canonical = (value: unknown, cwd: string): string =>
  JSON.stringify(value, (_, v: unknown) => {
    if (typeof v === "string") return stripRoot(v, cwd);
    if (typeof v !== "object" || v === null || Array.isArray(v)) return v;
    return Object.fromEntries(
      Object.entries(v).toSorted(([a], [b]) => a.localeCompare(b)),
    );
  });

const numberedLines = (body: string, file: string, pattern: RegExp): Line[] =>
  body.split("\n").flatMap(line => {
    const found = pattern.exec(line);
    return found === null
      ? []
      : [
          {
            id: `${file}\0${found[1] ?? ""}\0${found[2] ?? ""}`,
            chars: line.length,
          },
        ];
  });

/** `Read` numbers a line as `12<tab>text` or `12→text`. */
const READ_LINE = /^ *(\d+)(?:\t|→)(.*)$/u;
/** `extract` numbers a line as `12: text`. */
const EXTRACT_LINE = /^(\d+): (.*)$/u;

const draftOf = (call: Call, result: Result): Draft => ({
  turn: call.turn,
  tool: call.tool,
  body: result.body,
  chars: result.body.length,
  error: result.error,
  about: "",
  as: "excluded",
  query: "",
  lines: [],
  shell: undefined,
});

const bashDraft = (call: Call, result: Result, cwd: string): Draft => {
  const line = text(call.input["command"]) ?? "";
  const shell = shellCall(line);
  return {
    ...draftOf(call, result),
    about: stripRoot(shell.label, cwd),
    as: shell.search ? "locate" : shell.read ? "read" : "excluded",
    query: commandOf(line, cwd),
    shell,
  };
};

const toolDraft = (call: Call, result: Result, cwd: string): Draft => {
  const base = draftOf(call, result);
  const file = text(call.input["file_path"]);
  const about = stripRoot(
    file ?? text(call.input["pattern"]) ?? text(call.input["path"]) ?? "",
    cwd,
  );
  if (call.tool === "Grep" || call.tool === "Glob") {
    const { path: where, ...rest } = call.input;
    const asked =
      typeof where === "string" && relative(where, cwd) !== "."
        ? { ...rest, path: relative(where, cwd) }
        : rest;
    return {
      ...base,
      about,
      as: "locate",
      query: `${call.tool} ${canonical(asked, cwd)}`,
    };
  }
  if (call.tool === "Read") {
    const body = result.body.replaceAll(
      /<system-reminder>[\s\S]*?<\/system-reminder>/gu,
      "",
    );
    return {
      ...base,
      about,
      as: "read",
      query: `Read ${canonical(call.input, cwd)}`,
      lines: numberedLines(body, relative(file ?? "", cwd), READ_LINE),
    };
  }
  return { ...base, about };
};

/** What `extract` appends after its page: the footer, then where it cut. */
const TRAILERS = [
  /\n?\[extract: read \d+ characters, returned \d+\]\s*$/u,
  /\n?\[(?:cut at characters [^\n]*|characters \d+–\d+ of \d+: the end)\]$/u,
];

/** A field some clients send as a JSON string. */
const sent = (value: unknown): unknown =>
  typeof value === "string" ? parse(value) : value;

const trimEnd = (part: string): string => part.replace(/\n+$/u, "");

/**
 * The text each program got back, by its `### n.` header; a program the page
 * doesn't hold has none. A page `from` the middle starts inside the program
 * before its first header.
 */
const split = (
  page: string,
  producers: readonly string[],
  from: number,
): (string | undefined)[] => {
  const headers: { at: number; start: number; end: number }[] = [];
  for (const found of page.matchAll(/^### (\d+)\. (\w+)[^\n]*(?:\n|$)/gmu)) {
    const at = Number(found[1]) - 1;
    // In order and naming its producer, so a header-like line is not one.
    if (at > (headers.at(-1)?.at ?? -1) && producers[at] === found[2]) {
      headers.push({
        at,
        start: found.index,
        end: found.index + found[0].length,
      });
    }
  }
  const parts = producers.map((): string | undefined => undefined);
  for (const [n, header] of headers.entries()) {
    const next = headers[n + 1]?.start ?? page.length;
    parts[header.at] = trimEnd(page.slice(header.end, next));
  }
  const [first] = headers;
  if (from > 0 && first !== undefined && first.at > 0) {
    parts[first.at - 1] = trimEnd(page.slice(0, first.start));
  }
  return parts;
};

const asOf = (producer: string): Draft["as"] => {
  if (producer === "read") return "read";
  return producer === "search" || producer === "files" ? "locate" : "excluded";
};

const extractDrafts = (call: Call, result: Result, cwd: string): Draft[] => {
  const many = sent(call.input["programs"]);
  const several = Array.isArray(many);
  const asked: unknown[] = several ? many : [sent(call.input["steps"])];
  const programs = asked.map(program => records(program));
  const producers = programs.map(p => text(p[0]?.["step"]) ?? "");
  let page = result.body;
  for (const trailer of TRAILERS) page = page.replace(trailer, "");
  const from = typeof call.input["from"] === "number" ? call.input["from"] : 0;
  const parts = several ? split(page, producers, from) : [page];
  // A call refused as a whole has no headers: it is one unit, its first.
  const refused = result.error && parts.every(part => part === undefined);
  return (refused ? [page] : parts).flatMap((body, at) => {
    if (body === undefined) return [];
    const [producer = {}] = programs[at] ?? [];
    const step = producers[at] ?? "";
    const file = relative(text(producer["path"]) ?? ".", cwd);
    const about = ["path", "pattern", "glob", "op"]
      .map(field => text(producer[field]))
      .find(value => value !== undefined);
    const failed = /^\[error: ([\s\S]*)\]$/u.exec(body);
    return [
      {
        ...draftOf(call, result),
        body: failed?.[1] ?? body,
        chars: body.length,
        error: result.error || failed !== null,
        about: `${step} ${stripRoot(about ?? "", cwd)}`,
        as: asOf(step),
        query: `extract ${canonical(programs[at] ?? [], cwd)}`,
        lines: step === "read" ? numberedLines(body, file, EXTRACT_LINE) : [],
      },
    ];
  });
};

/** The drafts of one call in the session's folder `cwd`. */
export const draftsOf = (
  call: Call,
  result: Result | undefined,
  cwd: string,
): Draft[] => {
  // A call with no result still stands in its turn, as something not repeated.
  if (result === undefined) {
    return [draftOf(call, { body: "", error: false })];
  }
  if (call.tool === "mcp__ork__extract") {
    return extractDrafts(call, result, cwd);
  }
  return call.tool === "Bash"
    ? [bashDraft(call, result, cwd)]
    : [toolDraft(call, result, cwd)];
};
