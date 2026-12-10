import type { CardLine } from "../contract";
import { cardSeen, type Tree, type TNode } from "../tree";
import { fill, useT } from "../strings";
import { Card } from "./CardStack";
import { BackToMap, Crumb } from "./Crumb";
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
  /** the way back up to the map when the pane sits under it */
  toMap: () => void;
  goCard: (cardId: string) => void;
}

const nodeHref = (d: string, id: string) => `#/d/${encodeURIComponent(d)}/n/${encodeURIComponent(id)}`;

/** One card, whole: path, front, the back on request, its neighbours on the same node, and the way back to the node. */
export function CardView({ domainId, domainTitle, tree, node, card, siblings, external, go, toMap, goCard }: Props) {
  const t = useT();
  const i = Math.max(0, siblings.findIndex((c) => c.id === card.id));
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  return (
    <aside class="pane pane--card" aria-live="polite">
      <BackToMap onClick={toMap} label={t.backToMap} />
      <Crumb domainId={domainId} domainTitle={domainTitle} tree={tree} node={node} go={go} />
      <Card key={card.id} card={card} external={external} whole seen={cardSeen(node, card.id)} />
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

