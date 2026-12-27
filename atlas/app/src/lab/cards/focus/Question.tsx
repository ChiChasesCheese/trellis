import type { CardLine } from "../../../contract";
import { langTag } from "../../../context";
import type { Atlas } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";
import { type Face } from "../../ui/face";
import { Title } from "../../ui/Title";

/** The head of the sheet. It stays where it is when the answer opens, so the two can be compared. */
export function Question({ atlas, card, face, name, lang }: { atlas: Atlas; card: CardLine; face: Face; name: string; lang: string }) {
  const bare = !face.title && !!face.lead;
  return (
    <section class="focus-q" lang={langTag(lang)}>
      {bare ? (
        <h1 tabIndex={-1} class="focus-bare" aria-label={name}><CardText atlas={atlas} id={`${card.id}:h`} text={face.lead!} contentLang={lang} /></h1>
      ) : (
        <h1 tabIndex={-1}><Title of={name} /></h1>
      )}
      {face.ask && <CardText atlas={atlas} id={`${card.id}:q`} text={face.ask} contentLang={lang} />}
    </section>
  );
}
