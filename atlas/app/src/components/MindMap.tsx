import { useEffect, useRef, useState } from "preact/hooks";
import type { Tree, TNode } from "../tree";
import { reachLevel, stripHtml } from "../strip";
import { shortTitle } from "../catalogue";
import "./MindMap.css";

// markmap and its d3 are a separate chunk: this module is itself imported lazily, only for the map view.
import { Markmap } from "markmap-view";

interface MNode {
  content: string;
  payload: { lvl: number; fold: number };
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
  theme: string;
  onSelect: (id: string) => void;
}

export function toMapData(p: Pick<MapProps, "title" | "studied" | "cards" | "tree" | "open" | "hits" | "selected">): MNode {
  const conv = (n: TNode): MNode => ({
    content:
      `<span class="nn${p.hits.has(n.id) ? " hit" : ""}${n.id === p.selected ? " sel" : ""}${n.flags.includes("weak") ? " weak" : ""}" data-id="${esc(n.id)}">` +
      `<span class="t">${esc(n.title)}</span>${stripHtml(n.studied, n.cards, 12)}<span class="c">${n.studied ?? 0}/${n.cards}</span></span>`,
    payload: { lvl: reachLevel(n.studied, n.cards), fold: n.kids.length && !p.open.has(n.id) ? 1 : 0 },
    children: n.kids.map(conv),
  });
  return {
    content: `<span class="nn"><span class="t"><b>${esc(shortTitle(p.title))}</b></span></span>`,
    payload: { lvl: reachLevel(p.studied, p.cards), fold: 0 },
    children: p.tree.roots.map(conv),
  };
}

export default function MindMap(p: MapProps) {
  const svg = useRef<SVGSVGElement>(null);
  const mm = useRef<InstanceType<typeof Markmap> | null>(null);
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
    };
    try {
      const data = toMapData(p) as never;
      if (!mm.current) mm.current = Markmap.create(svg.current, opts as never, data);
      else {
        mm.current.setOptions(opts as never);
        void mm.current.setData(data);
      }
      void mm.current.fit();
    } catch {
      setFailed(true);
    }
  }, [p.tree, p.open, p.hits, p.selected, p.theme, p.title]);

  useEffect(() => () => mm.current?.destroy(), []);

  const click = (e: MouseEvent) => {
    const el = (e.target as Element).closest?.(".nn[data-id]");
    if (el) p.onSelect(el.getAttribute("data-id")!);
  };
  return (
    <div class="mm">
      <svg ref={svg} role="img" aria-label="思维导图。目录视图是同一棵树的键盘可用版本。" onClick={click} />
      {failed && <div class="mm-note">地图画不出来，请切到目录视图。</div>}
    </div>
  );
}
