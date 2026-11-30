/**
 * @file `ork run`: the command and its flags. It runs a whole workflow, or one
 *   Claude node with `--node`, with questions and permission prompts answered
 *   on the terminal.
 */

// oxlint-disable import/max-dependencies -- a command wires one module per part of a run
import {
  beginDetachedHeartbeat,
  DETACHED_ENV,
  openStore,
} from "@krapht/ork-core";
import { defineCommand } from "citty";

import { ORK_VERSION } from "../__build_info__.ts";
import { callsShown, createTerminalHuman } from "../human.ts";
import { style, write, writeErr } from "../output.ts";
import { ALLOW_UNPROVEN_ARG, runDriverFlags } from "../run/driver-check.ts";
import { badDriver, DRIVER_CHOICES, isDriver } from "../run/drivers.ts";
import { debugWarnings, loadRuntime } from "../run/load-runtime.ts";
import { runNode } from "../run/node.ts";
import { runWorkflowFile } from "../run/workflow.ts";
import { flagValues } from "../short-flags.ts";
import { refusedBuiltin, workflowArg } from "../workflows.ts";

// Loaded only when a run starts, so other commands stay fast.
export { badDriver, isDriver, loadRuntime };

/**
 * Ctrl-C asks the run to stop, and so does a terminal closing or a polite kill,
 * so that the run ends tidily and leaves no result unscrubbed.
 */
export const onInterrupt = (stop: () => void) => {
  let asked = false;
  const interrupt = () => {
    if (asked) return;
    asked = true;
    writeErr(style("dim", "\ninterrupting…"));
    stop();
  };
  process.once("SIGINT", interrupt);
  process.once("SIGTERM", interrupt);
  process.once("SIGHUP", interrupt);
};

/** The terminal that answers a run's questions; none in a detached run. */
export const terminalHuman = () => {
  const detached = process.env[DETACHED_ENV] === "1";
  if (detached) {
    writeErr(
      style(
        "dim",
        "detached run: no terminal asks; answer with ork attach or ork decide",
      ),
    );
  }
  return detached
    ? undefined
    : createTerminalHuman({
        input: process.stdin,
        output: process.stderr,
        interactive: process.stdin.isTTY,
        // Raises the real signal, so a second Ctrl-C still kills as usual.
        interrupt: () => {
          process.kill(process.pid, "SIGINT");
        },
      });
};

export const run = defineCommand({
  meta: {
    name: "run",
    description: "Run a workflow, or one Claude node of it with --node",
  },
  args: {
    workflow: {
      type: "positional",
      description:
        "A workflow file, the name of one in the project's workflows (.ork/workflows/), or one of Ork's own (ork:feedback-apply, ork:security-audit)",
      required: true,
    },
    node: {
      type: "string",
      description: "Run only this Claude node",
    },
    input: {
      type: "string",
      description: "A workflow input, name=value (repeatable)",
    },
    "follow-ups": {
      type: "string",
      description:
        "Follow-up ids an agent does, or `due` for every due one (repeatable or comma-separated): they become the run's brief, done when it publishes",
    },
    driver: {
      type: "string",
      description: `${DRIVER_CHOICES} (default: the driver ready here)`,
    },
    "in-place": {
      type: "boolean",
      description: "Run worktree nodes in this checkout, without worktrees",
      default: false,
    },
    "allow-dirty": {
      type: "boolean",
      description:
        "Run although instructions or skills have uncommitted changes (worktrees get the committed versions)",
      default: false,
    },
    "machine-claude": {
      type: "boolean",
      description:
        "Sessions load this machine's Claude setup: its MCP servers and Claude's memory (default: clean sessions)",
      default: false,
    },
    json: {
      type: "boolean",
      description: "Print the events as JSON lines",
      default: false,
    },
    verbose: {
      type: "boolean",
      description:
        "Show each tool call whole, and why each failed node stopped, with its scrubbed details",
      default: false,
    },
    detach: {
      type: "boolean",
      description:
        "Run in the background; follow it with ork logs -f, answer with ork decide",
      default: false,
    },
    yolo: {
      type: "boolean",
      description:
        "Ask no permission: allow every tool call a node's deny list doesn't refuse (warns, then asks y/N)",
      default: false,
    },
    yes: {
      type: "boolean",
      description:
        "With --yolo: agree without the y/N (needed with no terminal)",
      default: false,
    },
    "allow-unproven": ALLOW_UNPROVEN_ARG,
    "run-id": {
      type: "string",
      description: "Internal: the id `--detach` picked for the run",
    },
    "called-by": {
      type: "string",
      description: "Internal: the workflow.call that started this run",
    },
    "budget-cap": {
      type: "string",
      description: "Internal: what the caller has left of its budget",
    },
    "base-ref": {
      type: "string",
      description: "Internal: what this run's worktrees start from",
    },
    trigger: {
      type: "string",
      description: "Internal: the trigger that started this run",
    },
    "expect-workflow": {
      type: "string",
      description: "Internal: the hash the workflow's text must have",
    },
    untrusted: {
      type: "string",
      description: "Internal: an input from what a trigger's check reported",
    },
  },
  run: async ({ args, rawArgs }) => {
    // A detached child shows it is alive until its run is recorded.
    beginDetachedHeartbeat();
    const flags = runDriverFlags(args, writeErr);
    if (flags === null) {
      process.exitCode = 1;
      return;
    }
    const { prepareFollowUps: prepare, followUpsFlagFine: flagFine } =
      await import("../follow-ups/brief.ts");
    const cwd = process.cwd();
    if (refusedBuiltin([args.workflow], cwd) || !flagFine(rawArgs)) return;
    const target = workflowArg(args.workflow, cwd);
    // Loaded only for --yolo, which asks before anything starts.
    const yoloKit = args.yolo ? await import("../run/yolo.ts") : undefined;
    const terminal = process.stdin.isTTY && process.stderr.isTTY;
    if (
      yoloKit !== undefined &&
      !(await yoloKit.agreedToYolo({ yes: args.yes, terminal }))
    ) {
      process.exitCode = 1;
      return;
    }
    const store = openStore(undefined, { version: ORK_VERSION });
    // The detached copy runs with ORK_DETACHED=1, and never detaches again.
    if (args.detach && process.env[DETACHED_ENV] !== "1") {
      // The copy inherits them, checks the folder and says them in its log.
      for (const line of debugWarnings()) writeErr(line);
      try {
        const { startDetached } = await import("../run/detached.ts");
        await startDetached(store, {
          rawArgs: yoloKit === undefined ? rawArgs : yoloKit.withYes(rawArgs),
          cwd,
          target,
          node: args.node,
        });
      } finally {
        store.close();
      }
      return;
    }
    const taken = await prepare(store, rawArgs, args["run-id"], target);
    if (taken === undefined) {
      store.close();
      return;
    }
    const human = terminalHuman();
    const common = {
      file: target.file,
      cwd,
      ...taken,
      inPlace: args["in-place"],
      ...(args["machine-claude"] ? { machineClaude: true } : {}),
      ...(yoloKit === undefined ? {} : { yolo: true }),
      ...(flags.allowed === undefined ? {} : { allowUnproven: flags.allowed }),
      json: args.json,
      verbose: args.verbose,
      runtime: loadRuntime,
      store,
      ...(human === undefined ? {} : { human }),
      out: write,
      err: writeErr,
      ...(flags.driver === undefined ? {} : { driver: flags.driver }),
    };
    try {
      const { exitCode } =
        args.node === undefined || args.node === ""
          ? await runWorkflowFile({
              ...common,
              allowDirty: args["allow-dirty"],
              ...(args["called-by"] === undefined
                ? {}
                : { calledBy: args["called-by"] }),
              ...(args["budget-cap"] === undefined
                ? {}
                : { budgetCap: Number(args["budget-cap"]) }),
              ...(args["base-ref"] === undefined
                ? {}
                : { baseRef: args["base-ref"] }),
              ...(args["expect-workflow"] === undefined
                ? {}
                : { expectWorkflow: args["expect-workflow"] }),
              ...(args.trigger === undefined
                ? {}
                : {
                    trigger: args.trigger,
                    untrusted: flagValues(rawArgs, "untrusted"),
                  }),
              // A person at the terminal answers the called runs' questions too.
              ...(human === undefined
                ? {}
                : { showCalls: callsShown(human, process.stdin.isTTY) }),
              onRun: handle => {
                onInterrupt(handle.interrupt);
              },
            })
          : await runNode({
              ...common,
              nodeId: args.node,
              onSession: session => {
                onInterrupt(() => {
                  void session.interrupt();
                });
              },
            });
      process.exitCode = exitCode;
    } finally {
      human?.close();
      store.close();
    }
  },
});
