/**
 * @file Tests for `least`, the smallest of a session's limits that are set,
 *   which skips unset limits and gives `undefined` when none is set.
 */

import { describe, expect, it } from "vitest";

import { least } from "../src/session-turns.ts";

describe("least", () => {
  it("gives undefined with no limits", () => {
    expect(least()).toBeUndefined();
  });

  it("gives undefined when every limit is unset", () => {
    const unset: (number | undefined)[] = [undefined, undefined];
    expect(least(...unset)).toBeUndefined();
  });

  it("gives the smallest of the set limits, skipping unset ones", () => {
    expect(least(5, undefined, 2, 9)).toBe(2);
  });

  it("keeps a zero or negative limit", () => {
    expect(least(undefined, 3, 0)).toBe(0);
    expect(least(-1, 4)).toBe(-1);
  });
});
