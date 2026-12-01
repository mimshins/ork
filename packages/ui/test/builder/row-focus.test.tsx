/**
 * @file Tests that removing a row of a list or of named values leaves the focus
 *   on the group's summary, not on the page body the removed button leaves it
 *   on.
 */

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { Field } from "../../src/builder/schema-form.tsx";
import type { JsonSchema } from "../../src/builder/schema-model.ts";

afterEach(() => {
  cleanup();
});

const SCHEMAS: [string, JsonSchema, unknown, string][] = [
  [
    "a list",
    { type: "array", items: { type: "string" } },
    ["a", "b"],
    "Remove x 1",
  ],
  [
    "named values",
    { type: "object", additionalProperties: { type: "string" } },
    { k: "v" },
    "Remove k",
  ],
];

describe("removing a row", () => {
  it.each(SCHEMAS)(
    "leaves the focus on the summary of %s",
    async (_what, schema, value, button) => {
      render(
        <main>
          <Field
            context={{ problems: () => [], change: () => {} }}
            name="x"
            path={["x"]}
            required={false}
            schema={schema}
            value={value}
          />
        </main>,
      );
      await userEvent.click(screen.getByRole("button", { name: button }));
      expect(document.activeElement?.tagName).toBe("SUMMARY");
    },
  );
});
