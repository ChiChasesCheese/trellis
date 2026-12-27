import { useContentLang } from "../context";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import type { CardLevel, Row, Tree } from "../tree";
import { cardSeen, hasCardRows, visibleRows } from "../tree";
import { cardLabel, rowLabel, sharedLead } from "../cards";
import { pct } from "../strip";
import { fill, useT } from "../strings";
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

const rowKey = (r: Row) => (r.kind === "node" ? r.n.id : r.kind === "card" ? `c:${r.card.id}` : `${r.n.id}:${r.type}`);
const levelOf = (r: Row) => (r.kind === "node" ? r.n.level : r.level);

/** The directory view: the same tree as the map, and the accessible one: a treegrid with one tab stop. ↑ ↓ Home End
 * move between rows, → opens a branch then steps in, ← closes it then steps out, Enter selects, Space opens or closes.
 * With the card level on, a node that has cards of its own unfolds into one row per card. */
export function TreeTable({ tree, open, selected, selectedCard, cl, onSelect, onSelectCard, onToggle, onRetryCards }: Props) {
  const t = useT();
  const content = useContentLang();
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

  // the tab stop: the row last focused, else the selection, else the first
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => setActive(null), [selected, selectedCard]);
  const keys = rows.map(rowKey);
  const chosen = selectedCard ? `c:${selectedCard}` : selected;
  const stop = [active, chosen].find((k) => !!k && keys.includes(k)) ?? keys[0];
  // the row that holds the focus, and where it sits: a loading row is replaced by its cards while it may be focused
  const grid = useRef<HTMLDivElement>(null);
  const held = useRef<{ key: string; at: number } | null>(null);
  const rowProps = (row: Row, at: number) => {
    const key = rowKey(row);
    const onFocus = () => {
      held.current = { key, at };
      setActive(key);
    };
    return { "data-row": key, tabIndex: key === stop ? 0 : -1, onFocus };
  };
  useLayoutEffect(() => {
    const h = held.current;
    if (!h || keys.includes(h.key) || document.activeElement !== document.body) return;
    grid.current?.querySelectorAll<HTMLElement>("[data-row]")[Math.min(h.at, keys.length - 1)]?.focus();
  });

  const branchOf = (row: Row) => row.kind === "node" && (row.n.kids.length > 0 || hasCardRows(row.n, cl));
  const act = (row: Row) => {
    if (row.kind === "node") onSelect(row.n.id);
    else if (row.kind === "card") onSelectCard(row.card.id);
    else if (row.type === "fail") onRetryCards(row.n.id);
  };
  const onKey = (e: KeyboardEvent) => {
    const box = e.currentTarget as HTMLElement;
    const el = (e.target as Element).closest<HTMLElement>("[data-row]");
    if (!el || e.altKey || e.ctrlKey || e.metaKey) return;
    const els = [...box.querySelectorAll<HTMLElement>("[data-row]")];
    const i = els.indexOf(el);
    const row = rows[i];
    if (!row) return;
    const to = (n: number) => els[n]?.focus();
    const isOpen = row.kind === "node" && open.has(row.n.id);
    if (e.key === "ArrowDown") to(i + 1);
    else if (e.key === "ArrowUp") to(i - 1);
    else if (e.key === "Home") to(0);
    else if (e.key === "End") to(els.length - 1);
    else if (e.key === "ArrowRight") {
      if (row.kind === "node" && branchOf(row)) {
        if (!isOpen) onToggle(row.n.id);
        else to(i + 1);
      }
    } else if (e.key === "ArrowLeft") {
      if (row.kind === "node" && branchOf(row) && isOpen) onToggle(row.n.id);
      else {
        let up = i - 1;
        while (up >= 0 && levelOf(rows[up]!) >= levelOf(row)) up--;
        to(up);
      }
    } else if ((e.key === "Enter" || e.key === " ") && e.target === el) {
      // a button inside the row keeps its own Enter and Space
      if (e.key === " " && row.kind === "node" && branchOf(row)) onToggle(row.n.id);
      else act(row);
    } else return;
    e.preventDefault();
  };

  return (
    <div class="tt" ref={grid} role="treegrid" aria-label={t.treeAria} onKeyDown={onKey}>
      <div class="tt-row tt-row--head" role="row">
        <span role="columnheader">{t.colNode}</span>
        <span role="columnheader" class="tt-strip">{t.colCards}</span>
        <span role="columnheader" class="r">{t.colStudied}</span>
        <span role="columnheader" class="r">{t.colHoldShort}</span>
      </div>
      {rows.map((row, at) => {
        if (row.kind === "note") {
          const fail = row.type === "fail";
          return (
            <div key={rowKey(row)} {...rowProps(row, at)} role="row" aria-level={row.level + 1} class="tt-row tt-row--note">
              <span role="gridcell" class="tt-name" style={`padding-left:${row.level * 14 + 28}px`}>
                {fail ? (
                  <button lang={content} class="tt-pick tt-pick--note" tabIndex={-1} onClick={() => onRetryCards(row.n.id)}>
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
              key={rowKey(row)}
              {...rowProps(row, at)}
              ref={on ? sel : undefined}
              role="row"
              aria-level={row.level + 1}
              aria-selected={on}
              class="tt-row tt-row--card"
            >
              <span role="gridcell" class="tt-name" style={`padding-left:${row.level * 14 + 28}px`}>
                <button lang={content} class="tt-pick" tabIndex={-1} onClick={() => onSelectCard(c.id)} title={cardLabel(c)}>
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
            key={rowKey(row)}
            {...rowProps(row, at)}
            ref={on ? sel : undefined}
            role="row"
            aria-level={n.level + 1}
            aria-expanded={branch ? isOpen : undefined}
            aria-selected={on}
            class={`tt-row${branch ? " tt-row--branch" : ""}${weak ? " tt-row--weak" : ""}`}
            style={`--lv:${n.level}`}
          >
            <span role="gridcell" class="tt-name" style={`padding-left:${n.level * 14}px`}>
              <button class={`tt-exp${branch ? "" : " tt-exp--leaf"}`} tabIndex={-1} aria-hidden={branch ? undefined : true} aria-label={fill(isOpen ? t.collapseNode : t.expandNode, { node: n.title })} onClick={() => branch && onToggle(n.id)}>
                {isOpen ? "▾" : "▸"}
              </button>
              <button lang={content} class="tt-pick" tabIndex={-1} onClick={() => onSelect(n.id)}>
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
