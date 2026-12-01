/**
 * @file A real `opencode run --format json` (v2.3.2, 2026-12-01) in which the
 *   model started a sub-agent: its stream holds only the parent session's
 *   steps, all under one session id, so the context figure is the parent's last
 *   request and needs no sub-agent filter.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import type { SessionSpec } from "@krapht/ork-core";
import { describe, expect, it } from "vitest";

import { openCodeDecoder } from "../src/adapters/open-code-events.ts";

const spec: SessionSpec = {
  nodeId: "n",
  cwd: "/w",
  prompt: "Do it",
  systemAppend: "",
  settingSources: [],
  tools: { allow: [], deny: [] },
  permissionMode: "default",
  reportSchema: {},
};

const LINES = readFileSync(
  path.join(import.meta.dirname, "fixtures/opencode-subagent.jsonl"),
  "utf8",
)
  .trim()
  .split("\n");

const sessionOf = (line: string): string =>
  /"sessionID":"([^"]+)"/u.exec(line)?.[1] ?? "";

/** The context the decoder reports for the whole stream, at its exit. */
const contextOf = (lines: readonly string[]): number | undefined => {
  const decoder = openCodeDecoder(spec);
  const events = [
    ...lines.flatMap(line => decoder.decode(line).events),
    ...decoder.exit(0),
  ];
  const last = events.at(-1);
  return last?.type === "session.finished"
    ? last.outcome.usage.contextTokens
    : undefined;
};

describe("an OpenCode stream with a sub-agent", () => {
  it("has one session id on every line", () => {
    expect(new Set(LINES.map(line => sessionOf(line))).size).toBe(1);
  });

  it("reads the parent's last request as the context", () => {
    expect(contextOf(LINES)).toBe(4 + 20_455 + 141);
  });
});
