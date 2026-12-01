/**
 * @file Tests for `currentDriver`: a driver id a stored run recorded before
 *   RFC-014 is read as today's, and any other id is kept as it is.
 */

import { describe, expect, it } from "vitest";

import { currentDriver } from "../src/store/rows.ts";

describe("currentDriver", () => {
  it("reads the retired ids as claude-code", () => {
    expect(currentDriver("sdk")).toBe("claude-code");
    expect(currentDriver("cli")).toBe("claude-code");
  });

  it("keeps a current or unknown id as it is", () => {
    expect(currentDriver("claude-code")).toBe("claude-code");
    expect(currentDriver("codex")).toBe("codex");
    expect(currentDriver("")).toBe("");
  });

  it("does not read an inherited object key as a retired id", () => {
    expect(currentDriver("toString")).toBe("toString");
    expect(currentDriver("__proto__")).toBe("__proto__");
  });
});
