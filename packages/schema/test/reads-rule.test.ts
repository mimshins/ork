/**
 * @file Tests for the `reads` rule (RFC-030): a list of absolute or `~/…` paths
 *   loads in a project file and in a workflow's `rules:`; `/`, the home folder
 *   and a relative path are refused, with the line of the entry in the file.
 */

import { describe, expect, it } from "vitest";

import { parseProject, parseWorkflow } from "../src/index.ts";

const project = (entry: string) =>
  parseProject(`schemaVersion: 1\nreads:\n  - ${entry}\n`);

const workflow = (entry: string) =>
  parseWorkflow(
    `schemaVersion: 1\nname: x\nrules:\n  reads:\n    - ${entry}\nnodes:\n  a:\n    type: agent.worker\n    prompt: hi\n`,
  );

const lineOf = (result: ReturnType<typeof project | typeof workflow>) =>
  result.ok ? undefined : result.diagnostics[0]?.line;

describe("reads", () => {
  it.each(["/tmp/log.txt", "~/notes", "/opt/tool/bin"])("takes %s", entry => {
    expect(project(entry).ok).toBe(true);
    expect(workflow(entry).ok).toBe(true);
  });

  it("is optional", () => {
    expect(parseProject("schemaVersion: 1\n").ok).toBe(true);
  });

  it.each(["/", "~", "~/", "notes/a", "./a", "../a"])(
    "refuses %s, at its line",
    entry => {
      expect(project(entry).ok).toBe(false);
      expect(lineOf(project(entry))).toBe(3);
      expect(workflow(entry).ok).toBe(false);
      expect(lineOf(workflow(entry))).toBe(5);
    },
  );
});
