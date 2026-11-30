/**
 * @file The frame log, a debug aid for a duplex driver's gate run: one JSONL
 *   file per duplex leg of a node session, each line one frame Ork wrote to the
 *   tool (`to-tool`) or one line the tool wrote (`from-tool`, as it came,
 *   before any decoding), with its time. A line is masked before it is written:
 *   known secret formats in every string, then the caller's scrubber on the
 *   serialized line. The folder is made private (`0700`) when Ork creates it,
 *   and the file is created new with mode `0600`. A failed open or write warns
 *   once on stderr, and the session goes on without the log. The runtime reads
 *   no environment variable for it: its caller passes the folder and scrubber.
 */

import { randomBytes } from "node:crypto";
import { closeSync, mkdirSync, openSync, writeSync } from "node:fs";
import path from "node:path";

import { maskReplacer } from "@krapht/ork-core";

/** Where a session's frame logs go, and the run's own masking of a line. */
export type FrameLogOptions = {
  /** An absolute folder; created `0700` if missing, an existing one is kept. */
  dir: string;
  /** Masks a serialized line further, e.g. the run's masked env values. */
  scrub: (text: string) => string;
};

/** One leg's frame log; writes nothing when the log is off or has failed. */
export type FrameLog = {
  /** Logs a frame Ork writes to the tool; returns it serialized, to write. */
  sent: (frame: unknown) => string;
  /** Logs a line the tool wrote: a `frame` when it is JSON, else `text`. */
  read: (text: string) => void;
  close: () => void;
};

const nothing = (): void => {
  // The log is off.
};

const OFF: FrameLog = {
  sent: frame => JSON.stringify(frame),
  read: nothing,
  close: nothing,
};

export const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const now = () => new Date().toISOString();

/** A file name no other leg has: `<driver>-<time>-<random>.jsonl`. */
const fileName = (driver: string): string =>
  `${driver}-${new Date().toISOString().replaceAll(":", "-")}-${randomBytes(4).toString("hex")}.jsonl`;

/** Opens a leg's frame log under `options.dir`; off when `options` is unset. */
export const openFrameLog = (
  options: FrameLogOptions | undefined,
  driver: string,
): FrameLog => {
  if (options === undefined) return OFF;
  const file = path.join(options.dir, fileName(driver));
  let fd: number | undefined;
  const fail = (error: unknown) => {
    process.stderr.write(
      `Warning: Ork could not write the frame log ${file}: ${messageOf(error)}. The session goes on without it.\n`,
    );
  };
  try {
    // `mode` applies only to folders it creates; an existing one keeps its own.
    mkdirSync(options.dir, { recursive: true, mode: 0o700 });
    fd = openSync(file, "wx", 0o600);
  } catch (error) {
    fail(error);
    return OFF;
  }
  const close = () => {
    if (fd === undefined) return;
    try {
      closeSync(fd);
    } catch {
      // The log is done either way.
    }
    fd = undefined;
  };
  const append = (entry: Record<string, unknown>) => {
    if (fd === undefined) return;
    try {
      writeSync(fd, `${options.scrub(JSON.stringify(entry, maskReplacer))}\n`);
    } catch (error) {
      // Warned once: the log stops, the session does not.
      fail(error);
      close();
    }
  };
  return {
    sent: frame => {
      append({ at: now(), dir: "to-tool", frame });
      return JSON.stringify(frame);
    },
    read: text => {
      let frame: unknown;
      try {
        frame = JSON.parse(text);
      } catch {
        append({ at: now(), dir: "from-tool", text });
        return;
      }
      append({ at: now(), dir: "from-tool", frame });
    },
    close,
  };
};
