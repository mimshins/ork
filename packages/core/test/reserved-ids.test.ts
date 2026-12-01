/**
 * @file `isReservedWorktreeId`: only the ids Ork sets itself (the shared
 *   read-only worktree's and the run root's) are reserved; a node's id is not.
 */

import { describe, expect, it } from "vitest";

import { isReservedWorktreeId, RUN_ROOT_ID } from "../src/index.ts";
import { READONLY_ID } from "../src/worktree/readonly-base.ts";

describe("isReservedWorktreeId", () => {
  it("reserves the read-only worktree's and the run root's ids", () => {
    expect(isReservedWorktreeId(READONLY_ID)).toBe(true);
    expect(isReservedWorktreeId(RUN_ROOT_ID)).toBe(true);
  });

  it("does not reserve a node's id, an empty id or a near miss", () => {
    expect(isReservedWorktreeId("implement")).toBe(false);
    expect(isReservedWorktreeId("")).toBe(false);
    expect(isReservedWorktreeId("readonly")).toBe(false);
    expect(isReservedWorktreeId("audit-root-2")).toBe(false);
  });
});
