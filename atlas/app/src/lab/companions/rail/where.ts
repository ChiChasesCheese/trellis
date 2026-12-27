import { ownCards } from "../../../cards";
import type { Tree, TNode } from "../../../tree";

export interface Branch {
  /** the branch the leaf hangs from; null when the leaf is a top-level node */
  parent: TNode | null;
  /** readable nodes of the branch around the leaf, in teaching order */
  near: TNode[];
  /** how many more there are on either side */
  before: number;
  after: number;
  /** 1-based place of the leaf in its branch */
  at: number;
  of: number;
}

/** A long branch is cut to what is close by: a couple behind, more ahead, and never "1 more" where that one would fit. */
export function branchAround(tree: Tree, node: TNode, behind = 2, ahead = 5): Branch {
  const parent = node.parent ? (tree.byId.get(node.parent) ?? null) : null;
  const all = (parent ? [parent, ...parent.kids] : tree.roots).filter((n) => ownCards(n) > 0);
  const i = Math.max(0, all.findIndex((n) => n.id === node.id));
  let from = Math.max(0, Math.min(i - behind, all.length - (behind + ahead + 1)));
  let to = Math.min(all.length, Math.max(i + ahead + 1, behind + ahead + 1));
  if (from === 1) from = 0;
  if (to === all.length - 1) to = all.length;
  return { parent, near: all.slice(from, to), before: from, after: all.length - to, at: i + 1, of: all.length };
}
