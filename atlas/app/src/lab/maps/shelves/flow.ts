// A subject's tree set into its block: branch heads and leaves run down the columns in teaching order. Every leaf is a cell
// of the same size, and its cards are marks along the bottom of the cell, in the order they are read.
import { ownCards } from "../../../cards";
import type { TNode, Tree } from "../../../tree";
import { CELL, COL, emsOf, HEAD, shortTitle, TOP, type Block } from "./plate";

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
  /** 0 a leaf, 1 a branch inside a branch, 2 top-level */
  head: 0 | 1 | 2;
  /** a branch that only repeats its parent's name: kept to be pointed at, not printed */
  echo: boolean;
  /** columns a top-level name stands over: a branch that begins at the top of a column and fills it goes on beside it */
  span: number;
  /** position in teaching order */
  i: number;
}
export interface Sheet {
  id: string;
  cells: Cell[];
  byId: Map<string, Cell>;
  /** where the columns begin */
  top: number;
  /** where a top-level branch that began further down a column goes on from the top: from which column, over how many */
  goesOn: { n: TNode; x: number; y: number; cols: number }[];
}

const SETTINGS = [
  { gap: 1.2, head: 2, top: 1, keep: true },
  { gap: 0.6, head: 2, top: 1, keep: true },
  { gap: 0, head: 1.6, top: 1, keep: true },
  { gap: 0, head: 1, top: 0, keep: false },
];

/** how much of a column may stay empty so that a branch begins at the top of the next: as much as there is room for */
const SPARE = [1, 0.7, 0.5, 0.35, 0.25, 0.15, 0.08];

/** rows a repeated name keeps: a little air where its cards begin */
const ECHO = 0.5;
/** a title without its translation in brackets: two nodes that read the same are one name to a reader */
export const plainName = (t: string): string => t.replace(/[（(][^）)]*[）)]\s*$/, "").trim() || t;
const echoes = (n: TNode, tree: Tree): boolean => {
  const p = n.parent ? tree.byId.get(n.parent) : null;
  return !!p && n.kids.length > 0 && !ownCards(n) && plainName(p.title) === plainName(n.title);
};

interface Kind {
  top: boolean;
  branch: boolean;
  own: boolean;
  echo: boolean;
  lines: number;
}
type Setting = (typeof SETTINGS)[number];
const heightOf = (n: Kind, s: Setting): number =>
  n.echo ? ECHO : n.top || n.branch ? (n.top && s.top ? TOP + (n.lines - 1) * 2.35 : s.head) + (n.own && s.head > 1 ? 0.7 : 0) : 1;
/** a top-level branch with everything under it */
function lengthOf(ns: Kind[], i: number, s: Setting): number {
  let sum = heightOf(ns[i]!, s);
  for (let j = i + 1; j < ns.length && !ns[j]!.top; j++) sum += heightOf(ns[j]!, s);
  return sum;
}

type Slot = { col: number; y: number; h: number };
/** Runs heights down columns of `rows`; null when they do not fit. */
function run(ns: Kind[], cols: number, rows: number, s: Setting, spare: number): Slot[] | null {
  const out: Slot[] = [];
  let col = 0;
  let y = 0;
  for (const [i, n] of ns.entries()) {
    const h = heightOf(n, s);
    let gap = n.top && y > 0 ? s.gap : 0;
    // a branch that would run over begins a column of its own, so that its name stands over all of it, if no more than `spare`
    // rows are left empty for that
    if (n.top && y > 0 && rows - y <= spare && y + gap + lengthOf(ns, i, s) > rows + 1e-6) (col++, (y = 0), (gap = 0));
    // a head stays with its first entry, through the heads between them
    let tail = 0;
    for (let j = i; s.keep && ns[j]!.branch && ns[j + 1] && !ns[j + 1]!.top; j++) tail += ns[j + 1]!.echo ? ECHO : ns[j + 1]!.branch ? s.head : 1;
    if (y > 0 && y + gap + h + tail > rows + 1e-6) (col++, (y = n.top ? 0 : TOP * s.top));
    else y += gap;
    if (col >= cols || y + h > rows + 1e-6) return null;
    out.push({ col, y, h });
    y += h;
  }
  return out;
}

const under = (n: TNode): number => n.kids.reduce((s, k) => s + 1 + under(k), 0);
const order = (tree: Tree): TNode[] => {
  const out: TNode[] = [];
  const walk = (ns: TNode[]) => ns.forEach((n) => (out.push(n), walk(n.kids)));
  walk(tree.roots);
  return out;
};

/** Sets a tree in a block. The columns end level: the least height that still fits is used. */
export function setSheet(id: string, tree: Tree, b: Block): Sheet {
  const ns = order(tree);
  // where a row is a few pixels high, a column holds few letters: a long name gets a second line
  const line = 600 / b.used;
  const kinds = ns.map((n) => ({ top: n.level === 0, branch: n.kids.length > 0, own: ownCards(n) > 0, echo: echoes(n, tree), lines: emsOf(shortTitle(n.title)) > line && under(n) < b.used ? 2 : 1 }));
  // the index and the tree come from the same export; should they disagree, rows beyond the block are better than no map
  const most = Math.max(b.rows, Math.ceil(ns.length / b.cols));
  let slots: Slot[] | null = null;
  const used = Math.min(b.used, most);
  const ways = [
    ...SPARE.flatMap((part) => SETTINGS.slice(0, 3).map((s) => [s, used, used * part] as const)),
    ...SETTINGS.flatMap((s) => [[s, used, 0] as const, [s, most, 0] as const]),
  ];
  for (const [s, rows, spare] of ways) {
    slots = run(kinds, b.cols, rows, s, spare);
    if (!slots) continue;
    let lo = 1;
    let hi = rows;
    while (hi - lo > 0.5) {
      const mid = (lo + hi) / 2;
      const tight = run(kinds, b.cols, mid, s, spare);
      if (tight) (slots = tight), (hi = mid);
      else lo = mid;
    }
    break;
  }
  const cells = ns.map((n, i): Cell => {
    const s = slots![i]!;
    const cards = ownCards(n);
    const seen = n.seen ? Math.min(cards, n.seen.length) : cards === n.cards ? n.studied : null;
    return { n, x: b.x + s.col * COL, y: b.y + HEAD + s.y, h: s.h, cards, seen, head: kinds[i]!.top ? 2 : kinds[i]!.branch ? 1 : 0, echo: kinds[i]!.echo, span: 1, i };
  });
  const goesOn: Sheet["goesOn"] = [];
  let root = cells[0];
  let more: Sheet["goesOn"][number] | null = null;
  cells.forEach((c, i) => {
    if (c.head === 2) (root = c), (more = null);
    else if (root && c.x !== cells[i - 1]?.x && c.y >= b.y + HEAD + TOP - 1e-6) {
      if (root.y <= b.y + HEAD + 1e-6) root.span++;
      else if (more) more.cols++;
      else goesOn.push((more = { n: root.n, x: c.x, y: b.y + HEAD, cols: 1 }));
    }
  });
  return { id, top: b.y + HEAD, goesOn, cells, byId: new Map(cells.map((c) => [c.n.id, c])) };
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
