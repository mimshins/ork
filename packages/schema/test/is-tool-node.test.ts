/**
 * @file Tests for `isToolNode`: a node is a tool node exactly when its type
 *   starts with `tool.`, whatever integration it names.
 */

import { describe, expect, it } from "vitest";

import { isToolNode, NodeSchema } from "../src/index.ts";

describe("isToolNode", () => {
  it.each([
    ["a shell tool", { type: "tool.shell", command: "true" }, true],
    ["an integration tool", { type: "tool.gh", command: "x" }, true],
    ["an agent", { type: "agent.worker" }, false],
    ["a control node", { type: "control.join" }, false],
  ])("tells whether %s is a tool node", (_name, raw, expected) => {
    expect(isToolNode(NodeSchema.parse(raw))).toBe(expected);
  });
});
