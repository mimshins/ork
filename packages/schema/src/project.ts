/**
 * @file A project's rules: `.ork/project.yaml` says what Ork may do on its own
 *   in the project (commit, merge, name branches and worktrees), the
 *   permissions and defaults every Claude node gets, and the context files
 *   every node reads. A workflow's `rules:` win over the project's. Every key
 *   is optional; what it leaves out is Ork's default behaviour.
 */

import { z } from "zod";

import {
  BudgetSchema,
  TokenBudgetSchema,
  DriverSchema,
  EffortSchema,
  IsolationSchema,
  McpNamesSchema,
  ModelSchema,
  PracticesSchema,
  QuotasSchema,
  ToolRulesSchema,
  TimeoutSchema,
  TurnsSchema,
} from "./settings.ts";
import { stepFields } from "./steps.ts";

export const PROJECT_SCHEMA_VERSION = 1;

/** Settings every Claude node takes unless it (or its agent) sets its own. */
export const DefaultsSchema = z.strictObject({
  driver: DriverSchema.optional(),
  model: ModelSchema.optional(),
  effort: EffortSchema.optional(),
  isolation: IsolationSchema.optional(),
  budgetUsd: BudgetSchema.optional(),
  budgetTokens: TokenBudgetSchema.optional(),
  maxTurns: TurnsSchema.optional(),
  timeout: TimeoutSchema.optional().describe(
    "For tool and Claude nodes that set none; a gate's own timeout is separate.",
  ),
  practices: PracticesSchema.optional(),
  mcp: McpNamesSchema,
  before: stepFields.before,
});
export type Defaults = z.infer<typeof DefaultsSchema>;

/** What the placeholders in a git template may name. */
export const TEMPLATE_VARIABLES = ["run", "node", "clone"] as const;

export const DEFAULT_BRANCH_TEMPLATE = "ork/{run}/{node}";
export const DEFAULT_WORKTREES_TEMPLATE =
  "../{clone}-worktrees/ork-{run}-{node}";

export const GitRulesSchema = z.strictObject({
  commit: z
    .enum(["auto", "never"])
    .optional()
    .describe(
      "Default: auto, Ork commits a node's work on its branch. never: Ork runs no git commit; worktrees are detached and work stays uncommitted.",
    ),
  merge: z
    .enum(["auto", "patch", "never"])
    .optional()
    .describe(
      "How a passing child's work reaches its owner. auto: a --no-ff merge (needs commits). patch: its changes are applied, uncommitted. never: left in its own worktree. Default: auto, or patch under commit: never.",
    ),
  base: z
    .string()
    .min(1)
    .optional()
    .describe(
      "The commit worktrees without an owner start from, e.g. origin/main. Default: HEAD. A remote-tracking ref is fetched first unless fetch is never.",
    ),
  fetch: z
    .enum(["auto", "never"])
    .optional()
    .describe(
      "Default: auto, Ork fetches base from its remote before the run when base names a remote-tracking ref (e.g. origin/main); a failed fetch fails the run. never: use the last-fetched commit.",
    ),
  readonly: z
    .enum(["checkout", "base"])
    .optional()
    .describe(
      "Where a readonly node with no owner and no upstream worktree reads. Default: checkout, the project's checkout as it is. base: one shared, detached worktree at base for the run.",
    ),
  branch: z
    .string()
    .min(1)
    .optional()
    .describe(
      "Branch name template over {run}, {node}, {clone} and {inputs.<name>}. Default: ork/{run}/{node}.",
    ),
  worktrees: z
    .string()
    .min(1)
    .optional()
    .describe(
      "Worktree folder template, relative to the clone, beside it. Default: ../{clone}-worktrees/ork-{run}-{node}.",
    ),
});
export type GitRules = z.infer<typeof GitRulesSchema>;

/** Git rules with Ork's defaults filled in. */
export type ResolvedGitRules = {
  commit: "auto" | "never";
  merge: "auto" | "patch" | "never";
  base: string;
  fetch: "auto" | "never";
  readonly: "checkout" | "base";
  branch: string;
  worktrees: string;
};

/** When a delegated builder's next task starts a fresh session. */
export const SessionsRuleSchema = z.strictObject({
  freshOver: z
    .union([z.number().int().min(1), z.literal("never")])
    .optional()
    .describe(
      "Default: never. A number of tokens: when an owner delegates a worker with session: resume its next task and the context of its last session, which ended done, is over this many tokens, the task starts a fresh session with a note of its earlier tasks instead of resuming. never: always resume. Loop re-entries, leaders and sessions that did not end done keep resuming.",
    ),
});
export type SessionsRule = z.infer<typeof SessionsRuleSchema>;

/** One entry of `reads:`: absolute or `~/…`, and not `/`, `~` or `~/`. */
export const ReadEntrySchema = z
  .string()
  .regex(
    /^(?:~\/|\/)[^/]/u,
    "an absolute path or ~/…, naming a folder or file below / or the home folder",
  );

/** The rules a project sets, and a workflow overrides key by key. */
export const RulesSchema = z.strictObject({
  git: GitRulesSchema.optional(),
  permissions: ToolRulesSchema.optional().describe(
    "Tool rules every Claude node gets on top of its own, e.g. deny: ['Bash(git push *)'].",
  ),
  links: z
    .enum(["on", "off"])
    .optional()
    .describe(
      "Default: on, the user can link a running node to a node of another run. off: its nodes get no message tools unless they have someone to write to, and cannot be linked.",
    ),
  reading: z
    .enum(["extract", "open"])
    .optional()
    .describe(
      "Default: extract, sessions read files, search and see git output only through Ork's extract tool: a shell line that starts by reading files is refused with the extract call to make. open: sessions may also read through the shell.",
    ),
  reads: z
    .array(ReadEntrySchema)
    .optional()
    .describe(
      "Extra folders and files the extract tool may read, outside a node's own folder: each an absolute path or ~/…, never / or the home folder. Default: none. A workflow's list replaces the project's. The deny lists still apply.",
    ),
  sessions: SessionsRuleSchema.optional(),
  agents: z
    .enum(["open", "isolate"])
    .optional()
    .describe(
      "Default: open. isolate: a node's sessions may not start, as a sub-agent, the agents that fill the workflow's other nodes (an `Agent(<name>)` deny per name).",
    ),
});
export type Rules = z.infer<typeof RulesSchema>;

/** Whether sessions read only through `extract` (RFC-025). */
export type Reading = "extract" | "open";

/** The OS priority Ork starts a run's sessions and tool commands at. */
export const PrioritySchema = z.enum(["low", "normal"]);
export type Priority = z.infer<typeof PrioritySchema>;

export const DEFAULT_PRIORITY: Priority = "low";

/** Where a project's follow-ups are kept. */
export const FollowUpPlaceSchema = z.enum(["store", "file", "github"]);
export type FollowUpPlace = z.infer<typeof FollowUpPlaceSchema>;

export const DEFAULT_FOLLOW_UPS_FILE = ".ork/follow-ups.md";
export const DEFAULT_FOLLOW_UPS_LABEL = "ork-follow-up";

export const FollowUpsRuleSchema = z.strictObject({
  store: FollowUpPlaceSchema.describe(
    "store: Ork's local store, never committed (the default). file: appended to a markdown file in the run's worktree, committed with the change. github: an issue through your own gh, falling back to store when gh isn't signed in.",
  ),
  file: z
    .string()
    .min(1)
    .optional()
    .describe(
      "For store: file, the markdown file, relative to the project root. Default: .ork/follow-ups.md.",
    ),
  label: z
    .string()
    .min(1)
    .optional()
    .describe("For store: github, the issues' label. Default: ork-follow-up."),
});
export type FollowUpsRule = z.infer<typeof FollowUpsRuleSchema>;

export const ProjectSchema = z.strictObject({
  schemaVersion: z.literal(PROJECT_SCHEMA_VERSION),
  ...RulesSchema.shape,
  knowledge: z
    .enum(["any", "ork-only"])
    .optional()
    .describe(
      "Default: any. ork-only: `ork feedback apply` may write only under the project's `.ork/` folder, and never a CLAUDE.md or AGENTS.md.",
    ),
  defaults: DefaultsSchema.optional().describe(
    "Defaults for every workflow in the project; a workflow's own win.",
  ),
  quotas: QuotasSchema.optional().describe(
    "Most this project may spend on this machine. The user's own caps apply too.",
  ),
  calls: z
    .strictObject({
      accept: z
        .array(z.string())
        .describe(
          "The registered projects whose workflows may call this one's.",
        ),
    })
    .optional()
    .describe("Default: any registered project may call this one's workflows."),
  context: z
    .array(z.string())
    .optional()
    .describe(
      "Context files every node reads, relative to the project root; they come before the workflow's.",
    ),
  experimental: z
    .array(z.string())
    .optional()
    .describe("Experimental features this project turns on."),
  heavy: z
    .array(z.string().min(1))
    .optional()
    .describe(
      "The project's full-suite commands, as Bash permission patterns without Bash(…), e.g. pnpm check. A node with verify: may not run them in its session; vitest run does not cover vitest run <files>.",
    ),
  priority: PrioritySchema.optional().describe(
    "Default: low, sessions and tool commands start at a lower OS priority. normal: as the ork process.",
  ),
  followUps: FollowUpsRuleSchema.optional().describe(
    "Where follow-ups (work a change leaves for later) are kept. Default: Ork's local store.",
  ),
});
export type Project = z.infer<typeof ProjectSchema>;

/** `~/.ork/settings.yaml`: the user's own settings, and never a credential. */
export const UserSettingsSchema = z.strictObject({
  schemaVersion: z.literal(PROJECT_SCHEMA_VERSION),
  quotas: QuotasSchema.optional().describe(
    "Most to spend across every project on this machine.",
  ),
});
export type UserSettings = z.infer<typeof UserSettingsSchema>;

export const SETTINGS_SCHEMA_URL =
  "https://raw.githubusercontent.com/mimshins/ork/main/packages/schema/settings.schema.json";

export const PROJECT_SCHEMA_URL =
  "https://raw.githubusercontent.com/mimshins/ork/main/packages/schema/project.schema.json";
