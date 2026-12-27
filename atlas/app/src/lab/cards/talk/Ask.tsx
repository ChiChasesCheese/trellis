import type { RefObject } from "preact";
import type { CardLine } from "../../../contract";
import { langTag } from "../../../context";
import { useL } from "../../kernel/hooks";
import type { Atlas } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";
import { Key } from "../../ui/Key";
import { Sheet } from "../../ui/Progress";
import type { Face } from "../../ui/face";
import { Pace } from "./Pace";
import { targetOf } from "./timing";
import { Title } from "../../ui/Title";
import type { Session } from "./session";

interface Props {
  atlas: Atlas;
  card: CardLine;
  face: Face;
  name: string;
  lang: string;
  /** only some of the leaf's cards are being asked: the band counts them all, so these are counted here */
  part: boolean;
  s: Session;
  notes: RefObject<HTMLTextAreaElement | null>;
  onNote: (text: string) => void;
  onToggle: () => void;
  onCheck: () => void;
  onJudge: (stuck: boolean) => void;
  onEnd: () => void;
}

/** One question: said against the pace, then held against the answer. */
export function Ask({ atlas, card, face, name, lang, part, s, notes, onNote, onToggle, onCheck, onJudge, onEnd }: Props) {
  const l = useL();
  const checking = s.phase === "check";
  const text = s.notes[card.id] ?? "";
  const at = s.plan.indexOf(card.id) + 1;
  return (
    <>
      <div class={`talk-ask${checking ? " is-check" : ""}`}>
        <header lang={langTag(lang)}>
          {part && <p class="talk-at" lang={atlas.lang}>{l(`第 ${at} 题，共 ${s.plan.length} 题`, `Question ${at} of ${s.plan.length}`)}</p>}
          {face.title || !face.lead ? <h1 tabIndex={-1}><Title of={name} /></h1> : <h1 tabIndex={-1} class="talk-bare" aria-label={name}><CardText atlas={atlas} id={`${card.id}:h`} text={face.lead} contentLang={lang} /></h1>}
          {face.ask && <CardText atlas={atlas} id={`${card.id}:q`} text={face.ask} contentLang={lang} />}
        </header>
        {!checking && <Pace s={s} target={targetOf(face.answer)} still={atlas.still} onToggle={onToggle} />}
        {checking ? (
          text.trim() && <p class="talk-said"><span>{l("你记下的", "Your notes")}</span>{text}</p>
        ) : (
          <label class="talk-note">
            <span>{l("想记几个词的话", "Jot a few words if it helps")}<Key of="n" /></span>
            <textarea ref={notes} rows={2} value={text} onInput={(e) => onNote(e.currentTarget.value)} onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), e.currentTarget.blur())} />
          </label>
        )}
        {checking && <section class="talk-answer" tabIndex={-1} aria-label={l("答案", "Answer")}><CardText atlas={atlas} id={`${card.id}:a`} text={face.answer} contentLang={lang} /></section>}
      </div>
      <footer class="talk-foot">
        {checking ? (
          <>
            <button class="btn grade grade--1" onClick={() => onJudge(true)}><Sheet g={1} />{l("卡住了", "Got stuck")}<Key of="u" /></button>
            <button class="btn grade grade--3" onClick={() => onJudge(false)}><Sheet g={3} />{l("讲顺了", "It flowed")}<Key of="o" /></button>
          </>
        ) : (
          <button class="btn talk-go" onClick={onCheck}>{l("讲完了，对答案", "Done, check the answer")}<Key of="space" /></button>
        )}
        <button class="talk-quit" onClick={onEnd}>{l("到这里结束", "Stop here")}</button>
      </footer>
    </>
  );
}
