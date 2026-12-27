// What the page "How it is made" shows about the code is read from the code: the import table, the excerpts and the sizes.
// An excerpt whose text has moved away stops the build, so the page cannot go on quoting something that is gone.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import type { Plugin, Rollup } from "vite";
import { CONTRACT, type Member, type Quote, type Sizes, type Structure } from "../src/lab/making/structure";

const PART = /^lab\/(maps|cards|companions|homes|looks)\/([^/]+)/;
/** Which block of the table a file (relative to src, no matter the extension) belongs to; null: not part of the picture. */
export function unitOf(rel: string): string | null {
  const part = PART.exec(rel);
  if (part) return `${part[1]}/${part[2]}`;
  const top = /^lab\/(kernel|ui|making|shell)\b/.exec(rel)?.[1];
  if (top) return top;
  if (/^lab\/(shelf|directions)\b/.test(rel)) return "shelf";
  return rel.startsWith("lab/") ? null : "app";
}

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const at = join(dir, f);
    return statSync(at).isDirectory() ? files(at) : /\.tsx?$/.test(f) && !/\.(test|d)\.tsx?$/.test(f) ? [at] : [];
  });

/** Relative imports of one file, `import()` and `import.meta.glob` included; stylesheets left out. */
export function importsOf(source: string, file: string, all: readonly string[]): string[] {
  const plain = [...source.matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)].map((m) => resolve(dirname(file), m[1]!));
  const globs = [...source.matchAll(/import\.meta\.glob(?:<[^>]*>)?\(\s*(\[[^\]]*\]|["'][^"']+["'])/g)].flatMap((m) =>
    [...m[1]!.matchAll(/["']([^"']+)["']/g)].flatMap((g) => {
      const like = new RegExp("^" + resolve(dirname(file), g[1]!).split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]+") + "$");
      return all.filter((f) => like.test(f));
    }),
  );
  return [...plain, ...globs].filter((f) => !f.endsWith(".css"));
}

const ORDER = ["app", "kernel", "ui", "maps/", "cards/", "companions/", "homes/", "looks/", "making", "shelf", "shell"];
const rank = (u: string) => ORDER.findIndex((o) => u === o || (o.endsWith("/") && u.startsWith(o)));

export function readUses(src: string): Pick<Structure, "units" | "uses"> {
  const all = files(join(src, "lab"));
  const uses: Structure["uses"] = {};
  for (const f of all) {
    const from = unitOf(relative(src, f));
    if (!from) continue;
    const row = (uses[from] ??= {});
    for (const i of importsOf(readFileSync(f, "utf8"), f, all)) {
      const to = unitOf(relative(src, i));
      if (to) row[to] = (row[to] ?? 0) + 1;
    }
  }
  const units = [...new Set([...Object.keys(uses), ...Object.values(uses).flatMap(Object.keys)])];
  return { units: units.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)), uses };
}

/** The lines between `export interface <name> {` and its closing brace. */
export function membersOf(source: string, name: string): Member[] {
  const body = new RegExp(`export interface ${name} \\{\\n([\\s\\S]*?)\\n\\}`).exec(source)?.[1];
  if (!body) throw new Error(`structure: no interface ${name}`);
  return body.split("\n").map((raw) => {
    const code = raw.trim();
    return { name: /^(\w+)\??:/.exec(code)?.[1] ?? "", code };
  });
}

/** From the line that holds `start` to the first line after it that holds `end` (or only that line). */
export function quote(root: string, file: string, start: string, end?: string): Quote {
  const lines = readFileSync(join(root, file), "utf8").split("\n");
  const from = lines.findIndex((l) => l.includes(start));
  const to = end === undefined ? from : lines.findIndex((l, i) => i > from && l.includes(end));
  if (from < 0 || to < 0) throw new Error(`structure: ${file} no longer holds "${from < 0 ? start : end}"`);
  const cut = lines.slice(from, to + 1);
  const indent = Math.min(...cut.filter((l) => l.trim()).map((l) => l.search(/\S/)));
  return { file, line: from + 1, code: cut.map((l) => l.slice(indent)).join("\n") };
}

export function readStructure(app: string): Structure {
  const root = resolve(app, "../..");
  const lab = "atlas/app/src/lab";
  const protocol = readFileSync(join(root, lab, "kernel/protocol.ts"), "utf8");
  const [map, mapHandle, card, cardHandle] = CONTRACT;
  const members = (n: string) => membersOf(protocol, n);
  const limit = /LIMIT = (\d+) \* 1024/.exec(readFileSync(join(app, "scripts/size.mjs"), "utf8"))?.[1];
  if (!limit) throw new Error("structure: scripts/size.mjs names no limit");
  return {
    ...readUses(join(app, "src")),
    contract: { [map]: members(map), [mapHandle]: members(mapHandle), [card]: members(card), [cardHandle]: members(cardHandle) },
    limit: Number(limit),
    quotes: {
      twice: quote(root, `${lab}/shell/shell.test.tsx`, 'it("two quick Escapes'),
      rule: quote(root, `${lab}/boundaries.test.ts`, 'it("parts depend on the kernel', "expect(bad)"),
      keys: quote(root, `${lab}/kernel/hooks.ts`, "useLayoutEffect(() => commands.add(make())"),
      width: quote(root, `${lab}/shell/Shell.css`, "#app {"),
      drawing: quote(root, "tests/test_atlas_contract.py", "assert 'fill=\"var(--chip"),
    },
  };
}

// ---- sizes: known only once the files are written, so they travel beside the page and are fetched by it

const gz = (dir: string, f: string) => gzipSync(readFileSync(join(dir, f))).length;

export function readSizes(dir: string, src: string, bundle: Rollup.OutputBundle): Sizes {
  const chunks = Object.values(bundle).filter((c): c is Rollup.OutputChunk => c.type === "chunk");
  const weigh = (c: Rollup.OutputChunk) => [c.fileName, ...(c.viteMetadata?.importedCss ?? [])].filter((f) => existsSync(join(dir, f))).reduce((n, f) => n + gz(dir, f), 0);
  const own: Sizes["own"] = {};
  for (const c of chunks) {
    const unit = c.facadeModuleId && unitOf(relative(src, c.facadeModuleId.split("?")[0]!));
    if (unit && (unit.includes("/") || unit === "making")) own[unit] = (own[unit] ?? 0) + weigh(c);
  }
  const start = new Set<string>();
  const walk = (name: string) => {
    if (start.has(name)) return;
    start.add(name);
    chunks.find((c) => c.fileName === name)?.imports.forEach(walk);
  };
  const entry = chunks.find((c) => c.isEntry && c.name === "lab");
  if (entry) walk(entry.fileName);
  return { own, start: chunks.filter((c) => start.has(c.fileName)).reduce((n, c) => n + weigh(c), 0) };
}

const ID = "virtual:lab-structure";
export function labStructure(app: string): Plugin {
  return {
    name: "lab-structure",
    resolveId: (id) => (id === ID ? "\0" + ID : null),
    load(id) {
      if (id !== "\0" + ID) return null;
      return `export default ${JSON.stringify(readStructure(app))}`;
    },
    writeBundle(options, bundle) {
      if (options.dir) writeFileSync(join(options.dir, "lab-sizes.json"), JSON.stringify(readSizes(options.dir, join(app, "src"), bundle)));
    },
  };
}
