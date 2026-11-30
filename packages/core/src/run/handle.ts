/**
 * @file The scheduler's surface: what a run is started with (`RunOptions`),
 *   what a resumed run hands back (`Replay`), the handle a caller drives a live
 *   run with (`RunHandle`: interrupt, pause, continue, stop a node, tell), and
 *   one activation of a node.
 */

import type { CompiledGraph } from "../graph/types.ts";
import type { LockLedgers } from "../machine/lock-ledger.ts";
import type { SlotLedger } from "../machine/slot-ledger.ts";
import type { MachineRules } from "../project/heavy.ts";
import type {
  FollowUpSink,
  HumanChannel,
  RelayPort,
} from "../runtime/types.ts";
import type { RunLimits } from "../usage/quota.ts";
import type { EarlierSpend } from "../usage/spend.ts";
import type { Mail } from "./bus-events.ts";
import type { CallPort } from "./calls.ts";
import type {
  Brief,
  ExecuteContext,
  Inputs,
  NodeExecutors,
  NodeItem,
  NodeOutput,
  NodeResult,
  NodeSummary,
  RunEvent,
  RunResult,
  RunSettings,
  RunStatus,
  Workspace,
} from "./types.ts";

// The scheduler's whole vocabulary in one place, so it imports it once.
export type {
  ExecuteContext,
  NodeOutput,
  NodeResult,
  NodeSummary,
  RunResult,
  RunStatus,
};

export type RunOptions = {
  graph: CompiledGraph;
  inputs: Inputs;
  cwd: string;
  executors: NodeExecutors;
  human: HumanChannel;
  onEvent: (event: RunEvent) => void;
  runId?: string;
  /** Where nodes work; without one, every node works in `cwd`. */
  workspace?: Workspace;
  /** Run files (tool output beyond the limit); default `<cwd>/.ork/runs/<run>`. */
  runDir?: string;
  /** The workflow file's folder; default `cwd`. */
  workflowDir?: string;
  /** The project's root, which skill and context paths stay in; default `cwd`. */
  projectRoot?: string;
  /** Ork's folder for the project (attached: `~/.ork/projects/<id>`). */
  orkDir?: string;
  /** The folders, relative to a node's `cwd`, its sessions may edit under. */
  writeOnly?: string[] | undefined;
  /** Recorded in `run.started`. */
  settings?: RunSettings;
  /** The Ork version running it, recorded in `run.started`. */
  orkVersion?: string;
  /** For `ork resume`: the results a run recorded, handed back in order. */
  replay?: Replay;
  /** What the limits across runs allow now (RFC-007); none with none set. */
  limits?: () => RunLimits;
  /** How to reach linked nodes of other runs; none when links are off. */
  relay?: RelayPort;
  /** How `workflow.call` nodes start other workflows (RFC-004). */
  calls?: CallPort;
  /** How long a timed-out node or run may take to end (default 10 s). */
  timeoutGraceMs?: number;
  /** For tests: the wait between looks of a `watch:`, under its floor. */
  watchEveryMs?: number;
  /**
   * Masks what the run was told to in a message a `notify:` writes, and in its
   * sessions' feedback and follow-ups.
   */
  scrub?: (text: string) => string;
  /**
   * The machine the run shares: the project's `heavy` and `priority`, and the
   * slots.
   */
  machine?: { rules: MachineRules; ledger?: SlotLedger };
  /**
   * The machine's run slots: a top-level run takes one before its first node
   * and lets it go as it ends. A called run has none (its caller holds one).
   */
  runSlots?: SlotLedger;
  /** The machine's locks (RFC-016); without them a node's `lock` is not taken. */
  locks?: LockLedgers;
  /**
   * Where sessions' follow-ups are kept (`deliverFollowUp` with the project's
   * rule); without one, sessions get no `follow_up` tool.
   */
  followUps?: FollowUpSink;
  /** Called last before `run.finished`, to take what is still on its way. */
  beforeFinish?: () => Promise<void>;
};

/**
 * A resumed run's record (ADR-026). `take` gives an activation its result from
 * last time, or `null` when it must run anew; `ran` marks a new result;
 * `cutOff` gives, once, the session a node was cut off in; `mail`, the bus's;
 * `earlier`, what the run spent before it was resumed; `listed`, a fanned
 * node's recorded list for a round, or `null` when it resolves one anew (its
 * `source` output ran anew, or there is none), and then its items run anew too;
 * `previousSession`, an item's session from an earlier round whose node was
 * handed back whole.
 */
export type Replay = {
  take: (activation: Activation) => NodeResult | null;
  ran: (result: NodeResult) => void;
  cutOff?: (activation: Activation) => string | undefined;
  listed?: (id: string, round: number, source: unknown) => unknown[] | null;
  previousSession?: (activation: Activation) => string | undefined;
  /** The driver a recorded session started on, when the run recorded it. */
  sessionDriver?: (sessionId: string) => RunSettings["driver"];
  /** The output a node reported last in the run being resumed. */
  lastOutput?: (id: string) => NodeOutput | undefined;
  mail?: Mail;
  earlier?: EarlierSpend;
};

export type RunHandle = {
  runId: string;
  done: Promise<RunResult>;
  /** Stops starting nodes and aborts the running ones. */
  interrupt: () => void;
  /**
   * Pauses the run, or one node: nothing new starts, and running sessions hold
   * at their next tool call (ADR-041). False when nothing changed.
   */
  pause: (node?: string) => boolean;
  /** Releases what `pause` held; the run's own pause releases every node. */
  proceed: (node?: string) => boolean;
  /**
   * Stops one running node: its session is interrupted and it fails, "stopped
   * by the user"; the run goes on. False when the node is not running.
   */
  stopNode: (node: string) => boolean;
  /** A message from the user to a node's session (`ork chat`). */
  tell: (node: string, body: string) => "now" | "queued" | null;
  /** A message from a linked node (`<run>/<node>`), or a script in this run. */
  receive: (
    node: string,
    from: string,
    body: string,
    via?: "script" | "rule",
  ) => void;
  /** Ork's own line to a node's live session: a link was made or ended. */
  notice: (node: string, text: string) => void;
};

/** One run of a node the scheduler has queued or started. */
export type Activation = {
  id: string;
  input: NodeOutput | undefined;
  /** Set for a run a leader delegated; it reports back and follows no edges. */
  brief?: Brief;
  /** For a spawned worker, the declared node it is an instance of. */
  template?: string;
  /** For a delegated run, the leader's few words naming the task, clipped. */
  description?: string;
  /** For an item of a fanned node, which entry of the list it runs. */
  item?: NodeItem;
  /** For an item: its node's round, which is the item's too. */
  round?: number;
};
