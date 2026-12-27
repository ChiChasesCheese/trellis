import { useEffect, useRef, useState } from "preact/hooks";
import type { CardProps } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";

/** The reference reader: one card, its answer on request. */
export default function Single({ atlas, world, cards, current, expose }: CardProps) {
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null);
  const c = cards.find((x) => x.id === current)!;
  const shown = open === c.id;
  useEffect(() => {
    expose({ anchor: () => box.current, reveal: () => !shown && (setOpen(c.id), true) });
    return () => expose(null);
  }, [expose, shown, c.id]);
  return (
    <article ref={box} class="single">
      <CardText atlas={atlas} id={`${c.id}:q`} text={c.q} contentLang={world.doc.lang} />
      {shown ? <CardText atlas={atlas} id={`${c.id}:a`} text={c.a} contentLang={world.doc.lang} /> : <button onClick={() => setOpen(c.id)}>答案</button>}
    </article>
  );
}
