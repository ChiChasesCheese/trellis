import { useEffect, useRef, useState } from "preact/hooks";
import type { CardLevel, Tree, TNode } from "../tree";
import { hasCardRows } from "../tree";
import { cardLabel, rowLabel, sharedLead } from "../cards";
import { reachLevel, stripHtml } from "../strip";
import { shortTitle } from "../catalogue";
import { useT, type Strings } from "../strings";
import "./MindMap.css";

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
  hits: Set<string>;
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

type DataProps = Pick<MapProps, "title" | "studied" | "cards" | "tree" | "open" | "hits" | "selected" | "selectedCard" | "cl">;

/** Below this the labels cannot be read: the map is not shrunk further, it centres on what the reader opened. */
const MIN_SCALE = 0.8;
type Found = Parameters<Markmap["centerNode"]>[0];

function findNode(n: Found | undefined, want: { nid?: string; cid?: string }): Found | undefined {
  if (!n) return undefined;
  const pl = (n as { payload?: { nid?: string; cid?: string } }).payload;
  if ((want.cid && pl?.cid === want.cid) || (!want.cid && want.nid && pl?.nid === want.nid)) return n;
  for (const c of (n as { children?: Found[] }).children ?? []) {
    const hit = findNode(c, want);
    if (hit) return hit;
  }
  return undefined;
}

/** Fit the whole map; when that would make it unreadable and something is selected, show that at a readable size. */
async function frame(m: Markmap, el: SVGSVGElement, want: { nid?: string; cid?: string }): Promise<void> {
  await m.fit();
  const k = Number(/scale\(([\d.]+)/.exec(el.querySelector(":scope > g")?.getAttribute("transform") ?? "")?.[1] ?? 1);
  if (k >= MIN_SCALE || (!want.nid && !want.cid)) return;
  // the card itself when it is drawn, else the leaf that holds it (a card in a folded or not yet loaded leaf)
  const data = m.state.data as Found | undefined;
  const node = (want.cid && findNode(data, { cid: want.cid })) || (want.nid && findNode(data, { nid: want.nid }));
  if (!node) return;
  // set the scale at once (two transitions on the same element would cut each other short), then glide to the node
  m.svg.call(m.zoom.scaleTo, 1);
  // right of centre, so the branch it hangs from stays in view on the left
  await m.centerNode(node, { left: Math.round(el.clientWidth * 0.4), right: 24 });
}

export function toMapData(p: DataProps, t: Strings): MNode {
  const cardKids = (n: TNode): MNode[] => {
    if (!hasCardRows(n, p.cl)) return [];
    const own = p.cl.index.byNode.get(n.id);
    if (own?.length) {
      const lead = sharedLead(own.map(cardLabel));
      return own.map((c) => ({
        content: `<span class="nc${p.hits.has(c.id) ? " hit" : ""}${c.id === p.selectedCard ? " sel" : ""}" data-card="${esc(c.id)}" title="${esc(cardLabel(c))}">${esc(rowLabel(cardLabel(c), lead))}</span>`,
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
        `<span class="nn${p.hits.has(n.id) ? " hit" : ""}${n.id === p.selected && !p.selectedCard ? " sel" : ""}${n.flags.includes("weak") ? " weak" : ""}" data-id="${esc(n.id)}">` +
        `<span class="t">${esc(n.title)}</span>${stripHtml(n.studied, n.cards, 12, t)}<span class="c">${n.studied ?? 0}/${n.cards}</span></span>`,
      payload: { lvl: reachLevel(n.studied, n.cards), fold: children.length && !p.open.has(n.id) ? 1 : 0, nid: n.id },
      children,
    };
  };
  return {
    content: `<span class="nn"><span class="t"><b>${esc(shortTitle(p.title))}</b></span></span>`,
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
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!svg.current) return;
    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const opts = {
      color: (n: { payload?: { lvl?: number } }) => {
        const l = n.payload?.lvl ?? 0;
        return l <= 0 ? css("--tick-empty") : css(`--leaf-${l}`);
      },
      duration: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 200,
      maxWidth: 360,
      paddingX: 10,
      spacingVertical: 8,
      initialExpandLevel: -1,
      toggleRecursively: false,
    };
    try {
      const data = toMapData(p, t) as never;
      const key = `${p.title}|${p.fitKey}`;
      if (!mm.current) {
        // created empty and drawn here: Markmap.create(svg, opts, data) fits on its own after the first draw, which
        // would land after (and undo) the framing of a linked node below
        const m = Markmap.create(svg.current, opts as never);
        const el = svg.current;
        const want = { nid: p.selected ?? undefined, cid: p.selectedCard ?? undefined };
        void m
          .setData(data)
          .then(() => (alive.current && el.isConnected ? (want.nid || want.cid ? frame(m, el, want) : m.fit()) : undefined))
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
        const afterFold = folded.current;
        folded.current = false;
        // markmap measures the svg to fit it: never once the view is gone (a switch to the directory)
        const live = () => alive.current && !!svg.current?.isConnected;
        void m
          .setData(data)
          .then(async () => {
            if (refit) return live() ? frame(m, svg.current!, { nid: p.selected ?? undefined, cid: p.selectedCard ?? undefined }) : undefined;
            // a fold the user made may grow the map past the edge: refit only then, never on a plain selection
            if (afterFold) {
              await new Promise((r) => setTimeout(r, 260));
              if (live() && clipped(svg.current)) await m.fit();
            }
          })
          .catch(() => undefined);
      }
    } catch {
      setFailed(true);
    }
    // t is stable per language; p's parts are listed one by one so a re-render with the same data draws nothing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.tree, p.open, p.hits, p.selected, p.selectedCard, p.theme, p.title, p.fitKey, p.cl, t]);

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
    if (card) return p.onSelectCard(card.getAttribute("data-card")!);
    const retry = el.closest?.(".nc[data-retry]");
    if (retry) return p.onRetryCards(retry.getAttribute("data-retry")!);
    const node = el.closest?.(".nn[data-id]");
    if (node) p.onSelect(node.getAttribute("data-id")!);
  };
  return (
    <div class="mm">
      <svg ref={svg} role="img" aria-label={t.mapAria} onClick={click} />
      {failed && <div class="mm-note">{t.mapDrawFailed}</div>}
    </div>
  );
}
