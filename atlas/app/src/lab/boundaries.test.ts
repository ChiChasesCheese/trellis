// The line that keeps the parts interchangeable: a part may use the kernel, the shared UI, its own files, a few pure helpers
// of the live app and npm packages. It may never import another part, the shell or the shelf.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SLOTS } from "./kernel/recipe";
import { shelf } from "./shelf";

const LAB = resolve(process.cwd(), "src/lab");
const SRC = resolve(process.cwd(), "src");
const PARTS = ["maps", "cards", "companions", "homes", "looks", "making"];
/** pure, stable modules of the live app that parts may read */
const SHARED = ["contract", "tree", "strip", "heat", "cards", "sanitize", "context", "framing", "mapnav", "results", "strings", "diagrams"];

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : /\.tsx?$/.test(f) ? [join(dir, f)] : []));
const importsOf = (file: string) => [...readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)].map((m) => relative(SRC, resolve(dirname(file), m[1]!)));
// the page about the making is one unit, however many folders it has
const partOf = (rel: string) => rel.startsWith("lab/making/") ? "lab/making" : rel.split("/").slice(0, 3).join("/").replace(/\.(tsx?|css)$/, "");

describe("lab boundaries", () => {
  const all = files(LAB).filter((f) => !/\.test\.tsx?$/.test(f));
  it("parts depend on the kernel and shared UI only", () => {
    const bad = all.flatMap((f) => {
      const rel = relative(SRC, f);
      if (!PARTS.includes(rel.split("/")[1]!)) return [];
      return importsOf(f)
        .filter((i) => !(i.startsWith("lab/kernel") || i.startsWith("lab/ui") || partOf(i) === partOf(rel) || SHARED.includes(i)))
        .map((i) => `${rel} -> ${i}`);
    });
    expect(bad).toEqual([]);
  });
  it("every direction names parts that exist", () => {
    for (const d of shelf.directions) {
      for (const s of SLOTS) expect(shelf.parts[s].map((p) => p.id), `${d.id}.${s}`).toContain(d.recipe[s]);
      expect(shelf.looks.map((l) => l.id), `${d.id}.look`).toContain(d.recipe.look);
    }
  });
  it("the kernel knows no part and no shell", () => {
    const bad = all.filter((f) => f.includes("/kernel/")).flatMap((f) => importsOf(f).filter((i) => i.startsWith("lab/") && !i.startsWith("lab/kernel")).map((i) => `${relative(SRC, f)} -> ${i}`));
    expect(bad).toEqual([]);
  });
});
