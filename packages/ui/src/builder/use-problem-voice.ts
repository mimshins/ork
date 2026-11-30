/**
 * @file Says new problems through the workspace's live region. Outside a shell
 *   there's no workspace, so nothing is said.
 */

import type { Diagnostic } from "@krapht/ork-server/client";
import { use, useCallback } from "react";

import { WorkspaceContext } from "../workspace/context.ts";
import { announcementOf } from "./problem-voice.ts";

export const useProblemVoice = (): ((fresh: readonly Diagnostic[]) => void) => {
  const workspace = use(WorkspaceContext);
  return useCallback(
    (fresh: readonly Diagnostic[]): void => {
      const words = announcementOf(fresh);
      if (words !== null) workspace?.announce(words);
    },
    [workspace],
  );
};
