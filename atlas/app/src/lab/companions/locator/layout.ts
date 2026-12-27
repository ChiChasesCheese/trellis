// The picture's geometry: every leaf of a branch as rows of card marks, ten to a row like the plate, in teaching order down
// one to three columns. The largest marks that fit win; a branch too big for the space gives way to the part of it around you.
import { ownCards } from "../../../cards";
import { ancestors, type TNode, type Tree } from "../../../tree";

export const SLOTS = 10;
/** left of each column: where the way you came is drawn */
export const GUTTER = 11;
const BETWEEN = 7;
const PITCHES = [9, 8, 7, 6, 5];

export interface Spot {
  n: TNode;
  cards: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Mini {
  of: TNode;
  spots: Spot[];
  /** distance between marks across and down */
  dx: number;
  dy: number;
  h: number;
}

/** Leaves under `n` with cards of their own, `n` first if it has any. */
export function leavesOf(n: TNode): TNode[] {
  return [...(ownCards(n) > 0 ? [n] : []), ...n.kids.flatMap(leavesOf)];
}

function set(of: TNode, leaves: TNode[], w: number, h: number, dy: number, cols: number): Mini | null {
  const col = (w - (cols - 1) * BETWEEN) / cols;
  const dx = Math.min(16, (col - GUTTER) / SLOTS);
  const spots: Spot[] = [];
  let [c, y, tall] = [0, 0, 0];
  leaves.forEach((n, i) => {
    const cards = ownCards(n);
    const own = Math.ceil(cards / SLOTS) * dy;
    if (y > 0) y += n.parent === leaves[i - 1]!.parent ? dy * 0.6 : dy * 1.5;
    if (y > 0 && y + own > h) (c += 1), (y = 0);
    spots.push({ n, cards, x: c * (col + BETWEEN) + GUTTER, y, w: Math.min(cards, SLOTS) * dx, h: own });
    y += own;
    tall = Math.max(tall, y);
  });
  return c < cols && tall <= h ? { of, spots, dx, dy, h: tall } : null;
}

function fit(of: TNode, leaves: TNode[], w: number, h: number): Mini | null {
  for (const dy of PITCHES)
    for (const cols of [1, 2, 3]) {
      const m = set(of, leaves, w, h, dy, cols);
      if (m) return m;
    }
  return null;
}

/** The widest branch around `node` that can be drawn in the space given. */
export function layMini(tree: Tree, node: TNode, w: number, h: number): Mini {
  const up = [...ancestors(tree, node.id).reverse(), node];
  for (const of of up) {
    const m = fit(of, leavesOf(of), w, h);
    if (m) return m;
  }
  // even the nearest branch is too big: as many leaves on both sides of this one as fit
  const of = up.at(-2) ?? node;
  const all = leavesOf(of);
  const at = all.indexOf(node);
  for (let r = Math.min(40, all.length); r > 0; r = Math.floor(r / 2)) {
    const m = fit(of, all.slice(Math.max(0, at - r), at + r + 1), w, h);
    if (m) return m;
  }
  const only: Spot = { n: node, cards: ownCards(node), x: GUTTER, y: 0, w: w - GUTTER, h };
  return { of: node, spots: [only], dx: (w - GUTTER) / SLOTS, dy: h / Math.max(1, Math.ceil(only.cards / SLOTS)), h };
}

/** The leaf, and the card in it, under a point; the gap between two leaves belongs to the nearer one. */
export function hit(m: Mini, x: number, y: number): { spot: Spot; card: number | null } | null {
  const near = m.spots.filter((s) => x >= s.x - GUTTER && x < s.x + SLOTS * m.dx + 2);
  let best: Spot | null = null;
  let off = m.dy;
  for (const s of near) {
    const d = Math.max(s.y - y, y - s.y - s.h, 0);
    if (d < off) (off = d), (best = s);
  }
  if (!best) return null;
  const [c, r] = [Math.floor((x - best.x) / m.dx), Math.floor((y - best.y) / m.dy)];
  const i = r * SLOTS + c;
  return { spot: best, card: c >= 0 && c < SLOTS && r >= 0 && i < best.cards ? i : null };
}

/** Marks as one path: `which` picks them by place. */
export function marks(m: Mini, s: Spot, which: (i: number) => boolean): string {
  const [w, h] = [m.dx - Math.min(2, m.dx * 0.28), m.dy - Math.min(2, m.dy * 0.3)];
  let d = "";
  for (let i = 0; i < s.cards; i++)
    if (which(i)) d += `M${r1(s.x + (i % SLOTS) * m.dx)} ${r1(s.y + Math.floor(i / SLOTS) * m.dy)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
  return d;
}

/** The way from the leaf read before this one, through the space left of the marks. */
export function way(a: Spot, b: Spot, dy: number): string {
  const [ax, ay, bx, by] = [a.x - 4, a.y + (dy - 2) / 2, b.x - 6, b.y + (dy - 2) / 2];
  const out = Math.min(ax, bx) - 8;
  return `M${r1(ax)} ${r1(ay)}C${r1(a.x === b.x ? out : ax - 8)} ${r1(ay)} ${r1(a.x === b.x ? out : bx - 8)} ${r1(by)} ${r1(bx)} ${r1(by)}`;
}

/** For the strip: at most `max` leaves of the branch, this one among them. */
export function windowed(leaves: TNode[], at: number, max: number): TNode[] {
  const from = Math.max(0, Math.min(at - (max >> 1), leaves.length - max));
  return leaves.slice(from, from + max);
}
const r1 = (n: number) => Math.round(n * 10) / 10;
