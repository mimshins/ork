/**
 * @file Tests for the frame log (`frame-log.ts`) through the session runner on
 *   the fake duplex tool (`fixtures/fake-frames.mjs`): off unless asked for,
 *   one private file per leg holding frames both ways and a line that is not
 *   JSON, a created folder made private and an existing one left as it is, a
 *   provider token, a masked env value and Ork's own endpoint token all masked,
 *   and a failed write that warns once while the session goes on.
 */

import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import type * as Fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  type RuntimeEvent,
  runScrubber,
  type SessionSpec,
} from "@krapht/ork-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import type { CliAdapter, Codec, DecodedFrame, Frame } from "../src/adapter.ts";
import type { FrameLogOptions } from "../src/frame-log.ts";
import { createSessionRuntime } from "../src/index.ts";

/** The frame logs' file descriptors, and whether writing to them fails. */
const fs = vi.hoisted(() => ({ logs: [] as number[], failWrites: false }));

vi.mock("node:fs", async importOriginal => {
  const real = await importOriginal<typeof Fs>();
  return {
    ...real,
    openSync: (...args: Parameters<typeof real.openSync>) => {
      const fd = real.openSync(...args);
      if (String(args[0]).endsWith(".jsonl")) fs.logs.push(fd);
      return fd;
    },
    writeSync: (...args: Parameters<typeof real.writeSync>) => {
      if (fs.failWrites && fs.logs.includes(args[0])) {
        throw new Error("no space left on device");
      }
      return real.writeSync(...args);
    },
  };
});

const FAKE = path.join(import.meta.dirname, "fixtures/fake-frames.mjs");

/** A provider-format key, which the store's masking knows. */
const PROVIDER_KEY = `sk-ant-api03-${"A".repeat(32)}`;
/** A value of a variable the run masks, in no known format. */
const ENV_VALUE = "plain-env-value-1234";
const SCRUB = runScrubber(["DB_PASSWORD"], { DB_PASSWORD: ENV_VALUE });

const usage = {
  costUsd: 0,
  inputTokens: 1,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  turns: 1,
  durationMs: 0,
};

const decoders: Record<string, (frame: Frame) => DecodedFrame> = {
  ready: () => ({ events: [], ready: true }),
  response: frame => ({ events: [], reply: { id: String(frame["id"]) } }),
  started: frame => ({
    events: [
      {
        type: "session.started",
        sessionId: String(frame["session"]),
        model: "fake",
      },
    ],
  }),
  said: frame => ({
    events: [{ type: "assistant.text", text: String(frame["text"]) }],
  }),
  settled: frame => ({
    events: [
      {
        type: "session.finished",
        outcome: {
          subtype: "success",
          sessionId: "s1",
          report: null,
          text: String(frame["text"]),
          usage,
          errors: [],
        },
      },
    ],
  }),
};

/** The endpoint token the session's first request carried. */
type Seen = { token: string };

/** A codec whose prompt request carries Ork's endpoint token. */
const codecOf = (seen: Seen): Codec => {
  let n = 0;
  const request = (frame: Frame) => {
    n += 1;
    const id = `r${String(n)}`;
    return { id, frame: { ...frame, id } };
  };
  return {
    open: (spec, leg) => {
      seen.token = leg.endpoint.token;
      return [
        // Under a key no masking pattern knows: only the runner masks it.
        request({
          type: "prompt",
          text: spec.prompt,
          held: leg.endpoint.token,
        }),
      ];
    },
    decode: frame =>
      (decoders[String(frame["type"])] ?? (() => ({ events: [] })))(frame),
    message: text => request({ type: "steer", text }),
    interrupt: () => request({ type: "abort" }),
    answer: (ask, decision) => ({
      type: "answer",
      id: ask.id,
      value: decision,
    }),
    callResult: (call, result) => ({ type: "result", id: call.id, result }),
  };
};

const adapterOf = (mode: string, seen: Seen): CliAdapter => ({
  driver: "omp",
  command: { bin: "fake-frames", args: () => [FAKE, mode] },
  decode: () => ({ events: [] }),
  protocol: () => codecOf(seen),
  mcp: {
    kind: "flag",
    wire: () =>
      Promise.resolve({ args: [], env: {}, release: () => Promise.resolve() }),
  },
  permissions: { kind: "callback", denyByDefault: true },
  usage: { dollars: false, combine: (_earlier, later) => later },
  context: { instructions: [], skills: "", agents: "", env: () => ({}) },
});

const spec: SessionSpec = {
  nodeId: "worker",
  cwd: process.cwd(),
  prompt: `Work with ${PROVIDER_KEY} and ${ENV_VALUE}`,
  systemAppend: "",
  settingSources: ["project"],
  tools: { allow: [], deny: [] },
  permissionMode: "default",
  reportSchema: { type: "object" },
};

const human = {
  permit: () => Promise.resolve({ allow: true as const }),
  ask: () => Promise.resolve("a"),
};

/** Starts a session of the fake tool in `mode`, collecting its events. */
const start = (mode: string, frameLog?: FrameLogOptions) => {
  const seen: Seen = { token: "" };
  const session = createSessionRuntime(adapterOf(mode, seen), {
    bin: process.execPath,
    ...(frameLog === undefined ? {} : { frameLog }),
  }).start(spec, { human });
  const events: RuntimeEvent[] = [];
  const finish = (async () => {
    for await (const event of session.events) events.push(event);
  })();
  return { session, events, finish, seen };
};

/** A new folder for logs, not yet created. */
const logDir = () =>
  path.join(mkdtempSync(path.join(tmpdir(), "ork-frame-log-")), "logs", "deep");

const LineSchema = z.object({
  at: z.string(),
  dir: z.string(),
  frame: z.record(z.string(), z.unknown()).optional(),
  text: z.string().optional(),
});

type Line = z.infer<typeof LineSchema>;

/** The one log file in `dir`, and its lines. */
const logged = (dir: string) => {
  const files = readdirSync(dir);
  expect(files).toHaveLength(1);
  const file = path.join(dir, files[0] ?? "");
  const raw = readFileSync(file, "utf8");
  const lines = raw
    .split("\n")
    .filter(line => line !== "")
    .map(line => LineSchema.parse(JSON.parse(line)));
  return { file, name: files[0] ?? "", raw, lines };
};

const typesOf = (lines: Line[], dir: string): string[] =>
  lines.flatMap(line =>
    line.dir === dir && line.frame !== undefined
      ? [String(line.frame["type"])]
      : [],
  );

const modeOf = (file: string): number => statSync(file).mode & 0o777;

const outcomes = (events: RuntimeEvent[]) =>
  events.flatMap(event =>
    event.type === "session.finished" ? [event.outcome.subtype] : [],
  );

const warnings = (spy: { mock: { calls: unknown[][] } }): string[] =>
  spy.mock.calls
    .map(call => String(call[0]))
    .filter(text => text.includes("frame log"));

const stderr = vi.spyOn(process.stderr, "write");

beforeEach(() => {
  fs.logs.length = 0;
  fs.failWrites = false;
  stderr.mockClear();
});

afterEach(() => {
  fs.failWrites = false;
});

/** Long enough for a Node process to start on a loaded machine. */
const WAIT = { timeout: 5000 };

describe("the frame log", () => {
  it("writes no file when it is not asked for", async () => {
    const run = start("end");
    await run.finish;
    expect(outcomes(run.events)).toEqual(["success"]);
    expect(fs.logs).toEqual([]);
  });

  it("logs frames both ways, masked, in a private file and folder", async () => {
    const dir = logDir();
    const run = start("wait", { dir, scrub: SCRUB });
    run.session.send(`echo ${PROVIDER_KEY} ${ENV_VALUE}`);
    await vi.waitFor(() => {
      expect(run.events.map(event => event.type)).toContain("assistant.text");
    }, WAIT);
    await run.session.interrupt();
    await run.finish;
    const { file, name, raw, lines } = logged(dir);
    expect(name).toMatch(/^omp-.+-[0-9a-f]{8}\.jsonl$/u);
    expect(modeOf(file)).toBe(0o600);
    expect(modeOf(dir)).toBe(0o700);
    expect(typesOf(lines, "to-tool")).toEqual(["prompt", "steer", "abort"]);
    expect(typesOf(lines, "from-tool")).toEqual(
      expect.arrayContaining(["pid", "ready", "response", "said", "settled"]),
    );
    expect(lines.every(line => !Number.isNaN(Date.parse(line.at)))).toBe(true);
    expect(run.seen.token).toMatch(/^[0-9a-f]{48}$/u);
    expect(raw).not.toContain(PROVIDER_KEY);
    expect(raw).not.toContain(ENV_VALUE);
    expect(raw).not.toContain(run.seen.token);
    expect(raw).toContain(`"text":"echo [masked] [masked]"`);
    expect(raw).toContain(`"held":"[masked]"`);
  });

  it("logs a line that is not JSON as text", async () => {
    const dir = logDir();
    const run = start("garbage", { dir, scrub: SCRUB });
    await run.finish;
    const { lines } = logged(dir);
    expect(lines).toContainEqual(
      expect.objectContaining({ dir: "from-tool", text: "not json" }),
    );
  });

  it("leaves an existing folder's mode as it is", async () => {
    const dir = logDir();
    mkdirSync(dir, { recursive: true });
    chmodSync(dir, 0o755);
    const run = start("end", { dir, scrub: SCRUB });
    await run.finish;
    expect(modeOf(dir)).toBe(0o755);
    expect(logged(dir).lines.length).toBeGreaterThan(0);
  });

  it("warns once when a write fails, and the session goes on", async () => {
    fs.failWrites = true;
    const dir = logDir();
    const run = start("end", { dir, scrub: SCRUB });
    await run.finish;
    expect(outcomes(run.events)).toEqual(["success"]);
    expect(warnings(stderr)).toHaveLength(1);
    expect(logged(dir).raw).toBe("");
  });
});
