import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { ComponentType } from "preact";
import type { Arrival } from "../arrival";
import { useApp } from "../context";
import { useAsync, useMedia, type Theme } from "../hooks";
import { ancestors, buildTree, hasCardRows, openSet, type CardLevel } from "../tree";
import { cardLabel, ownCards } from "../cards";
import { useCardStore } from "../cardstore";
import { fill, useT } from "../strings";
import { searchList } from "../results";
import { shortTitle } from "../catalogue";
import { hrefFor } from "../router";
import { TreeTable } from "./TreeTable";
import { ReadingPane } from "./ReadingPane";
import { CardView } from "./CardView";
import { Present } from "./Present";
import { Loading, ErrorState, Skeleton } from "./States";
import { Results } from "./Results";
import { Strip } from "./Strip";
import type { MapProps } from "./MindMap";
import "./DomainPage.css";

type View = "map" | "table";
const DEPTHS = [2, 3, 4, 99];
const NONE = new Set<string>();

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

export function DomainPage({ id, node, card, present, query, onQuery, theme, arrive, say }: Props) {
  const { loader, site, external } = useApp();
  const t = useT();
  const [dom, retry] = useAsync(() => loader.domain(id), [id]);
  const narrow = useMedia("(max-width: 700px)");
  // stacked layout: an open card goes above the map, in the document as on the screen
  const stacked = useMedia("(max-width: 1100px)");
  const [picked, setPicked] = useState<View | null>(null);
  const view: View = picked ?? (narrow ? "table" : "map");
  const [depth, setDepth] = useState(site.expand_depth);
  const [cardLevel, setCardLevel] = useState(true);
  // what the reader opened or closed by hand, kept as intent (open / closed), not as a flip of the default: a flip
  // undid itself the moment the default caught up (select a node under a branch opened by hand, and it closed)
  const [over, setOver] = useState<Map<string, boolean>>(new Map());
  const [MapView, setMapView] = useState<ComponentType<MapProps> | null>(null);
  const [mapErr, setMapErr] = useState<Error | null>(null);

  const doc = dom.status === "ok" ? dom.data : null;
  const tree = useMemo(() => (doc ? buildTree(doc.nodes) : null), [doc]);
  const store = useCardStore(loader, id, tree, doc?.card_files, doc?.card_where, doc?.card_find);
  const cl = useMemo<CardLevel>(() => ({ on: cardLevel, index: store.index, state: store.state }), [cardLevel, store.index, store.state]);

  // the row (list entry) is enough to place a card in the tree; its body (front and back) is read for the page
  const cardRow = card ? store.index.byId.get(card) ?? null : null;
  const cardObj = card ? store.bodies.byId.get(card) ?? null : null;
  const cardNode = cardRow && tree?.byId.has(cardRow.node) ? cardRow.node : null;
  const selected = cardNode ?? (node && tree?.byId.has(node) ? node : null);
  // searching reads the find index (every card's label) once per domain, never before
  useEffect(() => {
    if (query.trim() && cardLevel && doc?.card_find && tree?.roots[0]) store.requestRows(tree.roots[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, cardLevel, tree, store.requestRows]);
  // a search is a list of its own (Results); it never changes which branches of the tree are open
  const searching = query.trim().length > 0;
  const list = useMemo(() => (tree && searching ? searchList(tree, query, cardLevel ? store.index : null) : null), [tree, query, searching, cardLevel, store.index]);
  const waiting = searching && cardLevel && !!doc && doc.cards > 0 && !!tree?.roots[0] && !["ok", "error"].includes(store.state(tree.roots[0].id));
  const base = useMemo(() => {
    if (!tree) return NONE;
    const o = openSet(tree, depth, selected, null);
    if (cardNode) o.add(cardNode); // a selected card is seen inside its node
    return o;
  }, [tree, depth, selected, cardNode]);
  const open = useMemo(() => {
    const o = new Set(base);
    over.forEach((isOpen, x) => (isOpen ? o.add(x) : o.delete(x)));
    return o;
  }, [base, over]);
  useEffect(() => setOver(new Map()), [id, depth]);
  // a new selection is brought into view: a branch closed by hand reopens when something inside it is selected, and
  // can be closed again afterwards (the base already holds the selection's path; only a closing intent hides it)
  useEffect(() => {
    if (!tree || !selected) return;
    const path = [...ancestors(tree, selected).map((a) => a.id), ...(cardNode ? [cardNode] : [])];
    setOver((m) => {
      if (!path.some((x) => m.get(x) === false)) return m;
      const n = new Map(m);
      for (const x of path) if (n.get(x) === false) n.delete(x);
      return n;
    });
  }, [tree, selected, cardNode]);

  useEffect(() => {
    if (view !== "map" || MapView || present) return;
    import("./MindMap").then((m) => setMapView(() => m.default), (e) => setMapErr(e instanceof Error ? e : new Error(String(e))));
  }, [view, MapView, present]);

  const sel = selected && tree ? tree.byId.get(selected)! : null;

  // Cards are read only when something needs them: an opened node that has cards, the selected node, a card in the link.
  useEffect(() => {
    // wait for the domain doc: before it, nobody knows the branch files and the whole domain would be read
    if (card && !cardObj && doc) {
      store.requestCard(card);
      if (doc.card_find && tree?.roots[0]) store.requestRows(tree.roots[0].id); // its neighbours' rows, read alongside
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, cardObj, doc, store.requestCard]);
  useEffect(() => {
    if (!tree || !cardLevel) return;
    for (const nid of open) {
      const n = tree.byId.get(nid);
      if (n && hasCardRows(n, cl)) store.requestRows(nid);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, open, cardLevel, store.requestRows]);
  useEffect(() => {
    if (sel && ownCards(sel) > 0) store.requestNode(sel.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel?.id, store.requestNode]);

  // on a narrow screen the reading pane sits under the map: bring it into view when the selection changes
  const first = useRef(true);
  const back = useRef(false);
  useEffect(() => {
    const narrowPane = window.innerWidth <= 1100;
    if (first.current) {
      first.current = false;
      // a link straight to a card on a phone: the card, not the tree above it, is what the reader came for
      if (!narrowPane || !card) return;
      // wait until the card is there and the tree above it has stopped growing (the leaf unfolds once its cards load)
      // the reader scrolling or leaving first ends the wait: the page never jumps under their finger
      let tries = 0, last = NaN, still = 0, stop = false, frame = 0;
      const quit = () => (stop = true);
      const events = ["wheel", "touchstart", "keydown"] as const;
      events.forEach((e) => window.addEventListener(e, quit, { passive: true, once: true }));
      const wait = () => {
        if (stop) return;
        const whole = document.querySelector(".pane .ix--whole");
        const top = whole ? whole.getBoundingClientRect().top + window.scrollY : NaN;
        still = whole && Math.abs(top - last) < 1 ? still + 1 : 0;
        last = top;
        if (still >= 5) document.querySelector(".pane")?.scrollIntoView?.({ block: "start" });
        else if (++tries < 180) frame = requestAnimationFrame(wait);
      };
      frame = requestAnimationFrame(wait);
      return () => {
        stop = true;
        cancelAnimationFrame(frame);
        events.forEach((e) => window.removeEventListener(e, quit));
      };
    }
    if (back.current) {
      // "回到地图": the reader asked for the map, not for the pane
      back.current = false;
      window.scrollTo?.({ top: 0 });
      return;
    }
    // no room is added below a short card: the page scrolls as far as it goes and the pane ends at the screen's foot
    if (narrowPane && (node || card)) document.querySelector(".pane")?.scrollIntoView?.({ block: "start" });
  }, [node, card]);

  // a link straight to a card: its leaf is unfolded once the card has loaded, and that one change is refitted
  const linked = useRef(card);
  const [deepFit, setDeepFit] = useState(false);
  useEffect(() => {
    if (linked.current && cardNode && !deepFit) setDeepFit(true);
  }, [cardNode, deepFit]);

  // the reader asked for the map: the next arrival lands on the page's heading, not in the pane below
  const toTop = useRef(false);
  const link = card && !cardObj ? store.linkState(card) : null;
  useEffect(() => {
    if (!doc || !tree) return;
    const domain = shortTitle(doc.title);
    if (present) return arrive({ key: `present:${id}`, names: [domain], keepFocus: true });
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
  }, [doc, tree, present, id, node, card, cardObj, cardNode, link?.status, t, arrive]);
  useEffect(() => {
    if (list && !waiting) say(fill(t.resultCount, { n: list.total }));
  }, [list?.total, waiting, query, say]);

  const goTo = (hash: string) => {
    location.hash = hash;
  };
  const go = (nodeId: string | null) => goTo(hrefFor({ name: "domain", id, node: nodeId, card: null }));
  // under the map (<= 1100 px): from a card to its node with the map framed on it, from a node to the top of the page
  const toMap = () => {
    if (card && cardNode) {
      back.current = true;
      toTop.current = true;
      go(cardNode);
    } else window.scrollTo?.({ top: 0 });
  };
  const goCard = (cardId: string) => goTo(hrefFor({ name: "domain", id, node: null, card: cardId }));
  // choosing a result: the query clears so the tree comes back, with the choice selected (and framed)
  const pickNode = (nodeId: string) => (onQuery(""), go(nodeId));
  const pickCard = (cardId: string) => (onQuery(""), goCard(cardId));
  const toggle = (nid: string) =>
    setOver((m) => {
      const n = new Map(m);
      n.set(nid, !open.has(nid));
      return n;
    });
  const depths = DEPTHS.includes(site.expand_depth) ? DEPTHS : [...DEPTHS, site.expand_depth].sort((a, b) => a - b);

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

  if (present) return <Present domain={doc} tree={tree} exit={() => (location.hash = hrefFor({ name: "domain", id, node: null, card: null }))} />;

  const hasSnapshot = doc.snapshot_date != null;
  const paneFirst = stacked && !!card;
  const pane = card && cardObj && cardNode ? (
        <CardView
          domainId={id}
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
      ) : card ? (
        <aside class="pane">
          {link?.status === "missing" ? (
            <>
              <p class="empty" data-heading>{t.cardMissing}</p>
              <p class="sec sec--back"><a href={hrefFor({ name: "domain", id, node: null, card: null })}>{shortTitle(doc.title)}</a></p>
            </>
          ) : link?.status === "error" ? (
            <ErrorState error={link.error} retry={() => store.retryCard(card)} />
          ) : (
            <Loading />
          )}
        </aside>
      ) : (
        <ReadingPane
          domain={doc}
          tree={tree}
          site={site}
          node={sel}
          cards={{ own: sel ? store.bodies.byNode.get(sel.id) ?? [] : [], state: sel ? store.bodyState(sel.id) : "idle", error: sel ? store.bodyError(sel.id) : null }}
          retryCards={() => sel && store.retryNode(sel.id)}
          external={external}
          hasSnapshot={hasSnapshot}
          go={go}
          toMap={toMap}
        />
      );
  return (
    <>
      {paneFirst && pane}
      <main class="main" id="main">
        <div class="bar">
          <h1 data-heading={!card && !sel ? true : undefined}>{shortTitle(doc.title)}</h1>
          <div class="seg" role="group" aria-label={t.viewLabel}>
            <button aria-pressed={view === "map"} onClick={() => setPicked("map")}>{t.viewMap}</button>
            <button aria-pressed={view === "table"} onClick={() => setPicked("table")}>{t.viewTable}</button>
          </div>
          <label class="depth">
            {t.depthLabel}
            <select class="select" value={depth} onChange={(e) => setDepth(Number((e.target as HTMLSelectElement).value))}>
              {depths.map((v) => (
                <option key={v} value={v}>{v === 99 ? t.depthAll : fill(t.depthN, { n: v })}</option>
              ))}
            </select>
          </label>
          <button class="btn btn--toggle" aria-pressed={cardLevel} title={t.cardLevelHint} onClick={() => setCardLevel(!cardLevel)}>
            {t.cardLevel}
          </button>
          <a class="btn btn--link wide-only" href={hrefFor({ name: "present", id })}>{t.present}</a>
        </div>
        {!doc.nodes.length && <p class="empty notice">{t.noNodes}</p>}
        {doc.nodes.length > 0 && !doc.cards && <p class="empty notice">{t.noCardsDomain}</p>}
        {doc.nodes.length > 0 && !hasSnapshot && <p class="empty notice"><b>{t.noSnapshotBold}</b>{t.noSnapshotRest}</p>}
        {list && !list.total && !waiting && <p class="empty notice">{fill(t.noMatch, { q: query.trim() })}</p>}
        {node && tree && !tree.byId.has(node) && <p class="empty notice" role="status">{fill(t.nodeMissing, { id: node })}</p>}
        <div class={`stage stage--${searching ? "results" : view}`}>
          {searching && list ? (
            <Results domainId={id} query={query} list={list} waiting={waiting} onNode={pickNode} onCard={pickCard} onClear={() => onQuery("")} />
          ) : view === "map" ? (
            mapErr ? (
              // the usual cause is a redeploy that took this build's chunk away, and a failed import stays failed
              <p class="empty notice">
                {fill(t.mapFailed, { msg: mapErr.message })}{" "}
                <button class="btn" onClick={() => location.reload()}>{t.reload}</button>
              </p>
            ) : MapView ? (
              <>
                <MapView
                  title={doc.title}
                  studied={doc.studied ?? null}
                  cards={doc.cards}
                  tree={tree}
                  open={open}
                  selected={selected}
                  selectedCard={cardNode ? card : null}
                  fitKey={`${depth}|${deepFit ? 1 : 0}`}
                  theme={theme}
                  cl={cl}
                  onSelect={go}
                  onSelectCard={goCard}
                  onToggle={toggle}
                  onRetryCards={store.retryRows}
                />
                <div class="key" aria-hidden="true">
                  {([[0, t.keyNone], [1, t.keyLow], [3, t.keyHalf], [5, t.keyAll]] as [number, string][]).map(([l, label]) => (
                    <span key={l}>
                      <span class="strip" style={`--fill:var(--leaf-${l || 1})`}><i class={l ? "on" : ""} /></span>
                      {label}
                    </span>
                  ))}
                  <span><Strip studied={0} cards={0} />{t.keyNoCards}</span>
                </div>
              </>
            ) : (
              <Skeleton what={t.loadingMap} />
            )
          ) : (
            <TreeTable
              tree={tree}
              open={open}
              selected={selected}
              selectedCard={cardNode ? card : null}
              cl={cl}
              onSelect={go}
              onSelectCard={goCard}
              onToggle={toggle}
              onRetryCards={store.retryRows}
            />
          )}
        </div>
      </main>
      {!paneFirst && pane}
    </>
  );
}
