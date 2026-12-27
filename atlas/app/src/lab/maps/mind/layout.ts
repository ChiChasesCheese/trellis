// The mind map's geometry: what is unfolded, set in columns by depth, each parent level with the middle of its children. With
// room for it the root stands in the middle: the first half of the branches reads down its right, the rest down its left.
// Pure and cheap: a thousand open nodes take a few milliseconds, so it simply runs again on every fold.

import { fitName } from "../../ui/names";

/** Something with a name on the map: a subject, a node or a card. */
export interface Twig {
  key: string;
  kind: "root" | "subject" | "branch" | "leaf" | "card";
  title: string;
  /** what unfolds from it; called only when it is open */
  kids: () => Twig[];
  /** how many that would be */
  count: number;
  /** cards on a leaf, or in all under a branch, and how many are studied: the line it stands on */
  cards: number;
  seen: number;
  /** which of a leaf's cards are studied, once they are known by name */
  marks?: boolean[] | null;
  /** nodes in all under it, folded or not: what decides the side a branch grows to */
  weight: number;
}
/** 1 grows to the right, -1 to the left */
export type Side = 1 | -1;
export interface Placed {
  t: Twig;
  /** what it says: the title, or as much of it as its column holds */
  said: string;
  parent: Placed | null;
  depth: number;
  side: Side;
  open: boolean;
  /** left end of the words (on either side), and the line they stand on */
  x: number;
  y: number;
  /** width of the words */
  w: number;
  pos: number;
  size: number;
}
export interface Metrics {
  /** width of a title in its own type */
  width: (t: Twig) => number;
  /** the widest a title may get, by kind */
  max: Record<Twig["kind"], number>;
  /** between a column's widest title and the next column */
  gutter: number;
  /** how tall rows stand, 1 when left out */
  rows?: number;
}
export interface Picture {
  items: Placed[];
  byKey: Map<string, Placed>;
  w: number;
  h: number;
  /** the root has branches on both sides */
  both: boolean;
}

/** height a title takes, its line included */
export const TALL: Record<Twig["kind"], number> = { root: 48, subject: 34, branch: 34, leaf: 32, card: 28 };
/** between the last child of one parent and the first of the next */
const BREAK = 10;
/** no row is lower than this: a line of text and the line it stands on */
const LEAST = 22;

/** Where the branches part: as even as their order allows. It depends on the whole tree, not on what is open, so no branch
 * ever changes sides. */
export function parting(kids: readonly Twig[]): number {
  const all = kids.reduce((s, k) => s + k.weight + 1, 0);
  let sum = 0;
  let best = kids.length;
  let off = Infinity;
  kids.forEach((k, i) => {
    sum += k.weight + 1;
    const d = Math.abs(2 * sum - all);
    if (d < off) (off = d), (best = i + 1);
  });
  return best;
}

export function layMind(root: Twig, isOpen: (key: string) => boolean, m: Metrics, both = false): Picture {
  const items: Placed[] = [];
  const wide = { 1: [] as number[], [-1]: [] as number[] };
  let bottom = 0;
  const tall = (t: Twig) => Math.max(LEAST, Math.round(TALL[t.kind] * (m.rows ?? 1)));
  const gap = Math.round(BREAK * (m.rows ?? 1));
  const put = (t: Twig, parent: Placed | null, side: Side, depth: number, pos: number, size: number): Placed => {
    // a second level has the width of the leaves' column, whether it unfolds or not
    const max = Math.floor(t.kind === "branch" && depth > 1 ? Math.max(m.max.branch, m.max.leaf) : m.max[t.kind]);
    const said = m.width(t) <= max ? t.title : fitName(t.title, (title) => m.width({ ...t, title }) <= max);
    const p: Placed = { t, said, parent, depth, side, open: t.count > 0 && isOpen(t.key), x: 0, y: 0, w: Math.min(max, m.width(said === t.title ? t : { ...t, title: said })), pos, size };
    items.push(p);
    if (parent) wide[side][depth] = Math.max(wide[side][depth] ?? 0, p.w);
    return p;
  };
  const visit = (t: Twig, parent: Placed, side: Side, depth: number, pos: number, size: number): Placed => {
    const p = put(t, parent, side, depth, pos, size);
    const kids = p.open ? t.kids() : [];
    if (!kids.length) {
      bottom += tall(t);
      p.y = bottom - 6;
      return p;
    }
    const top = bottom;
    const placed = kids.map((k, i) => visit(k, p, side, depth + 1, i + 1, kids.length));
    p.y = Math.round((placed[0]!.y + placed.at(-1)!.y) / 2);
    // a parent taller than its only child still gets its height
    bottom = Math.max(bottom, top + tall(t)) + gap;
    return p;
  };
  const r = put(root, null, 1, 0, 1, 1);
  const kids = r.open ? root.kids() : [];
  const cut = both && kids.length > 3 ? parting(kids) : kids.length;
  // the root stands at half the height of each side
  const run = (from: number, to: number, side: Side) => {
    bottom = 0;
    const tops = kids.slice(from, to).map((k, i) => visit(k, r, side, 1, from + i + 1, kids.length));
    if (tops.at(-1)?.open) bottom -= gap;
    if (!tops.length) return { mid: 0, h: 0, to: items.length };
    return { mid: Math.round(bottom / 2), h: bottom, to: items.length };
  };
  const a = run(0, cut, 1);
  const b = run(cut, kids.length, -1);
  r.y = Math.max(a.mid, b.mid, TALL.root / 2);
  items.forEach((p, i) => i > 0 && (p.y += r.y - (i < a.to ? a.mid : b.mid)));

  const edge = (side: Side) => {
    const at = [0, side === 1 ? r.w + m.gutter : m.gutter];
    for (let d = 1; d < wide[side].length; d++) at[d + 1] = at[d]! + wide[side][d]! + m.gutter;
    return at;
  };
  const [right, left] = [edge(1), edge(-1)];
  const shift = cut < kids.length ? left.at(-1)! - m.gutter : 0;
  for (const p of items) p.x = shift + (p.depth === 0 ? 0 : p.side === 1 ? right[p.depth]! : -left[p.depth]! - p.w);
  return { items, byKey: new Map(items.map((p) => [p.t.key, p])), w: shift + right.at(-1)! - m.gutter, h: Math.max(r.y + a.h - a.mid, r.y + b.h - b.mid), both: cut < kids.length };
}

/** more children than this hang from an upright line */
export const MANY = 14;
const ROUND = 6;
type Spot = { x: number; y: number; w: number };
/** From the outer end of a parent's line, along to the edge of its column, then in one bend to the child's line. */
export function joint(p: Spot, c: Spot, side: Side, gutter: number, many = false): string {
  const from = side === 1 ? p.x + p.w : p.x;
  const to = side === 1 ? c.x : c.x + c.w;
  const turn = to - side * (gutter - 8);
  const edge = side === 1 ? Math.max(from, turn) : Math.min(from, turn);
  const mid = (edge + to) / 2;
  // fifty bends beside each other are a grey slab: a long column hangs from one upright line
  if (many && Math.abs(c.y - p.y) > 2 * ROUND) {
    const trunk = Math.round(mid) + 0.5;
    const down = Math.sign(c.y - p.y) * ROUND;
    return `M${r1(from)} ${r1(p.y)}H${trunk}V${r1(c.y - down)}Q${trunk} ${r1(c.y)} ${trunk + side * ROUND} ${r1(c.y)}H${r1(to)}`;
  }
  return `M${r1(from)} ${r1(p.y)}H${r1(edge)}C${r1(mid)} ${r1(p.y)} ${r1(mid)} ${r1(c.y)} ${r1(to)} ${r1(c.y)}`;
}
/** Between the inner ends of two titles, through the gutters beside them. */
export function tie(a: Spot & { side: Side }, b: Spot & { side: Side }): string {
  const end = (s: Spot & { side: Side }) => (s.side === 1 ? s.x - 5 : s.x + s.w + 5);
  const bend = Math.min(30, 12 + Math.abs(a.y - b.y) * 0.06);
  const [p, q] = [end(a), end(b)];
  // side by side in one column, both ends leave through the same gutter
  const [u, v] = a.side !== b.side ? [p - a.side * bend, q - b.side * bend] : a.side === 1 ? [Math.min(p, q) - bend, Math.min(p, q) - bend] : [Math.max(p, q) + bend, Math.max(p, q) + bend];
  return `M${r1(p)} ${r1(a.y - 6)}C${r1(u)} ${r1(a.y - 6)} ${r1(v)} ${r1(b.y - 6)} ${r1(q)} ${r1(b.y - 6)}`;
}
const r1 = (n: number) => Math.round(n * 10) / 10;
