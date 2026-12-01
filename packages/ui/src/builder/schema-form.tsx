/**
 * @file A form generated from the workflow's JSON Schema (RFC-008), all the way
 *   down, so a person edits the whole format with no YAML: objects become
 *   groups, lists and named values become rows, and a union offers its kinds. A
 *   value no schema describes is typed as text, or as JSON for a list or
 *   number.
 */

import { type ReactNode, useId } from "react";

import {
  ChoiceField,
  CommitText,
  type FieldProps,
  type FormContext,
  type FormPath,
  Group,
  isRecord,
  Problems,
  setField,
} from "./form-parts.tsx";
import { ListField, RecordField, VariantField } from "./form-rows.tsx";
import {
  descriptionOf,
  type FieldKind,
  isMultiline,
  kindOf,
  labelOf,
  readFree,
  showFree,
} from "./schema-model.ts";

import styles from "./builder.module.css";

const draw = (field: FieldProps): ReactNode => <Field {...field} />;

/** The fields of an object, each changing its own key. */
const ObjectFields = ({
  fields,
  value,
  path,
  context,
}: {
  fields: Extract<FieldKind, { kind: "object" }>["fields"];
  value: unknown;
  path: FormPath;
  context: FormContext;
}) => {
  const own = isRecord(value) ? value : {};
  const known = new Set(fields.map(field => field.key));
  // A key no field draws (`output: {bogus: 1}`) has its problem here, or nowhere.
  const strays = Object.keys(own).flatMap(key =>
    known.has(key) ? [] : context.problems([...path, key]),
  );
  return (
    <>
      {fields.map(({ key, schema, required }) => (
        <Field
          context={context}
          key={key}
          name={key}
          path={[...path, key]}
          required={required}
          schema={schema}
          value={own[key]}
        />
      ))}
      <Problems lines={strays} />
    </>
  );
};

/** The generated control for this field. */
export const controlOf = (props: FieldProps): ReactNode => {
  const { name, path, schema, value, required, context, problemId } = props;
  const kind = kindOf(schema);
  const description = descriptionOf(schema);
  const tied = { describedBy: problemId, invalid: problemId !== undefined };
  switch (kind.kind) {
    case "text":
      return (
        <CommitText
          commit={typed => {
            setField(props, typed === "" && !required ? undefined : typed);
          }}
          description={description}
          label={labelOf(name)}
          multiline={isMultiline(name, value)}
          required={required}
          shown={typeof value === "string" ? value : ""}
          {...tied}
        />
      );
    case "number":
      return (
        <CommitText
          commit={typed => {
            setField(props, typed === "" ? undefined : Number(typed));
          }}
          description={description}
          label={labelOf(name)}
          number
          required={required}
          shown={typeof value === "number" ? String(value) : ""}
          {...tied}
        />
      );
    case "choice":
      return (
        <ChoiceField
          {...props}
          options={kind.options}
        />
      );
    case "object":
      return (
        <Group
          description={description}
          name={name}
          open={isRecord(value) && Object.keys(value).length > 0}
          problemId={problemId}
        >
          <ObjectFields
            context={context}
            fields={kind.fields}
            path={path}
            value={value}
          />
        </Group>
      );
    case "list":
      return (
        <ListField
          {...props}
          draw={draw}
          fixed={kind.fixed}
          item={kind.item}
          minRows={
            typeof schema["minItems"] === "number" ? schema["minItems"] : 0
          }
        />
      );
    case "record":
      return (
        <RecordField
          {...props}
          draw={draw}
          valueSchema={kind.value}
        />
      );
    case "variants":
      return (
        <VariantField
          {...props}
          draw={draw}
          variants={kind.variants}
        />
      );
    case "free":
      return (
        <CommitText
          commit={typed => {
            setField(props, readFree(typed));
          }}
          description={
            description ??
            'Text, or JSON for a number or a list. Quote text that looks like either, such as "5".'
          }
          label={labelOf(name)}
          multiline={typeof value === "string" && value.includes("\n")}
          shown={showFree(value)}
          {...tied}
        />
      );
    default:
      return kind satisfies never;
  }
};

/** One value of any shape, with what the checks say of it. */
export const Field = (props: FieldProps) => {
  const { path, context, schema } = props;
  const problemsId = useId();
  const problems = context.problems(path);
  // Always set, so a parent's id never leaks into a nested field of its path.
  const tied = {
    ...props,
    problemId: problems.length > 0 ? problemsId : undefined,
  };
  // Only a node's own fields take a hint, not each row of a list in one.
  const hint =
    path.length === 3 ? context.hint?.(path, descriptionOf(schema)) : undefined;
  const shown =
    hint === undefined
      ? tied
      : { ...tied, schema: { ...schema, description: hint } };
  const custom = context.custom?.(tied) ?? null;
  // A variant draws a nested `Field` at this same path, which draws the lines
  // and ties them to its control.
  const delegates = custom === null && kindOf(shown.schema).kind === "variants";
  return (
    <div
      className={styles["field"]}
      data-problem={problems.length > 0 ? "" : undefined}
    >
      {custom ?? controlOf(shown)}
      {delegates ? null : (
        <Problems
          id={tied.problemId}
          lines={problems}
        />
      )}
    </div>
  );
};
