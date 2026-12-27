import { useL } from "../../kernel/hooks";
import type { Atlas } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";

/** The right page: blank and ruled while it is yours, then the answer. */
export function Answer({ atlas, id, text, lang, open }: { atlas: Atlas; id: string; text: string; lang: string; open: boolean }) {
  const l = useL();
  return open ? (
    <section class="focus-a" tabIndex={-1} aria-label={l("答案", "Answer")}><CardText atlas={atlas} id={`${id}:a`} text={text} contentLang={lang} /></section>
  ) : (
    <div class="focus-blank"><p>{l("先说出来，再看答案。", "Say your answer first.")}</p></div>
  );
}
