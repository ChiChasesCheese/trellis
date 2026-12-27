import { useContentLang } from "../context";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { CardLevel, Tree, TNode } from "../tree";
import { cardSeen, hasCardRows } from "../tree";
import { cardLabel, rowLabel, sharedLead } from "../cards";
import { escapeHtml as esc, reachLevel, stripHtml, tickHtml } from "../strip";
import { shortTitle } from "../catalogue";
import { useT, type Strings } from "../strings";
import { MIN_SCALE, drawDuration, fitWhole, frameFor, locate, needsFrame, nudge, union, type Box, type MData } from "../framing";
import { step, treeItems, type NavData } from "../mapnav";
import "./MindMap.css";
import { onProxy } from "../translate";

// markmap and its d3 are a separate chunk: this module is itself imported lazily, only for the map view.
import { Markmap } from "markmap-view";

interface MNode {
  content: string;
  payload: { lvl: number; fold: number; key: string; nid?: string; cid?: string };
  children: MNode[];
}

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

/** The whole map in view when it reads, else at the least readable scale, panned from the root. Set directly, not through
 * markmap's `fit`, which would shrink without that floor. */
function fitAll(m: Markmap, el: SVGSVGElement): void {
  const r = m.state.rect;
  const f = fitWhole(
    { x: r.x1, y: r.y1, width: r.x2 - r.x1, height: r.y2 - r.y1 },
    { width: el.clientWidth, height: el.clientHeight },
    (m.state.data as MData | undefined)?.state?.rect,
  );
  m.svg.call(m.zoom.scaleTo, f.k);
  m.svg.call(m.zoom.translateTo, f.cx, f.cy);
}

/** Show the selection: the whole map when that reads at once, else the node with its parent and siblings (a card: its leaf
 * and its sibling cards), at a readable scale no larger than 1 (`framing.ts`). Nothing selected: fit the whole map.
 * The scale is set first and the point centred second, both at once: a transition on the same element would be cut
 * short by the next one. */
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

/** The attributes that make a label a tree item: its key (also in the data), and its name, which begins with the
 * words on screen so that speech control finds it. The roving
 * tabindex and the place in the tree are set on the drawn DOM, so that moving focus never redraws a label. */
const item = (key: string, name?: string) =>
  `role="treeitem" tabindex="-1" data-key="${esc(key)}"${name === undefined ? "" : ` aria-label="${esc(name)}"`}`;

export function toMapData(p: DataProps, t: Strings, o: LabelOpts = {}): MNode {
  const say = (s: string) => {
    o.seen?.add(s);
    return o.tr ? o.tr(s) : s;
  };
  const count = (studied: number | null, cards: number) => `${studied ?? 0}/${cards} ${cards ? t.colStudied : t.noCardsYet}`;
  const stand = (n: TNode, key: string, html: (attrs: string) => string): MNode[] => [
    { content: html(item(key)), payload: { lvl: -2, fold: 0, key }, children: [] },
  ];
  const cardKids = (n: TNode): MNode[] => {
    if (!hasCardRows(n, p.cl)) return [];
    const own = p.cl.index.byNode.get(n.id);
    if (own?.length) {
      const lead = sharedLead(own.map(cardLabel));
      return own.map((c) => {
        const seen = cardSeen(n, c.id);
        const full = say(cardLabel(c));
        const name = seen == null ? full : `${full}，${seen ? t.cardSeen : t.cardUnseen}`;
        const key = `c:${c.id}`;
        return {
          content: `<span class="nc${c.id === p.selectedCard ? " sel" : ""}" ${item(key, name)} data-card="${esc(c.id)}" title="${esc(full)}">${tickHtml(seen, t)}${esc(say(rowLabel(cardLabel(c), lead)))}</span>`,
          payload: { lvl: -2, fold: 0, key, cid: c.id },
          children: [],
        };
      });
    }
    // an unopened leaf still gets one stand-in child so the map draws its fold circle
    return p.cl.state(n.id) === "error"
      ? stand(n, `r:${n.id}`, (at) => `<span class="nc nc--fail" ${at} data-retry="${esc(n.id)}">${esc(t.cardsFail)} · ${esc(t.retry)}</span>`)
      : stand(n, `w:${n.id}`, (at) => `<span class="nc nc--wait" ${at}>${esc(t.cardsWait)}</span>`);
  };
  const conv = (n: TNode): MNode => {
    const children = [...cardKids(n), ...n.kids.map(conv)];
    const title = say(n.title);
    const weak = n.flags.includes("weak");
    const key = `n:${n.id}`;
    return {
      content:
        `<span class="nn${n.id === p.selected && !p.selectedCard ? " sel" : ""}${weak ? " weak" : ""}" ${item(key, `${title} ${count(n.studied, n.cards)}${weak ? t.weakSr : ""}`)} data-id="${esc(n.id)}">` +
        `<span class="t">${esc(title)}</span>${stripHtml(n.studied, n.cards, 12, t)}<span class="c"> ${esc(n.studied ?? 0)}/${esc(n.cards)}</span></span>`,
      payload: { lvl: reachLevel(n.studied, n.cards), fold: children.length && !p.open.has(n.id) ? 1 : 0, key, nid: n.id },
      children,
    };
  };
  const domain = say(shortTitle(p.title));
  // a branch with nothing in it does not come first (the sort is stable: the skeleton's order otherwise)
  const roots = [...p.tree.roots].sort((a, b) => Number(!a.cards) - Number(!b.cards));
  return {
    content: `<span class="nn" ${item("root", `${domain}，${count(p.studied, p.cards)}`)}><span class="t"><b>${esc(domain)}</b></span></span>`,
    payload: { lvl: reachLevel(p.studied, p.cards), fold: 0, key: "root" },
    children: roots.map(conv),
  };
}

/** The legend: the five steps of reach drawn by the same function as the labels, so it cannot drift from them. */
export function MapKey() {
  const t = useT();
  const steps: [number, number, string][] = [
    [0, 8, t.keyNone],
    [1, 8, "<25%"],
    [2, 8, "25–49%"],
    [4, 8, "50–74%"],
    [6, 8, "75–99%"],
    [8, 8, t.keyAll],
    [0, 0, t.keyNoCards],
  ];
  return (
    <div class="mm-key" aria-hidden="true">
      {steps.map(([studied, cards, label]) => (
        <span key={label}>
          <span dangerouslySetInnerHTML={{ __html: stripHtml(studied, cards, 8, t) }} />
          {label}
        </span>
      ))}
    </div>
  );
}

function clipped(svg: SVGSVGElement | null): boolean {
  const g = svg?.querySelector("g");
  if (!svg || !g) return false;
  const a = svg.getBoundingClientRect();
  const b = g.getBoundingClientRect();
  return b.left < a.left - 1 || b.right > a.right + 1 || b.top < a.top - 1 || b.bottom > a.bottom + 1;
}

/** The label with `key`; the last one, because a redraw keeps the leaving copy in the DOM for a moment. */
function labelOf(svg: SVGSVGElement, key: string): HTMLElement | null {
  const all = [...svg.querySelectorAll<HTMLElement>("[data-key]")].filter((e) => e.dataset.key === key);
  return all[all.length - 1] ?? null;
}

const findData = (n: NavData, key: string): NavData | undefined =>
  n.payload?.key === key ? n : n.children?.reduce<NavData | undefined>((hit, c) => hit ?? findData(c, key), undefined);

/** Pan, without zooming, so that the nodes are inside the stage (the first one is where they grow from). Their places are
 * computed from markmap's layout and the zoom, not measured: under reduced motion the page's near-zero transition leaves
 * measured rectangles a frame behind a pan, and a second key press would pan from a stale place. */
function show(m: Markmap, svg: SVGSVGElement, keys: string[]): void {
  const at = /translate\(([-\d.e]+)[, ]+([-\d.e]+)\)\s*scale\(([\d.e-]+)/.exec(svg.querySelector(":scope > g")?.getAttribute("transform") ?? "");
  if (!at || !svg.clientWidth) return;
  const [tx, ty, k] = [Number(at[1]), Number(at[2]), Number(at[3])];
  const boxes: Box[] = keys.flatMap((key) => {
    const r = (findData(m.state.data as NavData, key) as MData | undefined)?.state?.rect;
    return r ? [{ x: r.x * k + tx, y: r.y * k + ty, width: r.width * k, height: r.height * k }] : [];
  });
  if (!boxes[0]) return;
  const { dx, dy } = nudge(union(boxes), boxes[0], { width: svg.clientWidth, height: svg.clientHeight });
  if (dx || dy) m.svg.call(m.zoom.translateBy, dx / k, dy / k);
}

/** After a fold the reader made: refit when the whole map still reads, else keep the place and pan to what opened. */
function revealFold(m: Markmap, svg: SVGSVGElement, id: string): void {
  const r = m.state.rect;
  const view = { width: svg.clientWidth, height: svg.clientHeight };
  if (fitWhole({ x: r.x1, y: r.y1, width: r.x2 - r.x1, height: r.y2 - r.y1 }, view).k > MIN_SCALE) return fitAll(m, svg);
  const data = findData(m.state.data as NavData, `n:${id}`);
  const kids = data?.payload?.fold ? [] : (data?.children ?? []);
  show(m, svg, [`n:${id}`, ...kids.map((c) => c.payload?.key ?? "")]);
}

export default function MindMap(p: MapProps) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const mm = useRef<InstanceType<typeof Markmap> | null>(null);
  const fitKey = useRef("");
  // the node the reader has just folded or unfolded, until the redraw that follows has shown it
  const folded = useRef("");
  // the one label in the Tab order
  const cursor = useRef("root");
  const alive = useRef(true);
  const latest = useRef(p);
  latest.current = p;
  // the selection the map last drew, and the node the reader last clicked on the map: a selection that was not made by
  // that click (a link, a search result, a card's way back, previous / next) is brought into view; a click is not
  const drawn = useRef({ node: "", card: false });
  const selection = useRef(p.selectedCard ?? p.selected ?? "");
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

  /** Put the tree's shape and the single Tab stop on the drawn labels. */
  const decorate = () => {
    const el = svg.current;
    const data = mm.current?.state.data as NavData | undefined;
    if (!el || !data) return;
    const items = treeItems(data);
    if (!items.some((i) => i.key === cursor.current)) cursor.current = "root";
    const by = new Map(items.map((i) => [i.key, i]));
    el.querySelectorAll<HTMLElement>("[data-key]").forEach((e) => {
      const it = by.get(e.dataset.key!);
      e.tabIndex = e.dataset.key === cursor.current ? 0 : -1;
      if (!it) return;
      e.setAttribute("aria-level", String(it.level));
      e.setAttribute("aria-posinset", String(it.pos));
      e.setAttribute("aria-setsize", String(it.size));
      if (it.expanded === null) e.removeAttribute("aria-expanded");
      else e.setAttribute("aria-expanded", String(it.expanded));
    });
  };
  /** A redraw replaces the labels that changed: give focus back to the one that had it, unless it has gone elsewhere. */
  const redrawn = (hadFocus: boolean) => {
    decorate();
    const el = svg.current;
    if (!hadFocus || !el || (document.activeElement !== document.body && !el.contains(document.activeElement))) return;
    labelOf(el, cursor.current)?.focus({ preventScroll: true });
  };
  const moveTo = (key: string) => {
    const el = svg.current!;
    cursor.current = key;
    decorate();
    labelOf(el, key)?.focus({ preventScroll: true });
    if (mm.current) show(mm.current, el, [key]);
  };
  const focusIn = (e: FocusEvent) => {
    const label = (e.target as Element).closest?.<HTMLElement>("[data-key]");
    if (!label || !svg.current || !mm.current) return;
    if (label.dataset.key !== cursor.current) {
      cursor.current = label.dataset.key!;
      decorate();
    }
    // only the keyboard pans the map: a click has its label under the pointer already
    if (label.matches(":focus-visible")) show(mm.current, svg.current, [label.dataset.key!]);
  };
  const keyDown = (e: KeyboardEvent) => {
    const label = (e.target as Element).closest?.<HTMLElement>("[data-key]");
    const m = mm.current;
    if (!label || !m || e.altKey || e.ctrlKey || e.metaKey) return;
    const data = m.state.data as NavData;
    const items = treeItems(data);
    const at = items.findIndex((i) => i.key === label.dataset.key);
    const toggle = (key: string) => {
      const node = findData(data, key);
      if (node?.children?.length && key !== "root") void m.toggleNode(node as never);
    };
    if (e.key === "Enter") activate(label);
    else if (e.key === " ") toggle(label.dataset.key!);
    else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      const move = step(items, at, e.key);
      if (move && "to" in move) moveTo(items[move.to]!.key);
      else if (move) toggle(items[move.toggle]!.key);
    } else return;
    // the page's own arrow keys (previous / next card) are not for a reader who is inside the tree
    e.preventDefault();
    e.stopPropagation();
  };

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
        if (p.selected) cursor.current = p.selectedCard ? `c:${p.selectedCard}` : `n:${p.selected}`;
        const want = { nid: p.selected ?? undefined, cid: p.selectedCard ?? undefined };
        void m
          .setData(data)
          .then(() => (alive.current && el.isConnected ? (want.nid || want.cid ? frame(m, el, want) : fitAll(m, el)) : undefined))
          .then(() => {
            if (!alive.current) return;
            m.setOptions(opts as never);
            decorate();
          })
          .catch(() => undefined);
        // markmap folds a node itself when its circle is clicked; the page hears of it, so a redraw keeps the fold
        const fold = m.toggleNode.bind(m);
        m.toggleNode = async (node) => {
          const hadFocus = el.contains(document.activeElement);
          await fold(node, false);
          const id = (node as { payload?: { nid?: string } }).payload?.nid;
          if (!id) return;
          folded.current = id;
          redrawn(hadFocus);
          latest.current.onToggle(id);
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
        const moved = selection.current !== here;
        selection.current = here;
        drawn.current = now;
        const own = !!clicked.current && clicked.current.id === here && Date.now() - clicked.current.at < 2000;
        if (changed) clicked.current = null;
        const reframe = refit || (changed && !!now.node && !own);
        const afterFold = folded.current;
        folded.current = "";
        const hadFocus = svg.current.contains(document.activeElement);
        // a selection made elsewhere takes the Tab stop with it
        if (moved && !hadFocus) cursor.current = p.selectedCard ? `c:${p.selectedCard}` : now.node ? `n:${now.node}` : "root";
        // markmap measures the svg to fit it: never once the view is gone (a switch to the directory)
        const live = () => alive.current && !!svg.current?.isConnected;
        void m
          .setData(data)
          .then(async () => {
            redrawn(hadFocus);
            if (reframe) return live() ? frame(m, svg.current!, { nid: p.selected ?? undefined, cid: p.selectedCard ?? undefined }) : undefined;
            // a fold the user made may grow the map past the edge: refit only then, never on a plain selection
            if (afterFold) {
              await new Promise((r) => setTimeout(r, 260));
              if (live() && clipped(svg.current)) revealFold(m, svg.current!, afterFold);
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

  // the stage changes width (a window, a turned tablet, the pane beside an open card): keep in view what was in view
  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      if (!el.clientWidth || el.clientWidth === width) return; // a phone's address bar only changes the height
      width = el.clientWidth;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const m = mm.current;
        if (!m || !alive.current) return;
        const { selected, selectedCard } = latest.current;
        if (selected) show(m, el, [selectedCard ? `c:${selectedCard}` : `n:${selected}`]);
        else fitAll(m, el);
      }, 120);
    });
    ro.observe(el);
    return () => (clearTimeout(timer), ro.disconnect());
  }, []);

  /** What a click or Enter on a label does. */
  const activate = (el: Element) => {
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
      <svg
        ref={svg}
        role="tree"
        tabIndex={-1} // Chrome makes an svg with a focus listener a Tab stop; the labels are the stops
        lang={useContentLang()}
        aria-label={t.mapTree}
        aria-description={t.mapKeys}
        onClick={(e) => activate(e.target as Element)}
        onKeyDown={keyDown}
        onFocusCapture={focusIn}
      />
      {failed && <div class="mm-note">{t.mapDrawFailed}</div>}
      <MapKey />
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
