import { useEffect, useRef } from "preact/hooks";
import type { Arrival } from "../arrival";
import { cardLabel } from "../cards";
import type { CardStore, LinkState } from "../cardstore";
import { shortTitle } from "../catalogue";
import type { CardLine, DomainDoc } from "../contract";
import type { ResultList } from "../results";
import { fill, useT } from "../strings";
import type { Tree } from "../tree";

interface Where {
  id: string;
  /** the domain's file could not be read */
  failed: boolean;
  doc: DomainDoc | null;
  tree: Tree | null;
  store: CardStore;
  present: boolean;
  node: string | null;
  card: string | null;
  cardObj: CardLine | null;
  cardNode: string | null;
  link: LinkState | null;
  list: ResultList | null;
  waiting: boolean;
  query: string;
  arrive: (a: Arrival) => void;
  say: (words: string) => void;
}

/** Tells the page where the reader is, once there is something to name, and how many a search found. Returns the way to
 * say that the next arrival is a return to the map: it lands on the page's heading, not in the pane below. */
export function useDomainArrival({ id, failed, doc, tree, store, present, node, card, cardObj, cardNode, link, list, waiting, query, arrive, say }: Where): () => void {
  const t = useT();
  const toTop = useRef(false);
  useEffect(() => {
    if (failed) return arrive({ key: `d:${id}:failed`, names: [t.dataFailed] });
    if (!doc || !tree) return;
    const domain = shortTitle(doc.title);
    if (present) return arrive({ key: `present:${id}`, names: [t.present, domain], keepFocus: true });
    if (card) {
      if (cardObj && cardNode) {
        const siblings = store.bodies.byNode.get(cardNode) ?? [cardObj];
        const at = Math.max(0, siblings.findIndex((c) => c.id === card));
        arrive({ key: `c:${card}`, names: [cardLabel(cardObj), domain], count: fill(t.cardPos, { i: at + 1, n: siblings.length }) });
      } else if (link?.status === "missing") arrive({ key: `c:${card}:missing`, names: [t.cardMissing, domain] });
      else if (link?.status === "error") arrive({ key: `c:${card}:failed`, names: [t.dataFailed, domain] });
      return;
    }
    const n = node ? tree.byId.get(node) : undefined;
    const over = n ?? doc;
    arrive({
      key: `n:${id}:${n?.id ?? ""}`,
      names: n ? [n.title, domain] : [domain],
      count: fill(t.stripLabel, { studied: over.studied ?? 0, cards: over.cards }),
      toTop: toTop.current,
    });
    toTop.current = false;
  }, [failed, doc, tree, present, id, node, card, cardObj, cardNode, link?.status, t, arrive]);
  useEffect(() => {
    if (list && !waiting) say(fill(t.resultCount, { n: list.total }));
  }, [list?.total, waiting, query, say]);
  return () => {
    toTop.current = true;
  };
}
