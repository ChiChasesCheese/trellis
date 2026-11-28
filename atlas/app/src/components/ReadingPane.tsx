import type { CardLine, DomainDoc } from "../contract";
import type { Tree, TNode } from "../tree";
import { ancestors } from "../tree";
import { shortTitle } from "../catalogue";
import { pct } from "../strip";
import type { Remote } from "../hooks";
import { Strip } from "./Strip";
import { CardStack } from "./CardStack";
import { Loading, ErrorState } from "./States";
import { NextPanel } from "./NextPanel";
import type { Site } from "../contract";
import "./ReadingPane.css";

interface Props {
  domain: DomainDoc;
  tree: Tree;
  site: Site;
  node: TNode | null;
  cards: Remote<CardLine[]> | null;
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

export function ReadingPane({ domain, tree, site, node, cards, retryCards, external, hasSnapshot, go }: Props) {
  if (!node) {
    const r = domain.studied ?? 0;
    return (
      <aside class="pane" aria-live="polite">
        <h2>{shortTitle(domain.title)}</h2>
        <div class="figure">
          <b>{r}</b>
          <span>/ {domain.cards} 张学过</span>
        </div>
        <Strip studied={domain.studied} cards={domain.cards} max={32} big />
        {hasSnapshot && domain.studied ? <p class="line">学过的卡里，记得住 {pct(domain.hold)}</p> : null}
        {!hasSnapshot && <p class="line">还没有学习数据，地图照常可看。</p>}
        {!domain.cards && <p class="empty" style="margin-top:var(--s4)">这个领域还没有卡片，只有地图。</p>}
        {site.show_next && domain.next && <NextPanel domain={domain} tree={tree} />}
        <p class="sec">{tree.roots.length} 个分支</p>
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
          <a href={`#/present/${encodeURIComponent(domain.id)}`}>全屏讲解这张地图</a>
        </p>
      </aside>
    );
  }

  const path = ancestors(tree, node.id).reverse();
  const flags = node.flags;
  const sealedBy = (node.sealed_by ?? []).map((id) => tree.byId.get(id)?.title ?? id);
  const own = cards?.status === "ok" ? cards.data.filter((c) => c.node === node.id) : [];
  const isLeaf = node.kids.length === 0;
  const cardSection = !node.cards ? (
    isLeaf ? (
      <>
        <p class="sec">卡片</p>
        <p class="empty">这个节点还没有卡。</p>
      </>
    ) : null
  ) : !cards || cards.status === "loading" ? (
    <>
      <p class="sec">卡片</p>
      <Loading />
    </>
  ) : cards.status === "error" ? (
    <>
      <p class="sec">卡片</p>
      <ErrorState error={cards.error} retry={retryCards} />
    </>
  ) : own.length || isLeaf ? (
    <>
      <p class="sec">卡片</p>
      <CardStack key={node.id} cards={own} external={external} />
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
        <span>/ {node.cards} 张学过</span>
      </div>
      <Strip studied={node.studied} cards={node.cards} max={32} big />
      {hasSnapshot && node.studied ? <p class="line">学过的卡里，记得住 {pct(node.hold)}</p> : null}
      {flags.includes("weak") && <p class="line line--weak">这里是弱项：卡学过，但没记住。</p>}
      {flags.includes("settling") && <p class="line">新卡还在稳定期，暂不判断。</p>}
      {flags.includes("sealed") && <p class="line">被前置挡住{sealedBy.length ? `：先补 ${sealedBy.join("、")}` : ""}。</p>}
      {node.ready && <p class="line">前置都稳了，可以开始。</p>}
      {flags.includes("uncovered") && <p class="line">还没写卡。</p>}
      {node.summary && <p class="summary">{node.summary}</p>}

      {node.requires.length > 0 && (
        <>
          <p class="sec">前置</p>
          <Links domain={domain.id} tree={tree} ids={node.requires} />
        </>
      )}
      {node.required_by && node.required_by.length > 0 && (
        <>
          <p class="sec">被这些依赖</p>
          <Links domain={domain.id} tree={tree} ids={node.required_by} />
        </>
      )}
      {node.kids.length > 0 && (
        <>
          <p class="sec">{node.kids.length} 个子节点</p>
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
          <p class="sec">延伸阅读</p>
          <ul class="readings">
            {node.readings.map((r) => (
              <li key={r.title}>{r.url && !external ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a> : r.title}</li>
            ))}
          </ul>
        </>
      )}
      {cardSection}
    </aside>
  );
}
