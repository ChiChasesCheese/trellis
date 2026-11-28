import { useMemo, useState } from "preact/hooks";
import type { CardLine } from "../contract";
import { renderCard } from "../sanitize";
import "./CardStack.css";

const PAGE = 12;

function Card({ card, external, idx }: { card: CardLine; external: boolean; idx: number }) {
  const [back, setBack] = useState(false);
  const q = useMemo(() => renderCard(card.q, { external }), [card.q, external]);
  const a = useMemo(() => renderCard(card.a, { external }), [card.a, external]);
  const id = `ix-a-${idx}`;
  return (
    <article class="ix">
      <div class="ix-q" dangerouslySetInnerHTML={{ __html: q }} />
      <div class="ix-a" id={id} hidden={!back} dangerouslySetInnerHTML={{ __html: a }} />
      <button class="ix-flip" aria-expanded={back} aria-controls={id} onClick={() => setBack(!back)}>
        {back ? "收起" : "看背面"}
      </button>
    </article>
  );
}

export function CardStack({ cards, external }: { cards: CardLine[]; external: boolean }) {
  const [shown, setShown] = useState(PAGE);
  const sorted = useMemo(() => [...cards].sort((a, b) => (a.step ?? 99) - (b.step ?? 99)), [cards]);
  if (!sorted.length) return <p class="empty">这个节点还没有卡。</p>;
  return (
    <div>
      {sorted.slice(0, shown).map((c, i) => (
        <Card key={c.id} card={c} external={external} idx={i} />
      ))}
      {sorted.length > shown && (
        <button class="btn" onClick={() => setShown(shown + PAGE)}>
          再看 {Math.min(PAGE, sorted.length - shown)} 张（另有 {sorted.length - shown} 张）
        </button>
      )}
    </div>
  );
}
