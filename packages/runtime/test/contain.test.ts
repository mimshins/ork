/**
 * @file Tests for where `extract` may read: paths stay inside the session's
 *   folder (symlinks followed) and out of Ork's private session folder, and the
 *   deny list joins the built-in names, the session's `Read(...)` rules and the
 *   project's Claude Code settings, refusing everything when those can't be
 *   parsed.
 */

import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { secretRoot } from "../src/secret-file.ts";
import {
  deniedRead,
  readable,
  readPatterns,
  resolveInside,
} from "../src/tools/contain.ts";

const folder = (): string => {
  const root = mkdtempSync(path.join(tmpdir(), "ork-contain-"));
  mkdirSync(path.join(root, "src"));
  writeFileSync(path.join(root, "src", "a.ts"), "a\n");
  return root;
};

const settings = (cwd: string, name: string, content: string): void => {
  mkdirSync(path.join(cwd, ".claude"), { recursive: true });
  writeFileSync(path.join(cwd, ".claude", name), content);
};

describe("resolveInside", () => {
  it("resolves a path inside the folder, relative or absolute", () => {
    const cwd = folder();
    expect(resolveInside(cwd, "src/a.ts").rel).toBe("src/a.ts");
    expect(resolveInside(cwd, path.join(cwd, "src", "a.ts")).rel).toBe(
      "src/a.ts",
    );
    expect(resolveInside(cwd, ".").rel).toBe(".");
    expect(resolveInside(cwd, "src/new.ts").rel).toBe("src/new.ts");
  });

  it("refuses `..`, an absolute path outside, and git's `:` magic", () => {
    const cwd = folder();
    expect(() => resolveInside(cwd, "../x")).toThrow(
      "refused: ../x (outside the folder)",
    );
    expect(() => resolveInside(cwd, "/etc/hosts")).toThrow("outside");
    expect(() => resolveInside(cwd, ":(top)x")).toThrow("refused: :(top)x");
  });

  it("refuses a symlink that leads out of the folder", () => {
    const cwd = folder();
    const outside = mkdtempSync(path.join(tmpdir(), "ork-outside-"));
    writeFileSync(path.join(outside, "secret.txt"), "s\n");
    symlinkSync(outside, path.join(cwd, "out"));
    expect(() => resolveInside(cwd, "out/secret.txt")).toThrow(
      "refused: out/secret.txt (outside the folder)",
    );
  });

  it("gives the real path of a symlink inside the folder, and the asked one", () => {
    const cwd = folder();
    symlinkSync(path.join(cwd, "src"), path.join(cwd, "link"));
    const where = resolveInside(cwd, "link/a.ts");
    expect(where.rel).toBe("src/a.ts");
    expect(where.asked).toBe("link/a.ts");
    expect(where.real).toBe(realpathSync(path.join(cwd, "src", "a.ts")));
  });

  it("refuses Ork's private session folder", () => {
    expect(() =>
      resolveInside(tmpdir(), path.join(secretRoot(), "x", "mcp.json")),
    ).toThrow("Ork's private session folder");
  });
});

describe("readPatterns", () => {
  it("keeps the pattern of each Read rule; bare Read is every file", () => {
    expect(
      readPatterns(["Read(secrets/**)", "Bash(cat:*)", "Read", "Edit(x)"]),
    ).toEqual(["secrets/**", "**"]);
  });
});

describe("deniedRead", () => {
  it("denies the built-in names at any depth", () => {
    const denied = deniedRead(folder());
    const refused = [
      ".env",
      ".env.local",
      "app/.env",
      "certs/server.pem",
      "tls.key",
      "home/id_rsa.pub",
      ".npmrc",
      ".git/config",
      "sub/.git/HEAD",
    ];
    expect(refused.filter(rel => !denied(rel))).toEqual([]);
    expect(
      [".gitignore", "src/a.ts", "keys.ts", ".github/ci.yml"].filter(rel =>
        denied(rel),
      ),
    ).toEqual([]);
  });

  it("denies the session's Read(...) patterns, gitignore-style", () => {
    const cwd = folder();
    const denied = deniedRead(cwd, [
      "secrets",
      "*.log",
      "./config/prod.json",
      `/${path.join(realpathSync(cwd), "abs.txt")}`,
    ]);
    expect(denied("secrets/db.txt")).toBe(true);
    expect(denied("a/b/out.log")).toBe(true);
    expect(denied("config/prod.json")).toBe(true);
    expect(denied("abs.txt")).toBe(true);
    expect(denied("config/dev.json")).toBe(false);
    expect(denied(".")).toBe(false);
  });

  it("denies everything for a bare Read rule", () => {
    const denied = deniedRead(folder(), readPatterns(["Read"]));
    expect(denied("src/a.ts")).toBe(true);
    expect(denied(".hidden/x")).toBe(true);
  });

  it("reads the project's settings.json and settings.local.json", () => {
    const cwd = folder();
    settings(
      cwd,
      "settings.json",
      JSON.stringify({ permissions: { deny: ["Read(private/**)", "Bash"] } }),
    );
    settings(
      cwd,
      "settings.local.json",
      JSON.stringify({ permissions: { deny: ["Read(notes.md)"] } }),
    );
    const denied = deniedRead(cwd);
    expect(denied("private/a.txt")).toBe(true);
    expect(denied("docs/notes.md")).toBe(true);
    expect(denied("src/a.ts")).toBe(false);
  });

  it("refuses every path when a settings file can't be parsed", () => {
    const cwd = folder();
    settings(cwd, "settings.json", "{ not json");
    expect(() => deniedRead(cwd)).toThrow(
      "refused: every path, because .claude/settings.json can't be parsed",
    );
  });

  it("refuses every path when the deny list is not a list of rules", () => {
    const cwd = folder();
    settings(
      cwd,
      "settings.local.json",
      JSON.stringify({ permissions: { deny: "Read(x)" } }),
    );
    expect(() => deniedRead(cwd)).toThrow("not a list of rules");
  });

  it("refuses every path when settings.local.json can't be parsed", () => {
    const cwd = folder();
    settings(cwd, "settings.local.json", "[");
    expect(() => deniedRead(cwd)).toThrow(
      "refused: every path, because .claude/settings.local.json can't be parsed",
    );
  });

  it("matches an absolute rule against the file's absolute path", () => {
    const cwd = folder();
    const denied = deniedRead(cwd, ["//**/secrets/**"]);
    expect(denied("secrets/db.txt")).toBe(true);
    expect(denied("app/secrets/db.txt")).toBe(true);
    expect(denied("src/a.ts")).toBe(false);
  });

  it("denies everything under an absolute rule on a folder above the session's", () => {
    const cwd = folder();
    const denied = deniedRead(cwd, [`/${path.dirname(realpathSync(cwd))}`]);
    expect(denied("src/a.ts")).toBe(true);
  });

  it("denies a path under Ork's private session folder", () => {
    expect(deniedRead(tmpdir())("ork-sessions/1-x/mcp.json")).toBe(true);
  });
});

describe("a name starting with two dots", () => {
  it("stays inside the folder", () => {
    const cwd = folder();
    writeFileSync(path.join(cwd, "..foo"), "x\n");
    expect(resolveInside(cwd, "..foo").rel).toBe("..foo");
  });
});

const listed = (): { cwd: string; other: string } => {
  const other = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-reads-")));
  writeFileSync(path.join(other, "log.txt"), "l\n");
  writeFileSync(path.join(other, ".env"), "SECRET=1\n");
  return { cwd: folder(), other };
};

describe("reads: extra folders and files (RFC-030)", () => {
  it("reads a file under a listed folder, by its absolute path", () => {
    const { cwd, other } = listed();
    const where = resolveInside(cwd, path.join(other, "log.txt"), [other]);
    expect(where.real).toBe(path.join(other, "log.txt"));
    expect(where.rel.startsWith("..")).toBe(true);
  });

  it("reads a listed file and no other in its folder", () => {
    const { cwd, other } = listed();
    const file = path.join(other, "log.txt");
    expect(resolveInside(cwd, file, [file]).real).toBe(file);
    expect(() => resolveInside(cwd, path.join(other, ".env"), [file])).toThrow(
      "outside the folder",
    );
  });

  it("still refuses a path outside every listed root", () => {
    const { cwd, other } = listed();
    expect(() => resolveInside(cwd, "/etc/hosts", [other])).toThrow("outside");
  });

  it("refuses a symlink in a listed folder that leaves it", () => {
    const { cwd, other } = listed();
    const away = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-away-")));
    writeFileSync(path.join(away, "s.txt"), "s\n");
    symlinkSync(away, path.join(other, "out"));
    expect(() =>
      resolveInside(cwd, path.join(other, "out", "s.txt"), [other]),
    ).toThrow("outside the folder");
  });

  it("applies the deny list to a listed folder", () => {
    const { cwd, other } = listed();
    const denied = deniedRead(cwd);
    expect(() =>
      readable(cwd, path.join(other, ".env"), denied, [other]),
    ).toThrow("refused");
    expect(
      readable(cwd, path.join(other, "log.txt"), denied, [other]).real,
    ).toBe(path.join(other, "log.txt"));
  });

  it("refuses Ork's private session folder even inside a listed one", () => {
    const { cwd } = listed();
    expect(() =>
      resolveInside(cwd, path.join(secretRoot(), "x"), [tmpdir()]),
    ).toThrow("private session folder");
  });

  it("expands ~/ and never takes the home folder or / as a root", () => {
    const home = realpathSync(mkdtempSync(path.join(tmpdir(), "ork-home-")));
    mkdirSync(path.join(home, "notes"));
    writeFileSync(path.join(home, "notes", "n.txt"), "n\n");
    vi.stubEnv("HOME", home);
    const cwd = folder();
    const file = path.join(home, "notes", "n.txt");
    expect(resolveInside(cwd, file, ["~/notes"]).real).toBe(file);
    expect(() => resolveInside(cwd, file, [home])).toThrow("outside");
    expect(() => resolveInside(cwd, file, ["/"])).toThrow("outside");
    vi.unstubAllEnvs();
  });
});
