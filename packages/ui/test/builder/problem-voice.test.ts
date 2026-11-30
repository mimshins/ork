/**
 * @file Tests for what the builder says aloud about problems: which are new,
 *   which it remembers, and the words.
 */

import type { Diagnostic } from "@krapht/ork-server/client";
import { describe, expect, it } from "vitest";

import {
  announcementOf,
  newProblems,
  nextRemembered,
} from "../../src/builder/problem-voice.ts";

const problem = (
  message: string,
  path: Diagnostic["path"],
  code = "compile.bad",
  severity: Diagnostic["severity"] = "error",
): Diagnostic => ({ severity, code, message, path });

const warning = (message: string, path: Diagnostic["path"]): Diagnostic =>
  problem(message, path, "compile.odd", "warning");

const row = (index: number): Diagnostic =>
  problem("No such skill.", ["nodes", "build", "skills", index]);

describe("which problems are new", () => {
  it("doesn't count a row's problem again when the row moves up", () => {
    expect(newProblems([row(2)], [row(1)])).toEqual([]);
  });

  it("counts a second problem with the same words on another row", () => {
    expect(newProblems([row(0)], [row(0), row(1)])).toHaveLength(1);
  });

  it("tells apart the code, the words and the node", () => {
    const known = problem("Bad.", ["nodes", "a"]);
    const others = [
      problem("Bad.", ["nodes", "a"], "compile.other"),
      problem("Worse.", ["nodes", "a"]),
      problem("Bad.", ["nodes", "b"]),
    ];
    expect(newProblems([known], [known, ...others])).toEqual(others);
  });

  it("says nothing of a problem that only went away", () => {
    expect(newProblems([row(0), row(1)], [row(0)])).toEqual([]);
  });
});

describe("what it remembers", () => {
  const compiled = problem("`b` never runs.", ["nodes", "b"]);
  const format = problem("Too small.", ["name"], "schema.too_small");
  const syntax = problem("Bad YAML.", [], "yaml.syntax");

  it("keeps what the compiler said while the format refuses the file", () => {
    const failed = nextRemembered([compiled], [format]);
    const still = nextRemembered(failed, [syntax]);
    expect(still).toEqual([syntax, compiled]);
    expect(newProblems(still, [compiled])).toEqual([]);
  });

  it("forgets a format problem that was fixed", () => {
    const fixed = nextRemembered(nextRemembered([], [format]), []);
    expect(newProblems(fixed, [format])).toEqual([format]);
  });

  it("forgets the compiler's once the format passes without them", () => {
    expect(nextRemembered([compiled], [])).toEqual([]);
  });

  it("doesn't count what a refused file also says twice over", () => {
    const first = nextRemembered([], [format, compiled]);
    expect(nextRemembered(first, [format, compiled])).toEqual([
      format,
      compiled,
    ]);
  });
});

describe("the words", () => {
  it.each([
    [
      problem("No model `x`", ["nodes", "build", "model"]),
      "New problem on build, Model: No model `x`.",
    ],
    [
      warning("Odd...", ["nodes", "build", "maxTurns"]),
      "New warning on build, Max turns: Odd.",
    ],
    [
      problem("No such skill.", ["nodes", "build", "skills", 1]),
      "New problem on build, Skills: No such skill.",
    ],
    [
      problem("`build` never runs.", ["nodes", "build"]),
      "New problem on build: `build` never runs.",
    ],
    [
      problem("Too long.", ["budget", "dayUsd"]),
      "New problem in the workflow, Per day (USD): Too long.",
    ],
    [problem("Bad YAML", []), "New problem in the workflow: Bad YAML."],
    [
      problem("expected string, received undefined", ["nodes", "a", "prompt"]),
      "New problem on a, Prompt: Prompt is required.",
    ],
    [
      { ...problem("Bad.", ["nodes", "a"]), file: "s.md", line: 2, column: 1 },
      "New problem on a: s.md:2:1: Bad.",
    ],
  ])("says one problem with its node and field", (one, words) => {
    expect(announcementOf([one])).toBe(words);
  });

  it("joins several, errors first, naming three", () => {
    expect(
      announcementOf([
        warning("W.", ["nodes", "a"]),
        problem("One", ["nodes", "a", "model"]),
        problem("Two.", ["name"]),
        problem("Three.", ["nodes", "b"]),
        problem("Four.", ["nodes", "c"]),
      ]),
    ).toBe(
      "5 new problems. On a, Model: One. In the workflow, Name: Two. On b: Three. and 2 more.",
    );
  });

  it("names exactly three with no count of more", () => {
    expect(
      announcementOf([
        problem("One.", ["nodes", "a"]),
        problem("Two.", ["nodes", "b"]),
        problem("Three.", ["nodes", "c"]),
      ]),
    ).toBe("3 new problems. On a: One. On b: Two. On c: Three.");
  });

  it("calls several warnings warnings, with no count of more", () => {
    expect(
      announcementOf([
        warning("W.", ["nodes", "a"]),
        warning("X.", ["nodes", "b"]),
      ]),
    ).toBe("2 new warnings. On a: W. On b: X.");
  });

  it("has nothing to say of nothing", () => {
    expect(announcementOf([])).toBeNull();
  });
});
