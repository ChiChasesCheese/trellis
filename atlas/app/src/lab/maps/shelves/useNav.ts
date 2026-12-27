// The arrow keys. On the whole sheet they go to the subject lying that way; inside a subject down and up follow the teaching
// order, right goes in (branch, leaf, its cards) and left comes out again.
import type { Block, Plate } from "./plate";
import type { Cell, Sheet } from "./flow";

export type Dir = "up" | "down" | "left" | "right";

/** The subject next to `from` in a direction: nearest along the way, sideways distance counting double. */
export function besides(plate: Plate, from: string | null, dir: Dir): Block | null {
  const a = from ? plate.byId.get(from) : undefined;
  if (!a) return plate.blocks[0] ?? null;
  const mid = (b: Block) => ({ x: b.x + b.cols * 6, y: b.y + b.rows / 2 });
  const m = mid(a);
  let best: Block | null = null;
  let d = Infinity;
  for (const b of plate.blocks) {
    if (b === a) continue;
    const q = mid(b);
    const ahead = dir === "right" ? b.x - (a.x + a.cols * 12) : dir === "left" ? a.x - (b.x + b.cols * 12) : dir === "down" ? b.y - (a.y + a.rows) : a.y - (b.y + b.rows);
    if (ahead < -0.5) continue;
    const [lo, hi, p, q1] = dir === "left" || dir === "right" ? [a.y, a.y + a.rows, b.y, b.y + b.rows] : [a.x, a.x + a.cols * 12, b.x, b.x + b.cols * 12];
    const apart = Math.max(0, p - hi, lo - q1);
    const off = dir === "left" || dir === "right" ? Math.abs(q.y - m.y) : Math.abs(q.x - m.x);
    const cost = ahead + apart * 4 + off * 0.3;
    if (cost < d) (d = cost), (best = b);
  }
  return best;
}

export type Go = { node: string | null } | { open: string } | { close: true } | { enter: true } | null;

/** `opened`: the chosen leaf shows its cards. */
export function walk(sheet: Sheet, at: string | null, dir: Dir, opened: boolean): Go {
  const c = at ? sheet.byId.get(at) : undefined;
  if (!c) return dir === "left" ? { node: null } : sheet.cells[0] ? { node: sheet.cells[0].n.id } : null;
  const to = (q: Cell | undefined): Go => (q ? { node: q.n.id } : null);
  if (dir === "down") return to(sheet.cells[c.i + 1]);
  if (dir === "up") return to(sheet.cells[c.i - 1]);
  if (dir === "right") return c.n.kids.length ? { node: c.n.kids[0]!.id } : opened ? { enter: true } : { open: c.n.id };
  return opened && !c.n.kids.length ? { close: true } : { node: c.n.parent };
}
