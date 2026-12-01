/**
 * @file Tests for `wholeInput`: a sent-back input is offered whole through
 *   `read_input` only when its JSON is longer than the re-entry note keeps.
 */

import { describe, expect, it } from "vitest";

import { wholeInput } from "../src/claude-plan.ts";

describe("wholeInput", () => {
  it("has nothing to add when the note keeps the whole input", () => {
    expect(wholeInput({ verdict: "changes_requested" })).toBeUndefined();
  });

  it("reads a missing input as an empty object, which the note keeps", () => {
    const missing = undefined;
    expect(wholeInput(missing)).toBeUndefined();
  });

  it("keeps an input of exactly 8192 characters in the note", () => {
    // A string's JSON adds its two quotes.
    expect(wholeInput("x".repeat(8190))).toBeUndefined();
  });

  it("returns the whole pretty JSON of an input one character longer", () => {
    const input = "x".repeat(8191);
    expect(wholeInput(input)).toBe(JSON.stringify(input, undefined, 2));
  });

  it("returns a long object as indented JSON", () => {
    const input = { notes: "y".repeat(9000) };
    expect(wholeInput(input)).toBe(JSON.stringify(input, undefined, 2));
  });
});
