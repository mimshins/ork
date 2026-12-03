/**
 * @file The root `ork` command and its subcommands. `ork --help` lists them in
 *   the groups of `help-groups.ts`; every flag's short form comes from one
 *   table (`short-flags.ts`).
 */

import { type CommandDef, defineCommand } from "citty";

import { chat } from "./commands/chat.ts";
import { context } from "./commands/context.ts";
import { decide, resume, stop } from "./commands/control.ts";
import { doctor, ORK_META, upgrade } from "./commands/install.ts";
import { migrate, projects, register } from "./commands/projects.ts";
import { run } from "./commands/run.ts";
import { feedback, logs, ps, tree } from "./commands/runs.ts";
import { agents, init, link } from "./commands/setup.ts";
import { withShortFlags } from "./short-flags.ts";

export const main: CommandDef = withShortFlags(
  defineCommand({
    meta: ORK_META,
    subCommands: {
      init,
      // Loaded on use: it reads the repository and starts runs.
      onboard: () =>
        import("./commands/onboard.ts").then(module => module.onboard),
      register,
      projects,
      migrate,
      link,
      // Loaded on use: only a check of a workflow file needs it.
      // Loaded on use, like `ork validate`.
      format: () =>
        import("./commands/format.ts").then(module => module.format),
      validate: () =>
        import("./commands/validate.ts").then(module => module.validate),
      agents,
      run,
      ps,
      logs,
      // Loaded on use, like `ork ui`.
      attach: () =>
        import("./commands/attach.ts").then(module => module.attach),
      tree,
      // Loaded on use, like `ork ui`.
      usage: () => import("./commands/usage.ts").then(module => module.usage),
      prune: () => import("./commands/usage.ts").then(module => module.prune),
      decide,
      // Loaded on use, like `ork ui`.
      relay: () => import("./commands/relay.ts").then(module => module.relay),
      pause: () => import("./commands/pause.ts").then(module => module.pause),
      continue: () =>
        import("./commands/pause.ts").then(module => module.continueRun),
      stop,
      chat,
      // Loaded on use: it needs only git and the core.
      once: () => import("./commands/once.ts").then(module => module.once),
      // Loaded on use: a program may call it many times in a run.
      send: () => import("./commands/send.ts").then(module => module.send),
      resume,
      feedback,
      // Loaded on use, like `ork ui`.
      "follow-ups": () =>
        import("./commands/follow-ups.ts").then(module => module.followUps),
      context,
      // Loaded on use, like `ork ui`.
      worktrees: () =>
        import("./commands/worktrees.ts").then(module => module.worktrees),
      wt: () =>
        import("./commands/worktrees.ts").then(module => module.worktrees),
      // Loaded on use: most commands never need it.
      watch: () => import("./commands/watch.ts").then(module => module.watch),
      // Loaded on use: it loads the server and the MCP SDK.
      mcp: () => import("./commands/mcp.ts").then(module => module.mcp),
      // Loaded only for `ork ui`, so other commands do not load the server.
      ui: () => import("./commands/ui.ts").then(module => module.ui),
      doctor,
      upgrade,
      // Loaded on use: only a shell's setup asks for it.
      completion: () =>
        import("./commands/completion.ts").then(module => module.completion),
      // Hidden: what the completion scripts run; `bin.ts` runs it first.
      __complete: (): Promise<CommandDef> =>
        import("./commands/completion.ts").then(module =>
          module.completeCommand(main),
        ),
      // Hidden: what the onboarding workflows' tool nodes run.
      __onboard: () =>
        import("./commands/onboard-verbs.ts").then(
          module => module.onboardVerbs,
        ),
    },
  }),
);
