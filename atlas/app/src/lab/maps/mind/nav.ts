// Where an arrow key goes. Away from the root goes deeper, opening what is folded on the way; towards it goes back to the
// parent. Up and down stay in the column, so a whole level reads top to bottom.
import type { Picture, Placed, Twig } from "./layout";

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

/** One level more or less under a node: its shallowest folded level opens, its deepest open one closes. Leaves stay shut unless
 * the node is one itself, so a whole subject ends at its leaves and never becomes a list of thousands of cards. */
export function relevel(top: Twig, open: ReadonlySet<string>, dir: 1 | -1): Set<string> {
  const levels: { t: Twig; open: boolean }[][] = [];
  const walk = (t: Twig, d: number) => {
    if (!t.count) return;
    const is = open.has(t.key);
    (levels[d] ??= []).push({ t, open: is });
    if (is) t.kids().forEach((k) => walk(k, d + 1));
  };
  walk(top, 0);
  const out = new Set(open);
  if (dir === 1) {
    const shut = levels.map((l) => l.filter((x) => !x.open && (x.t === top || x.t.kind !== "leaf"))).find((l) => l.length);
    shut?.forEach((x) => out.add(x.t.key));
    return out;
  }
  // the root itself stays open
  for (let d = levels.length - 1; d >= (top.kind === "root" ? 1 : 0); d--) {
    const on = levels[d]!.filter((x) => x.open);
    if (!on.length) continue;
    on.forEach((x) => out.delete(x.t.key));
    break;
  }
  return out;
}

/** Everything under a node, opened down to the leaves (their cards stay folded), or closed again when it is all open. */
export function unfoldUnder(t: Twig, open: ReadonlySet<string>): Set<string> {
  const under: string[] = [];
  const walk = (x: Twig) => {
    if (!x.count || (x.kind === "leaf" && x !== t)) return;
    under.push(x.key);
    if (x.kind !== "leaf") x.kids().forEach(walk);
  };
  walk(t);
  const out = new Set(open);
  const all = under.every((k) => open.has(k));
  under.forEach((k) => (all && !(k === t.key && t.kind === "root") ? out.delete(k) : out.add(k)));
  return out;
}
