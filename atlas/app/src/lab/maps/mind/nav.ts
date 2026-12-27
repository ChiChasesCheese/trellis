// Where an arrow key goes. Away from the root goes deeper, unfolding on the way; towards it goes back to the
// parent. Up and down stay in the column, so a whole level reads top to bottom.
import type { Picture, Placed } from "./layout";

export type Dir = "up" | "down" | "left" | "right";
export type Step = { to: string } | { open: string } | "out" | null;

export function stepFrom(pic: Picture, key: string, dir: Dir): Step {
  const p = pic.byKey.get(key);
  if (!p) return pic.items[0] ? { to: pic.items[0].t.key } : null;
  if (dir === "up" || dir === "down") {
    const column = pic.items.filter((q) => q.depth === p.depth && q.side === p.side);
    const to = column[column.indexOf(p) + (dir === "down" ? 1 : -1)];
    return to ? { to: to.t.key } : null;
  }
  const side = dir === "right" ? 1 : -1;
  // away from the root goes deeper, towards it goes back
  if (p.parent ? side !== p.side : side === -1 && !pic.both) return p.parent ? { to: p.parent.t.key } : "out";
  if (!p.t.count) return null;
  if (!p.open) return { open: key };
  const kids = pic.items.filter((q) => q.parent === p && q.side === side);
  return kids.length ? { to: nearest(kids, p).t.key } : null;
}
const nearest = (ps: Placed[], p: Placed) => ps.reduce((a, b) => (Math.abs(b.y - p.y) < Math.abs(a.y - p.y) ? b : a));
