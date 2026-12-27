import { memo } from "preact/compat";
import { useL } from "../../../kernel/hooks";
import type { Subject } from "../table/table";

interface Props {
  subject: Subject | null;
  subjects: readonly Subject[];
  selected: string | null;
  /** its number on the route under way */
  stopOf: (id: string) => number | undefined;
  /** cards on the table that can be read; without a GPU this list is what the reader sees */
  onPick: (id: string) => void;
}
export const optionId = (id: string): string => `stacks-o-${id}`;

/** The table in words: the same places in the same order, for a screen reader, and for the eye when the drawing is lost. */
export const Places = memo(function Places({ subject, subjects, selected, stopOf, onPick }: Props) {
  const l = useL();
  const option = (id: string, name: string, says: string) => (
    <div key={id} id={optionId(id)} role="option" aria-selected={id === selected} onClick={() => onPick(id)}>
      {name}
      <small>{says}</small>
    </div>
  );
  const counted = (cards: number, studied: number) => (cards ? l(`，${cards} 张，学过 ${studied}`, `, ${cards} cards, ${studied} studied`) : l("，还没有卡", ", no cards yet"));
  if (!subject) return <>{subjects.map((s) => option(s.id, s.title, counted(s.cards, s.studied)))}</>;
  const { stacks, sections, bands } = subject.layout ?? { stacks: [], sections: [], bands: [] };
  return (
    <>
      {sections.map((x, i) => {
        const band = bands[x.band]!;
        return (
          <div key={x.id} role="group" aria-label={band.id === x.id ? x.title : `${band.title}, ${x.title}`}>
            {stacks.filter((k) => k.section === i).map((k) => option(k.id, k.title, counted(k.cards, k.studied) + (k.core ? l("，核心", ", core") : "") + (k.weak ? l("，记不牢", ", weak") : "") + (stopOf(k.id) ? l(`，路线第 ${stopOf(k.id)} 站`, `, stop ${stopOf(k.id)} of the route`) : "")))}
          </div>
        );
      })}
    </>
  );
});
