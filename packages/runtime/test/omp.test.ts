/**
 * @file `omp` sessions on the fake `omp` (RFC-026): a leg fails closed before
 *   any model line without its guard or its overlay; a message sent mid-leg is
 *   a `steer` frame to the same leg; an approval `omp` asks reaches the human
 *   channel and is answered `Approve` or `Deny`; a session ends at
 *   `session_settled`, leaving no process; a fork carries on under its new id;
 *   an unknown session ends with `omp`'s words; the reading rule (RFC-025) in
 *   each mode; the token in no argument, variable or event; the checkout holds
 *   only what the session wrote; and the usage, cost, context and Ork's ledger
 *   of a session.
 */

import {
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import {
  createHolds,
  type RuntimeEvent,
  type SessionOutcome,
} from "@krapht/ork-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ompFolders, sessionSpend } from "../src/index.ts";
import { collect, collectActing, outcomeOf } from "./contract/harness.ts";
import {
  adapterIn,
  flagOf,
  ompSpec,
  played,
  type Recorded,
  tampered,
  temp,
  unfenced,
  valueOf,
} from "./fixtures/omp-session.ts";

/** The arguments of the leg at `at`; none when there is no such leg. */
const argsAt = (legs: readonly Recorded[], at: number): string[] =>
  legs[at]?.args ?? [];

const typesOf = (events: readonly RuntimeEvent[]): string[] =>
  events.map(event => event.type);

const textsOf = (events: readonly RuntimeEvent[]): string[] =>
  events.flatMap(event =>
    event.type === "assistant.text" ? [event.text] : [],
  );

/** The messages of the `prompt` frames Ork wrote. */
const promptsOf = (frames: readonly Recorded[]): (string | undefined)[] =>
  frames.flatMap(each =>
    each.frame?.type === "prompt" ? [each.frame.message] : [],
  );

/** The id the session started under. */
const startedId = (events: readonly RuntimeEvent[]): string | undefined =>
  events.flatMap(event =>
    event.type === "session.started" ? [event.sessionId] : [],
  )[0];

const said = (outcome: SessionOutcome): string => JSON.stringify(outcome);

/** A hold port for the node, not paused. */
const holdOf = () =>
  createHolds({
    onEvent: () => {
      // Not under test.
    },
    onChange: () => {
      // Not under test.
    },
  }).forNode("om");

describe("an omp leg fails closed", () => {
  it.each<[string, (dir: string) => void, string]>([
    [
      "a guard that is missing",
      dir => {
        rmSync(path.join(dir, "guard.mjs"));
      },
      "Trusted extension must be an existing module file",
    ],
    [
      "a guard that throws",
      dir => {
        writeFileSync(path.join(dir, "guard.mjs"), 'throw new Error("boom");');
      },
      "Trusted extension failed to load",
    ],
    [
      "a missing overlay",
      dir => {
        rmSync(path.join(dir, "overlay.yml"));
      },
      "Config overlay not found",
    ],
  ])("ends before any model line on %s", async (_case, change, words) => {
    const { session, calls } = played({
      adapt: tampered(dir => {
        change(dir);
      }),
    });
    const events = await collect(session);
    expect(typesOf(events)).toEqual(["session.finished"]);
    const outcome = outcomeOf(events);
    expect(outcome.subtype).not.toBe("success");
    expect(outcome.end?.kind).toBe("driver_crashed");
    expect(said(outcome)).toContain(words);
    expect(calls("asked")).toEqual([]);
  });

  it("stops the guard's loading when the hold file it expects cannot be read", async () => {
    const { session, calls } = played({
      ports: { hold: holdOf() },
      adapt: tampered(dir => {
        rmSync(path.join(dir, "hold.json"));
      }),
    });
    const events = await collect(session);
    expect(typesOf(events)).toEqual(["session.finished"]);
    expect(outcomeOf(events).end?.kind).toBe("driver_crashed");
    expect(said(outcomeOf(events))).toContain(
      "Trusted extension failed to load",
    );
    expect(calls("asked")).toEqual([]);
  });
});

describe("an omp session's private folder", () => {
  it("keeps Ork's token out of every argument, variable and event", async () => {
    const tokens: string[] = [];
    const { session, legs } = played({
      adapt: tampered((_dir, endpoint) => {
        tokens.push(endpoint.token);
      }),
    });
    const events = await collect(session);
    expect(outcomeOf(events).report?.status).toBe("pass");
    const [token = ""] = tokens;
    expect(token).toMatch(/^\S{16,}$/u);
    for (const leg of legs()) {
      expect(leg.args.filter(arg => arg.includes(token))).toEqual([]);
      expect(
        Object.values(leg.env).filter(value => value.includes(token)),
      ).toEqual([]);
    }
    expect(JSON.stringify(events)).not.toContain(token);
  });

  it("leaves in the checkout only what the session's own calls wrote, and refuses a write outside it", async () => {
    const { session, cwd, root, calls } = played({
      over: { tools: { allow: ["Edit"], deny: [] } },
      script: [
        {
          calls: [
            { tool: "write", input: { path: "out.txt", content: "hi" } },
            { tool: "write", input: { path: "../escape.txt", content: "x" } },
          ],
        },
      ],
    });
    await collect(session);
    expect(readdirSync(cwd)).toEqual(["out.txt"]);
    expect(readdirSync(root)).toEqual([]);
    expect(calls("ran").map(call => call.toolCallId)).toEqual(["call_1"]);
    expect(calls("refused").map(call => call.reason)).toEqual([
      expect.stringContaining("outside the worktree"),
    ]);
  });
});

describe("an omp session's usage, cost and context", () => {
  it("adds each request's usage, keeps the last prompt, and counts the dollars in Ork's ledger", async () => {
    const { session, home } = played();
    const outcome = outcomeOf(await collect(session));
    // Ask, report, finish: three requests.
    expect(outcome.usage).toMatchObject({
      inputTokens: 300,
      outputTokens: 60,
      cacheReadTokens: 240,
      cacheWriteTokens: 15,
      turns: 3,
      contextTokens: 185,
    });
    expect(outcome.usage.costUsd).toBeCloseTo(0.003);
    const { spent } = ompFolders(home);
    expect(sessionSpend(spent, outcome.sessionId)).toBeCloseTo(0.003);
    for (const file of readdirSync(spent)) {
      expect(statSync(path.join(spent, file)).mode & 0o777).toBe(0o600);
    }
  });
});

/** A `bash` call `omp` asks the host about: no approval entry. */
const ASKED = [
  { calls: [{ tool: "bash", input: { command: "true" }, ask: true }] },
];

/** Whether a process `pid` is still there. */
const alive = (pid: number | undefined): boolean => {
  try {
    process.kill(pid ?? 0, 0);
    return pid !== undefined;
  } catch {
    return false;
  }
};

describe("an omp approval", () => {
  it.each<
    [{ allow: true } | { allow: false; message: string }, string, number]
  >([
    [{ allow: true }, "Approve", 1],
    [{ allow: false, message: "no" }, "Deny", 0],
  ])(
    "reaches the human channel with the call; %o answers %s",
    async (answer, value, ran) => {
      const asked: unknown[] = [];
      const { session, calls } = played({
        script: ASKED,
        over: { tools: { allow: ["Bash"], deny: [] } },
        permit: request => {
          asked.push({ tool: request.toolName, input: request.input });
          return Promise.resolve(answer);
        },
      });
      await collect(session);
      expect(asked).toEqual([{ tool: "Bash", input: { command: "true" } }]);
      expect(calls("approval").map(each => each.value)).toEqual([value]);
      expect(calls("ran")).toHaveLength(ran);
    },
  );
});

/** `bash` calls with no `ask` of their own: only the overlay decides. */
const bashCalls = (...commands: string[]) => [
  { calls: commands.map(command => ({ tool: "bash", input: { command } })) },
];

/** A session with `ORK_OMP_ASK` set to `ask`, approving what is asked. */
const playedAsking = (
  ask: string | undefined,
  allow: string[],
  commands = ["git status", "echo hi"],
) => {
  const asked: unknown[] = [];
  const run = played({
    script: bashCalls(...commands),
    over: { tools: { allow, deny: [] } },
    ...(ask === undefined ? {} : { env: { ORK_OMP_ASK: ask } }),
    permit: request => {
      asked.push({ tool: request.toolName, input: request.input });
      return Promise.resolve({ allow: true });
    },
  });
  return { ...run, asked };
};

describe("ORK_OMP_ASK on an omp session", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("makes omp ask Ork about a tool the overlay would allow, through the permission path", async () => {
    const { session, calls, asked } = playedAsking(" bash ,", ["Bash"]);
    await collect(session);
    expect(asked).toEqual([
      { tool: "Bash", input: { command: "git status" } },
      { tool: "Bash", input: { command: "echo hi" } },
    ]);
    expect(calls("approval").map(each => each.value)).toEqual([
      "Approve",
      "Approve",
    ]);
    expect(calls("ran")).toHaveLength(2);
  });

  it("asks nothing without it", async () => {
    const { session, calls, asked } = playedAsking(undefined, ["Bash"]);
    await collect(session);
    expect(asked).toEqual([]);
    expect(calls("approval")).toEqual([]);
    expect(calls("ran")).toHaveLength(2);
  });

  // The refused call comes second: a `select` is paired by order with the
  // calls that started and have not ended (L502).
  it("keeps the guard's rules: a call they refuse is never asked about", async () => {
    const { session, calls, asked } = playedAsking(
      "bash",
      ["Bash(echo *)"],
      ["echo hi", "git status"],
    );
    await collect(session);
    expect(calls("refused").map(each => each.input)).toEqual([
      { command: "git status" },
    ]);
    expect(asked).toEqual([{ tool: "Bash", input: { command: "echo hi" } }]);
    expect(calls("ran").map(each => each.input)).toEqual([
      { command: "echo hi" },
    ]);
  });

  it("fails the node before omp starts on a name that is not an overlay key", async () => {
    const { session, legs } = playedAsking("bash,nope", ["Bash"]);
    const events = await collect(session);
    expect(typesOf(events)).toEqual(["session.finished"]);
    expect(outcomeOf(events).subtype).not.toBe("success");
    expect(said(outcomeOf(events))).toContain("ORK_OMP_ASK names `nope`");
    expect(legs()).toEqual([]);
  });

  it("is read from the runner's environment only, not Ork's own", async () => {
    vi.stubEnv("ORK_OMP_ASK", "nope");
    const { adapter } = adapterIn();
    const wired = await adapter.mcp.wire(
      { ...ompSpec, tools: { allow: ["Bash"], deny: [] } },
      { url: "http://127.0.0.1:1/mcp", token: "t" },
      {
        waiting: () => {
          // Not under test.
        },
        signal: new AbortController().signal,
        env: { HOME: temp("ork-omp-home-") },
      },
    );
    expect(readFileSync(flagOf(wired.args, "--config"), "utf8")).toContain(
      '    bash: "allow"\n',
    );
    await wired.release();
  });
});

describe("an omp session's end", () => {
  it("ends at session_settled, after the prompt's result, and leaves no process", async () => {
    const { session, legs } = played();
    const events = await collect(session);
    expect(outcomeOf(events).end?.kind).toBe("done");
    expect(legs().map(leg => alive(leg.pid))).toEqual([false]);
  });
});

describe("resuming and forking an omp session", () => {
  it("delivers a message sent mid-leg as a steer frame, in the same leg", async () => {
    const { session, legs, home, frames } = played({
      scenario: "wait-message",
      over: { budgetUsd: 1 },
    });
    const events = await collectActing(session, () => {
      session.send("Also add tests");
    });
    const outcome = outcomeOf(events);
    expect(textsOf(events)).toEqual(["got: Also add tests"]);
    expect(frames()).toEqual([
      "get_state",
      "set_host_tools",
      "prompt",
      "steer",
    ]);
    const FLAGS = [
      "--append-system-prompt",
      "--session-dir",
      "--config",
      "--trusted-extension",
      "--max-cost",
    ];
    expect(
      legs().map(leg => FLAGS.map(flag => valueOf(leg.args, flag))),
    ).toEqual([
      [
        "# Ork",
        expect.any(String),
        expect.any(String),
        expect.any(String),
        "1",
      ],
    ]);
    expect(outcome.usage).toMatchObject({ inputTokens: 100, turns: 1 });
    expect(outcome.usage.costUsd).toBeCloseTo(0.001);
    expect(sessionSpend(ompFolders(home).spent, outcome.sessionId)).toBeCloseTo(
      0.001,
    );
  });

  it("resumes a session with the spec's own prompt, as a re-entered leader does", async () => {
    const source = played();
    const sourceId = outcomeOf(await collect(source.session)).sessionId;
    const again = played({
      home: source.home,
      over: { resume: sourceId, prompt: "Round 2" },
    });
    await collect(again.session);
    expect(promptsOf(again.calls("frame"))).toEqual(["Round 2"]);
  });

  it("forks a session under a new id, its cap and cost counting the source's spend", async () => {
    const source = played();
    const sourceId = outcomeOf(await collect(source.session)).sessionId;
    const fork = played({
      home: source.home,
      over: { resume: sourceId, fork: true, budgetUsd: 1 },
    });
    const events = await collect(fork.session);
    const outcome = outcomeOf(events);
    const args = argsAt(fork.legs(), 0);
    expect(flagOf(args, "--fork")).toBe(sourceId);
    expect(Number(flagOf(args, "--max-cost"))).toBeCloseTo(1.003);
    expect(startedId(events)).not.toBe(sourceId);
    expect(outcome.sessionId).toBe(startedId(events));
    expect(outcome.report?.status).toBe("pass");
    expect(outcome.usage.costUsd).toBeCloseTo(0.006);
  });

  it("resumes a fork without counting the source's spend again", async () => {
    const source = played();
    const sourceId = outcomeOf(await collect(source.session)).sessionId;
    const fork = played({
      home: source.home,
      over: { resume: sourceId, fork: true },
    });
    const forkId = outcomeOf(await collect(fork.session)).sessionId;
    const { spent } = ompFolders(source.home);
    const before = sessionSpend(spent, forkId);
    // The fake prints `parentSession` on this leg's header too.
    const resumed = played({ home: source.home, over: { resume: forkId } });
    const outcome = outcomeOf(await collect(resumed.session));
    const after = sessionSpend(spent, forkId);
    // Each fake request costs 0.001: only this leg's requests are added.
    expect(after - before).toBeCloseTo(outcome.usage.turns * 0.001);
    expect(outcome.usage.costUsd).toBeCloseTo(after);
  });

  it("ends a resume of an unknown session with omp's words", async () => {
    const { session } = played({ over: { resume: "nope" } });
    const outcome = outcomeOf(await collect(session));
    expect(outcome.subtype).not.toBe("success");
    expect(said(outcome)).toContain('Session \\"nope\\" not found');
  });
});

/** Two shell calls, a read of a text file and of an image, in one request. */
const READS = [
  {
    calls: [
      { tool: "bash", input: { command: "cat notes.txt" } },
      { tool: "bash", input: { command: "echo hi | head -1" } },
      { tool: "read", input: { path: "notes.txt" } },
      { tool: "read", input: { path: "shot.png" } },
    ],
  },
];

describe("the reading rule on omp (RFC-025)", () => {
  it.each<["extract" | "extract-only" | "open", string[]]>([
    ["extract", ["call_1"]],
    ["extract-only", ["call_1", "call_3"]],
    ["open", []],
  ])("under reading: %s refuses %j", async (reading, refused) => {
    const { session, cwd, calls, legs } = played({
      over: { reading, tools: { allow: ["Bash"], deny: ["Grep", "Glob"] } },
      script: READS,
    });
    writeFileSync(path.join(cwd, "notes.txt"), "notes");
    writeFileSync(path.join(cwd, "shot.png"), "png");
    await collect(session);
    expect(calls("refused").map(call => call.toolCallId)).toEqual(refused);
    for (const call of calls("refused")) {
      expect(call.reason).toContain("extract");
    }
    expect(calls("ran")).toHaveLength(4 - refused.length);
    // The withheld searches are not offered.
    expect(legs().map(leg => valueOf(leg.args, "--tools"))).toEqual([
      "read,bash",
    ]);
  });
});

// Last: the tests above run in order, so every session has ended.
describe("every leg of this file's sessions", () => {
  it("ran with the guard and the overlay", () => {
    expect(unfenced()).toEqual([]);
  });
});
