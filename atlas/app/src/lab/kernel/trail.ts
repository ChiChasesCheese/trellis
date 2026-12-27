import { ownCards } from "../../cards";
import type { Tree, TNode } from "../../tree";

/** Nodes with cards of their own, in teaching order (a branch's overview cards come before its children: ADR 0013). */
export function trailOf(tree: Tree): TNode[] {
  const out: TNode[] = [];
  const walk = (ns: TNode[]) => ns.forEach((n) => (ownCards(n) > 0 && out.push(n), walk(n.kids)));
  walk(tree.roots);
  return out;
}
export function around(trail: TNode[], id: string): { prev: TNode | null; next: TNode | null; i: number } {
  const i = trail.findIndex((n) => n.id === id);
  return { i, prev: trail[i - 1] ?? null, next: i < 0 ? null : (trail[i + 1] ?? null) };
}
/** The node to read when a branch without cards of its own is opened: the first one below it on the trail. */
export function firstReadable(trail: TNode[], n: TNode): TNode | null {
  if (ownCards(n) > 0) return n;
  for (const k of n.kids) {
    const hit = firstReadable(trail, k);
    if (hit) return hit;
  }
  return null;
}
/** What to repair first among a node's prerequisites: the least retained, then the least studied. */
export function weakestFirst(tree: Tree, ids: readonly string[]): TNode[] {
  return ids
    .map((id) => tree.byId.get(id))
    .filter((n): n is TNode => !!n)
    .sort((a, b) => (a.hold ?? 0) - (b.hold ?? 0) || (a.reach ?? 0) - (b.reach ?? 0));
}
/** Reading time in minutes: about 350 characters a minute, code and tables skimmed. An estimate, shown as "about". */
export const minutesOf = (cards: { q: string; a: string }[]): number =>
  Math.max(1, Math.round(cards.reduce((s, c) => s + (c.q + c.a).replace(/```[\s\S]*?```|<svg[\s\S]*?<\/svg>/g, " ".repeat(60)).length, 0) / 350));
