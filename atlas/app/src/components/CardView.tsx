import type { CardLine } from "../contract";
import type { Tree, TNode } from "../tree";
import { ancestors } from "../tree";
import { shortTitle } from "../catalogue";
import { fill, useT } from "../strings";
import { Card } from "./CardStack";
import "./ReadingPane.css";

interface Props {
  domainId: string;
  domainTitle: string;
  tree: Tree;
  node: TNode;
  card: CardLine;
  /** every card on the same node, in reading order */
  siblings: CardLine[];
  external: boolean;
  go: (nodeId: string | null) => void;
  goCard: (cardId: string) => void;
}

const nodeHref = (d: string, id: string) => `#/d/${encodeURIComponent(d)}/n/${encodeURIComponent(id)}`;

/** One card, whole: path, front, the back on request, its neighbours on the same node, and the way back to the node. */
export function CardView({ domainId, domainTitle, tree, node, card, siblings, external, go, goCard }: Props) {
  const t = useT();
  const path = [...ancestors(tree, node.id).reverse(), node];
  const i = Math.max(0, siblings.findIndex((c) => c.id === card.id));
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  return (
    <aside class="pane pane--card" aria-live="polite">
      <p class="crumb">
        <a href={`#/d/${encodeURIComponent(domainId)}`} onClick={(e) => (e.preventDefault(), go(null))}>
          {shortTitle(domainTitle)}
        </a>
        {path.map((p) => (
          <span key={p.id}>
            {" › "}
            <a href={nodeHref(domainId, p.id)}>{p.title}</a>
          </span>
        ))}
      </p>
      <Card key={card.id} card={card} external={external} whole />
      <div class="cardnav">
        <button class="btn" disabled={!prev} onClick={() => prev && goCard(prev.id)}>
          ← {t.prevCard}
        </button>
        <span class="num">{fill(t.cardPos, { i: i + 1, n: siblings.length })}</span>
        <button class="btn" disabled={!next} onClick={() => next && goCard(next.id)}>
          {t.nextCard} →
        </button>
      </div>
      <p class="sec sec--back">
        <a href={nodeHref(domainId, node.id)}>{fill(t.backToNode, { title: node.title })}</a>
      </p>
    </aside>
  );
}

