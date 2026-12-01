/**
 * @file Tests for the record check a document edit uses to walk a workflow:
 *   only a plain object counts as a map of keys.
 */

import { describe, expect, it } from "vitest";

import { isRecord } from "../src/edit-order.ts";

describe("isRecord", () => {
  it.each([
    ["an empty object", {}, true],
    ["an object with keys", { a: 1 }, true],
    ["an object with no prototype", Object.create(null) as unknown, true],
    ["null", null, false],
    ["an array", [1, 2], false],
    ["an empty array", [], false],
    ["a string", "a", false],
    ["a number", 1, false],
    ["undefined", undefined, false],
  ])("checks %s", (_label, value, expected) => {
    expect(isRecord(value)).toBe(expected);
  });
});
