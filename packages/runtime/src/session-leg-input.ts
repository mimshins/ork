/**
 * @file What the session runner's legs run with: the runner's options (with a
 *   duplex leg's frame log, masking Ork's endpoint token), the session's wiring
 *   to Ork's endpoint, made once before the first leg, then each leg's input
 *   and the leg that fits it: the one-way pipe (`runLeg`), or the duplex leg
 *   (`runDuplexLeg`) for a tool that speaks frames both ways (RFC-027), whose
 *   approval asks go to the run's human channel the way the `claude` CLI's
 *   permission prompt does (`tools/permission.ts`).
 */

import {
  type HumanChannel,
  MASK,
  type RuntimeEvent,
  type SessionSpec,
  type SessionUsage,
} from "@krapht/ork-core";

import type {
  CliAdapter,
  Decision,
  DeferReason,
  LegContext,
  OrkEndpoint,
  Wired,
} from "./adapter.ts";
import type { FrameLogOptions } from "./frame-log.ts";
import type { Leg } from "./leg-step.ts";
import { runDuplexLeg } from "./session-duplex-leg.ts";
import { type DuplexLegInput, type LegInput, runLeg } from "./session-leg.ts";

/** What every leg of a session shares. */
export type LegShared = Omit<
  LegInput,
  "args" | "carried" | "attach" | "decoder"
> & {
  /** The wiring's arguments, after the tool's own. */
  wiredArgs: readonly string[];
  leg: LegContext;
  human: HumanChannel;
  nodeId: string;
  /** The running leg's io, which a duplex leg's can also defer; none after. */
  attach: (io?: {
    write: (line: string) => void;
    stop: () => void;
    defer?: () => void;
  }) => void;
  /** A duplex leg's frame log, when it is on; a one-way leg keeps none. */
  frameLog?: FrameLogOptions | undefined;
};

/** How the session runner runs a driver's tool (`createSessionRuntime`). */
export type RunnerOptions = {
  /** The program to run; defaults to the adapter's, on the PATH. */
  bin?: string;
  env?: Readonly<Record<string, string | undefined>>;
  /** How long a held call waits before it defers (tests shorten it). */
  holdWindowMs?: number;
  /** The project's runs folder: a `lease` wiring keeps its ledger there. */
  runs?: string;
  /** Logs each duplex leg's frames there, masked (`frame-log.ts`); off unset. */
  frameLog?: FrameLogOptions;
};

/** One leg's input: a duplex one when the adapter speaks a protocol. */
export const legInputOf = (
  shared: LegShared,
  legSpec: SessionSpec,
  carried: SessionUsage | undefined,
  deferredFor?: DeferReason,
): LegInput | DuplexLegInput => {
  const { wiredArgs, human, nodeId, frameLog, ...rest } = shared;
  const leg =
    deferredFor === undefined ? shared.leg : { ...shared.leg, deferredFor };
  const { protocol, legDecoder } = shared.adapter;
  const common = {
    ...rest,
    args: [...shared.adapter.command.args(legSpec, leg), ...wiredArgs],
    carried,
  };
  if (protocol === undefined) {
    return {
      ...common,
      ...(legDecoder === undefined ? {} : { decoder: legDecoder(legSpec) }),
    };
  }
  return {
    ...common,
    codec: protocol(legSpec),
    spec: legSpec,
    leg,
    ...(frameLog === undefined
      ? {}
      : {
          frameLog: {
            dir: frameLog.dir,
            // Ork's own endpoint token never reaches a log (48 hex, never "").
            scrub: text =>
              frameLog.scrub(text).replaceAll(shared.leg.endpoint.token, MASK),
          },
        }),
    // The same ask as the `permission` tool's; the leg denies if it throws.
    permit: (ask, signal) =>
      human
        .permit({ nodeId, toolName: ask.tool, input: ask.args, signal })
        .then((decision): Decision => (decision.allow ? "allow" : "deny")),
  };
};

/**
 * Wires a session to Ork's endpoint, yielding a `session.waiting` event each
 * time the wiring says it waits (a lease waits for its checkout).
 */
export const wireSaying = async function* (
  adapter: CliAdapter,
  spec: SessionSpec,
  endpoint: OrkEndpoint,
  signal: AbortSignal,
  options: RunnerOptions,
): AsyncGenerator<RuntimeEvent, Wired> {
  const waits: string[] = [];
  let woke: (() => void) | undefined;
  const woken = (): Promise<false> =>
    new Promise(resolve => {
      woke = () => {
        resolve(false);
      };
    });
  const wiring = adapter.mcp.wire(spec, endpoint, {
    waiting: reason => {
      waits.push(reason);
      woke?.();
    },
    signal,
    bin: options.bin ?? adapter.command.bin,
    env: options.env ?? process.env,
    ...(options.runs === undefined ? {} : { runs: options.runs }),
  });
  const done = wiring.then(
    () => true,
    () => true,
  );
  for (;;) {
    const finished =
      waits.length === 0 &&
      // oxlint-disable-next-line eslint/no-await-in-loop -- one wait at a time
      (await Promise.race([done, woken()]));
    for (const reason of waits.splice(0)) {
      yield { type: "session.waiting", reason };
    }
    if (finished) return wiring;
  }
};

/** Runs the leg its input is for. */
export const runAnyLeg = (
  input: LegInput | DuplexLegInput,
): AsyncGenerator<RuntimeEvent, Leg> =>
  "codec" in input ? runDuplexLeg(input) : runLeg(input);
