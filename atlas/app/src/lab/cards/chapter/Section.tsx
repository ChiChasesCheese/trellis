import { memo } from "preact/compat";
import { useEffect, useRef } from "preact/hooks";
import type { CardLine } from "../../../contract";
import { langTag } from "../../../context";
import { useL } from "../../kernel/hooks";
import type { Grade } from "../../kernel/journal";
import type { Atlas } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";
import { Key } from "../../ui/Key";
import { runs, type Face } from "./face";
import { Marks } from "./Marks";
import type { Posture, Why } from "./posture";

export const Title = ({ of }: { of: string }) => <>{runs(of).map((r, i) => (r.code ? <code key={i}>{r.text}</code> : r.text))}</>;

export function useReasons(): Record<Why, string> {
  const l = useL();
  return {
    missed: l("上次没想起来", "You missed this last time"),
    partly: l("上次只想起一部分", "You had part of this last time"),
    fading: l("学过，记得不太牢", "Learnt, and fading"),
    learnt: l("学过，还没检验过", "Learnt, not tested yet"),
    opener: l("新内容，先猜一猜", "New to you: guess first"),
    every: l("先想一想", "Try it first"),
    had: l("上次想起来了", "You had this last time"),
    solid: l("学过，记得牢", "Learnt, and solid"),
    new: "",
  };
}

export interface SectionProps {
  atlas: Atlas;
  card: CardLine;
  face: Face;
  name: string;
  labels: string[];
  posture: Posture;
  open: boolean;
  here: boolean;
  grade: Grade | null;
  lang: string;
  onOpen: (id: string, open: boolean) => void;
  onGrade: (id: string, g: Grade) => void;
}

/** One card of the chapter: its title is the heading, its question the thing to try, its answer the text. */
export const Section = memo(function Section({ atlas, card, face, name, labels, posture, open, here, grade, lang, onOpen, onGrade }: SectionProps) {
  const l = useL();
  const why = useReasons()[posture.why];
  const answer = useRef<HTMLDivElement>(null);
  const byButton = useRef(false);
  // the button that was pressed is gone: the focus goes to what it opened
  useEffect(() => {
    if (open && byButton.current) answer.current?.focus({ preventScroll: true });
    byButton.current = false;
  }, [open]);
  useEffect(() => {
    const el = answer.current!;
    const found = () => onOpen(card.id, true); // the browser's own find opens the answer it found
    el.addEventListener("beforematch", found);
    return () => el.removeEventListener("beforematch", found);
  }, [card.id, onOpen]);
  const press = () => ((byButton.current = true), onOpen(card.id, true));
  const head = `chapter-h-${card.id}`;
  return (
    <section class={`chapter-card${here ? " is-here" : ""}`} data-card={card.id} aria-labelledby={head}>
      <div class="chapter-q" lang={langTag(lang)}>
        {face.title || !face.lead ? (
          <h2 id={head}><Title of={name} /></h2>
        ) : (
          <div id={head} role="heading" aria-level={2} class="chapter-lead"><CardText atlas={atlas} id={`${card.id}:h`} text={face.lead} contentLang={lang} /></div>
        )}
        {labels.length > 0 && <p class="chapter-labels">{labels.map((x) => <span key={x}>{x}</span>)}</p>}
        {face.ask && <CardText atlas={atlas} id={`${card.id}:q`} text={face.ask} contentLang={lang} />}
      </div>
      {!open && (
        <div class={`chapter-gate chapter-gate--${posture.kind === "fold" ? "fold" : "ask"}`}>
          <p>{why}</p>
          <button class="btn" onClick={press} aria-expanded={false}>{l("看答案", "Show the answer")}{here && <Key of="space" />}</button>
        </div>
      )}
      <div class="chapter-a" ref={answer} tabIndex={-1} hidden={open ? false : "until-found"}>
        <CardText atlas={atlas} id={`${card.id}:a`} text={face.answer} contentLang={lang} shown={open} />
      </div>
      {open && posture.kind !== "tell" && <Marks grade={grade} here={here} onGrade={(g) => onGrade(card.id, g)} />}
    </section>
  );
});
