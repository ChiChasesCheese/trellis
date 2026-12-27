// Which topics a leaf leads on to. Shared by the reasons on a route and by its closing.
import { ownCards } from "../../../cards";
import type { Tree, TNode } from "../../../tree";

/** a prerequisite counts as kept from here on: the same line the export draws for "ready" */
const KEPT = 0.45;

/** Topics nobody has started that can be read once `through` have been: nothing else is missing for them. */
export function openedBy(tree: Tree, id: string, through: ReadonlySet<string>): TNode[] {
  const met = (r: string) => through.has(r) || (tree.byId.get(r)?.hold ?? 0) >= KEPT;
  return (tree.byId.get(id)?.required_by ?? [])
    .map((r) => tree.byId.get(r))
    .filter((n): n is TNode => !!n && ownCards(n) > 0 && !n.studied && !through.has(n.id) && n.requires.every(met));
}

/** One topic to name when saying what a leaf is for: one it really opens, else the one the most rests on. */
export function named(tree: Tree, n: TNode): string | null {
  const next = (n.required_by ?? []).map((r) => tree.byId.get(r)).filter((x): x is TNode => !!x);
  return (openedBy(tree, n.id, new Set([n.id]))[0] ?? next.sort((a, b) => (b.bearing ?? 0) - (a.bearing ?? 0))[0])?.title ?? null;
}
