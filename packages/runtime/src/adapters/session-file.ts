/**
 * @file The file a per-session ledger (`omp`'s, `codex`'s) keeps for a session
 *   id. Internal to the package: the entry point does not export it.
 */

import path from "node:path";

/** A session id that is safe as a file name: no separator, no leading dot. */
const SAFE_ID = /^[\w-][\w.-]*$/u;

/** Ledger `dir`'s file for `id`; none for an id unsafe as a file name. */
export const fileOf = (dir: string, id: string): string | undefined =>
  SAFE_ID.test(id) ? path.join(dir, id) : undefined;
