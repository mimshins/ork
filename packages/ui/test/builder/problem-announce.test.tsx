/**
 * @file Tests for when the builder announces problems: after the person's own
 *   edits and undos, once, and never for opening, saving or discarding.
 */

import type { Diagnostic } from "@krapht/ork-server/client";
import { act, cleanup, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type Builder, useBuilder } from "../../src/builder/use-builder.ts";
import type { Workspace } from "../../src/workspace/context.ts";
import { openPanelState, project, renderPanel } from "../panels/harness.tsx";
import { fakeBuilder } from "./fake-builder.ts";

const BAD: Diagnostic = {
  severity: "error",
  code: "compile.model",
  message: "No such model.",
  path: ["nodes", "build", "model"],
};

const SAID = "New problem on build, Model: No such model.";

/** A problem on one row of the node's skills. */
const onRow = (index: number): Diagnostic => ({
  ...BAD,
  path: ["nodes", "build", "skills", index],
});

const must = <T,>(value: T | null): T => {
  if (value === null) throw new Error("Nothing drawn.");
  return value;
};

/** Draws only the builder's state, with a workspace that hears it. */
const start = async () => {
  const fake = fakeBuilder();
  const opened = openPanelState({
    projects: [project("shop")],
    builder: fake.routes,
  });
  const announce = vi.fn<(words: string) => void>();
  // A stand-in with only what the builder calls.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- see above
  const workspace = { announce } as unknown as Workspace;
  const latest: { builder: Builder | null } = { builder: null };
  const Probe = () => {
    const builder = useBuilder();
    useEffect(() => {
      latest.builder = builder;
    });
    return null;
  };
  const mount = () => renderPanel(opened.state, <Probe />, workspace);
  const drawn = mount();
  const current = (): Builder => {
    if (latest.builder === null) throw new Error("No builder drawn.");
    return latest.builder;
  };
  const run = async (work: (builder: Builder) => Promise<unknown>) => {
    await act(async () => {
      await work(current());
    });
  };
  /** An edit that changes the text, answered with these problems. */
  let edits = 0;
  const edit = async (...diagnostics: Diagnostic[]) => {
    fake.held.diagnostics = diagnostics;
    edits += 1;
    await run(builder =>
      builder.edit({
        op: "set",
        path: ["description"],
        value: `v${String(edits)}`,
      }),
    );
  };
  await run(builder => builder.create("shop", "fresh"));
  return {
    ...fake,
    state: opened.state,
    announce,
    run,
    edit,
    current,
    drawn,
    mount,
  };
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("announcing the builder's problems", () => {
  it("says a new error once, with its node and field", async () => {
    const { edit, announce } = await start();
    await edit(BAD);
    await edit(BAD);
    expect(announce.mock.calls).toEqual([[SAID]]);
  });

  it("says a new warning as a warning", async () => {
    const { edit, announce } = await start();
    await edit({ ...BAD, severity: "warning" });
    expect(announce.mock.calls).toEqual([
      ["New warning on build, Model: No such model."],
    ]);
  });

  it("speaks after a change too", async () => {
    const { run, held, announce } = await start();
    held.diagnostics = [BAD];
    await run(builder => builder.change(["description"], () => "Changed."));
    expect(announce.mock.calls).toEqual([[SAID]]);
  });

  it("is silent when a problem only goes away", async () => {
    const { edit, announce } = await start();
    await edit(BAD);
    announce.mockClear();
    await edit();
    expect(announce).not.toHaveBeenCalled();
  });

  it("says a problem that undo brings back", async () => {
    const { edit, run, held, announce } = await start();
    await edit(BAD);
    await edit();
    announce.mockClear();
    held.diagnostics = [BAD];
    await run(builder => builder.undo());
    expect(announce.mock.calls).toEqual([[SAID]]);
  });

  it("is silent on opening and creating, then compares with what they showed", async () => {
    const { edit, run, held, announce } = await start();
    held.diagnostics = [BAD];
    await run(builder => builder.create("shop", "fresh"));
    await edit(BAD);
    const opening = { ...BAD, message: "Only opening shows this." };
    held.diagnostics = [opening];
    await run(builder => builder.open("shop", "fresh"));
    await edit(opening);
    expect(announce).not.toHaveBeenCalled();
  });

  it("ignores an answer for a workflow that's no longer open", async () => {
    const { run, held, state, announce, current } = await start();
    const shown = must(current().view);
    held.diagnostics = [BAD];
    await run(builder => {
      const sent = builder.edit({
        op: "set",
        path: ["description"],
        value: "late",
      });
      builder.chooseProject("other");
      return sent;
    });
    expect(held.edits).toHaveLength(1);
    expect(announce).not.toHaveBeenCalled();
    expect(current().view).toBeNull();
    // The remembered set doesn't hold the late answer's problem.
    expect(state.builder.update({ ...shown, diagnostics: [BAD] })).toEqual([
      BAD,
    ]);
  });

  it("is silent when removing a list row moves its problem up", async () => {
    const { edit, run, held, announce } = await start();
    await run(builder =>
      builder.edit({
        op: "set",
        path: ["nodes"],
        value: { build: { type: "agent", skills: ["one", "two"] } },
      }),
    );
    await edit(onRow(1));
    announce.mockClear();
    held.diagnostics = [onRow(0)];
    await run(builder =>
      builder.change(["nodes", "build", "skills"], () => ["two"]),
    );
    expect(held.text).not.toContain("one");
    expect(announce).not.toHaveBeenCalled();
  });

  it("is silent after a discard, then compares with what it showed", async () => {
    const { edit, run, held, announce } = await start();
    held.diagnostics = [BAD];
    await run(builder => builder.discard());
    await edit(BAD);
    expect(announce).not.toHaveBeenCalled();
  });

  it("is silent after a save, then compares with the saved view", async () => {
    const { edit, run, held, announce } = await start();
    held.diagnostics = [BAD];
    await run(builder => builder.save());
    expect(held.saved).toBe(true);
    await edit(BAD);
    expect(announce).not.toHaveBeenCalled();
  });

  it("announces nothing for a refused edit, which keeps its alert", async () => {
    const { run, held, announce, current } = await start();
    held.diagnostics = [BAD];
    await run(builder =>
      builder.edit({ op: "removeNode", id: "no-such-node" }),
    );
    expect(current().refusal).not.toBeNull();
    expect(announce).not.toHaveBeenCalled();
  });

  it("remembers what it said when the panel is mounted again", async () => {
    const { edit, announce, drawn, mount, current } = await start();
    await edit(BAD);
    announce.mockClear();
    const before = current();
    drawn.unmount();
    mount();
    await waitFor(() => {
      expect(current()).not.toBe(before);
    });
    expect(current().opened).not.toBeNull();
    await edit(BAD);
    expect(announce).not.toHaveBeenCalled();
  });

  it("doesn't repeat the compiler's after a spell the format refused", async () => {
    const { edit, announce } = await start();
    await edit(BAD);
    announce.mockClear();
    await edit({ ...BAD, code: "schema.too_small", message: "Too small." });
    await edit(BAD);
    expect(announce.mock.calls).toEqual([
      ["New problem on build, Model: Too small."],
    ]);
  });
});
