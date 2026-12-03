/**
 * @file Tests for an input's `default`: it must be a string, a number or a
 *   boolean, and the one its `type` names (string when `type` is left out). A
 *   wrong one says what the input takes, at the line of the default.
 */

import { describe, expect, it } from "vitest";

import { parseWorkflow } from "../src/index.ts";

const parse = (input: string) =>
  parseWorkflow(
    `schemaVersion: 1\nname: x\ninputs:\n  a:\n${input}\nnodes:\n  n:\n    type: agent.worker\n    prompt: hi\n`,
  );

const said = (input: string) => {
  const result = parse(input);
  return result.ok
    ? undefined
    : {
        message: result.diagnostics[0]?.message,
        line: result.diagnostics[0]?.line,
      };
};

describe("an input's default", () => {
  it.each([
    "    default: hi",
    "    type: number\n    default: 5",
    "    type: boolean\n    default: false",
    "    type: string\n    default: '5'",
    "    type: number",
  ])("takes %j", input => {
    expect(parse(input).ok).toBe(true);
  });

  it("refuses a number for a string, at the default's line", () => {
    expect(said("    default: 7")).toEqual({
      message: "default `7` is not a string: `type: string` takes a string",
      line: 5,
    });
  });

  it("refuses a word for a number and a number for a boolean", () => {
    expect(said("    type: number\n    default: five")?.message).toBe(
      "default `five` is not a number: `type: number` takes a number",
    );
    expect(said("    type: boolean\n    default: 3")?.message).toBe(
      "default `3` is not a boolean: `type: boolean` takes a boolean",
    );
  });

  it("says what a default is when it is a list or a map", () => {
    expect(said("    type: number\n    default: [1]")).toEqual({
      message: "an input's `default` is a string, a number or a boolean",
      line: 6,
    });
  });
});
