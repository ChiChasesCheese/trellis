import type { RefObject } from "preact";
import { useMemo } from "preact/hooks";
import type { CardLine } from "../../contract";
import { cardSeen, type TNode } from "../../tree";
import { useL, useLog } from "../kernel/hooks";
import type { Grade } from "../kernel/journal";
import { hrefOf } from "../kernel/place";
import type { World } from "../kernel/protocol";
import { cardNames, marksHere, subjectCount, type Marks } from "./ProgressCount";
import "./Progress.css";

/** One card's result as a small sheet: struck through, half filled, filled. The shape says it without the colour. */
export const Sheet = ({ g }: { g: Grade | null }) => <i class={`sheetlet${g ? ` is-${g}` : ""}`} aria-hidden="true" />;

export function useGradeWords(): Record<Grade, string> {
  const l = useL();
  return { 1: l("没想起来", "Missed"), 2: l("一部分", "Partly"), 3: l("想起来了", "Had it") };
}

interface Props {
  world: World;
  node: TNode;
  cards: CardLine[];
  current: string;
  /** left out: what was marked since the leaf was opened */
  marks?: Marks;
  onGo: (id: string) => void;
  /** the segments, for a reader that knows how much of a card has gone by: it sets `--share` on them */
  bar?: RefObject<HTMLOListElement | null>;
}

/** The band every reader has at its top, in the same place: a segment for each card of this leaf, and the whole subject in words. */
export function Progress({ world, node, cards, current, marks, onGo, bar }: Props) {
  const l = useL();
  const log = useLog();
  const words = useGradeWords();
  const own = useMemo(() => marks ?? marksHere(log, world.id, node.id, cards.map((c) => c.id)), [marks, log, world.id, node.id, cards]);
  const names = useMemo(() => cardNames(cards), [cards]);
  const all = useMemo(() => subjectCount(world, log), [world, log.read, log.tries]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = Math.max(0, cards.findIndex((c) => c.id === current));
  const n = cards.length;
  return (
    <nav class="progress" aria-label={l(`这一组的进度，第 ${at + 1} 张，共 ${n} 张`, `Progress in this leaf, card ${at + 1} of ${n}`)}>
      <ol ref={bar} class={n > 24 ? "is-many" : undefined}>
        {cards.map((c, i) => {
          const g = own[c.id] ?? null;
          const state = g ? words[g] : log.read[c.id] ? l("读过", "Read") : cardSeen(node, c.id) ? l("学过，这里还没读", "Studied, not read here") : l("还没读", "Not read");
          return (
            <li key={c.id} class={`${g ? `is-${g}` : log.read[c.id] ? "is-read" : ""}${i === at ? " is-now" : ""}`}>
              <a
                href={hrefOf({ at: "card", domain: world.id, node: node.id, card: c.id })}
                aria-current={i === at ? "step" : undefined}
                aria-label={l(`第 ${i + 1} 张，${state}：${names[i]}`, `Card ${i + 1}, ${state}: ${names[i]}`)}
                title={`${i + 1}  ${names[i]}（${state}）`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  onGo(c.id);
                }}
              ><b /></a>
            </li>
          );
        })}
      </ol>
      <p class="progress-at" aria-hidden="true">{at + 1} / {n}</p>
      <p class="progress-all"><span class="progress-long">{l("这门学科学过", "Of this subject, studied")}</span><span class="progress-short" aria-hidden="true">{l("学科", "Subject")}</span> {all.done.toLocaleString("en-US")} / {all.of.toLocaleString("en-US")}</p>
    </nav>
  );
}
