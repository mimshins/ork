/**
 * @file `ork run --node`: checks a workflow and its inputs, plans one Claude
 *   node's session, streams it to the terminal, and records it as a run of one
 *   node.
 */

// oxlint-disable import/max-dependencies -- one module per part of a node run
import path from "node:path";

import {
  createRecorder,
  type DriverNeeds,
  endHeartbeat,
  type EventStore,
  type HumanChannel,
  inside,
  newRunId,
  parseInputPairs,
  pinClashes,
  planNodeSession,
  resolveInputs,
  placeFiles,
  runDirOf,
  type RunEvent,
  type Session,
  sessionDriver,
  type SessionOutcome,
  startControl,
  userMessageText,
} from "@krapht/ork-core";
import { namedMcpEntries, resultOf } from "@krapht/ork-nodes";
import type { Driver } from "@krapht/ork-schema";

import {
  formatReport,
  loadWorkflow,
  warningLines,
} from "../commands/validate.ts";
import { createView, formatEvent, formatRunEvent } from "./format.ts";
import { limitsRefusal, runLimits } from "./limits.ts";
import { debugChecks, type RuntimeLoader, scrubOf } from "./load-runtime.ts";
import {
  endedFields,
  noteLines,
  oneNodeNotes,
  oneNodeResult,
} from "./node-notes.ts";
import { alwaysOptions, nodeReports, signalsOf } from "./origin.ts";
import {
  allowance,
  type DriverChecks,
  nodeDriver,
  budgetWarningLines,
  unfitLines,
} from "./ready-driver.ts";

export type RunNodeOptions = {
  file: string;
  cwd: string;
  nodeId: string;
  /** `name=value` pairs, as given to `--input`. */
  inputs: readonly string[];
  /** Overrides the node's and the workflow's driver. */
  driver?: Driver;
  inPlace: boolean;
  /** The session loads the machine's Claude setup (ADR-065). */
  machineClaude?: boolean;
  /** `--yolo`, agreed to: no permission prompts. */
  yolo?: boolean;
  /** `--allow-unproven`: the one unproven driver this run may use. */
  allowUnproven?: Driver;
  /** Print the runtime events as JSON lines instead of a transcript. */
  json: boolean;
  /** A failed node's hint and scrubbed detail in the transcript. */
  verbose?: boolean;
  runtime: RuntimeLoader;
  /** The drivers' checks, when the node names none (default: the real ones). */
  driverChecks?: DriverChecks;
  /** The driver descriptors it is checked against (default: the real ones). */
  drivers?: readonly DriverNeeds[];
  /** The terminal; it races `ork decide`. None: questions wait for `ork decide`. */
  human?: HumanChannel;
  /** `~`, for the run's socket; tests pass a folder. */
  home?: string;
  /** The run's id; `ork run --detach` picks it before the run starts. */
  runId?: string;
  /** Where the run is recorded (`~/.ork/state.db`; tests pass their own). */
  store: EventStore;
  out: (line: string) => void;
  err: (line: string) => void;
  onSession?: (session: Session) => void;
};

export type RunNodeResult = {
  exitCode: number;
  outcome: SessionOutcome | null;
};

const succeeded = (outcome: SessionOutcome | null): boolean =>
  outcome?.report !== null &&
  outcome?.report !== undefined &&
  outcome.report.status !== "fail";

/**
 * Runs one Claude node of a workflow on its own: checks the workflow and the
 * inputs, plans the session, and streams it to the terminal.
 */
export const runNode = async (
  options: RunNodeOptions,
): Promise<RunNodeResult> => {
  const failed = (lines: string[]): RunNodeResult => {
    for (const line of lines) options.err(line);
    return { exitCode: 1, outcome: null };
  };

  const { report, workflow, graph, place, workflowDir, refRoot } = loadWorkflow(
    options.file,
    options.cwd,
    options.home,
    options.store.projects(),
  );
  if (workflow === null) return failed(formatReport(report));
  for (const line of warningLines(report)) options.err(line);
  const pairs = parseInputPairs(options.inputs);
  if (!pairs.ok) return failed([`--input: ${pairs.error}`]);
  const inputs = resolveInputs(workflow, pairs.raw);
  if (!inputs.ok) return failed(inputs.errors);

  const notes = oneNodeNotes(workflow, options.nodeId);
  if (notes.error !== undefined) return failed([notes.error]);
  const limits = runLimits(options.store, place, options.home);
  const refused = limitsRefusal(limits, workflow);
  if (refused.length > 0) return failed(refused);
  const debug = debugChecks(place.root, options.err);
  if (debug.length > 0) return failed(debug);
  const left = limits.now().leftUsd;

  const projectRoot = place.root;
  const runId = options.runId ?? newRunId(options.store, "node-");
  const runDir = runDirOf(place, runId);
  // An attached project's workflow can be run from anywhere; the node works in
  // the project then.
  const cwd = inside(projectRoot, options.cwd) ? options.cwd : projectRoot;
  const plan = planNodeSession(workflow, options.nodeId, {
    ...(left === undefined ? {} : { budgetLeftUsd: left }),
    cwd,
    inputs: inputs.inputs,
    inPlace: options.inPlace,
    workflowDir,
    ...(refRoot === undefined ? {} : { refRoot }),
    projectRoot,
    orkDir: place.dir,
    pluginDir: path.join(runDir, "plugins", options.nodeId),
  });
  if (!plan.ok) return failed([plan.error]);
  const servers = namedMcpEntries(projectRoot, plan.mcp);
  if (!servers.ok) return failed([servers.error]);
  // Before the session starts: the driver ready here, when nothing names one.
  const named = sessionDriver({
    override: options.driver,
    named: plan.driver,
    pinned: plan.pinned,
  });
  const { allowed, drivers } = allowance(
    options.allowUnproven,
    options.drivers,
  );
  const chosen = await nodeDriver(options.nodeId, named, options, allowed);
  if (!chosen.ok) return failed(chosen.lines);
  const { driver } = chosen;
  const only = { override: driver, only: options.nodeId };
  const unfit = unfitLines(workflow, drivers, only);
  unfit.push(...pinClashes(options.nodeId, driver, plan.subagentPins));
  if (unfit.length > 0) return failed([...new Set(unfit)]);
  const budget = budgetWarningLines(workflow, drivers, only);
  const warnings = [...budget, ...notes.warnings, ...plan.warnings];
  for (const line of noteLines(warnings)) options.err(line);
  const id = options.nodeId;
  const recorder = createRecorder(
    options.store,
    {
      id: runId,
      workflow: workflow.name,
      file: path.resolve(options.cwd, options.file),
      project: projectRoot,
    },
    runDir,
  );
  endHeartbeat();
  const started = Promise.withResolvers<Session>();
  const control = await startControl({
    store: options.store,
    runId,
    emit: event => {
      record(event);
    },
    onStop: () => {
      void started.promise.then(session => session.interrupt());
    },
    onMessage: (node, body) => {
      if (node !== id) return;
      void (async () => {
        (await started.promise).send(userMessageText(body));
        record({ type: "user.message", node, body, delivered: "now" });
      })();
    },
    ...(options.human === undefined ? {} : { local: options.human }),
    ...(options.yolo === true ? { yolo: true } : {}),
    ...(options.home === undefined ? {} : { home: options.home }),
    ...alwaysOptions(place, options.err),
  });
  const signals = signalsOf(options, workflow, place);
  const view = createView();
  const record = (raw: RunEvent): void => {
    for (const event of signals(raw)) {
      control.publish(recorder(event));
      // The session's own events are printed as they stream.
      if (event.type === "feedback.recorded" && !options.json) {
        for (const line of formatRunEvent(
          event,
          id.length,
          new Map(),
          false,
          options.verbose,
          view,
        )) {
          options.out(line);
        }
      }
    }
  };
  const nodeType = workflow.nodes[id]?.type ?? "agent.worker";
  record({
    type: "run.started",
    runId,
    workflow: workflow.name,
    entries: [id],
    nodes: [{ id, type: nodeType }],
    settings: {
      ...(options.machineClaude === true ? { machineClaude: true } : {}),
      ...(options.yolo === true ? { yolo: true } : {}),
      ...(allowed === undefined ? {} : { allowUnproven: allowed }),
    },
  });
  record({ type: "node.started", id, nodeType, round: 1 });

  const runtime = await options.runtime(
    driver,
    placeFiles(place).runs,
    scrubOf(workflow, place, options.store.projects()),
  );
  if (options.machineClaude === true) plan.spec.machineClaude = true;
  if (options.yolo === true) plan.spec.yolo = true;
  const session = runtime.start(
    { ...plan.spec, ...servers.value },
    {
      human: control.human,
      ...nodeReports(
        { ...options, place, runId, id, cwd },
        { workflow, graph, record },
      ),
    },
  );
  started.resolve(session);
  options.onSession?.(session);

  const tools = new Map<string, string>();
  let outcome: SessionOutcome | null = null;
  for await (const event of session.events) {
    record({ type: "node.event", id, event });
    if (event.type === "session.finished") outcome = event.outcome;
    if (options.json) options.out(JSON.stringify(event));
    else
      for (const line of formatEvent(
        options.nodeId,
        event,
        tools,
        options.verbose,
        view,
      )) {
        options.out(line);
      }
  }
  const result = resultOf(outcome);
  record({
    type: "node.finished",
    id,
    round: 1,
    ok: result.ok,
    output: result.output,
    ...(result.usage === undefined ? {} : { usage: result.usage }),
    ...endedFields(result),
  });
  record({
    type: "run.finished",
    result: oneNodeResult(runId, id, result, succeeded(outcome)),
  });
  await control.close();
  return { exitCode: succeeded(outcome) ? 0 : 1, outcome };
};
