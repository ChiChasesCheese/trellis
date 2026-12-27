import { ownCards } from "../../../cards";
import type { IndexDomain } from "../../../contract";
import type { TNode } from "../../../tree";
import type { World } from "../../kernel/protocol";
import type { Twig } from "./layout";

export const ROOT = "root";
export const cardKey = (id: string) => `card/${id}`;
export const cardOf = (key: string): string | null => (key.startsWith("card/") ? key.slice(5) : null);

/** A subject as something to unfold. A node's own cards come before the nodes under it, as they are read. */
export function subjectTwig(w: World): Twig {
  const under = (n: TNode): number => n.kids.reduce((s, k) => s + 1 + under(k), 0);
  const node = (n: TNode): Twig => {
    const cards = ownCards(n);
    const names = w.names(n.id);
    return {
      key: n.id,
      kind: n.kids.length ? "branch" : "leaf",
      title: n.title,
      cards,
      seen: n.seen ? Math.min(cards, n.seen.length) : (n.studied ?? 0),
      weight: under(n),
      count: n.kids.length + (names?.length ?? 0),
      kids: () => [
        ...(names ?? []).map((c): Twig => ({ key: cardKey(c.id), kind: "card", title: c.label ?? c.id, cards: 1, seen: n.seenIds?.has(c.id) ? 1 : 0, count: 0, weight: 0, kids: () => [] })),
        ...n.kids.map(node),
      ],
    };
  };
  return { key: ROOT, kind: "root", title: w.title, cards: 0, seen: 0, weight: 0, count: w.tree.roots.length, kids: () => w.tree.roots.map(node) };
}

export const allTwig = (title: string, ds: IndexDomain[]): Twig => ({
  key: ROOT,
  kind: "root",
  title,
  cards: 0,
  seen: 0,
  weight: 0,
  count: ds.length,
  kids: () => ds.map((d) => ({ key: d.id, kind: "subject", title: d.title, cards: d.cards, seen: d.studied ?? 0, count: 0, weight: 0, kids: () => [] })),
});
export const bareTwig = (title: string): Twig => ({ key: ROOT, kind: "root", title, cards: 0, seen: 0, count: 0, weight: 0, kids: () => [] });
