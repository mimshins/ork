/**
 * @file Tests for how a follow-up ages: the store records the commit it was
 *   added at, and `sinceNote` counts the commits since that touch its files, on
 *   a real temporary repository.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { followUpStore, headOf, openStore, sinceNote } from "../src/index.ts";

const sh = (cwd: string, ...args: string[]) =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

const commit = (repo: string, file: string, text: string) => {
  writeFileSync(path.join(repo, file), text);
  sh(repo, "add", file);
  sh(
    repo,
    "-c",
    "user.name=t",
    "-c",
    "user.email=t@t",
    "commit",
    "-q",
    "-m",
    `edit ${file}`,
  );
};

const repo = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-since-")));
sh(repo, "init", "-q");
commit(repo, "a.ts", "1");
commit(repo, "b.ts", "1");

const added = async (where: string[]) =>
  (
    await followUpStore({
      rows: openStore(":memory:"),
      project: repo,
      home: "/Users/someone",
    }).add({
      title: "Tidy a.ts",
      for: "agent",
      kind: "change",
      due: "now",
      where,
    })
  ).followUp;

describe("a follow-up's age", () => {
  it("records the commit it was added at", async () => {
    expect((await added(["a.ts"])).at).toBe(headOf(repo));
  });

  it("counts the commits since that touch its files only", async () => {
    const followUp = await added(["a.ts"]);
    commit(repo, "b.ts", "2");
    expect(sinceNote(followUp)).toEqual([
      `written at ${followUp.at?.slice(0, 7)}; no commits since touch these files`,
    ]);
    commit(repo, "a.ts", "2");
    expect(sinceNote(followUp)[0]).toContain(
      "1 commit since touch these files, so check what is already done",
    );
  });

  it("says so when the commit is gone, and stays silent without one", async () => {
    const followUp = await added(["a.ts"]);
    expect(sinceNote({ ...followUp, at: "0".repeat(40) })[0]).toContain(
      "no longer has",
    );
    const { at: _at, ...old } = followUp;
    expect(sinceNote(old)).toEqual([]);
    expect(sinceNote({ ...followUp, where: [] })).toEqual([]);
  });
});
