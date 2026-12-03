/**
 * @file How far a follow-up has aged: the commit it was written at (`at`, set
 *   when it is added) and how many commits since touch the files it is about,
 *   so a reader knows to check what a later change already did before trusting
 *   its text. Read with the person's own `git`; any failure reads as "unknown",
 *   never as an error.
 */

import { execFileSync } from "node:child_process";

import type { FollowUp } from "./types.ts";

const git = (cwd: string, args: readonly string[]): string | undefined => {
  try {
    return execFileSync("git", ["--literal-pathspecs", ...args], {
      cwd,
      encoding: "utf8",
      timeout: 5000,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return undefined;
  }
};

/** The commit checked out in `cwd`, or `undefined` outside a repository. */
export const headOf = (cwd: string): string | undefined => {
  const head = git(cwd, ["rev-parse", "HEAD"]);
  return head === undefined || head === "" ? undefined : head;
};

/**
 * One line saying how many commits since `at` touch the follow-up's files, or
 * none when it has no `at` or no files. A commit that is gone (a rebase rewrote
 * it) reads as unknown.
 */
export const sinceNote = (f: FollowUp): string[] => {
  if (f.at === undefined || f.where.length === 0) return [];
  const short = f.at.slice(0, 7);
  const count = git(f.project, [
    "rev-list",
    "--count",
    `${f.at}..HEAD`,
    "--",
    ...f.where,
  ]);
  if (count === undefined || !/^\d+$/u.test(count)) {
    return [`written at ${short}, which this checkout no longer has`];
  }
  if (count === "0") {
    return [`written at ${short}; no commits since touch these files`];
  }
  const commits = count === "1" ? "1 commit" : `${count} commits`;
  return [
    `written at ${short}; ${commits} since touch these files, so check what is already done`,
  ];
};
