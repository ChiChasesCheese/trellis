import type { CardLine } from "../../../contract";
import { langTag } from "../../../context";
import { useL } from "../../kernel/hooks";
import type { Atlas } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";
import { runs, type Face } from "./face";

export const Title = ({ of }: { of: string }) => <>{runs(of).map((r, i) => (r.code ? <code key={i}>{r.text}</code> : r.text))}</>;

/** The left page. It stays where it is when the answer opens, so the two can be compared. */
export function Question({ atlas, card, face, name, labels, lang, at, of }: { atlas: Atlas; card: CardLine; face: Face; name: string; labels: string[]; lang: string; at: number; of: number }) {
  const l = useL();
  const bare = !face.title && !!face.lead;
  return (
    <section class="focus-q" lang={langTag(lang)}>
      {of > 1 && <p class="focus-at" lang={atlas.lang}>{l(`第 ${at} 张，共 ${of} 张`, `Card ${at} of ${of}`)}</p>}
      {bare ? (
        <h1 tabIndex={-1} class="focus-bare" aria-label={name}><CardText atlas={atlas} id={`${card.id}:h`} text={face.lead!} contentLang={lang} /></h1>
      ) : (
        <h1 tabIndex={-1}><Title of={name} /></h1>
      )}
      {face.ask && <CardText atlas={atlas} id={`${card.id}:q`} text={face.ask} contentLang={lang} />}
      {labels.length > 0 && <p class="focus-labels">{labels.map((x) => <span key={x}>{x}</span>)}</p>}
    </section>
  );
}
