import { useEffect, useRef } from "preact/hooks";
import type { Tree } from "../tree";
import { visibleRows } from "../tree";
import { pct } from "../strip";
import { Strip } from "./Strip";
import "./TreeTable.css";

interface Props {
  tree: Tree;
  open: Set<string>;
  hits: Set<string>;
  selected: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

/** The directory view: the same tree as the map, and the accessible one (treegrid, keyboard-operable buttons). */
export function TreeTable({ tree, open, hits, selected, onSelect, onToggle }: Props) {
  const rows = visibleRows(tree, open);
  const sel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    sel.current?.scrollIntoView?.({ block: "nearest" });
  }, [selected]);
  return (
    <div class="tt" role="treegrid" aria-label="目录">
      <div class="tt-row tt-row--head" role="row">
        <span role="columnheader">节点</span>
        <span role="columnheader" class="tt-strip">卡片</span>
        <span role="columnheader" class="r">学过</span>
        <span role="columnheader" class="r">记得住</span>
      </div>
      {rows.map((n) => {
        const branch = n.kids.length > 0;
        const isOpen = open.has(n.id);
        const weak = n.flags.includes("weak");
        return (
          <div
            key={n.id}
            ref={n.id === selected ? sel : undefined}
            role="row"
            aria-level={n.level + 1}
            aria-expanded={branch ? isOpen : undefined}
            aria-selected={n.id === selected}
            class={`tt-row${branch ? " tt-row--branch" : ""}${hits.has(n.id) ? " tt-row--hit" : ""}${weak ? " tt-row--weak" : ""}`}
          >
            <span role="gridcell" class="tt-name" style={`padding-left:${n.level * 14}px`}>
              <button class={`tt-exp${branch ? "" : " tt-exp--leaf"}`} tabIndex={branch ? 0 : -1} aria-label={isOpen ? "收起" : "展开"} onClick={() => branch && onToggle(n.id)}>
                {isOpen ? "▾" : "▸"}
              </button>
              <button class="tt-pick" onClick={() => onSelect(n.id)}>
                {n.title}
                {weak && <span class="sr">（弱项）</span>}
              </button>
            </span>
            <span role="gridcell" class="tt-strip">
              <Strip studied={n.studied} cards={n.cards} max={14} />
            </span>
            <span role="gridcell" class="num r">
              {n.studied ?? 0}/{n.cards}
            </span>
            <span role="gridcell" class="num r">
              {n.studied ? pct(n.hold) : "–"}
            </span>
          </div>
        );
      })}
    </div>
  );
}
