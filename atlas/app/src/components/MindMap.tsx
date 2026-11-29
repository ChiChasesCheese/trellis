import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { CardLevel, Tree, TNode } from "../tree";
import { cardSeen, hasCardRows } from "../tree";
import { cardLabel, rowLabel, sharedLead } from "../cards";
import { reachLevel, stripHtml, tickHtml } from "../strip";
import { shortTitle } from "../catalogue";
import { useT, type Strings } from "../strings";
import { drawDuration, fitWhole, frameFor, locate, needsFrame, type MData } from "../framing";
import "./MindMap.css";
import { onProxy } from "../translate";

// markmap and its d3 are a separate chunk: this module is itself imported lazily, only for the map view.
import { Markmap } from "markmap-view";

interface MNode {
  content: string;
  payload: { lvl: number; fold: number; nid?: string; cid?: string };
  children: MNode[];
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export interface MapProps {
  title: string;
  studied: number | null;
  cards: number;
  tree: Tree;
  open: Set<string>;
  selected: string | null;
  selectedCard: string | null;
  /** the map refits when this or the domain changes (fold depth, a deep link finding its card), never on a selection */
  fitKey: string;
  theme: string;
  cl: CardLevel;
  onSelect: (id: string) => void;
  onSelectCard: (id: string) => void;
  onToggle: (id: string) => void;
  onRetryCards: (nodeId: string) => void;
}

type DataProps = Pick<MapProps, "title" | "studied" | "cards" | "tree" | "open" | "selected" | "selectedCard" | "cl">;

/** Show the selection: the whole map when that reads at once, else the node with its parent and siblings (a card: its leaf
 * and its sibling cards), at a scale between 0.8 and 1 (`framing.ts`). Nothing selected: fit the whole map.
 * The scale is set first and the point centred second, both at once: a transition on the same element would be cut
 * short by the next one. */
/** The whole map in view: at its own size when it reads, else at the view's least scale, panned from the root (a phone never
 * draws a label below 11 px). Set directly, not through markmap's `fit`, which would shrink without that floor. */
function fitAll(m: Markmap, el: SVGSVGElement): void {
  const r = m.state.rect;
  const f = fitWhole({ x: r.x1, y: r.y1, width: r.x2 - r.x1, height: r.y2 - r.y1 }, { width: el.clientWidth, height: el.clientHeight });
  m.svg.call(m.zoom.scaleTo, f.k);
  m.svg.call(m.zoom.translateTo, f.cx, f.cy);
}

async function frame(m: Markmap, el: SVGSVGElement, want: { nid?: string; cid?: string }): Promise<void> {
  const root = m.state.data as MData | undefined;
  // the card itself when it is drawn, else the leaf that holds it (a card in a folded or not yet loaded leaf)
  const g = root && ((want.cid && locate(root, { cid: want.cid })) || (want.nid && locate(root, { nid: want.nid })));
  if (!g) {
    fitAll(m, el);
    return;
  }
  const r = m.state.rect;
  const f = frameFor({ whole: { x: r.x1, y: r.y1, width: r.x2 - r.x1, height: r.y2 - r.y1 }, ...g }, { width: el.clientWidth, height: el.clientHeight });
  m.svg.call(m.zoom.scaleTo, f.k);
  m.svg.call(m.zoom.translateTo, f.cx, f.cy);
}

/** `tr` swaps a label's text for its translation; `seen` collects every label the map shows (see Mirror below). */
export interface LabelOpts {
  tr?: (s: string) => string;
  seen?: Set<string>;
}

export function toMapData(p: DataProps, t: Strings, o: LabelOpts = {}): MNode {
  const say = (s: string) => {
    o.seen?.add(s);
    return o.tr ? o.tr(s) : s;
  };
  const cardKids = (n: TNode): MNode[] => {
    if (!hasCardRows(n, p.cl)) return [];
    const own = p.cl.index.byNode.get(n.id);
    if (own?.length) {
      const lead = sharedLead(own.map(cardLabel));
      return own.map((c) => ({
        content: `<span class="nc${c.id === p.selectedCard ? " sel" : ""}" data-card="${esc(c.id)}" title="${esc(say(cardLabel(c)))}">${tickHtml(cardSeen(n, c.id), t)}${esc(say(rowLabel(cardLabel(c), lead)))}</span>`,
        payload: { lvl: -2, fold: 0, cid: c.id },
        children: [],
      }));
    }
    // an unopened leaf still gets one stand-in child so the map draws its fold circle
    return p.cl.state(n.id) === "error"
      ? [{ content: `<span class="nc nc--fail" data-retry="${esc(n.id)}">${esc(t.cardsFail)} · ${esc(t.retry)}</span>`, payload: { lvl: -2, fold: 0 }, children: [] }]
      : [{ content: `<span class="nc nc--wait">${esc(t.cardsWait)}</span>`, payload: { lvl: -2, fold: 0 }, children: [] }];
  };
  const conv = (n: TNode): MNode => {
    const children = [...cardKids(n), ...n.kids.map(conv)];
    return {
      content:
        `<span class="nn${n.id === p.selected && !p.selectedCard ? " sel" : ""}${n.flags.includes("weak") ? " weak" : ""}" data-id="${esc(n.id)}">` +
        `<span class="t">${esc(say(n.title))}</span>${stripHtml(n.studied, n.cards, 12, t)}<span class="c">${n.studied ?? 0}/${n.cards}</span></span>`,
      payload: { lvl: reachLevel(n.studied, n.cards), fold: children.length && !p.open.has(n.id) ? 1 : 0, nid: n.id },
      children,
    };
  };
  return {
    content: `<span class="nn"><span class="t"><b>${esc(say(shortTitle(p.title)))}</b></span></span>`,
    payload: { lvl: reachLevel(p.studied, p.cards), fold: 0 },
    children: p.tree.roots.map(conv),
  };
}

function clipped(svg: SVGSVGElement | null): boolean {
  const g = svg?.querySelector("g");
  if (!svg || !g) return false;
  const a = svg.getBoundingClientRect();
  const b = g.getBoundingClientRect();
  return b.left < a.left - 1 || b.right > a.right + 1 || b.top < a.top - 1 || b.bottom > a.bottom + 1;
}

export default function MindMap(p: MapProps) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const mm = useRef<InstanceType<typeof Markmap> | null>(null);
  const fitKey = useRef("");
  const folded = useRef(false);
  const alive = useRef(true);
  const latest = useRef(p);
  latest.current = p;
  // the selection the map last drew, and the node the reader last clicked on the map: a selection that was not made by
  // that click (a link, a search result, a card's way back, previous / next) is brought into view; a click is not
  const drawn = useRef({ node: "", card: false });
  const clicked = useRef<{ id: string; at: number } | null>(null);
  const [failed, setFailed] = useState(false);
  // On Google's translation proxy the map's labels (HTML in SVG, which the proxy skips) are translated through a mirror:
  // the same strings as plain HTML, stacked on one pixel inside the viewport (the proxy translates only what is on
  // screen); when the proxy has translated them, the map is redrawn with its words.
  const proxy = useMemo(() => onProxy(location.hostname), []);
  const [tr, setTr] = useState<Map<string, string>>(() => new Map());
  // merge what the proxy has translated so far; redraw only when a translation is new or changed
  const merge = useMemo(
    () => (m: Map<string, string>) =>
      setTr((prev) => {
        let changed = false;
        for (const [k, v] of m) if (prev.get(k) !== v) changed = true;
        return changed ? new Map([...prev, ...m]) : prev;
      }),
    [],
  );
  const labels = useMemo(() => {
    if (!proxy) return [] as string[];
    const seen = new Set<string>();
    toMapData(p, t, { seen });
    return [...seen];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proxy, p.tree, p.open, p.selected, p.selectedCard, p.title, p.cl, t]);

  useEffect(() => {
    if (!svg.current) return;
    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const opts = {
      color: (n: { payload?: { lvl?: number } }) => {
        const l = n.payload?.lvl ?? 0;
        // a line must keep 3:1 on the stock: leaf-3 does in dark but not in light (2.6:1), so light starts at leaf-4;
        // an unstudied line has its own token
        return l <= 0 ? css("--map-line") : css(`--leaf-${Math.max(p.theme === "dark" ? 3 : 4, l)}`);
      },
      duration: drawDuration(false, !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
      maxWidth: 360,
      paddingX: 10,
      spacingVertical: 8,
      initialExpandLevel: -1,
      maxInitialScale: 1,
      toggleRecursively: false,
    };
    try {
      const data = toMapData(p, t, tr.size ? { tr: (s) => tr.get(s) ?? s } : {}) as never;
      const key = `${p.title}|${p.fitKey}`;
      if (!mm.current) {
        // created empty and drawn here: Markmap.create(svg, opts, data) fits on its own after the first draw, which
        // would land after (and undo) the framing of a linked node below
        const m = Markmap.create(svg.current, { ...opts, duration: drawDuration(true, false) } as never);
        const el = svg.current;
        // d3-zoom would read the svg's width and height attributes (there are none: the CSS sizes it)
        m.zoom.extent(() => [[0, 0], [el.clientWidth, el.clientHeight]]);
        drawn.current = { node: p.selected ?? "", card: !!p.selectedCard };
        const want = { nid: p.selected ?? undefined, cid: p.selectedCard ?? undefined };
        void m
          .setData(data)
          .then(() => (alive.current && el.isConnected ? (want.nid || want.cid ? frame(m, el, want) : fitAll(m, el)) : undefined))
          .then(() => alive.current && m.setOptions(opts as never))
          .catch(() => undefined);
        // markmap folds a node itself when its circle is clicked; the page hears of it, so a redraw keeps the fold
        const fold = m.toggleNode.bind(m);
        m.toggleNode = async (node) => {
          await fold(node, false);
          folded.current = true;
          const id = (node as { payload?: { nid?: string } }).payload?.nid;
          if (id) latest.current.onToggle(id);
        };
        mm.current = m;
        fitKey.current = key;
      } else {
        const m = mm.current;
        m.setOptions(opts as never);
        const refit = fitKey.current !== key;
        fitKey.current = key;
        // previous / next inside one node is the same framing (the leaf and its cards are in view): only another node,
        // or a card chosen where only the node was, brings the selection into view
        const now = { node: p.selected ?? "", card: !!p.selectedCard };
        const changed = needsFrame(drawn.current, now);
        const here = p.selectedCard ?? p.selected ?? "";
        drawn.current = now;
        const own = !!clicked.current && clicked.current.id === here && Date.now() - clicked.current.at < 2000;
        if (changed) clicked.current = null;
        const show = refit || (changed && !!now.node && !own);
        const afterFold = folded.current;
        folded.current = false;
        // markmap measures the svg to fit it: never once the view is gone (a switch to the directory)
        const live = () => alive.current && !!svg.current?.isConnected;
        void m
          .setData(data)
          .then(async () => {
            if (show) return live() ? frame(m, svg.current!, { nid: p.selected ?? undefined, cid: p.selectedCard ?? undefined }) : undefined;
            // a fold the user made may grow the map past the edge: refit only then, never on a plain selection
            if (afterFold) {
              await new Promise((r) => setTimeout(r, 260));
              if (live() && clipped(svg.current)) fitAll(m, svg.current!);
            }
          })
          .catch(() => undefined);
      }
    } catch {
      setFailed(true);
    }
    // t is stable per language; p's parts are listed one by one so a re-render with the same data draws nothing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.tree, p.open, p.selected, p.selectedCard, p.theme, p.title, p.fitKey, p.cl, t, tr]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      mm.current?.destroy();
    };
  }, []);

  const click = (e: MouseEvent) => {
    const el = e.target as Element;
    const card = el.closest?.(".nc[data-card]");
    if (card) {
      const cid = card.getAttribute("data-card")!;
      clicked.current = { id: cid, at: Date.now() };
      return p.onSelectCard(cid);
    }
    const retry = el.closest?.(".nc[data-retry]");
    if (retry) return p.onRetryCards(retry.getAttribute("data-retry")!);
    const node = el.closest?.(".nn[data-id]");
    if (node) {
      const nid = node.getAttribute("data-id")!;
      clicked.current = { id: nid, at: Date.now() };
      p.onSelect(nid);
    }
  };
  return (
    <div class="mm">
      <svg ref={svg} role="img" aria-label={t.mapAria} onClick={click} />
      {failed && <div class="mm-note">{t.mapDrawFailed}</div>}
      {proxy && <Mirror labels={labels} onTranslated={merge} />}
    </div>
  );
}

const CJK = /[\u3400-\u9fff]/;

/** The labels as plain HTML for a translation proxy to translate in place; reports source -> translation as they come. */
function Mirror({ labels, onTranslated }: { labels: string[]; onTranslated: (m: Map<string, string>) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let timer = 0;
    const read = () => {
      const m = new Map<string, string>();
      el.querySelectorAll<HTMLElement>("[data-src]").forEach((s) => {
        const src = s.dataset.src!;
        const txt = (s.textContent ?? "").trim();
        if (txt && txt !== src && !CJK.test(txt)) m.set(src, txt);
      });
      if (m.size) onTranslated(m);
    };
    const seen = new MutationObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(read, 300); // the proxy translates in batches: redraw once a batch has landed
    });
    seen.observe(el, { subtree: true, childList: true, characterData: true });
    read();
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  }, [labels, onTranslated]);
  return (
    <div class="mm-i18n" aria-hidden="true" ref={box}>
      {labels.map((s) => (
        <span key={s} data-src={s}>
          {s}
        </span>
      ))}
    </div>
  );
}
