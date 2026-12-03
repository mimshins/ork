/**
 * @file `ork format`: rewrites workflow files in the canonical form Ork's own
 *   serializer writes (the one `ork onboard` and the examples keep), so a
 *   hand-written file stops differing from it in key order and wrapping.
 *   `--check` writes nothing and exits 1 when a file would change.
 */

import { placeFiles } from "@krapht/ork-core";
import { defineCommand } from "citty";

import { canonFiles } from "../onboard/verbs-canon.ts";
import { write, writeErr } from "../output.ts";
import { projectAt } from "../project/place.ts";
import { findWorkflowFiles, refusedBuiltin } from "../workflows.ts";

export const format = defineCommand({
  meta: {
    name: "format",
    description:
      "Rewrite workflow files in canonical form (the way Ork writes them)",
  },
  args: {
    files: {
      type: "positional",
      description:
        "Workflow files or names in .ork/workflows/ (default: every workflow there)",
      required: false,
    },
    check: {
      type: "boolean",
      description:
        "Change nothing; exit 1 when a file is not in canonical form",
      default: false,
    },
  },
  run: ({ args }) => {
    const cwd = process.cwd();
    if (refusedBuiltin(args._, cwd)) return;
    const files = findWorkflowFiles(
      args._,
      cwd,
      placeFiles(projectAt(cwd)).workflows,
    );
    if (files.length === 0) {
      write("No workflow files found. Run `ork init`, or pass a path.");
      process.exitCode = 1;
      return;
    }
    for (const result of canonFiles(cwd, files, !args.check)) {
      if (result.status === "failed") {
        writeErr(`${result.file}: ${result.reason}`);
        process.exitCode = 1;
        continue;
      }
      write(`${result.status} ${result.file}`);
      if (result.status === "differs") process.exitCode = 1;
    }
  },
});
