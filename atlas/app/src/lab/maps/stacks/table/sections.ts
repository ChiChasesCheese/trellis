// A subject's tree, read as what lies on the table: stacks of cards, grouped in sections, grouped in bands.
import { ownCards } from "../../../../cards";
import type { TNode, Tree } from "../../../../tree";

export interface Stack {
  id: string;
  title: string;
  /** cards that sit on this node itself: the height of the stack. 0 = a place where nothing is written yet */
  cards: number;
  studied: number;
  core: boolean;
  weak: boolean;
}
/** Stacks that share a parent. */
export interface Section {
  id: string;
  title: string;
  stacks: Stack[];
}
/** A top-level branch. `deep`: it has sections of its own below it, so it gets a line of its own. */
export interface Band {
  id: string;
  title: string;
  deep: boolean;
  sections: Section[];
}

const stackOf = (n: TNode): Stack => {
  const cards = ownCards(n);
  const below = n.kids.reduce((a, k) => a + (k.studied ?? 0), 0);
  return { id: n.id, title: n.title, cards, studied: Math.min(cards, n.seenIds?.size ?? Math.max(0, (n.studied ?? 0) - below)), core: n.core, weak: n.flags.includes("weak") };
};

/** Teaching order throughout: a branch's own cards, then its leaves, then its branches. */
export function bandsOf(tree: Tree): Band[] {
  return tree.roots.map((root) => {
    const sections: Section[] = [];
    const walk = (n: TNode) => {
      const leaves = n.kids.filter((k) => !k.kids.length);
      const stacks = [...(ownCards(n) > 0 || !n.kids.length ? [n] : []), ...leaves].map(stackOf);
      if (stacks.length) sections.push({ id: n.id, title: n.title, stacks });
      n.kids.filter((k) => k.kids.length).forEach(walk);
    };
    walk(root);
    return { id: root.id, title: root.title, deep: sections.some((s) => s.id !== root.id), sections };
  });
}
