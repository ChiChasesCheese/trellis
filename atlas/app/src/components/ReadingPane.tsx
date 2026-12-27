import { useContentLang } from "../context";
import type { CardLine, DomainDoc, Site } from "../contract";
import type { Tree, TNode } from "../tree";
import { summaryOf } from "../tree";
import { ownCards } from "../cards";
import { shortTitle } from "../catalogue";
import { domainHref, hrefFor } from "../router";
import { pct, ticks } from "../strip";
import { safeHttpUrl } from "../sanitize";
import { fill, useT, type Strings } from "../strings";
import { Strip } from "./Strip";
import { CardStack } from "./CardStack";
import { Loading, ErrorState } from "./States";
import { NextPanel } from "./NextPanel";
import { BackToMap, Crumb } from "./Crumb";
import "./ReadingPane.css";

interface Props {
  domain: DomainDoc;
  tree: Tree;
  site: Site;
  node: TNode | null;
  /** the cards on this node and how loading them is going */
  cards: { own: CardLine[]; state: "idle" | "loading" | "error" | "ok"; error: Error | null };
  retryCards: () => void;
  external: boolean;
  hasSnapshot: boolean;
  /** the way back up to the map when the pane sits under it */
  toMap: () => void;
}

function Links({ domain, tree, ids }: { domain: string; tree: Tree; ids: string[] }) {
  const content = useContentLang();
  const items = ids.map((id) => tree.byId.get(id)).filter((x): x is TNode => !!x);
  if (!items.length) return null;
  return (
    <ul class="kids kids--plain" lang={content}>
      {items.map((n) => (
        <li key={n.id}>
          <a href={domainHref(domain, { node: n.id })}>{n.title}</a>
        </li>
      ))}
    </ul>
  );
}

/** The pane header's strip, with its scale said aloud when a tick stands for more than one card (elsewhere the title says it). */
export function PaneStrip({ studied, cards }: { studied: number | null | undefined; cards: number }) {
  const t = useT();
  const per = ticks(studied, cards, PANE_TICKS).per;
  return (
    <div class="strip-row">
      <Strip studied={studied} cards={cards} max={PANE_TICKS} big />
      {per != null && per > 1 && <span class="scale">{fill(t.stripScale, { per })}</span>}
    </div>
  );
}

const PANE_TICKS = 32;

function weakText(t: Strings, site: Site): string {
  const th = site.thresholds;
  return th ? fill(t.weakLineT, { min: th.min_seen, weak: Math.round(th.weak_below * 100) + "%" }) : t.weakLine;
}

export function ReadingPane({ domain, tree, site, node, cards, retryCards, external, hasSnapshot, toMap }: Props) {
  const t = useT();
  const content = useContentLang();
  if (!node) {
    const r = domain.studied ?? 0;
    return (
      <aside class="pane">
        <h2 lang={content}>{shortTitle(domain.title)}</h2>
        <div class="figure">
          {domain.cards ? <b>{r}</b> : null}
          <span>{domain.cards ? fill(t.figureStudied, { n: domain.cards }) : t.noCardsYet}</span>
        </div>
        <PaneStrip studied={domain.studied} cards={domain.cards} />
        {hasSnapshot && domain.studied ? <p class="line">{fill(t.holdLine, { pct: pct(domain.hold) })}</p> : null}
        {!hasSnapshot && <p class="line">{t.noDataLine}</p>}
        {!domain.cards && <p class="empty" style="margin-top:var(--s4)">{t.noCardsDomain}</p>}
        {site.show_next && domain.next && <NextPanel domain={domain} tree={tree} />}
        {/* no list of the branches here: they are the map's (and the table's) first ring, right beside this pane */}
        <p class="sec">
          <a href={hrefFor({ name: "present", id: domain.id })}>{t.presentWhole}</a>
        </p>
      </aside>
    );
  }

  const flags = node.flags;
  const sealedBy = (node.sealed_by ?? []).map((id) => tree.byId.get(id)?.title ?? id);
  const own = cards.own;
  const isLeaf = node.kids.length === 0;
  // the node's own cards, not its subtree's: a branch whose cards all sit on its children has no stack of its own
  const cardSection = ownCards(node) === 0 ? (
    isLeaf ? (
      <>
        <p class="sec">{t.secCards}</p>
        <p class="empty">{t.nodeNoCards}</p>
      </>
    ) : null
  ) : cards.state === "error" ? (
    <>
      <p class="sec">{t.secCards}</p>
      <ErrorState error={cards.error ?? new Error("")} retry={retryCards} />
    </>
  ) : own.length ? (
    <>
      <p class="sec">{t.secCards}</p>
      <CardStack key={node.id} cards={own} external={external} domainId={domain.id} node={node} />
    </>
  ) : cards.state !== "ok" ? (
    <>
      <p class="sec">{t.secCards}</p>
      <Loading />
    </>
  ) : isLeaf ? (
    <>
      <p class="sec">{t.secCards}</p>
      <p class="empty">{t.nodeNoCards}</p>
    </>
  ) : null;
  return (
    <aside class="pane">
      <BackToMap onClick={toMap} label={t.backToMap} />
      <Crumb domainId={domain.id} domainTitle={domain.title} tree={tree} node={node} />
      <h2 lang={content} data-heading>{node.title}</h2>
      <div class="figure">
        {node.cards ? <b>{node.studied ?? 0}</b> : null}
        <span>{node.cards ? fill(t.figureStudied, { n: node.cards }) : t.noCardsYet}</span>
      </div>
      <PaneStrip studied={node.studied} cards={node.cards} />
      {hasSnapshot && node.studied ? <p class="line">{fill(t.holdLine, { pct: pct(node.hold) })}</p> : null}
      {flags.includes("weak") && <p class="line line--weak">{weakText(t, site)}</p>}
      {flags.includes("settling") && <p class="line">{t.settlingLine}</p>}
      {flags.includes("sealed") && (
        <p class="line">
          {site.thresholds ? fill(t.sealedLineT, { seals: Math.round(site.thresholds.seals_at * 100) + "%" }) : t.sealedLine}
          {sealedBy.length ? fill(t.sealedFirst, { names: sealedBy.join(t.listSep) }) : ""}
          {t.stop}
        </p>
      )}
      {node.ready && <p class="line">{t.readyLine}</p>}
      {flags.includes("uncovered") && <p class="line">{t.uncoveredLine}</p>}
      {summaryOf(node) && <p class="summary" lang={content}>{summaryOf(node)}</p>}

      {node.requires.length > 0 && (
        <>
          <p class="sec">{t.secRequires}</p>
          <Links domain={domain.id} tree={tree} ids={node.requires} />
        </>
      )}
      {node.required_by && node.required_by.length > 0 && (
        <>
          <p class="sec">{t.secRequiredBy}</p>
          <Links domain={domain.id} tree={tree} ids={node.required_by} />
        </>
      )}
      {node.kids.length > 0 && (
        <>
          <p class="sec">{fill(t.paneChildren, { n: node.kids.length })}</p>
          <ul class="kids" lang={content}>
            {node.kids.map((k) => (
              <li key={k.id}>
                <a href={domainHref(domain.id, { node: k.id })}>{k.title}</a>
                <span class="num">
                  {k.studied ?? 0}/{k.cards}
                </span>
                <Strip studied={k.studied} cards={k.cards} max={24} />
              </li>
            ))}
          </ul>
        </>
      )}
      {node.readings.length > 0 && (
        <>
          <p class="sec">{t.secReadings}</p>
          <ul class="readings">
            {node.readings.map((r) => {
              const url = external ? null : safeHttpUrl(r.url);
              return <li key={r.title}>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{r.title}</a> : r.title}</li>;
            })}
          </ul>
        </>
      )}
      {cardSection}
    </aside>
  );
}
