import type { CardLine, DomainDoc, Site } from "../contract";
import type { Tree, TNode } from "../tree";
import { ancestors } from "../tree";
import { shortTitle } from "../catalogue";
import { pct } from "../strip";
import { safeHttpUrl } from "../sanitize";
import { fill, useT, type Strings } from "../strings";
import { Strip } from "./Strip";
import { CardStack } from "./CardStack";
import { Loading, ErrorState } from "./States";
import { NextPanel } from "./NextPanel";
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
  go: (id: string | null) => void;
}

const nodeHref = (d: string, id: string) => `#/d/${encodeURIComponent(d)}/n/${encodeURIComponent(id)}`;

function Links({ domain, tree, ids }: { domain: string; tree: Tree; ids: string[] }) {
  const items = ids.map((id) => tree.byId.get(id)).filter((x): x is TNode => !!x);
  if (!items.length) return null;
  return (
    <ul class="kids kids--plain">
      {items.map((n) => (
        <li key={n.id}>
          <a href={nodeHref(domain, n.id)}>{n.title}</a>
        </li>
      ))}
    </ul>
  );
}

function weakText(t: Strings, site: Site): string {
  const th = site.thresholds;
  return th ? fill(t.weakLineT, { min: th.min_seen, weak: Math.round(th.weak_below * 100) + "%" }) : t.weakLine;
}

export function ReadingPane({ domain, tree, site, node, cards, retryCards, external, hasSnapshot, go }: Props) {
  const t = useT();
  if (!node) {
    const r = domain.studied ?? 0;
    return (
      <aside class="pane" aria-live="polite">
        <h2>{shortTitle(domain.title)}</h2>
        <div class="figure">
          <b>{r}</b>
          <span>{fill(t.figureStudied, { n: domain.cards })}</span>
        </div>
        <Strip studied={domain.studied} cards={domain.cards} max={32} big />
        {hasSnapshot && domain.studied ? <p class="line">{fill(t.holdLine, { pct: pct(domain.hold) })}</p> : null}
        {!hasSnapshot && <p class="line">{t.noDataLine}</p>}
        {!domain.cards && <p class="empty" style="margin-top:var(--s4)">{t.noCardsDomain}</p>}
        {site.show_next && domain.next && <NextPanel domain={domain} tree={tree} />}
        <p class="sec">{fill(t.paneBranches, { n: tree.roots.length })}</p>
        <ul class="kids">
          {tree.roots.map((k) => (
            <li key={k.id}>
              <a href={nodeHref(domain.id, k.id)}>{k.title}</a>
              <span class="num">
                {k.studied ?? 0}/{k.cards}
              </span>
              <Strip studied={k.studied} cards={k.cards} max={24} />
            </li>
          ))}
        </ul>
        <p class="sec">
          <a href={`#/present/${encodeURIComponent(domain.id)}`}>{t.presentWhole}</a>
        </p>
      </aside>
    );
  }

  const path = ancestors(tree, node.id).reverse();
  const flags = node.flags;
  const sealedBy = (node.sealed_by ?? []).map((id) => tree.byId.get(id)?.title ?? id);
  const own = cards.own;
  const isLeaf = node.kids.length === 0;
  const cardSection = !node.cards ? (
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
      <CardStack key={node.id} cards={own} external={external} domainId={domain.id} />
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
    <aside class="pane" aria-live="polite">
      <p class="crumb">
        <a href={`#/d/${encodeURIComponent(domain.id)}`} onClick={(e) => (e.preventDefault(), go(null))}>
          {shortTitle(domain.title)}
        </a>
        {path.map((p) => (
          <span key={p.id}>
            {" › "}
            <a href={nodeHref(domain.id, p.id)}>{p.title}</a>
          </span>
        ))}
      </p>
      <h2>{node.title}</h2>
      <div class="figure">
        <b>{node.studied ?? 0}</b>
        <span>{fill(t.figureStudied, { n: node.cards })}</span>
      </div>
      <Strip studied={node.studied} cards={node.cards} max={32} big />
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
      {node.summary && <p class="summary">{node.summary}</p>}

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
          <ul class="kids">
            {node.kids.map((k) => (
              <li key={k.id}>
                <a href={nodeHref(domain.id, k.id)}>{k.title}</a>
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
