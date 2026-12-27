import { useEffect } from "preact/hooks";
import { ownCards } from "../cards";
import type { CardStore } from "../cardstore";
import type { DomainDoc } from "../contract";
import { hasCardRows, type CardLevel, type TNode, type Tree } from "../tree";

interface Needs {
  doc: DomainDoc | null;
  tree: Tree | null;
  store: CardStore;
  cl: CardLevel;
  open: Set<string>;
  sel: TNode | null;
  card: string | null;
  /** the body of the card in the link, once it has been read */
  hasBody: boolean;
  searching: string;
}

/** Cards are read only when something needs them: a search, a card in the link, an opened node that has cards, the
 * selected node. */
export function useCardRequests({ doc, tree, store, cl, open, sel, card, hasBody, searching }: Needs): void {
  // searching reads the find index (every card's label) once per domain, never before
  useEffect(() => {
    if (searching.trim() && cl.on && doc?.card_find && tree?.roots[0]) store.requestRows(tree.roots[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, cl.on, tree, store.requestRows]);
  useEffect(() => {
    // wait for the domain doc: before it, nobody knows the branch files and the whole domain would be read
    if (card && !hasBody && doc) {
      store.requestCard(card);
      if (doc.card_find && tree?.roots[0]) store.requestRows(tree.roots[0].id); // its neighbours' rows, read alongside
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, hasBody, doc, store.requestCard]);
  useEffect(() => {
    if (!tree || !cl.on) return;
    for (const nid of open) {
      const n = tree.byId.get(nid);
      if (n && hasCardRows(n, cl)) store.requestRows(nid);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, open, cl.on, store.requestRows]);
  useEffect(() => {
    if (sel && ownCards(sel) > 0) store.requestNode(sel.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel?.id, store.requestNode]);
}
