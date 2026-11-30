/**
 * @file Tests for the slow-first sequencer's ordering: the listed files go
 *   first in the list's order, and every other file keeps its place.
 */

import { describe, expect, it } from "vitest";

import { slowFirst } from "../slow-first.ts";

const spec = (path: string) => ({ moduleId: `/work/ork/${path}` });

describe("slowFirst", () => {
  it("puts the listed files first, in the list's order, and keeps the rest's order", () => {
    const first = "packages/cli/test/onboard.test.ts";
    const second = "packages/runtime/test/contract/contract.test.ts";
    const files = [
      spec("packages/core/test/a.test.ts"),
      spec(second),
      spec("packages/ui/test/b.test.tsx"),
      spec(first),
    ];
    expect(
      slowFirst(files).map(f => f.moduleId.replace("/work/ork/", "")),
    ).toEqual([
      first,
      second,
      "packages/core/test/a.test.ts",
      "packages/ui/test/b.test.tsx",
    ]);
  });

  it("matches a whole path, not a file that only ends the same way", () => {
    const files = [
      spec("other/onboard.test.ts"),
      spec("packages/cli/test/onboard.test.ts"),
    ];
    expect(slowFirst(files).map(f => f.moduleId)).toEqual([
      "/work/ork/packages/cli/test/onboard.test.ts",
      "/work/ork/other/onboard.test.ts",
    ]);
  });
});
