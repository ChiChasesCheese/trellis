import { useEffect, useRef } from "preact/hooks";
import { langTag } from "../../../context";
import type { TNode } from "../../../tree";
import { useL } from "../../kernel/hooks";
import type { World } from "../../kernel/protocol";
import { Key } from "../../ui/Key";
import { Sheet, useGradeWords } from "../../ui/Progress";
import { tally, type Marks } from "./pass";
import { Title } from "../../ui/Title";

interface Props {
  world: World;
  ids: string[];
  names: string[];
  marks: Marks;
  next: TNode | null;
  onCard: (id: string) => void;
  onAgain: (all: boolean) => void;
  onLeaf: (id: string) => void;
}

/** Every card has a mark: what came back, what did not, and the two things worth doing now. */
export function Result({ world, ids, names, marks, next, onCard, onAgain, onLeaf }: Props) {
  const l = useL();
  const words = useGradeWords();
  const t = tally(ids, marks);
  const weak = [...t[1], ...t[2]];
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div class="focus-result">
      <h1 ref={head} tabIndex={-1}>{weak.length ? l(`${ids.length} 张里想起了 ${t[3].length} 张`, `${t[3].length} of ${ids.length} came back`) : l("全都想起来了", "Every card came back")}</h1>
      {weak.length > 0 && (
        <ul>
          {weak.map((id) => (
            <li key={id}>
              <button class="focus-link" lang={langTag(world.doc.lang)} onClick={() => onCard(id)}><Title of={names[ids.indexOf(id)]!} /></button>
              <span class={`focus-how is-${marks[id]}`}><Sheet g={marks[id]!} />{words[marks[id]!]}</span>
            </li>
          ))}
        </ul>
      )}
      <div class="focus-after">
        <button class="btn" onClick={() => onAgain(!weak.length)}>{weak.length ? l(`再试这 ${weak.length} 张`, weak.length === 1 ? "Try that one again" : `Try these ${weak.length} again`) : l("再来一遍", "Go through them again")}</button>
        {next && <button class="btn" onClick={() => onLeaf(next.id)}>{l("下一组：", "Next: ")}<Title of={next.title} /><Key of="]" /></button>}
      </div>
    </div>
  );
}
