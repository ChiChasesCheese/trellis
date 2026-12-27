import { useEffect, useRef, useState } from "preact/hooks";
import { useKernel, useL } from "../../kernel/hooks";
import type { CardProps } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";
import { Progress } from "../../ui/Progress";
import "./single.css";

/** The reference reader: one card, its answer on request. */
export default function Single({ atlas, world, node, cards, current, onCurrent, expose }: CardProps) {
  const l = useL();
  const { journal } = useKernel();
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null);
  const c = cards.find((x) => x.id === current)!;
  const shown = open === c.id;
  const show = () => (journal.sawCard(c.id), setOpen(c.id));
  useEffect(() => {
    expose({ anchor: () => box.current, reveal: () => !shown && (show(), true) });
    return () => expose(null);
  }, [expose, shown, c.id]);
  return (
    <>
    <Progress world={world} node={node} cards={cards} current={current} onGo={onCurrent} />
    <article ref={box} class="single">
      <CardText atlas={atlas} id={`${c.id}:q`} text={c.q} class="single-q" contentLang={world.doc.lang} />
      {shown ? <CardText atlas={atlas} id={`${c.id}:a`} text={c.a} contentLang={world.doc.lang} /> : <button class="btn" onClick={show}>{l("看答案", "Show the answer")}</button>}
    </article>
    </>
  );
}
