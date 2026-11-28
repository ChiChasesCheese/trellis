// Fails when the initial route's JS (entry chunk plus everything it imports statically) exceeds 150 kB gzip.
// Lazy chunks (the map: markmap and d3) are reported, not counted.
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const LIMIT = 150 * 1024;
const dist = new URL("../dist/", import.meta.url).pathname;
const html = readFileSync(join(dist, "index.html"), "utf8");
const gz = (f) => gzipSync(readFileSync(join(dist, f))).length;
const assets = (re) => [...html.matchAll(re)].map((m) => m[1].replace(/^\.?\//, "").replace(/^[^"]*?(assets\/)/, "$1"));

const initial = new Set(assets(/<script[^>]+src="([^"]+\.js)"/g));
const seen = new Set();
const walk = (f) => {
  if (seen.has(f)) return;
  seen.add(f);
  const src = readFileSync(join(dist, f), "utf8");
  for (const m of src.matchAll(/\bfrom\s*["']\.\/([^"']+\.js)["']/g)) walk("assets/" + m[1]);
  for (const m of src.matchAll(/\bimport\s*["']\.\/([^"']+\.js)["']/g)) walk("assets/" + m[1]);
};
initial.forEach((f) => walk(f));

const all = readdirSync(join(dist, "assets")).filter((f) => f.endsWith(".js")).map((f) => "assets/" + f);
let total = 0;
for (const f of seen) total += gz(f);
console.log("initial route JS (gzip):");
for (const f of seen) console.log(`  ${f}  ${(gz(f) / 1024).toFixed(1)} kB`);
console.log(`  total ${(total / 1024).toFixed(1)} kB (limit ${LIMIT / 1024} kB)`);
const lazy = all.filter((f) => !seen.has(f)).map((f) => [f, gz(f)]).sort((x, y) => y[1] - x[1]);
const lazyTotal = lazy.reduce((a, [, n]) => a + n, 0);
console.log(`lazy chunks: ${lazy.length}, ${(lazyTotal / 1024).toFixed(0)} kB gzip in all (map, mermaid and its diagram types); largest:`);
for (const [f, n] of lazy.slice(0, 4)) console.log(`  ${f}  ${(n / 1024).toFixed(1)} kB`);
if (total > LIMIT) {
  console.error("initial route JS is over budget");
  process.exit(1);
}
