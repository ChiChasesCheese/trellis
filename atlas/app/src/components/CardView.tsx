import { useLayoutEffect } from "preact/hooks";
import { cardLabel } from "../cards";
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
  // a layout effect: the keys answer from the frame the card appears in
  useLayoutEffect(() => {
    const on = (e: KeyboardEvent) => {
      const to = e.key === "ArrowLeft" ? prev : e.key === "ArrowRight" ? next : undefined;
      if (!to || e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      // where the arrows already mean something: typing, and whatever scrolls sideways
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable], pre, table, .diagram")) return;
      e.preventDefault();
      goCard(to.id);
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  });
  return (
    <aside class="pane pane--card">
      <BackToMap onClick={toMap} label={t.backToMap} />
      <Crumb domainId={domainId} domainTitle={domainTitle} tree={tree} node={node} go={go} />
      {/* the card has no visible title; this is what a route change lands on and reads */}
      <h2 class="sr" data-heading>{cardLabel(card)}</h2>
      <Card key={card.id} card={card} external={external} whole seen={cardSeen(node, card.id)} />
      <div class="cardnav">
        {/* aria-disabled, not disabled: a button that disables itself at the end would drop the focus */}
        <button class="btn" aria-disabled={!prev} onClick={() => prev && goCard(prev.id)}>
          ← {t.prevCard}
        </button>
        <span class="num">{fill(t.cardPos, { i: i + 1, n: siblings.length })}</span>
        <button class="btn" aria-disabled={!next} onClick={() => next && goCard(next.id)}>
          {t.nextCard} →
        </button>
      </div>
      <p class="sec sec--back">
        <a href={nodeHref(domainId, node.id)}>{fill(t.backToNode, { title: node.title })}</a>
      </p>
    </aside>
  );
}

