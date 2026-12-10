import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { CardLine } from "../contract";
import { useThemeName } from "../context";
import { renderDiagrams } from "../diagrams";
import { renderCard } from "../sanitize";
import { fill, useT } from "../strings";
import { cardSeen, type TNode } from "../tree";
import { CardTick } from "./Strip";
import "./CardStack.css";

const PAGE = 12;

export const cardHref = (domain: string, card: string) => `#/d/${encodeURIComponent(domain)}/c/${encodeURIComponent(card)}`;

/** One card: the front, and the back on request. `whole` is the single-card page (bigger type, no link to itself). */
export function Card({ card, external, whole = false, href, seen = null }: { card: CardLine; external: boolean; whole?: boolean; href?: string; seen?: boolean | null }) {
  const t = useT();
  const [back, setBack] = useState(false);
  const q = useMemo(() => renderCard(card.q, { external }), [card.q, external]);
  const a = useMemo(() => renderCard(card.a, { external }), [card.a, external]);
  const theme = useThemeName();
  const qRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);
  // mermaid blocks become diagrams: the front at once, the back when it is shown
  useEffect(() => {
    if (qRef.current) void renderDiagrams(qRef.current, `${card.id}:q`, theme, t);
  }, [q, theme, t, card.id]);
  useEffect(() => {
    if (back && aRef.current) void renderDiagrams(aRef.current, `${card.id}:a`, theme, t);
  }, [a, back, theme, t, card.id]);
  const id = `ix-a-${card.id.replace(/[^\w-]/g, "_")}`;
  return (
    <article class={`ix${whole ? " ix--whole" : ""}`}>
      <div class="ix-q" ref={qRef} dangerouslySetInnerHTML={{ __html: q }} />
      <div class="ix-a" ref={aRef} id={id} hidden={!back} dangerouslySetInnerHTML={{ __html: a }} />
      <div class="ix-foot">
        <button class="ix-flip" aria-expanded={back} aria-controls={id} onClick={() => setBack(!back)}>
          {back ? t.unflip : t.flip}
        </button>
        {seen != null && (
          <span class={`ix-seen${seen ? " ix-seen--on" : ""}`}>
            <CardTick seen={seen} quiet />
            {seen ? t.cardSeen : t.cardUnseen}
          </span>
        )}
        {href && (
          <a class="ix-open" href={href}>
            {t.openCard}
          </a>
        )}
      </div>
    </article>
  );
}

export function CardStack({ cards, external, domainId, node = null }: { cards: CardLine[]; external: boolean; domainId: string; node?: TNode | null }) {
  const t = useT();
  const [shown, setShown] = useState(PAGE);
  if (!cards.length) return <p class="empty">{t.nodeNoCards}</p>;
  return (
    <div>
      {cards.slice(0, shown).map((c) => (
        <Card key={c.id} card={c} external={external} href={cardHref(domainId, c.id)} seen={cardSeen(node, c.id)} />
      ))}
      {cards.length > shown && (
        <button class="btn" onClick={() => setShown(shown + PAGE)}>
          {fill(t.moreCards, { n: Math.min(PAGE, cards.length - shown), rest: cards.length - shown })}
        </button>
      )}
    </div>
  );
}
