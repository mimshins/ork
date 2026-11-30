/**
 * @file Tests the rediscovery units on synthetic transcripts: each call lands
 *   in the first category that matches, and a later session repeats it only
 *   when an earlier one holds the same lines, query and result, error or CLI.
 */

import { describe, expect, it } from "vitest";

import type { Json } from "../json.ts";
import { shellCall } from "../rediscovery-shell.ts";
import {
  historyKeysOf,
  repeatedFraction,
  type Unit,
  unitsOf,
} from "../rediscovery-units.ts";

const ROOT = "/Users/x/worktrees/ork-1-implement";
const OTHER = "/Users/x/worktrees/ork-2-implement";

type Call = { tool: string; input: Json; result?: unknown; error?: boolean };

const call = (
  tool: string,
  input: Json,
  result: unknown = "ok",
  error = false,
): Call => ({ tool, input, result, error });
const bash = (command: string, result = "ok", error = false): Call =>
  call("Bash", { command }, result, error);
const extract = (input: Json, result: string, error = false): Call =>
  call("mcp__ork__extract", input, result, error);

const assistant = (id: string, content: Json[], usage: Json = {}): Json => ({
  type: "assistant",
  message: { id, model: "claude-sonnet-5-5", content, usage },
});

/** One turn per call, each with its result. */
const transcript = (calls: readonly Call[]): Json[] =>
  calls.flatMap((c, n) => [
    assistant(`m${String(n)}`, [
      { type: "tool_use", id: `t${String(n)}`, name: c.tool, input: c.input },
    ]),
    {
      type: "user",
      message: {
        content: [
          {
            type: "tool_result",
            tool_use_id: `t${String(n)}`,
            content: c.result,
            is_error: c.error === true,
          },
        ],
      },
    },
  ]);

const units = (calls: readonly Call[], cwd = ROOT): Unit[] =>
  unitsOf(transcript(calls), cwd).units;

const categories = (calls: readonly Call[]): string[] =>
  units(calls).map(u => u.category);

/** The fraction of each of `later`'s units that `earlier` already holds. */
const repeats = (
  earlier: readonly Call[],
  later: readonly Call[],
): number[] => {
  const history = new Set(units(earlier).flatMap(u => historyKeysOf(u)));
  return units(later, OTHER).map(u => repeatedFraction(u, history));
};

const read = (root: string, body: string): Call =>
  call("Read", { file_path: `${root}/src/a.ts` }, body);

describe("rediscovery categories", () => {
  it("excludes tests and checks, whether they pass or fail", () => {
    expect(
      categories([
        bash("pnpm check:fast"),
        bash(`cd ${ROOT} && pnpm exec vitest run x`, "Exit code 1\nboom", true),
        bash("pnpm -s docs:check"),
        bash("npx tsc --noEmit"),
        bash("node --test", "no", true),
        bash("echo go; pnpm test", "Exit code 1\nboom", true),
      ]),
    ).toEqual(Array.from({ length: 6 }, () => "excluded"));
  });

  it("calls any other error failed, an Ork refusal included", () => {
    expect(
      categories([
        bash("grep -rn x src", "Ork refuses `grep` here", true),
        bash("git diff", "Exit code 128\nfatal: bad revision", true),
        call("Edit", { file_path: "a.ts" }, "String not found", true),
        call("mcp__ork__claim", { resource: "a" }, "held", true),
      ]),
    ).toEqual(["failed", "failed", "failed", "failed"]);
  });

  it("excludes edits, writes, git reads and Ork's other tools", () => {
    expect(
      categories([
        call("Edit", { file_path: "a.ts" }),
        call("Write", { file_path: "a.ts" }),
        bash("git -C sub status"),
        bash("git log --oneline"),
        bash("git commit -m 'add help'"),
        bash("git fetch origin main"),
        bash("cat > notes.md <<'EOF'\nx\nEOF"),
        bash("sed -i s/a/b/ a.ts"),
        bash("rm -rf dist"),
        call("mcp__ork__send_message", { to: "build" }),
        extract({ steps: [{ step: "git", op: "diff" }] }, "diff"),
        bash("node script.js"),
      ]),
    ).toEqual(Array.from({ length: 12 }, () => "excluded"));
  });

  it("calls a request for help CLI usage, but not for readers", () => {
    expect(
      categories([
        bash("pnpm ork --help"),
        bash("gh pr create -h"),
        bash("pnpm exec oxfmt-helper help"),
        bash("grep -h help src"),
        bash("ls -h"),
        bash('gh issue create --title "help"'),
      ]),
    ).toEqual(["cli", "cli", "cli", "locate", "locate", "excluded"]);
  });

  it("counts a lone request for help as repeated", () => {
    const help = [bash("gh pr create --help")];
    expect(repeats(help, help)).toEqual([1]);
  });

  it("counts every call but the last of a chain on one subcommand", () => {
    const chain = [
      bash("pnpm ork logs 92029b1e"),
      bash("ork logs 92029b1e --node review 2>&1 | head -40"),
      bash("pnpm -s ork logs 92029b1e --json | jq .", "bad", true),
      bash("pnpm exec ork logs 92029b1e --node review --json"),
    ];
    expect(categories(chain)).toEqual(["cli", "cli", "failed", "excluded"]);
    expect(repeats(chain, chain)).toEqual([1, 1, 1, 0]);
    // A chain that only failed before it worked still worked the CLI out.
    expect(repeats(chain.slice(2), chain.slice(0, 2))).toEqual([1, 0]);
  });

  it("sees no CLI in a comment, a loop or a subshell", () => {
    expect(shellCall("# check the logs\nork logs 1").cli).toBe("ork logs");
    expect(
      categories([
        bash("for f in a b; do echo $f; done"),
        bash("for g in c; do echo $g; done"),
        bash("(sub run one)"),
        bash("(sub run two)"),
      ]),
    ).toEqual(Array.from({ length: 4 }, () => "excluded"));
  });

  it("sees no chain in one call made again", () => {
    expect(categories([bash("ork ps"), bash("ork ps")])).toEqual([
      "excluded",
      "excluded",
    ]);
  });

  it("sorts searches and listings as locate, other reads as read", () => {
    expect(
      categories([
        call("Grep", { pattern: "x" }),
        call("Glob", { pattern: "*.ts" }),
        extract({ steps: [{ step: "files" }] }, "a.ts"),
        extract({ steps: [{ step: "search", pattern: "x" }] }, "a:1:x"),
        bash("rg x src | head"),
        bash("git ls-files"),
        call("Read", { file_path: "a.ts" }),
        bash("sed -n 1,9p a.ts"),
      ]),
    ).toEqual([...Array.from({ length: 6 }, () => "locate"), "read", "read"]);
  });
});

const grep = (root: string, result: string): Call =>
  call("Grep", { pattern: "x", path: root }, result);
const listing = (root: string, result: string): Call =>
  bash(`cd ${root} && ls src`, result);
const failure = (command: string, error: string): Call =>
  bash(command, `Exit code 2\n${error}`, true);

describe("rediscovery matching", () => {
  it("matches a locating search only with an identical result", () => {
    expect(
      repeats(
        [grep(ROOT, `${ROOT}/a.ts`), listing(ROOT, "a.ts")],
        [grep(OTHER, `${OTHER}/a.ts`), listing(OTHER, "a.ts\nb.ts")],
      ),
    ).toEqual([1, 0]);
    expect(
      repeats(
        [call("Grep", { pattern: "x" }, "a.ts")],
        [call("Grep", { pattern: "y" }, "a.ts")],
      ),
    ).toEqual([0]);
  });

  it("matches unchanged lines across worktrees, and only those", () => {
    const before = read(ROOT, "1\taaaa\n2\tbbbb");
    expect(repeats([before], [read(OTHER, "1\taaaa\n2\tbbbb")])).toEqual([1]);
    expect(repeats([before], [read(OTHER, "2\tbbbb\n3\tcccc")])).toEqual([0.5]);
    expect(repeats([before], [read(OTHER, "1\tzzzz\n2\tyyyy")])).toEqual([0]);
  });

  it("matches a Read's lines against an extract read of them", () => {
    const later = extract(
      { steps: [{ step: "read", path: "src/a.ts", from: 2, to: 2 }] },
      "2: bbbb\n[extract: read 7 characters, returned 7]",
    );
    expect(repeats([read(ROOT, "1\taaaa\n2\tbbbb")], [later])).toEqual([1]);
  });

  it("matches a shell read, and unnumbered output, whole", () => {
    const count = extract(
      {
        steps: [{ step: "read", path: "a" }, { step: "count" }],
      },
      "2 lines",
    );
    expect(
      repeats(
        [bash("cat a", "one"), count],
        [bash("cat a", "one"), bash("cat a", "two"), count],
      ),
    ).toEqual([1, 0, 1]);
  });

  it("matches a failure by program and masked first error line", () => {
    expect(
      repeats(
        [failure("gh pr view 12", `no PR 12 in "a/b" at ${ROOT}/x/y`)],
        [
          failure("gh pr view 99", `no PR 99 in "c/d" at /tmp/z`),
          failure("gh pr view 99", "not logged in"),
          failure("gh repo view", `no PR 99 in "c/d" at /tmp/z`),
        ],
      ),
    ).toEqual([1, 0, 0]);
  });
});

describe("rediscovery extract programs", () => {
  const programs = {
    programs: [
      [{ step: "read", path: "a.md" }],
      [{ step: "search", pattern: "x" }],
      [{ step: "files", path: "nope" }],
    ],
  };

  it("splits the result by program headers", () => {
    const found = units([
      extract(
        programs,
        "### 1. read a.md\n1: ### 2. search x\n\n### 2. search x\na:1:x\n\n### 3. files nope\n[error: no such folder: nope]\n[extract: read 9 characters, returned 9]",
      ),
    ]);
    expect(found.map(u => [u.category, u.turn])).toEqual([
      ["read", 1],
      ["locate", 1],
      ["failed", 1],
    ]);
    expect(found[1]?.result).toBe("a:1:x");
    expect(found[0]?.lines).toHaveLength(1);
  });

  it("gives a program cut from the page no unit", () => {
    const cut = extract(
      programs,
      "### 1. read a.md\n1: a\n[cut at characters 0–22 of 99: add a head, tail or match step, or call extract again with from: 22]\n[extract: read 99 characters, returned 22]",
    );
    expect(categories([cut])).toEqual(["read"]);
  });

  it("gives the start of a later page to the program it is inside", () => {
    const page = extract(
      { ...programs, from: 22 },
      "2: b\n\n### 2. search x\na:1:x\n[characters 22–50 of 50: the end]\n[extract: read 99 characters, returned 28]",
    );
    expect(categories([page])).toEqual(["read", "locate"]);
  });

  it("matches one program however it was asked", () => {
    const steps = [{ step: "search", pattern: "x" }];
    expect(
      repeats(
        [extract({ steps }, "a:1:x\n[extract: read 5 characters, returned 5]")],
        [
          extract(
            { programs: [steps] },
            "### 1. search x\na:1:x\n[extract: read 5 characters, returned 5]",
          ),
        ],
      ),
    ).toEqual([1]);
  });

  it("makes a call refused as a whole one failed unit", () => {
    const refused = extract(
      programs,
      "Invalid arguments, nothing ran:\nsearch takes: step, pattern",
      true,
    );
    expect(categories([refused])).toEqual(["failed"]);
    expect(units([refused])[0]?.key).toContain("search takes");
  });
});

describe("rediscovery turns", () => {
  it("keeps each message's last usage and the compactions before it", () => {
    const parsed = unitsOf(
      [
        assistant("a", [], { output_tokens: 1 }),
        assistant("a", [], { output_tokens: 9 }),
        { type: "system", subtype: "compact_boundary" },
        { ...assistant("side", []), isSidechain: true },
        assistant("b", [{ type: "tool_use", id: "t", name: "Read" }]),
      ],
      ROOT,
    );
    expect(parsed.turns.map(t => [t.usage, t.compactions])).toEqual([
      [{ output_tokens: 9 }, 0],
      [{}, 1],
    ]);
    // A call with no result still stands in its turn.
    expect(parsed.units.map(u => [u.turn, u.chars])).toEqual([[2, 0]]);
  });

  it("names a shell call by its first real command", () => {
    expect(shellCall("cd a && FOO=1 pnpm -s ork logs 1 | tail").cli).toBe(
      "ork logs",
    );
    expect(shellCall('grep -rn "a|b" src').label).toBe('grep "a|b"');
  });
});
