import type { Strings } from "./strings";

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
      flowchart: { htmlLabels: false, nodeSpacing: 32, rankSpacing: 34, padding: 10 }, // tighter than the defaults (50, 50, 15): a phone column is narrow and tall diagrams are common
      sequence: {},
    });
    configured = theme;
  }
  return m;
}

/** Diagram output is drawn by the library from card text; links in it are never followed, and nothing can run. */
function harden(svg: string): SVGElement | null {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) return null;
  root.querySelectorAll("script, iframe, object, embed, image, use").forEach((n) => n.remove());
  root.querySelectorAll("a").forEach((a) => a.replaceWith(...Array.from(a.childNodes)));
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
      at.replaceWith(figure(el, src));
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

/** For tests. */
export function resetDiagrams(): void {
  lib = null;
  configured = "";
  cache.clear();
}
