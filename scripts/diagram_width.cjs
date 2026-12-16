// Does each mermaid diagram in these cards fit a phone? Draws every ```mermaid block with the Atlas's own mermaid and
// layout (atlas/app/src/diagram-layout.json) in a headless browser and prints its width.
//
//     node scripts/diagram_width.cjs <card.md | dir> ...     # exit 1 if a diagram scrolls sideways or does not draw
//
// On a 390-px phone the Atlas gives a diagram 322 px, and a wide one may shrink to 70% (atlas/app/src/diagrams.ts), so a
// diagram fits at 460 px or less; a wider one scrolls sideways, and the ratio printed is how far. Anki on a phone has
// about the same column. Fixes, in order: shorter labels and `<br/>` inside a long one; at most 4 nodes side by side;
// fewer participants in a sequence diagram (each takes about 110 px). Needs atlas/app's node_modules (`pnpm install`).
// The browser has no IBM Plex Sans, so widths can be a few percent off the Atlas's.
const { createRequire } = require("node:module");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const req = createRequire(path.join(ROOT, "atlas/app/package.json"));
const { chromium } = req("@playwright/test");
const MERMAID = req.resolve("mermaid/dist/mermaid.min.js");
const layout = JSON.parse(fs.readFileSync(path.join(ROOT, "atlas/app/src/diagram-layout.json"), "utf8"));
const COLUMN = 322;
const FIT = Math.floor(COLUMN / 0.7);

function files(args) {
  const out = [];
  for (const a of args) {
    if (a.startsWith("@")) { out.push(...files(fs.readFileSync(a.slice(1), "utf8").split(/\s+/).filter(Boolean))); continue; }
    if (!fs.existsSync(a)) continue;
    if (fs.statSync(a).isDirectory()) out.push(...files(fs.readdirSync(a).map((n) => path.join(a, n))));
    else if (a.endsWith(".md")) out.push(a);
  }
  return out;
}

(async () => {
  const args = process.argv.slice(2);
  if (!args.length) { console.log(fs.readFileSync(__filename, "utf8").split("\nconst ")[0]); process.exit(2); }
  const blocks = [];
  for (const f of files(args)) {
    let n = 0;
    for (const m of fs.readFileSync(f, "utf8").matchAll(/```mermaid\n([\s\S]*?)```/g))
      blocks.push({ file: path.relative(ROOT, path.resolve(f)), n: n++, src: m[1] });
  }
  if (!blocks.length) { console.log("no mermaid blocks"); return; }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<!doctype html><html><body></body></html>");
  await page.addScriptTag({ path: MERMAID });
  const sizes = await page.evaluate(async ({ srcs, layout }) => {
    // same settings as engine() in atlas/app/src/diagrams.ts, minus the theme colours (they do not change sizes)
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base",
      themeVariables: { fontSize: "13px", fontFamily: "sans-serif" }, flowchart: layout.flowchart, sequence: layout.sequence });
    const out = [];
    for (let k = 0; k < srcs.length; k++) {
      try {
        const { svg } = await mermaid.render("d" + k, srcs[k]);
        const vb = /viewBox="([^"]*)"/.exec(svg)[1].split(/[\s,]+/).map(Number);
        out.push({ w: Math.round(vb[2]), h: Math.round(vb[3]) });
      } catch (e) {
        out.push({ error: String((e && e.message) || e).split("\n")[0].slice(0, 120) });
      }
    }
    return out;
  }, { srcs: blocks.map((b) => b.src), layout });
  await browser.close();
  let bad = 0;
  blocks.forEach((b, i) => {
    const s = sizes[i];
    const where = `${b.file}${b.n ? ` #${b.n + 1}` : ""}`;
    if (s.error) { bad++; console.log(`${where}  does not draw: ${s.error}`); return; }
    const over = s.w > FIT;
    bad += over;
    console.log(`${where}  ${s.w}x${s.h}  ${over ? `scrolls ${((s.w * 0.7) / COLUMN).toFixed(2)}x` : "fits"}`);
  });
  console.log(`${blocks.length} diagram(s), ${bad} too wide for a phone or not drawn (fit: <= ${FIT} px wide)`);
  process.exit(bad ? 1 : 0);
})();
