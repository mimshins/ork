/**
 * @file What a node needs of its driver, checked against the driver's declared
 *   `capabilities` and `proven` alone (RFC-014), so `ork validate` and `ork
 *   run` refuse a node the driver can't serve before anything is spent. Where
 *   Ork has a fallback (the report, permission rules, a message at the next
 *   leg) a missing capability is not a refusal. A dollar budget a driver can't
 *   keep is a warning, not a refusal (RFC-015): `budgetWarnings`.
 */

import type { AgentDriver } from "@krapht/ork-integrations";
import {
  type Driver,
  isClaudeNode,
  type Node,
  type Workflow,
} from "@krapht/ork-schema";

import { driverQueues } from "./driver-queues.ts";
import { modelDriver, nodeDriver, subagentClash } from "./driver.ts";

/** The part of a driver descriptor a refusal reads. */
export type DriverNeeds = Pick<
  AgentDriver,
  "id" | "capabilities" | "proven" | "onePerCheckout"
>;

export type DriverRefusal = { node: string; message: string };

/**
 * The descriptors a run with `--allow-unproven <id>` checks against: `id`'s
 * reads as proven, so only its proven refusal is lifted; every other refusal
 * still applies. Its doctor check is left as it is, so a search for the ready
 * driver never takes it. With no `id`, the descriptors as they are.
 */
export const allowUnproven = <T extends DriverNeeds>(
  drivers: readonly T[],
  id?: Driver,
): T[] =>
  drivers.map(driver =>
    driver.id === id && !driver.proven ? { ...driver, proven: true } : driver,
  );

const SESSION_TYPES: ReadonlySet<Node["type"]> = new Set([
  "agent.leader",
  "agent.worker",
]);

/** The node's turn limit and budgets, its own or the workflow's default. */
const limitsOf = (
  node: Node,
  workflow: Workflow,
): {
  maxTurns: number | undefined;
  budgetUsd: number | undefined;
  budgetTokens: number | undefined;
} => {
  const own = isClaudeNode(node) ? node : undefined;
  return {
    maxTurns: own?.maxTurns ?? workflow.defaults?.maxTurns,
    budgetUsd: own?.budgetUsd ?? workflow.defaults?.budgetUsd,
    budgetTokens: own?.budgetTokens ?? workflow.defaults?.budgetTokens,
  };
};

/**
 * The first `deny` rule scoped to a path on a read tool (`Read(./secrets/**)`,
 * `Glob(…)`, `Grep(…)`), from the node's own rules or the workflow's. Ork's own
 * withheld `Grep` and `Glob` carry no path and are not these.
 */
const scopedReadDeny = (node: Node, workflow: Workflow): string | undefined =>
  [
    ...(workflow.rules?.permissions?.deny ?? []),
    ...((isClaudeNode(node) ? node.tools?.deny : undefined) ?? []),
  ].find(rule => /^(?:Read|Glob|Grep)\(/u.test(rule));

/**
 * What a node asks of Ork's tools: `delegate` to its children (which also
 * brings their questions to it).
 */
const askOfTools = (
  id: string,
  node: Node,
  workflow: Workflow,
): string | undefined => {
  if (node.type !== "agent.leader") return undefined;
  const owns = Object.values(workflow.nodes).some(
    child =>
      child.parent === id &&
      (child.type === "agent.leader" || child.type === "agent.worker"),
  );
  return owns ? "delegates to the nodes it owns" : undefined;
};

/**
 * What a session's sub-agents ask of its driver: that it runs subagents at all,
 * and that a sub-agent's model names no other driver.
 */
const subagentRefusals = (
  id: string,
  workflow: Workflow,
  driver: DriverNeeds,
): DriverRefusal[] =>
  Object.entries(workflow.nodes).flatMap(([child, node]) => {
    if (node.type !== "agent.subagent" || node.parent !== id) return [];
    const runs = `sub-agent \`${child}\` runs in \`${id}\`'s session on driver \`${driver.id}\``;
    const model = node.model;
    const named = model === undefined ? undefined : modelDriver(model).driver;
    return [
      ...(driver.capabilities.subagents
        ? []
        : [`${runs}, which does not run subagents`]),
      ...(model === undefined || named === undefined || named === driver.id
        ? []
        : [
            subagentClash({
              id: child,
              owner: id,
              driver: driver.id,
              model,
              named,
            }),
          ]),
    ].map(message => ({ node: child, message }));
  });

/**
 * What stops one session node from running on `driver`, its sub-agents
 * included. A run checks each `forEach` item's this way too, when the model it
 * rendered names the driver.
 */
export const sessionRefusals = (
  id: string,
  node: Node,
  workflow: Workflow,
  driver: DriverNeeds,
): DriverRefusal[] => {
  const { maxTurns } = limitsOf(node, workflow);
  const refuse = (message: string): DriverRefusal => ({
    node: id,
    message: `node \`${id}\` ${message}`,
  });
  const refusals: DriverRefusal[] = [];
  if (!driver.proven) {
    refusals.push(
      refuse(
        `runs on driver \`${driver.id}\`, which is not yet proven on a real session`,
      ),
    );
  }
  if (maxTurns !== undefined && !driver.capabilities.turnLimit) {
    refusals.push(
      refuse(`sets maxTurns, but driver \`${driver.id}\` has no turn limit`),
    );
  }
  const servers =
    ("mcp" in node ? node.mcp : undefined) ?? workflow.defaults?.mcp ?? [];
  if (servers.length > 0 && !driver.capabilities.mcpServers) {
    refusals.push(
      refuse(
        `names MCP servers (\`mcp\`), but driver \`${driver.id}\` does not load a node's own MCP servers`,
      ),
    );
  }
  const readDeny = scopedReadDeny(node, workflow);
  if (readDeny !== undefined && !driver.capabilities.readDenies) {
    refusals.push(
      refuse(
        `denies \`${readDeny}\`, but driver \`${driver.id}\` has no read tool to gate, so a deny on a path can't hold (reads outside the worktree are not fenced)`,
      ),
    );
  }
  const ask = askOfTools(id, node, workflow);
  if (ask !== undefined && !driver.capabilities.questions) {
    refusals.push(
      refuse(
        `${ask}, but driver \`${driver.id}\` does not reach Ork's tools (ask_user, delegate, messages)`,
      ),
    );
  }
  return [...refusals, ...subagentRefusals(id, workflow, driver)];
};

/**
 * What a dollar budget can't see on `driver`, which reports no dollars
 * (RFC-015): the node's own `budgetUsd` with no `budgetTokens` beside it, or
 * the run's `limits.budgetUsd`, which this node's sessions spend unseen.
 */
export const sessionBudgetWarnings = (
  id: string,
  node: Node,
  workflow: Workflow,
  driver: DriverNeeds,
): DriverRefusal[] => {
  if (driver.capabilities.price) return [];
  const { budgetUsd, budgetTokens } = limitsOf(node, workflow);
  const warn = (message: string): DriverRefusal => ({
    node: id,
    message: `node \`${id}\` ${message}`,
  });
  return [
    ...(budgetUsd !== undefined && budgetTokens === undefined
      ? [
          warn(
            `sets only budgetUsd, but driver \`${driver.id}\` reports no dollars: only budgetTokens applies on ${driver.id}`,
          ),
        ]
      : []),
    ...(workflow.limits?.budgetUsd === undefined
      ? []
      : [
          warn(
            `runs under the workflow's limits.budgetUsd, but driver \`${driver.id}\` reports no dollars, so that limit can't see its sessions`,
          ),
        ]),
  ];
};

/**
 * The warnings `sessionBudgetWarnings` gives each session node (or only
 * `only`), on the driver it takes as for `driverRefusals`. Never a refusal.
 */
export const budgetWarnings = (
  workflow: Workflow,
  drivers: readonly DriverNeeds[],
  choice: {
    override?: Driver | undefined;
    ready?: Driver | undefined;
    only?: string | undefined;
  },
): DriverRefusal[] =>
  Object.entries(workflow.nodes).flatMap(([id, node]) => {
    if (!SESSION_TYPES.has(node.type)) return [];
    if (choice.only !== undefined && choice.only !== id) return [];
    const driverId = nodeDriver(node, workflow, choice);
    const driver = drivers.find(d => d.id === driverId);
    return driver === undefined
      ? []
      : sessionBudgetWarnings(id, node, workflow, driver);
  });

/**
 * What stops each session node (or only `only`) from running on its driver: its
 * model's prefix, else `override` (`--driver`), else what the workflow names,
 * else `ready`. A node with no driver to check is left out; the run refuses
 * that on its own. An owner and a node it owns sharing a checkout on a
 * one-per-checkout driver are refused too: the owner's session holds the
 * checkout while the other waits.
 */
export const driverRefusals = (
  workflow: Workflow,
  drivers: readonly DriverNeeds[],
  choice: {
    override?: Driver | undefined;
    ready?: Driver | undefined;
    only?: string | undefined;
  },
): DriverRefusal[] => [
  ...Object.entries(workflow.nodes).flatMap(([id, node]) => {
    if (!SESSION_TYPES.has(node.type)) return [];
    if (choice.only !== undefined && choice.only !== id) return [];
    const driverId = nodeDriver(node, workflow, choice);
    const driver = drivers.find(d => d.id === driverId);
    return driver === undefined
      ? []
      : sessionRefusals(id, node, workflow, driver);
  }),
  ...driverQueues(workflow, drivers, choice).flatMap(
    ({ owner, nodes, message }) =>
      owner === undefined ||
      (choice.only !== undefined && !nodes.includes(choice.only))
        ? []
        : [{ node: owner, message }],
  ),
];
