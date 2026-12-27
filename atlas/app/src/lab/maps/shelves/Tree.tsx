import { memo } from "preact/compat";
import type { IndexDomain, Lang } from "../../../contract";
import { langTag } from "../../../context";
import type { TNode } from "../../../tree";
import { stopKey, stopWords, type StopMarks } from "../../ui/stops";
import type { Sheet } from "./flow";
import type { Plate } from "./plate";

export const optionId = (id: string) => `shelves-${id.replace(/[^\w-]/g, "_")}`;
const said = (n: { studied?: number | null; cards: number }, lang: Lang) =>
  lang === "en" ? `${n.cards} cards, ${n.studied ?? 0} studied` : `${n.cards} 张卡，学过 ${n.studied ?? 0} 张`;

/** All subjects, to a keyboard and a screen reader: a list whose options lie on the sheet. */
export const Subjects = memo(function Subjects({ plate, index, cursor, lang }: { plate: Plate; index: ReadonlyMap<string, IndexDomain>; cursor: string | null; lang: Lang }) {
  return (
    <>
      {plate.blocks.map((b) => {
        const d = index.get(b.id)!;
        return (
          <div key={b.id} id={optionId(b.id)} role="option" aria-selected={cursor === b.id} data-domain={b.id} lang={langTag(d.lang)}>
            {d.title}, {said(d, lang)}
          </div>
        );
      })}
    </>
  );
});

/** The open subject as a tree. Only the way to the chosen node is unfolded, so a subject of a thousand nodes stays light. */
export const Branches = memo(function Branches({ sheet, selected, opened, stops, lang, contentLang }: { stops: StopMarks; sheet: Sheet; selected: string | null; opened: boolean; lang: Lang; contentLang: string }) {
  const way = new Set<string>();
  for (let n = selected ? sheet.byId.get(selected)?.n : undefined; n; n = n.parent ? sheet.byId.get(n.parent)?.n : undefined) way.add(n.id);
  const stopSaid = (id: string) => {
    const m = stops.get(stopKey(sheet.id, id));
    return m ? `, ${stopWords(m, lang)}` : "";
  };
  const item = (n: TNode, i: number, all: TNode[]) => (
    <div
      key={n.id}
      id={optionId(n.id)}
      role="treeitem"
      aria-level={n.level + 1}
      aria-setsize={all.length}
      aria-posinset={i + 1}
      aria-selected={n.id === selected}
      aria-expanded={n.kids.length ? way.has(n.id) : n.id === selected && n.cards ? opened : undefined}
      data-node={n.id}
      aria-label={`${n.title}, ${said(n, lang)}${stopSaid(n.id)}`}
      lang={langTag(contentLang)}
    >
      {way.has(n.id) && n.kids.length > 0 && <div role="group">{n.kids.map(item)}</div>}
    </div>
  );
  const roots = sheet.cells.filter((c) => c.n.level === 0).map((c) => c.n);
  return <>{roots.map(item)}</>;
});
