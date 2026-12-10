import { useEffect, useRef } from "preact/hooks";
import type { CardLevel, Tree } from "../tree";
import { cardSeen, hasCardRows, visibleRows } from "../tree";
import { cardLabel, rowLabel, sharedLead } from "../cards";
import { pct } from "../strip";
import { useT } from "../strings";
import { CardTick, SeenSr, Strip } from "./Strip";
import "./TreeTable.css";

interface Props {
  tree: Tree;
  open: Set<string>;
  selected: string | null;
  selectedCard: string | null;
  cl: CardLevel;
  onSelect: (id: string) => void;
  onSelectCard: (id: string) => void;
  onToggle: (id: string) => void;
  onRetryCards: (nodeId: string) => void;
}

/** The directory view: the same tree as the map, and the accessible one (treegrid, keyboard-operable buttons).
 * With the card level on, a node that has cards of its own unfolds into one row per card. */
export function TreeTable({ tree, open, selected, selectedCard, cl, onSelect, onSelectCard, onToggle, onRetryCards }: Props) {
  const t = useT();
  const rows = visibleRows(tree, open, cl);
  // one shared lead per node ("必知数字 · " on every card of a leaf): rows drop it, the title keeps the whole label
  const leads = new Map<string, string>();
  const leadOf = (node: string) => {
    if (!leads.has(node)) leads.set(node, sharedLead((cl.index.byNode.get(node) ?? []).map(cardLabel)));
    return leads.get(node)!;
  };
  const sel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // keep the selected row visible inside the table's own scroll box; where the table flows with the page (a phone)
    // the page is not scrolled for it, so the reading pane below can come into view instead
    const row = sel.current;
    const box = row?.closest(".stage--table") as HTMLElement | null;
    if (!row || !box || box.scrollHeight <= box.clientHeight) return;
    const r = row.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (r.top < b.top + 28) box.scrollTop += r.top - b.top - 28; // below the sticky column heads
    else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom;
  }, [selected, selectedCard]);
  return (
    <div class="tt" role="treegrid" aria-label={t.treeAria}>
      <div class="tt-row tt-row--head" role="row">
        <span role="columnheader">{t.colNode}</span>
        <span role="columnheader" class="tt-strip">{t.colCards}</span>
        <span role="columnheader" class="r">{t.colStudied}</span>
        <span role="columnheader" class="r">{t.colHoldShort}</span>
      </div>
      {rows.map((row) => {
        if (row.kind === "note") {
          const fail = row.type === "fail";
          return (
            <div key={`${row.n.id}:${row.type}`} role="row" aria-level={row.level + 1} class="tt-row tt-row--note">
              <span role="gridcell" class="tt-name" style={`padding-left:${row.level * 14 + 28}px`}>
                {fail ? (
                  <button class="tt-pick tt-pick--note" onClick={() => onRetryCards(row.n.id)}>
                    {t.cardsFail} · {t.retry}
                  </button>
                ) : (
                  <span class="tt-note">{t.cardsWait}</span>
                )}
              </span>
            </div>
          );
        }
        if (row.kind === "card") {
          const c = row.card;
          const on = c.id === selectedCard;
          return (
            <div
              key={c.id}
              ref={on ? sel : undefined}
              role="row"
              aria-level={row.level + 1}
              aria-selected={on}
              class="tt-row tt-row--card"
            >
              <span role="gridcell" class="tt-name" style={`padding-left:${row.level * 14 + 28}px`}>
                <button class="tt-pick" onClick={() => onSelectCard(c.id)} title={cardLabel(c)}>
                  <CardTick seen={cardSeen(row.n, c.id)} quiet />
                  {rowLabel(cardLabel(c), leadOf(c.node))}
                  <SeenSr seen={cardSeen(row.n, c.id)} />
                </button>
              </span>
              <span role="gridcell" class="tt-strip" />
              <span role="gridcell" class="num r">{c.step != null ? `#${c.step}` : ""}</span>
              <span role="gridcell" />
            </div>
          );
        }
        const n = row.n;
        const branch = n.kids.length > 0 || hasCardRows(n, cl);
        const isOpen = open.has(n.id);
        const weak = n.flags.includes("weak");
        const on = n.id === selected && !selectedCard;
        return (
          <div
            key={n.id}
            ref={on ? sel : undefined}
            role="row"
            aria-level={n.level + 1}
            aria-expanded={branch ? isOpen : undefined}
            aria-selected={on}
            class={`tt-row${branch ? " tt-row--branch" : ""}${weak ? " tt-row--weak" : ""}`}
            style={`--lv:${n.level}`}
          >
            <span role="gridcell" class="tt-name" style={`padding-left:${n.level * 14}px`}>
              <button class={`tt-exp${branch ? "" : " tt-exp--leaf"}`} tabIndex={branch ? 0 : -1} aria-label={isOpen ? t.collapse : t.expand} onClick={() => branch && onToggle(n.id)}>
                {isOpen ? "▾" : "▸"}
              </button>
              <button class="tt-pick" onClick={() => onSelect(n.id)}>
                {n.title}
                {weak && <span class="sr">{t.weakSr}</span>}
              </button>
            </span>
            <span role="gridcell" class="tt-strip">
              <Strip studied={n.studied} cards={n.cards} max={14} />
            </span>
            <span role="gridcell" class="num r" title={n.cards ? undefined : t.emptyBranch}>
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
