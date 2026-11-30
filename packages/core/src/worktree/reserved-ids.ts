/**
 * @file Which worktree ids Ork sets itself, naming no node of a workflow: the
 *   shared read-only worktree's and the run root's. The Worktrees panel's
 *   server asks, so a client never keeps its own copy of the ids.
 */

import { READONLY_ID } from "./readonly-base.ts";
import { RUN_ROOT_ID } from "./run-root.ts";

/** Whether `id`, a `worktree` event's, is one Ork sets itself. */
export const isReservedWorktreeId = (id: string): boolean =>
  id === READONLY_ID || id === RUN_ROOT_ID;
