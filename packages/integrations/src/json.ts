/**
 * @file Small helpers for reading the JSON and text that CLIs print, shared by
 *   the integrations' doctor checks.
 */

export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
};

/** An own property of an object, or `undefined`. */
export const field = (value: unknown, key: string): unknown =>
  value !== null && typeof value === "object" && Object.hasOwn(value, key)
    ? (Reflect.get(value, key) as unknown)
    : undefined;

export const firstLine = (text: string): string =>
  text.trim().split("\n")[0] ?? "";

/** Whether `claude --version` output names a version below `min`. */
export const olderThan = (text: string, min: string): boolean => {
  const found = /(\d+)\.(\d+)\.(\d+)/u.exec(text);
  if (found === null) return false;
  const have = found.slice(1).map(Number);
  const want = min.split(".").map(Number);
  for (let i = 0; i < 3; i += 1) {
    const a = have[i] ?? 0;
    const b = want[i] ?? 0;
    if (a !== b) return a < b;
  }
  return false;
};
