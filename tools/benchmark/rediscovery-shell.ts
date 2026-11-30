/**
 * @file Reads one shell line of a transcript for the rediscovery measure
 *   (rediscovery-units.ts): its first real command, what that command is (a
 *   check, a write, a search, a read, a CLI call) and its `program subcommand`.
 *   A heuristic on top of carried-kinds.ts: a compound line is named by its
 *   first real command.
 */

import { firstCommand, READS, SEARCHES } from "./carried-kinds.ts";

/**
 * Quoted text, which must not split a line or count as a bare word, and a
 * comment, which is no command.
 */
const QUOTED = /"(?:\\.|[^"\\])*"|'[^']*'|(?<=^|\s)#[^\n]*/gmu;

/** A line with each quoted text replaced by a mark, and the way back. */
const maskQuotes = (line: string) => {
  const quoted: string[] = [];
  const masked = line.replaceAll(QUOTED, found =>
    found.startsWith("#")
      ? ""
      : `\u0001${String(quoted.push(found) - 1)}\u0001`,
  );
  const restore = (word: string): string =>
    // eslint-disable-next-line no-control-regex
    word.replaceAll(/\u0001(\d+)\u0001/gu, (_, n) => quoted[Number(n)] ?? "");
  return { masked, restore };
};

const PACKAGE_MANAGERS = new Set(["pnpm", "npm", "npx", "yarn"]);
/** The package managers' own commands; any other word is a script or a bin. */
const MANAGER_COMMANDS = new Set(
  "add audit ci config dlx i info install link list ls outdated pack publish remove store update view why".split(
    " ",
  ),
);
/** Flags of a package manager that take the next word. */
const MANAGER_VALUES = new Set(["--dir", "--filter", "-C", "-F"]);

const CHECK_BINS = new Set([
  "vitest",
  "tsc",
  "oxlint",
  "oxfmt",
  "jest",
  "eslint",
  "prettier",
  "pytest",
]);
const CHECK_SCRIPT =
  /^(?:test|check|lint|typecheck|format)(?::|$)|:check(?::|$)/u;
const BUILD_TOOLS = new Set(["cargo", "go", "make"]);

const name = (head: string): string => head.split("/").at(-1) ?? "";

/** A command's words with a package manager in front of a bin taken off. */
const unwrap = (words: readonly string[]) => {
  const [head = "", ...rest] = words;
  const program = name(head);
  if (!PACKAGE_MANAGERS.has(program)) {
    return { program, args: rest, script: false };
  }
  let at = 0;
  while (rest[at]?.startsWith("-") === true) {
    at += MANAGER_VALUES.has(rest[at] ?? "") ? 2 : 1;
  }
  if (rest[at] === "exec" || rest[at] === "run") at += 1;
  const bin = rest[at];
  return bin === undefined || MANAGER_COMMANDS.has(bin)
    ? { program, args: rest, script: false }
    : { program: name(bin), args: rest.slice(at + 1), script: true };
};

const isCheck = (words: readonly string[]): boolean => {
  const { program, args, script } = unwrap(words);
  return (
    CHECK_BINS.has(program) ||
    (script && CHECK_SCRIPT.test(program)) ||
    (program === "node" && args[0] === "--test") ||
    (BUILD_TOOLS.has(program) && /^(?:test|check|lint)$/u.test(args[0] ?? ""))
  );
};

const REDIRECT = /^(?:\d|&)?>>?(?!&)(.*)$/u;

/** Whether the words send output into a file. */
const redirects = (words: readonly string[]): boolean =>
  words.some((word, at) => {
    const found = REDIRECT.exec(word);
    if (found === null) return false;
    const target = found[1] === "" ? words[at + 1] : found[1];
    return target !== "/dev/null";
  });

const WRITERS = new Set(
  "chmod cp ln mkdir mv rm rmdir tee touch truncate".split(" "),
);
const GIT_EXCLUDED = new Set(["diff", "show", "log", "status"]);
const GIT_WRITES = new Set(
  "add am apply checkout cherry-pick clean commit fetch merge mv pull push rebase reset restore revert rm stash switch".split(
    " ",
  ),
);
const GIT_SEARCHES = new Set(["grep", "ls-files"]);

/** Programs that are neither readers nor searchers, and no CLI to learn. */
const NOT_CLI = new Set(
  "[ awk basename bash command cut date diff dirname du df echo env false jq kill node printf pwd python python3 realpath sh sleep sort source test time timeout tr true type uniq wc which xargs zsh".split(
    " ",
  ),
);

/** A program's name; not a keyword's brace or a subshell's parenthesis. */
const PROGRAM = /^[\w.][\w.:-]*$/u;
const KEYWORDS = new Set("case do for if then until while".split(" "));

/** A word that can name a subcommand: no path, file name, number or quote. */
const SUBCOMMAND = /^[a-z][a-z0-9:_-]*$/iu;

/** The first argument that is no flag, no `help` and no `-C`/`-c` value. */
const firstArgument = (args: readonly string[]): string | undefined =>
  args.find(
    (word, at) =>
      !word.startsWith("-") &&
      word !== "help" &&
      !["-C", "-c"].includes(args[at - 1] ?? "") &&
      !/^\d?[<>]/u.test(word),
  );

export type ShellCall = {
  /** Any command of the line runs tests or checks. */
  check: boolean;
  /** An edit, a write, or `git diff/show/log/status`. */
  excluded: boolean;
  help: boolean;
  /** `program subcommand` (or the program) of a CLI; none for other calls. */
  cli: string | undefined;
  /** Whether `cli` has a subcommand, so calls to it can form a chain. */
  chainable: boolean;
  search: boolean;
  read: boolean;
  /** The program and its subcommand, or its first argument. */
  label: string;
};

export const shellCall = (line: string): ShellCall => {
  const { masked, restore } = maskQuotes(line);
  const words = firstCommand(masked);
  const { program, args } = unwrap(words);
  const argument = firstArgument(args);
  const subcommand =
    argument !== undefined && SUBCOMMAND.test(argument) ? argument : undefined;
  const git = program === "git" ? (subcommand ?? "") : "";
  const search = SEARCHES.has(program) || GIT_SEARCHES.has(git);
  const read = READS.has(program);
  const excluded =
    redirects(words) ||
    WRITERS.has(program) ||
    GIT_EXCLUDED.has(git) ||
    GIT_WRITES.has(git) ||
    (program === "sed" && args.some(a => /^(?:-[a-z]*i|--in-place)/u.test(a)));
  const isCli =
    PROGRAM.test(program) &&
    !KEYWORDS.has(program) &&
    !NOT_CLI.has(program) &&
    !search &&
    !read;
  const cli = [program, subcommand].filter(w => w !== undefined).join(" ");
  const help =
    isCli && args.some(a => a === "--help" || a === "-h" || a === "help");
  return {
    check: masked
      .split(/&&|\|\||;|\||\n/u)
      .some(part => isCheck(firstCommand(part))),
    excluded,
    help,
    cli: isCli ? cli : undefined,
    chainable: isCli && subcommand !== undefined,
    search,
    read,
    label: [program, restore(subcommand ?? argument ?? "")]
      .filter(w => w !== "")
      .join(" "),
  };
};
