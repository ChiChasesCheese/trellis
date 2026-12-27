import { ownCards } from "../../../cards";
import type { IndexDomain } from "../../../contract";
import type { TNode } from "../../../tree";
import type { World } from "../../kernel/protocol";
import type { Twig } from "./layout";

export const ROOT = "root";

/** A subject as something to unfold, down to its leaves. */
export function subjectTwig(w: World): Twig {
  const under = (n: TNode): number => n.kids.reduce((s, k) => s + 1 + under(k), 0);
  const node = (n: TNode): Twig => {
    const cards = ownCards(n);
    const names = w.names(n.id);
    const known = n.seen ? Math.min(cards, n.seen.length) : (n.studied ?? 0);
    return {
      key: n.id,
      kind: n.kids.length ? "branch" : "leaf",
      title: n.title,
      ...(n.kids.length ? { cards: n.cards, seen: n.studied ?? 0 } : { cards, seen: known, marks: n.seenIds && names?.length === cards ? names.map((c) => n.seenIds!.has(c.id)) : null }),
      weight: under(n),
      count: n.kids.length,
      kids: () => n.kids.map(node),
    };
  };
  return { key: ROOT, kind: "root", title: w.title, ...sum(w.tree.roots), weight: 0, count: w.tree.roots.length, kids: () => w.tree.roots.map(node) };
}

const sum = (xs: readonly { cards: number; studied?: number | null }[]) => ({ cards: xs.reduce((s, x) => s + x.cards, 0), seen: xs.reduce((s, x) => s + (x.studied ?? 0), 0) });

export const allTwig = (title: string, ds: IndexDomain[]): Twig => ({
  key: ROOT,
  kind: "root",
  title,
  ...sum(ds),
  weight: 0,
  count: ds.length,
  kids: () => ds.map((d) => ({ key: d.id, kind: "subject", title: d.title, cards: d.cards, seen: d.studied ?? 0, count: 0, weight: 0, kids: () => [] })),
});
export const bareTwig = (title: string): Twig => ({ key: ROOT, kind: "root", title, cards: 0, seen: 0, count: 0, weight: 0, kids: () => [] });
