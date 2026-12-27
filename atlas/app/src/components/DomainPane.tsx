import type { CardStore, LinkState } from "../cardstore";
import { shortTitle } from "../catalogue";
import { useApp } from "../context";
import type { CardLine, DomainDoc } from "../contract";
import { hrefFor } from "../router";
import { useT } from "../strings";
import type { TNode, Tree } from "../tree";
import { CardView } from "./CardView";
import { ReadingPane } from "./ReadingPane";
import { ErrorState, Loading } from "./States";

interface Props {
  domainId: string;
  doc: DomainDoc;
  tree: Tree;
  store: CardStore;
  sel: TNode | null;
  /** the card in the link, its body once read, the node it sits on, and where the read stands meanwhile */
  card: string | null;
  cardObj: CardLine | null;
  cardNode: string | null;
  link: LinkState | null;
  go: (nodeId: string | null) => void;
  goCard: (cardId: string) => void;
  toMap: () => void;
}

/** The reading pane: the card in the link (or why it is not here), else the selected node, else the domain. */
export function DomainPane({ domainId, doc, tree, store, sel, card, cardObj, cardNode, link, go, goCard, toMap }: Props) {
  const { site, external } = useApp();
  const t = useT();
  if (card && cardObj && cardNode)
    return (
      <CardView
        domainId={domainId}
        domainTitle={doc.title}
        tree={tree}
        node={tree.byId.get(cardNode)!}
        card={cardObj}
        siblings={store.bodies.byNode.get(cardNode) ?? [cardObj]}
        external={external}
        go={go}
        toMap={toMap}
        goCard={goCard}
      />
    );
  if (card)
    return (
      <aside class="pane">
        {link?.status === "missing" ? (
          <>
            <p class="empty" data-heading>{t.cardMissing}</p>
            <p class="sec sec--back"><a href={hrefFor({ name: "domain", id: domainId, node: null, card: null })}>{shortTitle(doc.title)}</a></p>
          </>
        ) : link?.status === "error" ? (
          <ErrorState error={link.error} retry={() => store.retryCard(card)} />
        ) : (
          <Loading />
        )}
      </aside>
    );
  return (
    <ReadingPane
      domain={doc}
      tree={tree}
      site={site}
      node={sel}
      cards={{ own: sel ? store.bodies.byNode.get(sel.id) ?? [] : [], state: sel ? store.bodyState(sel.id) : "idle", error: sel ? store.bodyError(sel.id) : null }}
      retryCards={() => sel && store.retryNode(sel.id)}
      external={external}
      hasSnapshot={doc.snapshot_date != null}
      go={go}
      toMap={toMap}
    />
  );
}
