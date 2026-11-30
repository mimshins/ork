/**
 * @file Tests that `createRuntime`, the registry's entry the CLI calls, hands
 *   its frame log options to the session runner: a session of the `omp` driver
 *   (the fake `omp`, found on the environment's `PATH`) writes one frame log in
 *   the folder given.
 */

import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { RuntimeEvent } from "@krapht/ork-core";
import { describe, expect, it } from "vitest";

import { createRuntime } from "../src/index.ts";
import { ompSpec } from "./fixtures/omp-session.ts";

const FAKE = fileURLToPath(new URL("fixtures/fake-omp.mjs", import.meta.url));

const temp = (prefix: string): string =>
  mkdtempSync(path.join(tmpdir(), prefix));

/** A `PATH` folder whose `omp` is the fake. */
const fakeOmpPath = (): string => {
  const dir = temp("ork-omp-bin-");
  writeFileSync(
    path.join(dir, "omp"),
    `#!/bin/sh\nexec "${process.execPath}" "${FAKE}" "$@"\n`,
    { mode: 0o755 },
  );
  return dir;
};

/** Runs one session of the fake `omp` through `createRuntime`. */
const session = async (frameLog: {
  dir: string;
  scrub: (text: string) => string;
}) => {
  const runtime = createRuntime(
    "omp",
    {
      PATH: `${fakeOmpPath()}${path.delimiter}/usr/bin${path.delimiter}/bin`,
      HOME: temp("ork-omp-home-"),
    },
    undefined,
    frameLog,
  );
  const started = runtime.start(
    { ...ompSpec, cwd: temp("ork-omp-cwd-") },
    {
      human: {
        ask: ({ recommended }) => Promise.resolve(recommended ?? "none"),
        permit: () => Promise.resolve({ allow: false, message: "no" }),
      },
    },
  );
  const events: RuntimeEvent[] = [];
  for await (const event of started.events) events.push(event);
  return events;
};

/** The lines of the first of `files` in `dir`. */
const linesIn = (dir: string, files: string[]): string[] =>
  readFileSync(path.join(dir, files[0] ?? ""), "utf8")
    .split("\n")
    .filter(line => line !== "");

describe("createRuntime's frame log", () => {
  it("writes one log of the session's frames in the folder given", async () => {
    const dir = path.join(temp("ork-frames-"), "logs");
    const events = await session({ dir, scrub: text => text });
    expect(events.some(event => event.type === "session.started")).toBe(true);
    const files = readdirSync(dir);
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(/^omp-.*\.jsonl$/u);
    const lines = linesIn(dir, files);
    expect(lines.some(line => line.includes('"dir":"to-tool"'))).toBe(true);
    expect(lines.some(line => line.includes('"dir":"from-tool"'))).toBe(true);
  });
});
