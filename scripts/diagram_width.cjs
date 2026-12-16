// Does each mermaid diagram in these cards fit a phone? Draws every ```mermaid block with the Atlas's own mermaid and
// layout (atlas/app/src/diagram-layout.json) in a headless browser and prints its width.
//
//     node scripts/diagram_width.cjs <card.md | dir> ...     # exit 1 if a diagram scrolls sideways, wraps a label badly or does not draw
//
// On a 390-px phone the Atlas gives a diagram 322 px, and a wide one may shrink to 70% (atlas/app/src/diagrams.ts), so a
// diagram fits at 460 px or less; a wider one scrolls sideways, and the ratio printed is how far. Anki shrinks a wide
// diagram to the card instead (trellis/build.py draws sequence diagrams with the same layout file), so there a wide
// one means small text. Fixes, in order: shorter labels and `<br/>` inside a long one; at most 4 nodes side by side;
// fewer participants in a sequence diagram (each takes about 110 px). Needs atlas/app's node_modules (`pnpm install`).
// Sequence diagrams are also checked for labels mermaid wraps badly (a line that starts with "、" or "，", one character
// alone on a line, an English word broken in two) and for a label drawn over a step number; a <br/> at a word
// boundary, or a shorter label, fixes them.
const { createRequire } = require("node:module");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const req = createRequire(path.join(ROOT, "atlas/app/package.json"));
const { chromium } = req("@playwright/test");
const MERMAID = req.resolve("mermaid/dist/mermaid.min.js");
// the Atlas's own text face (atlas/app/src/styles/base.css), so widths match what a phone shows
const PLEX = [400, 500, 600].map((w) => [w, req.resolve(`@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${w}-normal.woff2`)]);
const SANS = '"IBM Plex Sans", -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif'; // --sans in tokens.css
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
  const faces = PLEX.map(([w, f]) => `@font-face{font-family:"IBM Plex Sans";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(f).toString("base64")}) format("woff2")}`);
  // lang as on the Atlas page (App.tsx): the library measures text in the generic sans-serif, which a Chinese page
  // resolves to a Chinese face with wider Latin letters and taller lines
  await page.setContent(`<!doctype html><html lang="zh-CN"><head><style>${faces.join("")}</style></head><body></body></html>`);
  await page.evaluate(() => Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 13px "IBM Plex Sans"`))));
  await page.addScriptTag({ path: MERMAID });
  const sizes = await page.evaluate(async ({ srcs, layout, SANS }) => {
    // same settings as engine() in atlas/app/src/diagrams.ts, minus the theme colours (they do not change sizes)
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base",
      themeVariables: { fontSize: "13px", fontFamily: SANS }, flowchart: layout.flowchart, sequence: layout.sequence });
    // A sequence diagram's message label is wrapped by mermaid, one <text> per line, at about 6 CJK characters for a
    // message to the same participant: a line that starts with closing punctuation or ends as one lone character reads
    // badly, and a label must not sit on a step number (autonumber). Fix with <br/> at a word boundary.
    const labelFaults = (host) => {
      const faults = [];
      const texts = [...host.querySelectorAll("text.messageText")];
      for (let i = 1; i < texts.length; i++) {
        const [a, b] = [texts[i - 1], texts[i]];
        if (a.getAttribute("x") !== b.getAttribute("x")) continue;
        const line = (b.textContent || "").trim();
        if (/^[、，。：；！？）」』】]/.test(line)) faults.push(`a line starts with "${line}"`);
        if (/^[㐀-鿿]$/.test(line)) faults.push(`"${line}" alone on a line`);
        // the library breaks a word too long for the line with a hyphen of its own (an identifier, a header name)
        const prev = (a.textContent || "").trim();
        if (/[A-Za-z0-9]-$/.test(prev) && /^[A-Za-z0-9]/.test(line)) faults.push(`"${prev}" / "${line}": a word broken in two`);
      }
      const box = (e) => e.getBBox();
      for (const n of host.querySelectorAll("text.sequenceNumber")) {
        const cx = +n.getAttribute("x"), cy = +n.getAttribute("y") - 4; // the number's circle, radius about 12
        for (const t of texts) {
          const b = box(t);
          if (Math.min(b.x + b.width, cx + 12) - Math.max(b.x, cx - 12) >= 2 && Math.min(b.y + b.height, cy + 12) - Math.max(b.y, cy - 12) >= 2)
            faults.push(`"${t.textContent}" covers step ${n.textContent}`);
        }
      }
      return faults;
    };
    const out = [];
    for (let k = 0; k < srcs.length; k++) {
      try {
        const { svg } = await mermaid.render("d" + k, srcs[k]);
        const vb = /viewBox="([^"]*)"/.exec(svg)[1].split(/[\s,]+/).map(Number);
        const host = document.createElement("div");
        host.innerHTML = svg;
        document.body.appendChild(host);
        out.push({ w: Math.round(vb[2]), h: Math.round(vb[3]), faults: labelFaults(host) });
        host.remove();
      } catch (e) {
        out.push({ error: String((e && e.message) || e).split("\n")[0].slice(0, 120) });
      }
    }
    return out;
  }, { srcs: blocks.map((b) => b.src), layout, SANS });
  await browser.close();
  let bad = 0;
  blocks.forEach((b, i) => {
    const s = sizes[i];
    const where = `${b.file}${b.n ? ` #${b.n + 1}` : ""}`;
    if (s.error) { bad++; console.log(`${where}  does not draw: ${s.error}`); return; }
    const over = s.w > FIT;
    bad += over || s.faults.length > 0;
    const verdict = over ? `scrolls ${((s.w * 0.7) / COLUMN).toFixed(2)}x` : "fits";
    console.log(`${where}  ${s.w}x${s.h}  ${verdict}${s.faults.length ? `; label: ${s.faults.join("; ")}` : ""}`);
  });
  console.log(`${blocks.length} diagram(s), ${bad} too wide, badly wrapped or not drawn (fit: <= ${FIT} px wide)`);
  process.exit(bad ? 1 : 0);
})();
