/**
 * @file The real `ork format`: it rewrites a workflow file in canonical form
 *   and says `canonical` when it already is, `--check` changes nothing and
 *   exits 1 for a file that would change, a file that does not load is left as
 *   it was with its reason on stderr while the others are still done, and with
 *   no file it takes the project's workflows.
 */

import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const BIN = path.resolve(import.meta.dirname, "../src/bin.ts");

/** Valid, with its keys out of the serializer's order. */
const UNTIDY =
  "nodes:\n  a:\n    prompt: hi\n    type: agent.worker\nname: x\nschemaVersion: 1\n";

let dir = "";

const ork = (...args: string[]) =>
  spawnSync(process.execPath, [BIN, "format", ...args], {
    cwd: dir,
    encoding: "utf8",
    env: {
      PATH: process.env["PATH"] ?? "",
      HOME: dir,
      ORK_NO_UPDATE_CHECK: "1",
    },
  });

const put = (file: string, text: string): void => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};

const text = (file: string): string =>
  readFileSync(path.join(dir, file), "utf8");

beforeEach(() => {
  dir = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-format-")));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("ork format", () => {
  it("rewrites a file, then finds it canonical", () => {
    put("w.ork.yaml", UNTIDY);
    const first = ork("w.ork.yaml");
    expect(first.stdout).toBe("rewrote w.ork.yaml\n");
    expect(first.status).toBe(0);
    expect(text("w.ork.yaml")).not.toBe(UNTIDY);
    expect(ork("w.ork.yaml").stdout).toBe("canonical w.ork.yaml\n");
  });

  it("--check changes nothing and exits 1 for a file that would change", () => {
    put("w.ork.yaml", UNTIDY);
    const result = ork("--check", "w.ork.yaml");
    expect(result.stdout).toBe("differs w.ork.yaml\n");
    expect(result.status).toBe(1);
    expect(text("w.ork.yaml")).toBe(UNTIDY);
  });

  it("leaves a file that does not load as it was, and does the others", () => {
    put("bad.ork.yaml", "schemaVersion: 1\nname: Bad Name\n");
    put("w.ork.yaml", UNTIDY);
    const result = ork("bad.ork.yaml", "w.ork.yaml");
    expect(result.stdout).toBe("rewrote w.ork.yaml\n");
    expect(result.stderr).toContain("bad.ork.yaml: ");
    expect(result.status).toBe(1);
    expect(text("bad.ork.yaml")).toBe("schemaVersion: 1\nname: Bad Name\n");
  });

  it("takes the project's workflows when given no file", () => {
    put(".ork/workflows/w.ork.yaml", UNTIDY);
    expect(ork().stdout).toBe("rewrote .ork/workflows/w.ork.yaml\n");
  });
});
