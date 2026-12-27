// A look replaces tokens, and the plain look (bench) sets none: whatever a part reads must be defined for every look, by the
// part itself, or carry a fallback. `font: … var(--read-face)` without one loses the whole declaration.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect, it } from "vitest";

const SRC = resolve(process.cwd(), "src");
const read = (f: string) => readFileSync(f, "utf8");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : /\.(css|tsx)$/.test(f) && !/\.test\./.test(f) ? [join(dir, f)] : []));
const defined = (css: string) => new Set([...css.matchAll(/["']?(--[a-z0-9-]+)["']?\s*:/g)].map((m) => m[1]!));

it("no part reads a token some look does not define", () => {
  const everywhere = defined(read(join(SRC, "styles/tokens.css")) + read(join(SRC, "lab/shell/Shell.css")));
  const bad = ["cards", "homes", "companions", "looks"].flatMap((slot) =>
    files(join(SRC, "lab", slot)).flatMap((f) => {
      const own = defined(files(dirname(f)).map(read).join("\n"));
      return [...read(f).matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]!).filter((t) => !everywhere.has(t) && !own.has(t)).map((t) => `${f.slice(SRC.length + 1)}: ${t}`);
    }),
  );
  expect([...new Set(bad)]).toEqual([]);
});
