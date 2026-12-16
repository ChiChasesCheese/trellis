import type { Strings } from "./strings";
import { gloss } from "./gloss";
import { onProxy } from "./translate";
import layout from "./diagram-layout.json";

// Mermaid fences arrive as `<pre><code class="language-mermaid">` (see sanitize.ts). They become diagrams in the browser:
// the library is its own lazy chunk, loaded the first time a card that has such a block is shown, never before.

type Mermaid = typeof import("mermaid").default;

let lib: Promise<Mermaid> | null = null;
let configured = "";
let counter = 0;
const cache = new Map<string, string>();

const load = (): Promise<Mermaid> => (lib ??= import("mermaid").then((m) => m.default));

const hex = (c: string): string | null => {
  const s = c.trim();
  const m3 = /^#([0-9a-f]{3})$/i.exec(s);
  if (m3) return "#" + [...m3[1]!].map((x) => x + x).join("");
  return /^#[0-9a-f]{6}$/i.test(s) ? s : null;
};

/** The minifier writes translucent colours as #rrggbbaa; read those as rgba. */
const alphaHex = (c: string): string | null => {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c.trim());
  return m ? `rgba(${parseInt(m[1]!, 16)},${parseInt(m[2]!, 16)},${parseInt(m[3]!, 16)},${parseInt(m[4]!, 16) / 255})` : null;
};

/** `rgba(r,g,b,a)` laid over a hex background, as the hex a diagram library can do colour maths on. */
function over(raw: string, bg: string): string {
  const fg = alphaHex(raw) ?? raw;
  const h = hex(fg);
  if (h) return h;
  const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/.exec(fg);
  const b = hex(bg) ?? "#ffffff";
  if (!m) return b;
  const a = m[4] === undefined ? 1 : Number(m[4]);
  const ch = [m[1], m[2], m[3]].map((v, i) => Math.round(Number(v) * a + parseInt(b.slice(1 + 2 * i, 3 + 2 * i), 16) * (1 - a)));
  return "#" + ch.map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** The diagram colours, read from the page's own tokens so a diagram sits in the card like the strips do. */
export function themeVariables(): Record<string, string> {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string) => css.getPropertyValue(n).trim();
  const stock = hex(v("--stock")) ?? "#ffffff";
  const card = over(v("--card"), stock);
  const graphite = over(v("--graphite"), stock);
  const pencil = over(v("--pencil"), stock);
  const rule = over(v("--rule-strong"), card);
  const leaf1 = over(v("--leaf-1"), stock);
  const leaf3 = over(v("--leaf-3"), stock);
  return {
    background: stock,
    mainBkg: card,
    primaryColor: card,
    primaryTextColor: graphite,
    primaryBorderColor: rule,
    secondaryColor: leaf1,
    secondaryTextColor: graphite,
    secondaryBorderColor: leaf3,
    tertiaryColor: stock,
    tertiaryTextColor: graphite,
    tertiaryBorderColor: rule,
    lineColor: pencil,
    textColor: graphite,
    nodeTextColor: graphite,
    clusterBkg: stock,
    clusterBorder: rule,
    edgeLabelBackground: stock,
    noteBkgColor: leaf1,
    noteTextColor: graphite,
    noteBorderColor: leaf3,
    fontFamily: v("--sans") || "sans-serif",
    fontSize: "13px",
  };
}

async function engine(theme: string): Promise<Mermaid> {
  const m = await load();
  if (configured !== theme) {
    // the theme attribute is written by an effect that may not have run yet: read the tokens a frame later
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    m.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: themeVariables(),
      // spacing tighter than mermaid's defaults, for a phone column (flowchart node/rank spacing and padding 50/50/15;
      // sequence actorMargin 50, width 150, messageMargin 35, diagramMarginX 50): narrower actors, and a long message wraps
      // instead of pushing its two actors apart. The Anki build (trellis/build.py) draws sequence diagrams with the same
      // file, and scripts/diagram_width.cjs measures cards with it. boxMargin, the gap between a label and its arrow, is
      // above mermaid's 10: with less a two-line label sits on its step number (here at 6; Anki's mermaid, with 16-px
      // text, needs 22).
      flowchart: layout.flowchart,
      sequence: layout.sequence,
    });
    configured = theme;
  }
  return m;
}

/** Diagram output is drawn by the library from card text; links in it are never followed, and nothing can run. */
// Parsed as HTML, the way the library's output is meant to be inserted: its node labels are HTML inside <foreignObject>
// (`<br>` for a line break, `&nbsp;`), which an XML parse rejects, so every label with a line break used to fail.
function harden(svg: string): SVGElement | null {
  const doc = new DOMParser().parseFromString(svg, "text/html");
  const root = doc.body.querySelector("svg");
  if (!root) return null;
  root.querySelectorAll("script, iframe, object, embed, image, img, use").forEach((n) => n.remove());
  root.querySelectorAll("a").forEach((a) => a.replaceWith(...Array.from(a.childNodes)));
  // A wrapped sequence label is broken inside a "word" with a hyphen; Chinese has no words, so a hyphen right after a
  // Chinese character or mark is the library's, never the card's (each wrapped line is its own <text>)
  root.querySelectorAll("text, tspan").forEach((t) => {
    const s = t.textContent ?? "";
    if (!t.children.length && /[\u3000-\u9fff\uff00-\uffef]-$/.test(s)) t.textContent = s.slice(0, -1);
  });
  for (const el of [root, ...Array.from(root.querySelectorAll("*"))])
    for (const name of el.getAttributeNames()) if (/^on/i.test(name) || /(^|:)href$/i.test(name)) el.removeAttribute(name);
  return document.importNode(root, true) as unknown as SVGElement;
}

function figure(svg: SVGElement, src: string): HTMLElement {
  const w = Number(svg.getAttribute("viewBox")?.split(/[\s,]+/)[2]) || 0;
  svg.removeAttribute("style");
  svg.removeAttribute("height");
  // Drawn at its own size, never enlarged (a small flowchart blown up to the column width turns into a page of boxes);
  // a wide one may shrink to 70% to fit, and below that the figure scrolls sideways.
  if (w) {
    svg.setAttribute("width", String(Math.round(w)));
    svg.style.maxWidth = "100%";
    svg.style.minWidth = `${Math.round(w * 0.7)}px`;
  } else svg.setAttribute("width", "100%");
  const fig = document.createElement("figure");
  fig.className = "diagram";
  fig.dataset.src = src;
  fig.appendChild(svg);
  return fig;
}

export const hasDiagram = (root: ParentNode): boolean => !!root.querySelector("code.language-mermaid, figure.diagram[data-src]");

/** Replaces every mermaid code block in `root` by its diagram. Safe to call again after a theme change: diagrams are
 * redrawn from the source kept on the figure. A block that does not parse stays as code, with a one-line note.
 * `key` names the card and face, so a drawn diagram is kept per (card, theme). */
export async function renderDiagrams(root: HTMLElement, key: string, theme: string, t: Strings): Promise<void> {
  if (!hasDiagram(root)) return; // no mermaid in this card: the library is never fetched
  const blocks = Array.from(root.querySelectorAll<HTMLElement>("code.language-mermaid, figure.diagram[data-src]"));
  let i = 0;
  for (const block of blocks) {
    const n = i++;
    const isFig = block.tagName === "FIGURE";
    const src = isFig ? block.dataset.src! : (block.textContent ?? "");
    const at = isFig ? block : (block.closest("pre") ?? block);
    const ck = `${key}|${theme}|${n}`;
    let svg = cache.get(ck);
    try {
      if (!svg) {
        const m = await engine(theme);
        svg = (await m.render(`mmd-${++counter}`, src)).svg;
        cache.set(ck, svg);
      }
      const el = harden(svg);
      if (!el) throw new Error("bad svg");
      const fig = figure(el, src);
      at.replaceWith(fig);
      if (onProxy(location.hostname)) void translateFigure(fig, src, theme);
    } catch {
      document.getElementById(`dmmd-mmd-${counter}`)?.remove(); // the library leaves its scratch node behind on a parse error
      if (isFig) continue;
      if (at.nextElementSibling?.classList.contains("diagram-note")) continue;
      const note = document.createElement("p");
      note.className = "diagram-note";
      note.textContent = t.diagramFailed;
      at.after(note);
    }
  }
}

// ---- On Google's translation proxy: the proxy skips SVG, so a diagram's words are translated through a mirror (the
// same idea as the map's, MindMap.tsx) and the diagram is drawn again from its source with those words in place.

/** Runs of text that start and end in Chinese: a diagram's words, never its syntax (`subgraph`, `-->`, ids). */
const RUN = /[\u3400-\u9fff](?:[\u3400-\u9fff\u3000-\u303f\uff01-\uff5eA-Za-z0-9 /·+&'.%-]*[\u3400-\u9fff\uff09\u3001\u3002])?/g;

export const cjkRuns = (src: string): string[] => [...new Set(src.match(RUN) ?? [])];

/** `src` with each run replaced by its translation, cleaned of what mermaid would read as syntax. */
export function translateSource(src: string, tr: Map<string, string>): string {
  return src.replace(RUN, (run) => {
    const en = tr.get(run);
    return en ? en.replace(/["[\]{}()|<>;:#`]/g, " ").replace(/\s+/g, " ").trim() || run : run;
  });
}

const words = new Map<string, string>(); // run -> translation, kept for the page's life (theme switches, revisits)
const CJK = /[\u3400-\u9fff]/;

/** Hand the runs to the proxy on one on-screen pixel and collect what it makes of them (at most `ms`). */
function viaProxy(runs: string[], ms = 8000): Promise<void> {
  const todo = runs.filter((r) => !words.has(r));
  if (!todo.length) return Promise.resolve();
  const box = document.createElement("div");
  box.className = "i18n-mirror";
  box.setAttribute("aria-hidden", "true");
  for (const r of todo) {
    const s = document.createElement("span");
    s.dataset.src = r;
    s.textContent = gloss(r);
    box.appendChild(s);
  }
  document.body.appendChild(box);
  return new Promise((done) => {
    const finish = () => {
      seen.disconnect();
      clearTimeout(stop);
      box.querySelectorAll<HTMLElement>("[data-src]").forEach((s) => {
        const txt = (s.textContent ?? "").trim();
        if (txt && !CJK.test(txt)) words.set(s.dataset.src!, txt);
      });
      box.remove();
      done();
    };
    const check = () => {
      if ([...box.querySelectorAll<HTMLElement>("[data-src]")].every((s) => !CJK.test(s.textContent ?? ""))) finish();
    };
    const seen = new MutationObserver(check);
    seen.observe(box, { subtree: true, childList: true, characterData: true });
    const stop = window.setTimeout(finish, ms);
  });
}

async function translateFigure(fig: HTMLElement, src: string, theme: string): Promise<void> {
  const runs = cjkRuns(src);
  if (!runs.length) return;
  await viaProxy(runs);
  const en = translateSource(src, words);
  if (en === src || !fig.isConnected) return;
  try {
    const m = await engine(theme);
    const el = harden((await m.render(`mmd-${++counter}`, en)).svg);
    if (el && fig.isConnected) fig.querySelector("svg")?.replaceWith(figure(el, src).querySelector("svg")!);
  } catch {
    document.getElementById(`dmmd-mmd-${counter}`)?.remove(); // a translation mermaid cannot parse: keep the drawn one
  }
}

/** For tests. */
export function resetDiagrams(): void {
  words.clear();
  lib = null;
  configured = "";
  cache.clear();
}
