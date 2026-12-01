/**
 * @file Tests that a generated field's problem is read with its control: the
 *   control is `aria-invalid`, and its `aria-describedby` reaches the words,
 *   after its hint; a group's own problem describes its summary only; a
 *   variant's lines are drawn once; a field with no problem has neither.
 */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { customControl } from "../../src/builder/custom-controls.tsx";
import type {
  FieldProps,
  FormContext,
  FormPath,
} from "../../src/builder/form-parts.tsx";
import { Field } from "../../src/builder/schema-form.tsx";
import type { JsonSchema } from "../../src/builder/schema-model.ts";
import { violations } from "../axe.ts";
import { builder } from "./problem-harness.ts";

afterEach(() => {
  cleanup();
});

const LINES = ["Needs a value.", "Not b."];

const SCHEMAS: Record<string, JsonSchema> = {
  text: { type: "string", description: "Say it." },
  number: { type: "number", description: "How many." },
  choice: { enum: ["a", "b"], description: "Pick one." },
  free: { description: "Anything." },
};

const ROLES: Record<string, string> = {
  text: "textbox",
  number: "spinbutton",
  choice: "combobox",
  free: "textbox",
};

const draw = (kind: string, lines: readonly string[]) => {
  const field: FieldProps = {
    name: kind,
    path: ["x"],
    schema: SCHEMAS[kind] ?? {},
    value: undefined,
    required: false,
    context: { problems: () => lines, change: () => {} },
  };
  render(
    <main>
      <Field {...field} />
    </main>,
  );
  return screen.getByRole(ROLES[kind] ?? "textbox");
};

/** The elements each id in `aria-describedby` reaches, in order. */
const reached = (control: HTMLElement): (Element | null)[] =>
  (control.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .filter(Boolean)
    .map(id => document.querySelector(`[id="${id}"]`));

/** The words each id in `aria-describedby` reaches, in order. */
const described = (control: HTMLElement): string[] =>
  reached(control).map(element => element?.textContent ?? "");

describe("a generated field with a problem", () => {
  it.each(Object.keys(SCHEMAS))(
    "ties its %s control to its hint, then its problem",
    kind => {
      const control = draw(kind, LINES);
      expect(control.getAttribute("aria-invalid")).toBe("true");
      const [hint, problem] = described(control);
      expect(hint).toBe(SCHEMAS[kind]?.["description"]);
      expect(problem).toBe(LINES.join(""));
    },
  );

  it("keeps the icon out of what is read, and passes axe", async () => {
    const control = draw("text", LINES);
    const icon = reached(control).at(1)?.querySelector("svg");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(await violations(document.body)).toEqual([]);
  });
});

const TEXT: JsonSchema = { type: "string" };

const LIST: JsonSchema = { type: "array", items: TEXT };

/** A group of each kind, holding something, so it's open. */
const GROUPS: Record<string, { schema: JsonSchema; value: unknown }> = {
  object: {
    schema: { type: "object", properties: { a: TEXT } },
    value: { a: "x" },
  },
  list: { schema: LIST, value: ["x"] },
  record: {
    schema: { type: "object", additionalProperties: TEXT },
    value: { a: "x" },
  },
};

const NESTING: JsonSchema = {
  type: "object",
  properties: Object.fromEntries(
    Object.entries(GROUPS).map(([key, group]) => [key, group.schema]),
  ),
};

const NESTED = Object.fromEntries(
  Object.entries(GROUPS).map(([key, group]) => [key, group.value]),
);

const TEXT_OR_LIST: JsonSchema = { anyOf: [TEXT, LIST] };

/** Draws a field named `thing`, with problems at its own path only. */
const drawThing = (
  schema: JsonSchema,
  value: unknown,
  lines: readonly string[],
  custom?: FormContext["custom"],
  path: FormPath = ["x"],
) => {
  render(
    <main>
      <Field
        context={{
          custom,
          problems: at => (at.join(".") === path.join(".") ? lines : []),
          change: () => {},
        }}
        name="thing"
        path={path}
        required={false}
        schema={schema}
        value={value}
      />
    </main>,
  );
};

const summaryOf = (label: string): HTMLElement =>
  screen.getByText(label, { selector: "summary" });

/** Every element described by words that include the first problem line. */
const toldOfProblem = (): Element[] =>
  [...document.querySelectorAll<HTMLElement>("[aria-describedby]")].filter(
    element =>
      described(element)
        .join("")
        .includes(LINES[0] ?? ""),
  );

const timesDrawn = (): number[] =>
  LINES.map(line => screen.queryAllByText(line).length);

/** The attributes of every `details` that React didn't need for a group. */
const extraDetailsAttributes = (): string[] =>
  [...document.querySelectorAll("details")]
    .flatMap(element => element.getAttributeNames())
    .filter(name => name !== "class" && name !== "open");

describe("a group with a problem", () => {
  it.each(Object.entries(GROUPS))(
    "describes the %s's summary by it, and nothing in the group",
    async (_, { schema, value }) => {
      drawThing(schema, value, LINES);
      const summary = summaryOf("Thing");
      expect(described(summary)).toEqual([LINES.join("")]);
      expect(toldOfProblem()).toEqual([summary]);
      // Not on the `details`, the summary, or anything in the group.
      expect(document.querySelectorAll("[aria-invalid]")).toHaveLength(0);
      expect(extraDetailsAttributes()).toEqual([]);
      expect(await violations(document.body)).toEqual([]);
    },
  );

  it("isn't repeated on a nested group or control", () => {
    drawThing(NESTING, NESTED, LINES);
    expect(document.querySelectorAll("summary")).toHaveLength(4);
    expect(toldOfProblem()).toEqual([summaryOf("Thing")]);
    expect(timesDrawn()).toEqual([1, 1]);
  });

  it.each(Object.entries(GROUPS))(
    "leaves the %s's summary plain with none",
    (_, { schema, value }) => {
      drawThing(schema, value, []);
      expect(summaryOf("Thing").getAttribute("aria-describedby")).toBeNull();
    },
  );
});

describe("a variant field with a problem", () => {
  it("draws each line once, tied to the single control it draws", async () => {
    drawThing(TEXT_OR_LIST, "x", LINES);
    const control = screen.getByRole("textbox", { name: "Thing" });
    expect(timesDrawn()).toEqual([1, 1]);
    expect(control.getAttribute("aria-invalid")).toBe("true");
    expect(described(control)).toEqual([LINES.join("")]);
    expect(toldOfProblem()).toEqual([control]);
    expect(await violations(document.body)).toEqual([]);
  });

  it("draws each line once, tied to the summary of the group it draws", () => {
    drawThing(TEXT_OR_LIST, ["x"], LINES);
    const summary = summaryOf("Thing");
    expect(timesDrawn()).toEqual([1, 1]);
    expect(described(summary)).toEqual([LINES.join("")]);
    expect(toldOfProblem()).toEqual([summary]);
  });

  it("ties a plain skills list inside it, drawing each line once", () => {
    drawThing(
      TEXT_OR_LIST,
      ["x"],
      LINES,
      field => customControl(builder, "build", field),
      ["nodes", "build", "skills"],
    );
    const control = screen.getByRole("combobox", { name: "Add a skill" });
    expect(timesDrawn()).toEqual([1, 1]);
    expect(described(control)).toEqual([LINES.join("")]);
  });

  it("still shows its lines when a custom control takes the field", () => {
    drawThing(TEXT_OR_LIST, "x", LINES, field => (
      <input
        aria-describedby={field.problemId}
        aria-label="Own"
      />
    ));
    expect(timesDrawn()).toEqual([1, 1]);
    expect(described(screen.getByRole("textbox", { name: "Own" }))).toEqual([
      LINES.join(""),
    ]);
  });
});

describe("a generated field with no problem", () => {
  it.each(Object.keys(SCHEMAS))(
    "leaves its %s control with its hint alone",
    kind => {
      const control = draw(kind, []);
      expect(control.getAttribute("aria-invalid")).toBeNull();
      expect(described(control)).toEqual([SCHEMAS[kind]?.["description"]]);
    },
  );
});

const strayProblems = (path: FormPath): readonly string[] =>
  path.join(".") === "x.bogus" ? ["unknown key: bogus"] : [];

describe("a group's key that no field draws", () => {
  it("shows that key's problem inside the group, and nowhere else", () => {
    render(
      <main>
        <Field
          context={{ problems: strayProblems, change: () => {} }}
          name="output"
          path={["x"]}
          required={false}
          schema={{
            type: "object",
            properties: { status: { type: "string" } },
          }}
          value={{ bogus: 1 }}
        />
      </main>,
    );
    expect(screen.getAllByText("unknown key: bogus")).toHaveLength(1);
  });
});
