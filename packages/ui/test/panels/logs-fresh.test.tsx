/**
 * @file Tests for why a node started in a fresh session: `freshStartsOf` and
 *   the Logs row that shows it. The strings are pinned, as the CLI keeps its
 *   own copy of the words (`formatStarted`).
 */

import type { StoredEvent } from "@krapht/ork-server/client";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LogRow } from "../../src/panels/log-row.tsx";
import { freshStartsOf, timeOf } from "../../src/panels/logs-model.ts";

type Started = Extract<StoredEvent["event"], { type: "node.started" }>;

const at = "2026-11-30T10:00:00.000Z";

const FRESH = { contextTokens: 120_000, over: 100_000 };
const DRIVER = { from: "claude-code", to: "open-code" } as const;

const CONTEXT_TEXT =
  "starts a fresh session: context 120000 tokens over 100000";
const DRIVER_TEXT =
  "starts a fresh session: driver changed from claude-code to open-code";

const started = (extra: Partial<Started> = {}): Started => ({
  type: "node.started",
  id: "build",
  nodeType: "agent.worker",
  round: 1,
  ...extra,
});

/** What the row says before its line: the time, node and type. */
const LEAD = `${timeOf(at)}buildnode.started`;

/** The row button's whole text content. */
const rowSays = (event: Started): string => {
  render(
    <ul>
      <LogRow
        onToggle={() => {}}
        open={false}
        stored={{ runId: "r", seq: 1, at, event }}
        tabbable
      />
    </ul>,
  );
  return screen.getByRole("button").textContent;
};

afterEach(cleanup);

describe("freshStartsOf", () => {
  it("says the context size that began a fresh session", () => {
    expect(freshStartsOf(started({ fresh: FRESH }))).toEqual([CONTEXT_TEXT]);
  });

  it("says the drivers that began a fresh session", () => {
    expect(freshStartsOf(started({ driverChanged: DRIVER }))).toEqual([
      DRIVER_TEXT,
    ]);
  });

  it("says the context first when both apply", () => {
    expect(
      freshStartsOf(started({ driverChanged: DRIVER, fresh: FRESH })),
    ).toEqual([CONTEXT_TEXT, DRIVER_TEXT]);
  });

  it("says nothing for a start with neither, or another event", () => {
    expect(freshStartsOf(started())).toEqual([]);
    expect(freshStartsOf({ type: "edge.taken", from: "a", to: "b" })).toEqual(
      [],
    );
  });
});

describe("a node.started row", () => {
  it.each([
    [{ fresh: FRESH }, `agent.worker · ${CONTEXT_TEXT}`],
    [{ driverChanged: DRIVER }, `agent.worker · ${DRIVER_TEXT}`],
    [
      {
        round: 2,
        description: "add the parser",
        fresh: FRESH,
        driverChanged: DRIVER,
      },
      `agent.worker, round 2 · add the parser · ${CONTEXT_TEXT} · ${DRIVER_TEXT}`,
    ],
    [{ description: "add the parser" }, "agent.worker · add the parser"],
    [{}, "agent.worker"],
  ])("with %o reads %s", (extra, line) => {
    expect(rowSays(started(extra))).toBe(`${LEAD}${line}`);
  });

  it("puts the reason in the button's accessible name", () => {
    rowSays(started({ fresh: FRESH }));
    expect(
      screen.getByRole("button", { name: new RegExp(CONTEXT_TEXT, "u") }),
    ).toBeDefined();
  });
});
