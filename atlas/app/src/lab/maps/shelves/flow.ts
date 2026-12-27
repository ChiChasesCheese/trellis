// A subject's tree set into its block: branch heads and leaves run down the columns in teaching order. Every leaf is a cell
// of the same size, and its cards are marks along the bottom of the cell, in the order they are read.
import { ownCards } from "../../../cards";
import type { TNode, Tree } from "../../../tree";
import { CELL, COL, HEAD, type Block } from "./plate";

/** a leaf's cards share the width of its cell from here on; fewer keep the same pitch everywhere */
export const SLOTS = 10;

export interface Cell {
  n: TNode;
  /** units on the sheet */
  x: number;
  y: number;
  h: number;
  /** cards of its own, and how many of them are studied (null: not known) */
  cards: number;
  seen: number | null;
  /** 0 a leaf, 1 a branch inside a branch, 2 a top-level branch */
  head: 0 | 1 | 2;
  /** position in teaching order */
  i: number;
}
export interface Sheet {
  id: string;
  cells: Cell[];
  byId: Map<string, Cell>;
  /** where the columns begin */
  top: number;
}

const SETTINGS = [
  { gap: 1.2, head: 2, keep: true },
  { gap: 0.6, head: 2, keep: true },
  { gap: 0, head: 1.6, keep: true },
  { gap: 0, head: 1, keep: false },
];

type Slot = { col: number; y: number; h: number };
/** Runs heights down columns of `rows`; null when they do not fit. */
function run(ns: { top: boolean; branch: boolean; own: boolean }[], cols: number, rows: number, s: (typeof SETTINGS)[number]): Slot[] | null {
  const out: Slot[] = [];
  let col = 0;
  let y = 0;
  for (const [i, n] of ns.entries()) {
    const h = n.branch ? s.head + (n.own && s.head > 1 ? 0.7 : 0) : 1;
    const gap = n.top && y > 0 ? s.gap : 0;
    // a head stays with its first entry
    const next = ns[i + 1];
    const tail = s.keep && n.branch && next && !next.top ? (next.branch ? s.head + 1 : 1) : 0;
    if (y > 0 && y + gap + h + tail > rows + 1e-6) (col++, (y = 0));
    else y += gap;
    if (col >= cols || y + h > rows + 1e-6) return null;
    out.push({ col, y, h });
    y += h;
  }
  return out;
}

const order = (tree: Tree): TNode[] => {
  const out: TNode[] = [];
  const walk = (ns: TNode[]) => ns.forEach((n) => (out.push(n), walk(n.kids)));
  walk(tree.roots);
  return out;
};

/** Sets a tree in a block. The columns end level: the least height that still fits is used. */
export function setSheet(id: string, tree: Tree, b: Block): Sheet {
  const ns = order(tree);
  const kinds = ns.map((n) => ({ top: !n.parent || !tree.byId.has(n.parent), branch: n.kids.length > 0, own: ownCards(n) > 0 }));
  // the index and the tree come from the same export; should they disagree, rows beyond the block are better than no map
  const rows = Math.max(b.rows, Math.ceil(ns.length / b.cols));
  let slots: Slot[] | null = null;
  for (const s of SETTINGS) {
    slots = run(kinds, b.cols, rows, s);
    if (!slots) continue;
    let lo = 1;
    let hi = rows;
    while (hi - lo > 0.5) {
      const mid = (lo + hi) / 2;
      const tight = run(kinds, b.cols, mid, s);
      if (tight) (slots = tight), (hi = mid);
      else lo = mid;
    }
    break;
  }
  const cells = ns.map((n, i): Cell => {
    const s = slots![i]!;
    const cards = ownCards(n);
    const seen = n.seen ? Math.min(cards, n.seen.length) : cards === n.cards ? n.studied : null;
    return { n, x: b.x + s.col * COL, y: b.y + HEAD + s.y, h: s.h, cards, seen, head: kinds[i]!.branch ? (kinds[i]!.top ? 2 : 1) : 0, i };
  });
  return { id, top: b.y + HEAD, cells, byId: new Map(cells.map((c) => [c.n.id, c])) };
}

/** Distance between two marks of a cell. */
export const pitchOf = (cards: number): number => CELL / Math.max(SLOTS, cards);

/** The smallest box around a node's cell and everything under it. */
export function extentOf(sheet: Sheet, id: string): { x: number; y: number; w: number; h: number } | null {
  const c = sheet.byId.get(id);
  if (!c) return null;
  let [x0, y0, x1, y1] = [c.x, c.y, c.x + CELL, c.y + c.h];
  const walk = (n: TNode) =>
    n.kids.forEach((k) => {
      const q = sheet.byId.get(k.id);
      if (q) (x0 = Math.min(x0, q.x)), (y0 = Math.min(y0, q.y)), (x1 = Math.max(x1, q.x + CELL)), (y1 = Math.max(y1, q.y + q.h));
      walk(k);
    });
  walk(c.n);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
