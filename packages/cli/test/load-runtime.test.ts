/**
 * @file Tests that `loadRuntime` turns the frame log on only for a caller that
 *   passes the run's scrubber (a node run) and only when Ork's own
 *   `ORK_FRAME_LOG` names a folder; chat and other callers never get one. The
 *   runtime package is a stand-in that records what it was given.
 */

import { mkdirSync, mkdtempSync, realpathSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { loadRuntime } from "../src/run/load-runtime.ts";

const given = vi.hoisted(() => ({ calls: [] as unknown[][] }));

vi.mock("@krapht/ork-runtime", () => ({
  createRuntime: (...args: unknown[]) => {
    given.calls.push(args);
    return { driver: args[0] };
  },
}));

const scrub = (text: string): string => text.replaceAll("secret", "[masked]");

/** The frame log options the last `createRuntime` call was given. */
const frameLogGiven = (): unknown => given.calls.at(-1)?.[3];

afterEach(() => {
  vi.unstubAllEnvs();
  given.calls.length = 0;
});

describe("loadRuntime's frame log", () => {
  it("is off when ORK_FRAME_LOG is unset or empty", async () => {
    vi.stubEnv("ORK_FRAME_LOG", "");
    await loadRuntime("omp", "/runs", scrub);
    expect(frameLogGiven()).toBeUndefined();
  });

  it("is off for a caller with no scrubber, as chat", async () => {
    vi.stubEnv("ORK_FRAME_LOG", "/logs");
    await loadRuntime("omp", "/runs");
    expect(frameLogGiven()).toBeUndefined();
  });

  it("goes to Ork's folder, masked by the run's scrubber", async () => {
    vi.stubEnv("ORK_FRAME_LOG", "/logs");
    await loadRuntime("omp", "/runs", scrub);
    expect(frameLogGiven()).toEqual({ dir: "/logs", scrub });
  });

  it("is given the folder with its symlinks resolved", async () => {
    const base = mkdtempSync(path.join(tmpdir(), "ork-frame-log-"));
    mkdirSync(path.join(base, "real"));
    symlinkSync(path.join(base, "real"), path.join(base, "link"));
    vi.stubEnv("ORK_FRAME_LOG", path.join(base, "link"));
    await loadRuntime("omp", "/runs", scrub);
    expect(frameLogGiven()).toEqual({
      dir: path.join(realpathSync(base), "real"),
      scrub,
    });
  });
});
