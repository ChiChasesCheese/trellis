import { useMemo, useRef, useState } from "preact/hooks";
import type { Arrival } from "../arrival";
import { useCardStore, type LinkState } from "../cardstore";
import { shortTitle } from "../catalogue";
import { ContentLangCtx, langTag, useApp } from "../context";
import { useCardRequests } from "../domain/useCardRequests";
import { useDomainArrival } from "../domain/useDomainArrival";
import { useMapView } from "../domain/useMapView";
import { useOpenNodes } from "../domain/useOpenNodes";
import { usePaneScroll } from "../domain/usePaneScroll";
import { useSearch } from "../domain/useSearch";
import { useAsync, useMedia, type Theme } from "../hooks";
import { domainHref } from "../router";
import { fill, useT } from "../strings";
import { buildTree, type CardLevel } from "../tree";
import { DomainPane } from "./DomainPane";
import { DomainToolbar, type View } from "./DomainToolbar";
import { MapStage } from "./MapStage";
import { Present } from "./Present";
import { Results } from "./Results";
import { ErrorState, Skeleton } from "./States";
import { TreeTable } from "./TreeTable";
import "./DomainPage.css";

interface Props {
  id: string;
  node: string | null;
  card: string | null;
  present: boolean;
  query: string;
  onQuery: (q: string) => void;
  theme: Theme;
  arrive: (a: Arrival) => void;
  say: (words: string) => void;
}

/** One domain: its data, what the route and the reader have chosen in it, and where each part of the page goes. */
export function DomainPage({ id, node, card, present, query, onQuery, theme, arrive, say }: Props) {
  const { loader, site } = useApp();
  const t = useT();
  const [dom, retry] = useAsync(() => loader.domain(id), [id]);
  const paged = useRef(false);
  if (!present) paged.current = true;
  const narrow = useMedia("(max-width: 700px)");
  // stacked layout: an open card goes above the map, in the document as on the screen
  const stacked = useMedia("(max-width: 1100px)");
  const [picked, setPicked] = useState<View | null>(null);
  const view: View = picked ?? (narrow ? "table" : "map");
  const [depth, setDepth] = useState(site.expand_depth);
  const [cardLevel, setCardLevel] = useState(true);

  const doc = dom.status === "ok" ? dom.data : null;
  const tree = useMemo(() => (doc ? buildTree(doc.nodes) : null), [doc]);
  const store = useCardStore(loader, id, tree, doc?.card_files, doc?.card_where, doc?.card_find);
  const cl = useMemo<CardLevel>(() => ({ on: cardLevel, index: store.index, state: store.state }), [cardLevel, store.index, store.state]);

  // the row (list entry) is enough to place a card in the tree; its body (front and back) is read for the page
  const cardRow = card ? store.index.byId.get(card) ?? null : null;
  const cardObj = card ? store.bodies.byId.get(card) ?? null : null;
  const cardNode = cardRow && tree?.byId.has(cardRow.node) ? cardRow.node : null;
  const selected = cardNode ?? (node && tree?.byId.has(node) ? node : null);
  const sel = selected && tree ? tree.byId.get(selected)! : null;
  // a body whose node is not in this tree (two deploys, foreign data) has no place to be shown
  const link: LinkState | null = !card || (cardObj && cardNode) ? null : cardObj ? { status: "missing" } : store.linkState(card);

  const { searching, list, waiting } = useSearch(doc, tree, store, query, cardLevel);
  const { open, toggle } = useOpenNodes(id, tree, depth, selected, cardNode);
  const map = useMapView(view === "map" && !present, card, cardNode);
  useCardRequests({ doc, tree, store, cl, open, sel, card, hasBody: !!cardObj, searching: query });
  const scrollToTopNext = usePaneScroll(node, card);
  const arriveAtTopNext = useDomainArrival({ id, failed: dom.status === "error", doc, tree, store, present, node, card, cardObj, cardNode, link, list, waiting, query, arrive, say });

  if (dom.status === "loading")
    return (
      <main class="main" id="main">
        <Skeleton />
      </main>
    );
  if (dom.status === "error" || !doc || !tree)
    return (
      <main class="main" id="main">
        <ErrorState error={dom.status === "error" ? dom.error : new Error(t.emptyData)} retry={retry} />
      </main>
    );
  // back to where the slides were opened, or, from a link straight to them, on to the map in their place in the history
  const leave = () => (paged.current ? history.back() : location.replace(domainHref(id)));
  if (present)
    return (
      <ContentLangCtx.Provider value={langTag(doc.lang)}>
        <Present domain={doc} tree={tree} exit={leave} />
      </ContentLangCtx.Provider>
    );

  const go = (nodeId: string | null) => {
    location.hash = domainHref(id, nodeId ? { node: nodeId } : {});
  };
  const goCard = (cardId: string) => {
    location.hash = domainHref(id, { card: cardId });
  };
  // under the map (<= 1100 px): from a card to its node with the map framed on it, from a node to the top of the page
  const toMap = () => {
    if (card && cardNode) {
      scrollToTopNext();
      arriveAtTopNext();
      go(cardNode);
    } else window.scrollTo?.({ top: 0 });
  };
  // choosing a result: the query clears so the tree comes back, with the choice selected (and framed)
  // the search box lets go of the focus, so the arrival can put it on what was chosen
  const endSearch = () => ((document.activeElement as HTMLElement | null)?.blur(), onQuery(""));
  const pickNode = (nodeId: string) => (endSearch(), go(nodeId));
  const pickCard = (cardId: string) => (endSearch(), goCard(cardId));
  // the tree as both views draw it
  const chosen = { tree, open, selected, selectedCard: cardNode ? card : null, cl, onSelect: go, onSelectCard: goCard, onToggle: toggle, onRetryCards: store.retryRows };

  const paneFirst = stacked && !!card;
  // keyed, like <main>: turning a tablet moves the pane, and an opened card must stay open
  const pane = <DomainPane key="pane" domainId={id} doc={doc} tree={tree} store={store} sel={sel} card={card} cardObj={cardObj} cardNode={cardNode} link={link} goCard={goCard} toMap={toMap} />;
  return (
    <ContentLangCtx.Provider value={langTag(doc.lang)}>
      {paneFirst && pane}
      <main key="main" class="main" id="main">
        <DomainToolbar
          domainId={id}
          title={shortTitle(doc.title)}
          isHeading={!card && !sel}
          view={view}
          onView={setPicked}
          depth={depth}
          onDepth={setDepth}
          defaultDepth={site.expand_depth}
          cardLevel={cardLevel}
          onCardLevel={setCardLevel}
        />
        {!doc.nodes.length && <p class="empty notice">{t.noNodes}</p>}
        {doc.nodes.length > 0 && !doc.cards && <p class="empty notice">{t.noCardsDomain}</p>}
        {doc.nodes.length > 0 && doc.snapshot_date == null && <p class="empty notice"><b>{t.noSnapshotBold}</b>{t.noSnapshotRest}</p>}
        {list && !list.total && !waiting && <p class="empty notice">{fill(t.noMatch, { q: query.trim() })}</p>}
        {node && !tree.byId.has(node) && <p class="empty notice" role="status">{fill(t.nodeMissing, { id: node })}</p>}
        <div class={`stage stage--${searching ? "results" : view}`}>
          {searching && list ? (
            <Results domainId={id} query={query} list={list} waiting={waiting} onNode={pickNode} onCard={pickCard} onClear={() => onQuery("")} />
          ) : view === "map" ? (
            <MapStage {...chosen} MapView={map.MapView} error={map.error} title={doc.title} studied={doc.studied ?? null} cards={doc.cards} fitKey={`${depth}|${map.deepFit ? 1 : 0}`} theme={theme} />
          ) : (
            <TreeTable {...chosen} />
          )}
        </div>
      </main>
      {!paneFirst && pane}
    </ContentLangCtx.Provider>
  );
}
