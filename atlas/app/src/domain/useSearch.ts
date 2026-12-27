import { useMemo } from "preact/hooks";
import type { CardStore } from "../cardstore";
import type { DomainDoc } from "../contract";
import { searchList } from "../results";
import type { Tree } from "../tree";

/** A search is a list of its own (Results); it never changes which branches of the tree are open. */
export function useSearch(doc: DomainDoc | null, tree: Tree | null, store: CardStore, query: string, cardLevel: boolean) {
  const searching = query.trim().length > 0;
  const list = useMemo(() => (tree && searching ? searchList(tree, query, cardLevel ? store.index : null) : null), [tree, query, searching, cardLevel, store.index]);
  // the card list is still being read: more rows may follow
  const waiting = searching && cardLevel && !!doc && doc.cards > 0 && !!tree?.roots[0] && !["ok", "error"].includes(store.state(tree.roots[0].id));
  return { searching, list, waiting };
}
