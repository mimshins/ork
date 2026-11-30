/**
 * @file What the builder says aloud about problems: which of an answer's are
 *   new, which to remember for the next one, and the words to announce.
 */

import type { Diagnostic } from "@krapht/ork-server/client";

import {
  isFormatProblem,
  nodeOfProblem,
  problemWords,
} from "./builder-model.ts";
import { labelOf } from "./schema-model.ts";

/** How many problems one message names before it only counts the rest. */
const NAMED = 3;

// A list index moves when a row above is removed, so it's no part of this.
const identityOf = ({ code, message, path }: Diagnostic): string =>
  JSON.stringify([
    code,
    message,
    path.map(segment => (typeof segment === "number" ? null : segment)),
  ]);

/** Those of `problems` left once each of `known` has matched one of them. */
const beyond = (
  problems: readonly Diagnostic[],
  known: readonly Diagnostic[],
): Diagnostic[] => {
  const unmatched = new Map<string, number>();
  for (const identity of known.map(problem => identityOf(problem))) {
    unmatched.set(identity, (unmatched.get(identity) ?? 0) + 1);
  }
  return problems.filter(problem => {
    const identity = identityOf(problem);
    const count = unmatched.get(identity) ?? 0;
    unmatched.set(identity, count - 1);
    return count <= 0;
  });
};

export const newProblems = (
  remembered: readonly Diagnostic[],
  current: readonly Diagnostic[],
): Diagnostic[] => beyond(current, remembered);

/**
 * What the next answer is compared with. A file the format refuses never
 * reaches the compiler, so what the compiler had said is kept until it does.
 */
export const nextRemembered = (
  remembered: readonly Diagnostic[],
  current: readonly Diagnostic[],
): Diagnostic[] => {
  if (!current.some(problem => isFormatProblem(problem))) return [...current];
  const unchecked = remembered.filter(problem => !isFormatProblem(problem));
  // Only what `current` lacks, so the counts don't grow answer by answer.
  return [...current, ...beyond(unchecked, current)];
};

/** Its node and field, as in "on build, Model". */
const placeOf = (problem: Diagnostic): string => {
  const node = nodeOfProblem(problem);
  const where = node === undefined ? "in the workflow" : `on ${node}`;
  const field = problem.path
    .slice(node === undefined ? 0 : 2)
    .findLast(segment => typeof segment === "string");
  return field === undefined ? where : `${where}, ${labelOf(field)}`;
};

// The announcer joins queued messages with a space, so each ends in a period.
const sentenceOf = (problem: Diagnostic): string =>
  `${problemWords(problem).replace(/[.\s]+$/u, "")}.`;

const entryOf = (problem: Diagnostic): string => {
  const place = placeOf(problem);
  return `${place.charAt(0).toUpperCase()}${place.slice(1)}: ${sentenceOf(problem)}`;
};

const rankOf = ({ severity }: Diagnostic): number =>
  severity === "error" ? 0 : 1;

/** The one message for these new problems, errors first; null with none. */
export const announcementOf = (fresh: readonly Diagnostic[]): string | null => {
  const sorted = fresh.toSorted((a, b) => rankOf(a) - rankOf(b));
  const [first] = sorted;
  if (first === undefined) return null;
  const kind = first.severity === "error" ? "problem" : "warning";
  if (sorted.length === 1) {
    return `New ${kind} ${placeOf(first)}: ${sentenceOf(first)}`;
  }
  const rest = sorted.length - NAMED;
  return [
    `${String(sorted.length)} new ${kind}s.`,
    ...sorted.slice(0, NAMED).map(problem => entryOf(problem)),
    ...(rest > 0 ? [`and ${String(rest)} more.`] : []),
  ].join(" ");
};
